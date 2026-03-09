import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import * as moment from 'moment';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, pmsStepEnum } from 'src/app/Pages/Shared/rights-enum';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
declare let Swal,$: any;
@Component({
  selector: 'app-pms-template',
  templateUrl: './pms-template.component.html',
  styleUrls: ['./pms-template.component.css'],
  providers: [DialogService]
})
export class PmsTemplateComponent implements OnInit{
  pmsTemplateForm: FormGroup; flag; pkey: number = 0;
  dataSource:any[];userData:any[]; searchForm: FormGroup;page: number = 1;
  Id: any;TemplateId:any;
  rights:RightsModel; PageTotal: number;
  selection:any[];pageNumber: number = 0;
  rows: number = 200;
  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService, private swal: SwalToastService,private userManagementService: UserManagementService,public dialog: DialogService,
    private router: Router, private pmsHierarchyService: PMSHierarchyService,private route: ActivatedRoute,) { }

    ngOnInit(): void {

      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
      this.TemplateId =atob(this.route.snapshot.paramMap.get('id')!);
      this.Id =atob(this.route.snapshot.paramMap.get('id')!);
  
  
      this.pmsTemplateForm = this.fb.group({
        templateId: [0],
        templateCode: ['', [Validators.required]],
        templateName:['', [Validators.required]]
      });
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });
      this.loadData(0);
      this.loadRights();
      this.loadUser();
    }
    get fm() { return this.pmsTemplateForm.controls };
    get sfm() { return this.searchForm.controls };

    loadUser(){
      this.userManagementService.getLineManagers(0)
      .subscribe(response => {
       // console.log(response.data)
        this.userData = response.data;
      });
    }
    getUserName(userId){
      var UserName =  this.userData.filter(x=>x.userId==userId);
      return UserName[0]?.firstName+' '+UserName[0]?.lastName;
      }
    loadData(status: number) {
      this.selection=[];
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('False');
      this.pmsHierarchyService.getTemplateLists(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;
        });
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
    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsStepEnum.pmsTemplate).subscribe((response)=>{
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
            this.pmsHierarchyService.deletePMSTemplate(numSelected).subscribe(result => {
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
            this.pmsHierarchyService.UnarchivePMSTemplate(numSelected).subscribe(result => {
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
     Updatedata(id) {
      this.pmsHierarchyService.getTemplateById(id)
        .subscribe((response) => {
          if (response.status) {
            this.pmsTemplateForm.patchValue(response.data);
            this.pkey = response.data.templateId;
  
          }
        },
          (error) => {
  
          });
    }

    applyFilter() {
      this.page = 1; this.pageNumber = 0;
      this.loadData(this.flag);
    }
    clearSearchInput(){
      this.sfm.keyword.setValue('');
      this.applyFilter()
   }
   generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.pmsHierarchyService.getTemplateLists(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }

  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      TemplateName: item.templateName, TemplateCode: item.templateCode, CreatedDate: moment(item.recDate).format("DD-MMM-YYYY"), CreatedBy: this.getUserName(item.createdBy),

    }));
    // data.forEach((item) => {
    //   delete item.templateId,
    //    delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    this.exportExcelService.exportAsExcelFile(data, 'PMS Hierarchy', 'PMS Hierarchy');
  }


  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.templateId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else {
      data = [{templateCode : '',templateName : '' }];
    }
    this.exportExcelService.LoadSheet(data, 'PMSTemplateLoadSheet', 'PMSTemplate Load Sheet',2);
  }
  
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: "Import PMSTemplate",data:{modalTitle:"",tablename:"tblPMSTemplate",columname:"templateCode"},
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }

  close() {
    this.pmsTemplateForm.reset();
    this.pmsTemplateForm.controls.templateId.setValue(0);
  }

  clear() {
    this.pmsTemplateForm.reset();
    this.pmsTemplateForm.controls.templateId.setValue(0);
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }
}
