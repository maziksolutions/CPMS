import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { administrationNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
declare let Swal, $: any;
@Component({
  selector: 'app-position',
  templateUrl: './position.component.html',
  styleUrls: ['./position.component.css'],
  providers: [DialogService]
})
export class PositionComponent implements OnInit{
  positionForm: FormGroup; flag; pkey: number = 0;searchForm: FormGroup;
  dataSource:any[];page: number = 1; rights:RightsModel;  PageTotal: number;
  selection:any[];pageNumber: number = 0;
  rows: number = 20;selectedIndex: number;
  constructor( private fb: FormBuilder,public dialog: DialogService,
    private exportExcelService: ExportExcelService,
     private userManagementService: UserManagementService, 
    private swal: SwalToastService,private router: Router,) { }
    ngOnInit(): void {
      this.selectedIndex=0;
      this.positionForm = this.fb.group({
        userPositionId: [0],
        positionName: ['', [Validators.required]],
        managementLevel: ['0', [Validators.required]],
        siteRole: ['', [Validators.required]],
      });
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
    get fm() { return this.positionForm.controls };
    get sfm() { return this.searchForm.controls };

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.position).subscribe((response)=>{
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
      this.userManagementService.getUserPostionss(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;
        });
    }
    onSubmit(form: any) {
      this.userManagementService.addUserPosition(form.value)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.clear();
            this.loadData(0);
          }
  
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.clear();
            this.loadData(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loadData(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loadData(0);
          }
          else {
  
          }
          
        });
    }
  
  
    Updatedata(id) {
      this.selectedIndex=id;
      (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.add("show");
      this.userManagementService.getUserPostionId(id)
        .subscribe((response) => {
          if (response.status) {
            $("html, body").animate({ scrollTop: 0  }, "fast");
            this.positionForm.patchValue(response.data);
            this.pkey = response.data.userPositionId;
  
          }
        },
          (error) => {
  
          });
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
            this.userManagementService.archiveUserPostion(numSelected).subscribe(result => {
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
            this.userManagementService.UnArchiveUserPostion(numSelected).subscribe(result => {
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
    this.positionForm.reset();
    this.positionForm.controls.userPositionId.setValue(0);
    this.positionForm.controls.managementLevel.setValue(0);
    this.positionForm.controls.siteRole.setValue('');
  }


  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.userManagementService.getUserPostionss(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }

  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.userPositionId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'User Position', 'User Position');
  }


  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.userPositionId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else {
      data = [{ positionName: '',managementLevel:'',siteRole:'' }];
    }
    this.exportExcelService.LoadSheet(data, 'UserPositionLoadSheet', 'User Position Load Sheet',1);
  }


  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: "Import User Position",data:{modalTitle:"",tablename:"tblUserPosition",columncheck:"Type1",columname:"positionName"},
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }

  close() {
    this.positionForm.reset();
    this.positionForm.controls.userPositionId.setValue(0);
    this.positionForm.controls.managementLevel.setValue(0);
    this.positionForm.controls.siteRole.setValue('');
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
