import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { DialogService } from 'primeng/dynamicdialog';
import { administrationNavEnum,moduleEnum } from 'src/app/Pages/Shared/rights-enum';
declare let Swal, $: any;

@Component({
  selector: 'app-vessel-activity-history',
  templateUrl: './vessel-activity-history.component.html',
  styleUrls: ['./vessel-activity-history.component.css'],
  providers: [DialogService]
})
export class VesselActivityHistoryComponent {
departmentForm: FormGroup; flag;pkey:any=0; searchForm: FormGroup;
  dataSource:any[];page: number = 1;selection:any[];
  departments:any; PageTotal: number;status: number = 0;
  rights:RightsModel;pageNumber: number = 0; selectedIndex: number; 
  rows: number = 20;

  constructor( private fb: FormBuilder,public dialog: DialogService,
    private exportExcelService: ExportExcelService,
     private userManagementService: UserManagementService, 
     private router: Router,private swal: SwalToastService) { }

     ngOnInit(): void {
      this.selectedIndex=0;
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });
      this.loadRights();
      this.loadData(0);  
    }
    get fm() { return this.departmentForm.controls }; 
    get sfm() { return this.searchForm.controls };

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.department).subscribe((response)=>{
  if(response.status){
  this.rights=response.data;
  }else{
    this.rights=new RightsModel(); 
    this.rights.addRight=this.rights.ammendRight=this.rights.deleteRight=this.rights.importRight=this.rights.viewRight=false;
  }
  if(!this.rights.viewRight){
    alert('you have no view right')
    this.router.navigate(['welcome']);
  }
      },(error)=>{
  console.log(error);
      })
    }
  
    loadData(status: number) {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('False');
      this.userManagementService.getvesselActivityHistory(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          console.log(response.data);
          
          this.departments=response.data;       
          this.dataSource = response.data;
          this.PageTotal = response.total;
        });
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
            this.userManagementService.archiveVesselActivityHistory(numSelected).subscribe(result => {
              this.selection=[];
              this.swal.success(message);
              this.loadData(this.flag);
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
            this.userManagementService.unArchiveVesselActivityHistory(numSelected).subscribe(result => {
              this.selection=[];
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
      this.page = 1; this.pageNumber = 0;
      this.loadData(this.flag);
    }
    clearSearchInput(){
      this.sfm.keyword.setValue('');
      this.applyFilter()
   }

   
  clear() {
    this.pkey=0;
    this.departmentForm.reset();
    this.departmentForm.controls.departmentId.setValue(0);
    this.departmentForm.controls.parentDepartmentId.setValue('');
    this.departmentForm.controls.siteDepartment.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();
  }

  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.userManagementService.getvesselActivityHistory(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.vesselChangeActivityId,delete item.changedBy,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Vessel Activity History', 'Vessel Activity History');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.departmentId,delete item.parentDepartmentId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else {
      data = [{ departmentName: '', siteDepartment:'',parentDepartment:''    }];
    }
    this.exportExcelService.LoadSheet(data, 'Vessel Activity History', 'Vessel Activity History',2);
  }

  //Open Modal Pop-up to Importdata
  
  close() {
    this.departmentForm.reset();
    this.departmentForm.controls.departmentId.setValue(0);
    this.departmentForm.controls.parentDepartmentId.setValue('');
    this.departmentForm.controls.siteDepartment.setValue('');
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.loadData(this.flag);
    }
}
}
