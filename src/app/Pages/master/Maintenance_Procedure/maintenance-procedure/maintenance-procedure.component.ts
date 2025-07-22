import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, registerNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
declare let Swal, $: any;
@Component({
  selector: 'app-maintenance-procedure',
  templateUrl: './maintenance-procedure.component.html',
  styleUrls: ['./maintenance-procedure.component.css'],
  providers: [DialogService]
})
export class MaintenanceProcedureComponent implements OnInit{
  maintenanceProcedureForm: FormGroup; flag; pkey: number = 0;
  dataSource:any[];searchForm: FormGroup;rights:RightsModel;
  page: number = 1;selection:any[];
  procedureId:any; Id: any;
  PageTotal: any;pageNumber: number = 0;
  rows: number = 200;
  first: number = 0;
  constructor(private fb: FormBuilder,private router:Router,public dialog: DialogService,private userManagementService: UserManagementService,
    private exportExcelService: ExportExcelService,
    private unitmasterService: UnitmasterService, private swal: SwalToastService,private route: ActivatedRoute,) { }
    ngOnDestroy() {
      $('#maintenanceProcedure').removeClass('active');
    }
    ngOnInit(): void {
      $('#maintenanceProcedure').addClass('active');
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
      // $('#listShipPms').addClass('active');
      this.procedureId =atob(this.route.snapshot.paramMap.get('id')!);
      this.Id=atob(this.route.snapshot.paramMap.get('id')!);
      
      this.maintenanceProcedureForm = this.fb.group({
        procedureId: [0],
        procedureType: ['', [Validators.required]],
        procedure: ['', [Validators.required]],
        procedureCode: ['', [Validators.required]],
        description: ['']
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
    get sfm() { return this.searchForm.controls };
    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,registerNavEnum.maintenanceProcedure).subscribe((response)=>{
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
      this.selection=[];

      if (this.Id!='0') {    
      
        this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchData') as string));
        this.pageNumber = this.sfm.pageNumber.value;
        this.rows = this.sfm.pageSize.value;   
        this.Id='0';
      }
      else{
        this.sfm.pageNumber.setValue(this.pageNumber);
        this.sfm.pageSize.setValue(this.rows);
      }      
      this.sfm.excel.setValue('False');
      localStorage.setItem('searchData', JSON.stringify(this.searchForm.getRawValue()))
      this.unitmasterService.getMaintenanceProceduress(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;
          if (response.total == 0) {
          this.first = -1;
        }
        });
    }
    Updatedata(id) {
      (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.add("show");
      this.unitmasterService.getMaintenanceProcedureById(id)
        .subscribe((response) => {
          if (response.status) {
            this.maintenanceProcedureForm.patchValue(response.data);
            this.pkey = response.data.procedureId;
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
            this.unitmasterService.archiveMaintenanceProcedure(numSelected).subscribe(result => {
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
            this.unitmasterService.UnArchiveMaintenanceProcedure(numSelected).subscribe(result => {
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
    //  this.page = 1; 
      this.pageNumber = 0;
      this.first = 0;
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
    this.unitmasterService.getMaintenanceProceduress(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.procedureId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Safety Maintenance Procedure', 'Safety Maintenance Procedure');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.procedureId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else
      data = [{ procedure: '', procedureCode:'',procedureType:'',	description:''
    }];
    this.exportExcelService.LoadSheet(data, 'MaintenanceProcedureLoadSheet', 'Maintenance Procedure Load Sheet',3);
  }
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import Maintenance Procedure Master Data",tablename:"tblMaintenanceProcedure",columname:"procedure"},
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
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
getLink(Id)
{
  return `${btoa(Id)}`; 
}

//#region Pagination 22.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }
  

  loadDataMaintenanceProToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }
}
