import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
declare let Swal,$;
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-ship-maintenance-procedure',
  templateUrl: './ship-maintenance-procedure.component.html',
  styleUrls: ['./ship-maintenance-procedure.component.css'],
  providers: [DialogService]
})
export class ShipMaintenanceProcedureComponent implements OnInit {
  searchForm: FormGroup; vessels:any;page: number = 1;
  selection:any[]; flag; dataSource:any[]; PageTotal: number;
  Id: any;   targetLoc: string; VesselId:any; rights: RightsModel;
  ProcedureId: any; pageNumber: number = 0;
  rows: number = 200;

   first: number = 0;

  constructor(private router:Router,private route: ActivatedRoute,public dialog: DialogService,private fb: FormBuilder, private swal: SwalToastService,private exportExcelService: ExportExcelService,
    private shipmasterService: ShipmasterService,private vesselManagementService:VesselManagementService,private userManagementService: UserManagementService,private ngxUiLoaderService: NgxUiLoaderService) { }

    ngOnDestroy() {
      $('#shipMaintenanceProcedure').removeClass('active');
    }
  ngOnInit(): void {
    $('#shipMaintenanceProcedure').addClass('active');
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined)
    {
     this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    } this.targetLoc=environment.location;
    this.ProcedureId =atob(this.route.snapshot.paramMap.get('id')!);
    this.Id =atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = this.route.snapshot.paramMap.get('vesselId');
    this.route.params.subscribe(params => { this.Id = params['vesselId']; });
  
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      vesselId:['0']
    });
    if(this.targetLoc=='Vessel')
    {
    this.VesselId=environment.vesselId; 
    this.searchForm.controls.vesselId.setValue(environment.vesselId);
    } 
    this.loadRights();
   // this.loadVessels();
    this.VesselId = localStorage.getItem('searchVessel');
    if (this.VesselId != null) {
      this.searchForm.controls.vesselId.setValue(this.VesselId);
    }
    this.loaddata(0);
  }
 


  ngAfterViewInit() {
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
    }
    else
    {
      if(localStorage.getItem('searchVessel')){
    this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
      this.VesselId = localStorage.getItem('searchVessel');
      this.loaddata(0);
    }
      else{
        this.VesselId =null;
      }
    }
  } 
  get sfm() { return this.searchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.shipMaintenanceProcedure).subscribe((response) => {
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


loaddata(status: number) {

  this.selection = [];

  if (this.Id != '0' && localStorage.getItem("searchCompany") != null) {
    this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
    this.pageNumber = this.sfm.pageNumber.value;
    this.rows = this.sfm.pageSize.value; 
    this.Id = '0';
  } else {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
  }

  this.sfm.excel.setValue('False');
  localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.getRawValue()));

  // ✅ Start loader
  this.ngxUiLoaderService.start();

  this.shipmasterService.GetShipMaintenanceProcedure(this.searchForm.getRawValue())
    .pipe(finalize(() => this.ngxUiLoaderService.stop())) // ✅ always stop
    .subscribe({
      next: (response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;

        if (response.total == 0) {
          this.first = -1;
        }
      },
      error: (err) => {
        console.error(err);
        this.swal.error('Something went wrong');
      }
    });
}
  

  // loadVessels() {
  //   this.vesselManagementService.getVessels(0)
  //     .subscribe((response) => {
  //       if (response.status) {
  //         this.vessels = response.data;
  //       } else {
  //         this.vessels = [];
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }
  filteredData() {
    this.VesselId = this.sfm.vesselId.value;
    // localStorage.setItem('searchVessel',this.VesselId)
    //this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(this.flag);
  }
  clearSearchInput(){
    this.sfm.keyword.setValue('');
    this.filteredData()
 }

 routerLinkAdd(){
  if(this.sfm.vesselId.value==0){
    this.swal.error('Please select the Ship then click on add button')
    return;
  }
   this.router.navigateByUrl('/shipmaster/addShipMaintenanceProcedure'+'/'+btoa('0')+'/'+btoa(this.sfm.vesselId.value))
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
        this.shipmasterService.archiveMaintenanceProcedure(numSelected).subscribe(result => {
          this.selection=[];
          this.swal.success(message);
          this.loaddata(this.flag);
        })
      }
    })
  } else {
    this.swal.info('Select at least one row');
  }
}
UnArchiveData(){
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
        this.shipmasterService.UnArchiveMaintenanceProcedure(numSelected).subscribe(result => {
          this.selection=[];
          this.swal.success(message);
          this.loaddata(this.flag);
        })

      }
    })

  } else {
    this.swal.info('Select at least one row')
  }


}

generateExcel() {
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows);
  this.sfm.excel.setValue('True');
  this.shipmasterService.GetShipMaintenanceProcedure(this.searchForm.getRawValue())
  .subscribe((response) => {
    if (response.data.length == 0)
    this.swal.info('No data to Export');
  else
  this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

  });
}
exportAsXLSX(data: any[]): void {

  data = data.map(item => ({

    Vessels: item.vessel?.vesselName,Procedure
    : item.procedure,Code: item.procedureCode,procedureType: item.procedureType,Description: item.description
   }));
  this.exportExcelService.exportAsExcelFile(data, 'Ship Maintenance Procedure', 'Ship Maintenance Procedure');
}
openModal() {
  const dialogRef = this.dialog.open(ImportDataComponent, {
    width: '500px',
    header: "Import Ship Maintenance Procedure Data",data:{modalTitle:"",tablename:"tblShipMaintenanceProcedure",columname:"procedure"},
  });
  dialogRef.onClose.subscribe(result => {
    if (result === 'success') {
      this.loaddata(0);
    }
  });
}
exportLoadSheet() {
  var data;
  const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
  if (numSelected.length > 0) {
    data = numSelected;
    data.forEach((item) => {
      delete item.shipProcedureId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
  }
  else
    data = [{ vesselName: '',procedure: '', procedureCode:'',	description:''
  }];
  this.exportExcelService.LoadSheet(data, 'MaintenanceProcedureLoadSheet', 'Maintenance Procedure Load Sheet',3);
}

onPageChange(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loaddata(this.flag);
  }
}
getLink(Id) {
  return `${btoa(Id)}`;
}

//#region Pagination 23.07.2025

onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }  

  loadDataShipMaintenanceToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(value); 
  }

}
