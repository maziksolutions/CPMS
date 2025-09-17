import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { administrationNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
declare let Swal, $: any;

@Component({
  selector: 'app-useractivelog',
  templateUrl: './useractivelog.component.html',
  styleUrls: ['./useractivelog.component.css']
})
export class UseractivelogComponent 
{
  departmentForm: FormGroup; flag;pkey:any=0; searchForm: FormGroup;
  dataSource:any[];
  dataSource2:any[]
  page: number = 1;selection:any[];
  departments:any; PageTotal: number;status: number = 0;
  rights:RightsModel;pageNumber: number = 0; selectedIndex: number; 
  rows: number = 20;
  UserSpendingTime:any;
  PageTotal2: any;
  flag2;
  users:any[];
  constructor( private fb: FormBuilder,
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
        excel: [''],
        userId:[0]
      });
      this.loadRights();
      this.loadData(0);  
      this.loadData2(0)
      this.loadUser()
    }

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
  


    loadUser(){
      this.userManagementService.getUser(0)
      .subscribe((response) => {
        if (response.status) {
          this.users = response.data; 
        } 
      });
    }


    loadData(status: number) {
      this.selection=[];
      this.sfm.pageNumber.setValue(this.pageNumber );
      this.sfm.pageSize.setValue(this.rows );
      this.sfm.excel.setValue('False');
      this.userManagementService.getActiveRecord(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.data.length;     
  
        });
    }


    loadData2(status: number) {
      this.selection=[];
      this.sfm.pageNumber.setValue(this.pageNumber );
      this.sfm.pageSize.setValue(this.rows );
      this.sfm.excel.setValue('False');
      this.userManagementService.getActiveRecord2(this.searchForm.value)
        .subscribe(response => {
          this.flag2 = status;
          this.dataSource2 = response.data;
          this.PageTotal2 = response.total;    
  
        });
    }


    applyFilter() {
      this.page = 1; this.pageNumber = 0;
      this.loadData2(this.flag2);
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


  onPageChange2(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.loadData2(this.flag2);
    }
}


clearSearchInput(){
  this.sfm.keyword.setValue('');
  this.sfm.userId.setValue(0);
  this.applyFilter();
}

//Convert Minutes to Hours & minutes
getFormattedTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

}
