import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Router } from '@angular/router';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Keys } from '../../Shared/localKeys';
import { configurationEnum, moduleEnum, registerNavEnum } from '../../Shared/rights-enum';
import { DialogService } from 'primeng/dynamicdialog';
declare let Swal, PerfectScrollbar: any; declare let $: any;
import { NgxUiLoaderService } from 'ngx-ui-loader';
import {  PaginatorState } from 'primeng/paginator';

@Component({
  selector: 'app-completion-remarks',
  templateUrl: './completion-remarks.component.html',
  styleUrls: ['./completion-remarks.component.css'],
  providers: [DialogService]
  // standalone: true,
  // imports: [ReactiveFormsModule,TableModule,CommonModule,PaginatorModule,TooltipModule,CompletionRemarksMenuComponent],
})
export class CompletionRemarksComponent {
 completionRemarksForm: FormGroup; flag; pkey: number = 0; pageNumber: number = 0;
    dataSource: any[]; @ViewChild('searchInput') searchInput: ElementRef;
    selection: any[]; rights: RightsModel; searchForm: FormGroup; deletetooltip: any; page: number = 1;
    selectedIndex: any; rows: number = 200;
    PageTotal: any;
    first: number = 0;
  
    constructor(private fb: FormBuilder,
      private exportExcelService: ExportExcelService,
      private unitmasterService: UnitmasterService, private swal: SwalToastService, public dialog: DialogService,
      private router: Router, private userManagementService: UserManagementService, private loader: NgxUiLoaderService) { }
    ngOnDestroy() {
      $('#completionRemarks').removeClass('active');
    }
    ngAfterViewInit() {
      setTimeout(() => {
        $('#completionRemarks').addClass('active');
      }, 500)
    }
   
    ngOnInit(): void {
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined) {
        this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
  
      this.completionRemarksForm = this.fb.group({
        id: [0],
        remarkID: ['', [Validators.required]],
        componentGroup: ['', [Validators.required]],
        applicableComponents: ['', [Validators.required]],  
        applicableJobs: ['', [Validators.required]],
        applicableCauses: ['', [Validators.required]],
        simpleRemark: ['', [Validators.required]],
        standardRemark: ['', [Validators.required]],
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
    get fm() { return this.completionRemarksForm.controls };
    get sfm() { return this.searchForm.controls };
    loadRights() {
      this.userManagementService.checkAccessRight(moduleEnum.PMS, configurationEnum.completionRemarks).subscribe((response) => {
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
    onPageChange(event: any) {
      if (event == undefined) {
  
      }
      else {
        this.rows = event.rows;
        this.pageNumber = event.page;
        this.loadData(this.flag);
      }
    }
    loadData(status: number) {
      this.selection = [];
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('False');
      this.unitmasterService.getCompletionRemarks(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          
          this.PageTotal = response.total;
          this.clear();
          if (response.total == 0) {
            this.first = -1;
          }
          (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
        });
    }
    onSubmit(form: any) {
      this.loader.start();
      this.unitmasterService.addCompletionRemarks(form.value)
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
          else {
            (error) => {
              //  this.loader.stop();
            }
          }
        });
      this.loader.stop();
    }
    Updatedata(id) {
      this.selectedIndex = id;
      (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.add("show");
      this.unitmasterService.getCompletionRemarksById(id)
        .subscribe((response) => {
          if (response.status) {
            $("html, body").animate({ scrollTop: 0 }, "fast");
            this.completionRemarksForm.patchValue(response.data);
           
            this.pkey = response.data.id;
  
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
            this.unitmasterService.archiveCompletionRemarks(numSelected).subscribe(result => {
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
            this.unitmasterService.UnarchiveCompletionRemarks(numSelected).subscribe(result => {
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
      //  this.page = 1; 
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(this.flag);
      //this.pageChanged(this.pageEvent);
    }
    clearSearchInput() {
      this.sfm.keyword.setValue('');
      this.applyFilter()
    }
    clear() {
      this.completionRemarksForm.reset();
      this.completionRemarksForm.controls.id.setValue(0);
      (document.getElementById('abc') as HTMLElement).focus();
    }
    generateExcel() {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('True');
      this.unitmasterService.getCompletionRemarks(this.searchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
        });
    }
    exportAsXLSX(data: any[]): void {
      data.forEach((item) => {
        delete item.id,delete item.isActive,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
      this.exportExcelService.exportAsExcelFile(data, 'Completions Remarks', 'Completions Remarks');
    }
    exportLoadSheet() {
      var data;
      const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
      if (numSelected.length > 0) {
        data = numSelected;
        data.forEach((item) => {
          delete item.id,
            delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
        })
      }
      else
        data = [{ keywordPattern: '' }];
      this.exportExcelService.LoadSheet(data, 'Classification Rules', 'Classification Rules', 1);
    }
    close() {
      this.completionRemarksForm.reset();
      this.completionRemarksForm.controls.id.setValue(0);
      (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
    }
    
  
    onChangePage(event: PaginatorState) {
      this.first = event.first ?? 0;
    }
  
  
    loadClassificationRulesStatus(value: number) {
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(value);
    }
}
