import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, pmsStepEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
declare let Swal,$: any;
@Component({
  selector: 'app-jsa',
  templateUrl: './jsa.component.html',
  styleUrls: ['./jsa.component.css'],
  
})
export class JSAComponent implements OnInit{
  jsaForm: FormGroup; flag; pkey: number = 0;
  displayedColumns: string[] = ['checkbox','sNo','question','options','answer'];
  dataSource:any[];PageTotal: number;rights:RightsModel; searchForm: FormGroup;
  selection:any[];page: number = 1;
  pageNumber: number = 0;selectedIndex: number; 
  rows: number = 200;

    first: number = 0;

  constructor(private fb: FormBuilder,
    private swal: SwalToastService,private exportExcelService: ExportExcelService,private router:Router, private userManagementService: UserManagementService, private hierarchyService: PMSHierarchyService, private loader: NgxUiLoaderService,) { }

    ngOnInit(): void {
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
      this.selectedIndex=0;
  
      this.jsaForm = this.fb.group({
        jsaId: [0],
        serialNumber: ['', [Validators.required]],
        question: ['', [Validators.required]],
        options: ['', [Validators.required]],
        answer: ['', [Validators.required]],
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
    }
    get fm() { return this.jsaForm.controls };
    get sfm() { return this.searchForm.controls };

    loadData(status: number) {
      this.selection=[];
      // if (status == 1) {
      //   this.deletetooltip ='UnArchive';
      //   if ((document.querySelector('.fa-trash') as HTMLElement) != null) {
      //     (document.querySelector('.fa-trash') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
      //     (document.querySelector('.fa-trash') as HTMLElement).classList.remove("fa-trash", "text-danger");
      //   }
      // }
      // else {
      //   this.deletetooltip='Archive';
      //   if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
      //     (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
      //     (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
      //   }
      // }
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('False');
      this.hierarchyService.getJSAss(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          // this.dataSource.paginator = this.paginator;
          this.PageTotal = response.total;
          this.clear();
        if (response.total == 0) {
          this.first = -1;
        }
            (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
        });
    }
    Updatedata(id) {
      this.selectedIndex=id;
      (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.add("show");
      this.hierarchyService.getJSAById(id)
        .subscribe((response) => {
          if (response.status) {
            $("html, body").animate({ scrollTop: 0  }, "fast");
            this.jsaForm.patchValue(response.data);
            this.pkey = response.data.jsaId;
  
          }
        },
          (error) => {
  
          });
    }
    clearSearchInput() {
      this.sfm.keyword.setValue('');
      this.applyFilter()
    }
    onSubmit(form: any) {
      this.loader.start();
      this.hierarchyService.addJSA(form.value)
        .subscribe(data => {
         
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.loader.stop();
            this.clear();
            this.loadData(0);
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.loader.stop();
            this.clear();
            this.loadData(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loader.stop();
            this.loadData(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loader.stop();
            this.loadData(0);
          }
          // else if (data.message == "AllReadyData") {
          //   this.swal.info(' Please archive previous postpone configuration before adding new..');
          //  // this.loadData(0);
          // }
          else {

            (error) => {
        //  this.loader.stop();
        }
  
          }
        });
        this.loader.stop();
    }
  
    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsStepEnum.jSAmaster).subscribe((response)=>{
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

    applyFilter() {
      //this.page = 1; 
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(this.flag);
    }
    clear() {
      this.jsaForm.reset();
      this.jsaForm.controls.jsaId.setValue(0);
      this.jsaForm.controls.options.setValue('');
      this.jsaForm.controls.answer.setValue('');
      (document.getElementById('abc') as HTMLElement).focus();
    }
    close() {
      this.jsaForm.reset();
      this.jsaForm.controls.jsaId.setValue(0);
      this.jsaForm.controls.options.setValue('');
      this.jsaForm.controls.answer.setValue('');
      (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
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
            this.hierarchyService.archiveJSA(numSelected).subscribe(result => {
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
      // const numSelected = this.selection.selected;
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
            this.hierarchyService.UnArchiveJSA(numSelected).subscribe(result => {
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
    generateExcel() {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('True');
      this.hierarchyService.getJSAss(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
        this.swal.info('No data to Export');
      else
      this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
      });
    }
    exportAsXLSX(data: any[]): void {
      data.forEach((item) => {
        delete item.jsaId, delete item.serialNumber,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
      this.exportExcelService.exportAsExcelFile(data, 'JSA Master', 'JSA Master');
    }
  
    exportLoadSheet() {
      var data;
      const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
      if (numSelected.length > 0) {
        data = numSelected;
        data.forEach((item) => {
          delete item.jsaId,
            delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
        })
      }
      else
        data = [{ AttachmentTypeName: '' }];
      this.exportExcelService.LoadSheet(data, 'JSALoadSheet', 'JSA Load Sheet',1);
    }
    // openModal() {
    //   const dialogRef = this.dialog.open(ImportDataComponent, {
    //     width: '500px',
    //     header: "Import JSA Master",data:{modalTitle:"",tablename:"tblJSAMaster",columname:"question"},
    //   });
    //   dialogRef.afterClosed().subscribe(result => {
    //     if (result === 'success') {
    //       this.loadData(this.flag);
    //     }
    //   });
    // }
    onPageChange(event: any) {
      if (event == undefined) {
  
      }
      else {
      this.rows =  event.rows;
      this.pageNumber =  event.page;
      this.loadData(this.flag);
      }
  }

  //#region Pagination 23.07.2025

   onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }  

  loadDataJSAToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }
}
