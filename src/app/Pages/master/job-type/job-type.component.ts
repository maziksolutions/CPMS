import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Router } from '@angular/router';
import { UserManagementService } from 'src/app/services/user-management.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, registerNavEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { DialogService } from 'primeng/dynamicdialog';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { finalize } from 'rxjs';
import { PageChangeEvent } from '../../common/pagination/table-paginator/table-paginator.component';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';

declare let Swal, $, PerfectScrollbar: any;
@Component({
  selector: 'app-job-type',
  templateUrl: './job-type.component.html',
  styleUrls: ['./job-type.component.css'],
  providers: [DialogService]
})

export class JobTypeComponent extends PaginatedListBase implements OnInit {
  @ViewChild('searchInput') searchInput: ElementRef;
  jobtypeForm: FormGroup; pkey: number = 0; searchForm: FormGroup;
  dataSource: any[]; rights: RightsModel;
  deletetooltip: any; page: number = 1;
  JSAToggle: boolean = false;
  postPoneToggle: boolean = true;
  selectedIndex: number;
 
  // selection = new SelectionModel<any>(true, []);
  selection: any[];

  // first: number = 0; PageTotal: any; rows: number = 200; pageNumber: number = 0; flag;

  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService,
    private unitmasterService: UnitmasterService, public dialog: DialogService, private swal: SwalToastService,
    private router: Router, private userManagementService: UserManagementService,  private loader: NgxUiLoaderService,
    private centralAuditLogService: CentralAuditLogService) { 
      super();
    }

  ngOnDestroy() {
    $('#jobType').removeClass('active');
  }
  ngAfterViewInit() {
    $('#jobType').addClass('active');
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    this.selectedIndex = 0;
    this.postPoneToggle = true;
    this.jobtypeForm = this.fb.group({
      jobTypeId: [0],
      jobType: ['', [Validators.required]],
      jsa: [''],
      isPostpone: ['']
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
    });
    this.loadRights();
    this.loadData(0);
  }

  get fm() { return this.jobtypeForm.controls };
  get sfm() { return this.searchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, registerNavEnum.jobType).subscribe((response) => {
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
  // onPageChange(event: any) {
  //   if (event == undefined) {

  //   }
  //   else {
  //     this.rows = event.rows;
  //     this.pageNumber = event.page;
  //     this.loadData(this.flag);
  //   }
  // }
  onPageChange(event: PageChangeEvent) {
  this.first = event.first;
  this.rows = event.rows;
  this.pageNumber = event.page;
  this.loadData(this.flag);
}
  loadData(status: number) {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.loader.start();
    this.unitmasterService.getJobTypess(this.searchForm.value)
    .pipe(
      finalize(() => this.loader.stop())
    )
      .subscribe({
      next: (response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
        this.clear();
         if (response.total == 0) {
          // this.first = -1;
          this.first = 0;

        }
        (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      },
      error: () => {
        this.dataSource = [];
        this.PageTotal = 0;
      }
    });
}
  onSubmit() {
    this.loader.start();
    const formData = new FormData();
    formData.append('data', JSON.stringify(this.jobtypeForm.value));
    this.unitmasterService.addJobType(formData)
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
    if ((document.getElementById('collapse1') as HTMLElement).classList.contains("collapse")) {
      (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    }

    this.unitmasterService.getJobTypeById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.jobtypeForm.patchValue(response.data);
          this.pkey = response.data.jobTypeId;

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
    // const numSelected = this.selection.selected;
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
          this.unitmasterService.archiveJobType(numSelected).subscribe(result => {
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
          this.unitmasterService.UnarchiveJobType(numSelected).subscribe(result => {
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
    // this.onPageChange(event);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter();
  }
  //  pageChanged(event: PageEvent) {
  //   if (event == undefined) {

  //   }
  //   else {
  //     this.pageSize = event.pageSize;
  //     this.currentPage = event.pageIndex;
  //     this.loadData(0);
  //     // this.dataSource.paginator = this.paginator;
  //   }
  // }
  clear() {
    this.jobtypeForm.reset();
    this.postPoneToggle = true;
    this.jobtypeForm.controls.isPostpone.setValue(true);
    this.jobtypeForm.controls.jobTypeId.setValue(0);
    (document.getElementById('abc') as HTMLElement).focus();
  }
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.unitmasterService.getJobTypess(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.jobTypeId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Maintenance Type', 'Maintenance Type');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.jobTypeId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else {
      data = [{ jobType: '', jsa: '', postpone: '' }];
    }
    this.exportExcelService.LoadSheet(data, 'JobTypeLoadSheet', 'Maintenance Type Load Sheet', 1);
  }

  close() {
    this.jobtypeForm.reset();
    this.jobtypeForm.controls.jobTypeId.setValue(0);
    this.postPoneToggle = true;
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import Maintenance Type Master", tablename: "tblJobType", columname: "JobType" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }


  //#region Pagination

  // onChangePage(event: PaginatorState) {
  //   this.first = event.first ?? 0;
  // }
  

  loadDataJobTypeToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }

    openHistoryPopup(row: any) {
    const tableName = 'tblJobType'; 
    const pk = row.jobTypeId.toString();
  
    this.centralAuditLogService.getRecordHistory(tableName, pk).subscribe((logs: any[]) => {
      if (!logs || logs.length === 0) {
        this.swal.info("No history found for this record."); 
        return;
      }
  
      let totalRelated = 0;
      logs.forEach(log => {
        if (log.relatedRecordsCount > 0) {
          totalRelated += log.relatedRecordsCount;
        }
      });
  
      const groupData = {
        tableName: logs[0].tableName || tableName, 
        primaryKey: pk,
        recordName: logs[0].recordName || pk, 
        latestOperation: logs[0].operation,
        latestUser: logs[0].userName,
        lastChangeDate: logs[0].changedDate,
        totalChanges: logs.length,
        
        totalRelatedCount: totalRelated, 
        
        history: logs 
      };
  
      this.dialog.open(CommonHistoryPopupComponentComponent, {
        showHeader: false,
        width: '90%',
        styleClass: 'outside-scroll-dialog',
        contentStyle: { "overflow": "auto", "padding": "0" },
        baseZIndex: 10000,
        dismissableMask: true,
        data: {
          auditGroupData: groupData 
        }
      });
  
    });
  }

}
