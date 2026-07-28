import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, VesselLevelNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { environment } from 'src/environments/environment';
declare let Swal: any, $: any;
@Component({
  selector: 'app-ship-spare-rob',
  templateUrl: './ship-spare-rob.component.html',
  styleUrls: ['./ship-spare-rob.component.css'],
  providers: [DialogService]
})
export class ShipSpareRobComponent implements OnInit {
  ShipSpareROBId:any;Id:any;searchForm: FormGroup;selection: any[];rows: number = 200;
rights: RightsModel;pageNumber: number = 0; flag; PageTotal: number=0;dataSource:any[];
first: number = 0;VesselId: any;targetLoc: string;
displayEditModal: boolean = false; 
  ShipSpareForm!: FormGroup;

constructor(private fb: FormBuilder,
      private exportExcelService: ExportExcelService, private router: Router,private ngxUiLoaderService: NgxUiLoaderService,
      private vesselLevelService: VesselLevelService, private route: ActivatedRoute, public dialog: DialogService,
      private swal: SwalToastService, private userManagementService: UserManagementService) { }

ngOnInit(): void {
$('#shipSpareRobComponent').addClass('active');
const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

this.ShipSpareROBId = atob(this.route.snapshot.paramMap.get('id')!);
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
    this.ShipSpareForm = this.fb.group({
      shipSpareROBId: [''],
      spareName: ['', [Validators.required]],
      rob: ['', [Validators.required]],
      quantityOrder: ['', [Validators.required]],
      lastDeliveredQuantity: ['', [Validators.required]],
      lastDeliveredDate: ['', [Validators.required]]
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
    else {
      if (localStorage.getItem('searchVessel')) {
        this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
        this.VesselId = localStorage.getItem('searchVessel');
        this.loadData(0);
      }
      else {
        this.VesselId = null;
      }
    }
}

 get sfm() { return this.searchForm.controls };


loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, VesselLevelNavEnum.ShipComponent).subscribe((response) => {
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

    this.vesselLevelService.GetShipSpare(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        
        this.PageTotal = response.total;

        if (response.total == 0) {
          this.first = -1;
        }
      });
  }

openEditModal(data: any) {
    this.ShipSpareForm.patchValue({
      shipSpareROBId: data.shipSpareROBId,
      spareName: data.spareName,
      rob: data.rob,
      quantityOrder: data.quantityOrder,
      lastDeliveredQuantity: data.lastDeliveredQuantity,
      lastDeliveredDate: data.lastDeliveredDate ? data.lastDeliveredDate.split('T')[0] : ''
    });

    this.displayEditModal = true;
  }


saveData() {
  if (this.ShipSpareForm.valid) {
    this.ngxUiLoaderService.start(); 
    
    const formData = this.ShipSpareForm.value;
    
    this.vesselLevelService.updateShipSpareROB(formData).subscribe({
      next: (data: any) => {
        if (data.message === "Ship Spare ROB updated successfully!") {
          this.swal.success('Data has been updated successfully.');
          this.displayEditModal = false; 
          this.applyFilter();          
        } 
        else {
          this.swal.success(data.message || 'Updated successfully.');
          this.displayEditModal = false; 
          this.applyFilter();
        }
        
        this.ngxUiLoaderService.stop();
      },
      error: (error: any) => {
        console.error("Error updating data:", error);
        
        const errorMsg = error?.error?.message || 'Failed to update data. Please try again.';
        
        this.swal.info(errorMsg); 
        
        this.ngxUiLoaderService.stop();
      }
    });
  } else {
    this.ShipSpareForm.markAllAsTouched(); 
  }
}


DeleteData() {
    var message = ""
    var title = "";
    message = "Archived successfully.";
    title = "you want to archive data."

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
    message = "Un-archived successfully.";
    title = "you want to un-archive data."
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
     VesselName:item.vesselName, SpareName: item.spareName, Rob: item.rob, QuantityOrder: item.quantityOrder,
       LastDeliveredQuantity: item.lastDeliveredQuantity, LastDeliveredDate: item.lastDeliveredDate 
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Ship Spare', 'Ship Spare');
  }

 onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData(this.flag);
    }
  }
   onChangePage(event: PaginatorState) {
      this.first = event.first ?? 0;
    }
  
  
    loadDataShipSpare(value: number) {
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(value);
    }

}
