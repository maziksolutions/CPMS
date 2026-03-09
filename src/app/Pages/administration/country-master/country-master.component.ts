import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { administrationNavEnum, moduleEnum } from '../../Shared/rights-enum';
declare let  Swal, $: any;
@Component({
  selector: 'app-country-master',
  templateUrl: './country-master.component.html',
  styleUrls: ['./country-master.component.css'],
  providers: [DialogService]
})
export class CountryMasterComponent implements OnInit{
  countryfrm: FormGroup; flag;pkey : number=0;  modalTitle: string; tablename: string;
  dataSource:any[]; searchForm: FormGroup;rights:RightsModel;page: number = 1;PageTotal: number;
  selection:any[];pageNumber: number = 0;selectedIndex: number;
  rows: number = 20;
  constructor(private fb: FormBuilder,public dialog: DialogService,
    private unitmasterService: UnitmasterService, private exportExcelService: ExportExcelService,private swal: SwalToastService,
    private router: Router, private userManagementService: UserManagementService) { }
    ngOnDestroy() {
      $('#location').removeClass('active');
    }
    ngOnInit(): void {
      this.selectedIndex=0;
      $('#location').addClass('active');
      this.countryfrm = this.fb.group({
        countryId :[0],
        countryName: ['', [Validators.required]],
        countryCode: ['', [Validators.required]]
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
    get fm() { return this.countryfrm.controls };
    get sfm() { return this.searchForm.controls };

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.countryMaster).subscribe((response)=>{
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
      this.unitmasterService.GetCountrys(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
  
      });
    }
  
    onSubmit(form: any){  
      this.unitmasterService.addCountry(form.value)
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
      this.countryfrm.reset();
      this.fm.countryId.setValue(0);
    }
    openModal() {   
      const dialogRef = this.dialog.open(ImportDataComponent, {
        width: '500px',
        header: "Import Country Master Data",data:{modalTitle:"",tablename:"tblCountryMaster",columname:"CountryName",columname1:"CountryCode"},
      });
      dialogRef.onClose.subscribe(result => {
        if (result === 'success') {
          this.loaddata(this.flag);
        }
      });
    }
    OnDelete(id)
    {
      if (confirm('Are you sure to change status of this record ?') === true) {
        this.unitmasterService.DeleteCountry(id).subscribe(x => {
          this.unitmasterService.getCountrybyid(0);
          this.loaddata(this.flag);
        });
      }
    }
    Updatedata(id)
    {
      this.selectedIndex=id;
      (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse"); 
      (document.getElementById('collapse1') as HTMLElement).classList.add("show"); 
      this.unitmasterService.getCountrybyid(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0  }, "fast");
          this.countryfrm.patchValue(response.data);
          this.pkey = response.data.countryId;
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
            this.unitmasterService.deleteCountryData(numSelected).subscribe(result => {     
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
          this.unitmasterService.UnDeleteCountryData(numSelected).subscribe(result => {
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
    this.countryfrm.reset();
    this.countryfrm.controls.countryId.setValue(0);
    (document.getElementById('abc') as HTMLElement).focus();
  }
  close()
  {    
    this.countryfrm.reset();
    this.countryfrm.controls.countryId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse"); 
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");     
  }
  
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
      this.unitmasterService.GetCountrys(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
        this.swal.info('No data to Export');
      else
      this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
      });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item)=>{     
      delete item.countryId,
      delete item.recDate,delete item.isDeleted,delete item.modifiedBy, delete item.modifiedDate,delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Country','Country Master');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.countryId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else
      data = [{ countryName: '', countryCode: '' }];
    this.exportExcelService.LoadSheet(data, 'CountryLoadSheet', 'Country Load Sheet',2);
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
