import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { administrationNavEnum, moduleEnum } from '../../Shared/rights-enum';
declare let Swal,$: any;
@Component({
  selector: 'app-function-classifiers',
  templateUrl: './function-classifiers.component.html',
  styleUrls: ['./function-classifiers.component.css'],
  providers: [DialogService]
})
export class FunctionClassifiersComponent implements OnInit {
  functionClassifrm: FormGroup; flag;pkey : number=0;  modalTitle: string; tablename: string;
  dataSource:any[]; searchForm: FormGroup;rights:RightsModel;PageTotal: number;page: number = 1;
  selection:any[];pageNumber: number = 0;
  rows: number = 20;selectedIndex: number; 
 
  constructor(private fb: FormBuilder,
    private unitmasterService: UnitmasterService, private exportExcelService: ExportExcelService,private swal: SwalToastService,public dialog: DialogService,
    private router: Router, private userManagementService: UserManagementService) { }
    ngOnDestroy() {
      $('#location').removeClass('active');
    }
    ngOnInit(): void {
      this.selectedIndex=0;
      $('#location').addClass('active');
      this.functionClassifrm = this.fb.group({
        functionClassifierId :[0],
        functionDescription: ['', [Validators.required]],
        functionCode: ['', [Validators.required]]
      });
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });
      this.loadRights();
      this.loaddata(0);
    }
    get fm() { return this.functionClassifrm.controls };
    get sfm() { return this.searchForm.controls };

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.functionClassifier).subscribe((response)=>{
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
  
    loaddata(status: number){
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
      this.unitmasterService.GetFunctionClassifiers(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
      });
    }
  
    onSubmit(form: any){  
      this.unitmasterService.addFunctionClassifier(form.value)
      .subscribe(data => {
        
       if(data.message =="data added")
       {
        this.swal.success('Added successfully.');
        this.clear();
       this.loaddata(0);
       }
       else if(data.message == "updated")
       {
        this.swal.success('Data has been updated successfully.');
        this.clear();
        this.loaddata(0);
       }
       else if(data.message == "duplicate")
       {      
        this.swal.info('Data already exist. Please enter new data');
        this.loaddata(0);
       }
       else if(data.message == "not found")
       {     
        this.swal.info('Data exist not exist');
        this.loaddata(0);
       }
       else{
  
       }     
      });
    }
    resetform(){
      this.functionClassifrm.reset();
      this.fm.functionClassifierId.setValue(0);
    }
    openModal() {   
      const dialogRef = this.dialog.open(ImportDataComponent, {
        width: '500px',
        header: "Import FunctionClassifier Data",data:{modalTitle:"",tablename:"tblFunctionClassifiers",columname:"FunctionDescription",columname1:"FunctionCode"},
      });
      dialogRef.onClose.subscribe(result => {
        if (result === 'success') {
          this.loaddata(this.flag)
        }
      });
    }
  
    OnDelete(id)
    {
      if (confirm('Are you sure to change status of this record ?') === true) {
        this.unitmasterService.DeleteFunctionClassifier(id).subscribe(x => {
          this.unitmasterService.getFunctionClassifierbyid(0);
          this.loaddata(this.flag);
        });
      }
    }
  
    Updatedata(id)
    {
      this.selectedIndex=id;
      (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse"); 
      (document.getElementById('collapse1') as HTMLElement).classList.add("show"); 
      this.unitmasterService.getFunctionClassifierbyid(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0  }, "fast");
          this.functionClassifrm.patchValue(response.data);
          this.pkey = response.data.functionClassifierId;
        }
      },
        (error) => {
      
        }); 
    }
    DeleteData() {  
      var message=""
      var title="";
      
  // if(this.flag==1)
  // {
  // message="Un-archived successfully.";
  // title="you want to un-archive data."
  // }
  // else
  // {
    message="Archived successfully.";
    title="you want to archive data."
  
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
        }).then((result)=>{
          if (result.value){
            this.unitmasterService.deleteFunctionClassifierData(numSelected).subscribe(result => {     
              this.selection=[];            
                this.loaddata(this.flag);  
                this.swal.success(message);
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
          this.unitmasterService.UnDeleteFunctionClassifierData(numSelected).subscribe(result => { 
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
  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loaddata(this.flag);
  }
  clearSearchInput(){
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  clear()
  {
    this.functionClassifrm.reset();
    this.functionClassifrm.controls.functionClassifierId.setValue(0);
    (document.getElementById('abc') as HTMLElement).focus();
  }
  close()
{    
  this.functionClassifrm.reset();
  this.functionClassifrm.controls.functionClassifierId.setValue(0);
  (document.getElementById('collapse1') as HTMLElement).classList.add("collapse"); 
  (document.getElementById('collapse1') as HTMLElement).classList.remove("show");     
}

generateExcel() {
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows);
  this.sfm.excel.setValue('True');
    this.unitmasterService.GetFunctionClassifiers(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
}
exportAsXLSX(data: any[]): void {
  data.forEach((item)=>{     
    delete item.functionClassifierId,
    delete item.recDate,delete item.isDeleted,delete item.modifiedBy, delete item.modifiedDate,delete item.createdBy
  })
  this.exportExcelService.exportAsExcelFile(data, 'FunctionClassifiers','FunctionClassifiers Master');
}

exportLoadSheet() {
  var data;
  const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
  if (numSelected.length > 0) {
    data = numSelected;
    data.forEach((item) => {
      delete item.functionClassifierId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
  }
  else
    data = [{ functionDescription: '', functionCode: '' }];
  this.exportExcelService.LoadSheet(data, 'FunctionDescriptionLoadSheet', 'functionDescription Load Sheet',2);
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
}
