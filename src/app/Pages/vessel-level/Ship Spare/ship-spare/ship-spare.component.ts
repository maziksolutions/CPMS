import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, VesselLevelNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { environment } from 'src/environments/environment';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base';
import { RouteService } from 'src/app/services/route.service';
declare let Swal: any, $: any;
@Component({
  selector: 'app-ship-spare',
  templateUrl: './ship-spare.component.html',
  styleUrls: ['./ship-spare.component.css'],
  providers: [DialogService]
})
export class ShipSpareComponent extends PaginatedListBase implements OnInit{
// rows: number = 200; flag; PageTotal: number=0; first: number = 0; pageNumber: number = 0; 
ShipSpareId:any;Id:any;searchForm: FormGroup;selection: any[];
rights: RightsModel; dataSource:any[];
VesselId: any;targetLoc: string;

 constructor(private fb: FormBuilder,
      private exportExcelService: ExportExcelService, private router: Router, private loader: NgxUiLoaderService,
      private vesselLevelService: VesselLevelService, private route: ActivatedRoute, public dialog: DialogService,
      private swal: SwalToastService, private userManagementService: UserManagementService,private activeRoute: RouteService,) { super(); }

ngOnInit(): void {
  $('#shipSpare').addClass('active');
const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

this.ShipSpareId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);
this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);

this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      vesselId: ['0'],
      excel: ['']
    });

 if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
    }
this.loadRights();

if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
      this.loadData(0);
    }
    else
    //    {
    //   if (localStorage.getItem('searchVessel')) {
    //     this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
    //     this.VesselId = localStorage.getItem('searchVessel');
    //     this.loadData(0);
    //   }
    //   else {
    //     this.VesselId = null;
    //   }
    // }
  this.activeRoute.getVessel().subscribe(vesselId => {
      if (vesselId) {
        this.VesselId = vesselId;
        this.searchForm.controls.vesselId.setValue(vesselId);
        this.pageNumber = 0;
        this.first = 0;
       this.loadData(0);
      }
    });

}
 get sfm() { return this.searchForm.controls };


loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, VesselLevelNavEnum.ShipSpare).subscribe((response) => {
      if (response.status) {
        this.rights = response.data;
      } else {
        this.rights = new RightsModel();
        this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = false;
      }
      if (!this.rights.viewRight) {
        alert('you have no view right')
        this.router.navigate(['welcome']);
      }
    }, (error) => {
      console.log(error);
    })
  }


loadData(status: number) {
    this.selection = [];
     if (this.VesselId == 0 || this.VesselId == null) {
      this.swal.info('Please select Vessel.');
      return;
    }
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.value));
    this.loader.start();
    this.vesselLevelService.GetShipSpare(this.searchForm.value)
     .pipe(finalize(() => this.loader.stop()))
      .subscribe({
      next: (response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;

        if (response.total == 0) {
          // this.first = -1;
          this.first = 0;     
        }
      },
      error: () => {
        this.dataSource = [];
        this.PageTotal = 0;
      }
    });
}

routerLinkAdd() {
    if (this.sfm.vesselId.value == 0) {
      this.swal.error('Please select the Ship then click on add button')
      return;
    }
    this.router.navigateByUrl('/ship/addShipSpare' + '/' + btoa('0') + '/' + btoa(this.sfm.vesselId.value));
  }
routerLinkUpdate(shipSpareId,vesselId){
  this.router.navigateByUrl('/ship/addShipSpare' + '/' + btoa(shipSpareId) + '/' + btoa(vesselId));
}

DeleteData() {
    var message = ""
    var title = "";

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Archived successfully.";
    title = "you want to archive data."

    // }
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.vesselLevelService.ArchiveShipSpare(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadData(this.flag);
          })


        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveData() {
    var message = ""
    var title = "";
    // if (this.flag == 1) {
    message = "Un-archived successfully.";
    title = "you want to un-archive data."
    // }
    // else {
    //   message = "Archived successfully.";
    //   title = "you want to archive data."

    // }
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {

      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.vesselLevelService.UnArchiveShipSpare(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadData(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
applyFilter() {
    //this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }

    generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
   this.vesselLevelService.GetShipSpare(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
     VesselName:item.vesselName, Name: item.inventoryName, Code: item.inventoryCode, MachinerySpare: item.macInventoryName, LinkedVessels: item.linkedVessels,
       SpareAssembly: item.spareAssembly,ROB: item.rob,PositionName: item.positionName,PartNo: item.partNo, Critical: item.isCritical == true ? 'Yes' : 'No'
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Ship Spare', 'Ship Spare');
  }

// onPageChange(event: any) {
//     if (event == undefined) {

//     }
//     else {
//       this.rows = event.rows;
//       this.pageNumber = event.page;
//       this.loadData(this.flag);
//     }
//   }

  getLink(Id) {
 return `${btoa(Id)}`;
  }
  // onChangePage(event: PaginatorState) {
  //       this.first = event.first ?? 0;
  //     }
    
    
      loadDataSpareMasterToStatus(value: number) {
        this.pageNumber = 0;
        this.first = 0;
        this.loadData(value);
      }
}
