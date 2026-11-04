import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { Router } from '@angular/router';
import { UserManagementService } from 'src/app/services/user-management.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { moduleEnum, registerNavEnum } from '../../Shared/rights-enum';
import { Keys } from '../../Shared/localKeys';
import { DialogModule } from 'primeng/dialog';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { DialogService } from 'primeng/dynamicdialog';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { finalize } from 'rxjs';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';
declare let Swal, PerfectScrollbar: any; declare let $: any;
@Component({
  selector: 'app-attachment-type',
  templateUrl: './attachment-type.component.html',
  styleUrls: ['./attachment-type.component.css'],
  providers: [DialogService]
})
export class AttachmentTypeComponent extends PaginatedListBase implements OnInit {
  readonly NoWhitespaceRegExp: RegExp = new RegExp("\\S");
  attachmentTypeForm: FormGroup; pkey: number = 0;
  dataSource: any[];
  rights: RightsModel; searchForm: FormGroup;
  deletetooltip: any; page: number = 1;
  @ViewChild('searchInput') searchInput: ElementRef;
  selection: any[];
  selectedIndex: any;
  // PageTotal: number; first: number = 0; rows: number = 200; pageNumber: number = 0; flag;

  constructor(private fb: FormBuilder,
    private typemasterService: TypemasterService, private swal: SwalToastService, public dialog: DialogService,
    private exportExcelService: ExportExcelService, private router: Router, private userManagementService: UserManagementService, private loader: NgxUiLoaderService,
   private centralAuditLogService: CentralAuditLogService) { super(); }
  ngOnDestroy() {
    $('#jobType').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#jobType').addClass('active');
    }, 500)
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });
    this.attachmentTypeForm = this.fb.group({
      attachmentTypeId: [0],
      attachmentTypeName: ['', [Validators.required]],
      module: ['']
    });
    this.loadRights();
    this.loadData(0);
  }
  get fm() { return this.attachmentTypeForm.controls };
  get sfm() { return this.searchForm.controls };


  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, registerNavEnum.attachmentType).subscribe((response) => {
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

  loadData(status: number) {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.loader.start();
    this.typemasterService.getAttachmentTypess(this.searchForm.value)
    .pipe(
      finalize(() => this.loader.stop())
    )
       .subscribe({
      next: (response) => {
        this.flag = status;
        this.dataSource = response.data;
        // this.dataSource.paginator = this.paginator;
        this.PageTotal = response.total;
        this.clear();
        if (response.total == 0) {
          this.first = 0;
          // this.first = -1;
        }
        (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      },
      error: () => {
        this.dataSource = [];
        this.PageTotal = 0;
      }
    });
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

  onSubmit(form: any) {
    this.loader.start();
    this.fm.module.setValue('PMS');
    this.typemasterService.addAttachmentTypes(form.value)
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
  clear() {
    this.attachmentTypeForm.reset();
    this.attachmentTypeForm.controls.attachmentTypeId.setValue(0);
    (document.getElementById('abc') as HTMLElement).focus();
  }
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import Attachment Type Master", tablename: "tblAttachmentType", columname: "AttachmentTypeName" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }
  close() {
    this.attachmentTypeForm.reset();
    this.attachmentTypeForm.controls.attachmentTypeId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  Updatedata(id) {
    this.selectedIndex = id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.typemasterService.getAttachmentTypeById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.attachmentTypeForm.patchValue(response.data);
          this.pkey = response.data.attachmentTypeId;

        }
      },
        (error) => {

        });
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
          this.typemasterService.UnarchiveAttachmentType(numSelected).subscribe(result => {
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
          this.typemasterService.archiveAttachmentType(numSelected).subscribe(result => {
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
    // this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
    // this.onPageChange(event);
  }

  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.typemasterService.getAttachmentTypess(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.attachmentTypeId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Attachment Type', 'Attachment Type');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.attachmentTypeId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else
      data = [{ AttachmentTypeName: '' }];
    this.exportExcelService.LoadSheet(data, 'AttachmentTypeLoadSheet', 'Attachment Type Load Sheet', 1);
  }


  //#region Pagination 

  // onChangePage(event: PaginatorState) {
  //   this.first = event.first ?? 0;
  // }


  loadDataAttachmentToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }

   openHistoryPopup(row: any) {
    const tableName = 'tblAttachmentType'; 
    const pk = row.attachmentTypeId.toString();
  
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
