import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from '../../Models/page-rights';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, registerNavEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import * as moment from 'moment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { finalize } from 'rxjs';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';

declare let Swal, $: any;
@Component({
  selector: 'app-overdue-activity-ratio',
  templateUrl: './overdue-activity-ratio.component.html',
  styleUrls: ['./overdue-activity-ratio.component.css'],
  providers: [DialogService]
})
export class OverdueActivityRatioComponent extends PaginatedListBase {
  readonly NoWhitespaceRegExp: RegExp = new RegExp("\\S");
  overdueActivityRatioForm: FormGroup;  pkey: number = 0;
  dataSource: any[];
  rights: RightsModel; searchForm: FormGroup;
  deletetooltip: any;   page: number = 1;
  @ViewChild('searchInput') searchInput: ElementRef;
  selection: any[];
  selectedIndex: any;
  // PageTotal: number; first: number = 0; flag; pageNumber: number = 0; rows: number = 200;
  constructor(private fb: FormBuilder,
    private shipmasterService: ShipmasterService, private swal: SwalToastService, public dialog: DialogService,
    private exportExcelService: ExportExcelService, private router: Router, private userManagementService: UserManagementService, private loader: NgxUiLoaderService,
    private centralAuditLogService: CentralAuditLogService,) { super(); }
  ngOnDestroy() {
    $('#overdueActivityRatio').removeClass('active');
  }
  ngOnInit(): void {
    $('#overdueActivityRatio').addClass('active');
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
    this.overdueActivityRatioForm = this.fb.group({
      overdueActivityRatioId: [0],
      tmsa: ['', [Validators.required]],
      companyTMSA: ['', [Validators.required]],
      category: ['', [Validators.required]],
      statusType: [''],
      status: [''],
      isActive: [''],
      fromDate: [''],
      toDate: [''],
    });
    this.loadRights();
    this.loadData(0);

  }
  get fm() { return this.overdueActivityRatioForm.controls };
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
    this.shipmasterService
      .getOverdueActivityRatioss(this.searchForm.value)
      .pipe(finalize(() => this.loader.stop()))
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
          (
            document.getElementById('collapse1') as HTMLElement
          ).classList.remove('show');
        },
        error: () => {
          this.dataSource = [];
          this.PageTotal = 0;
        },
      });
  }

  clear() {
    //this.overdueActivityRatioForm.reset();
    this.overdueActivityRatioForm.controls.overdueActivityRatioId.setValue(0);
    this.overdueActivityRatioForm.controls.category.setValue('');
    this.overdueActivityRatioForm.controls.statusType.setValue('');
    this.overdueActivityRatioForm.controls.status.setValue('');
    this.overdueActivityRatioForm.controls.isActive.setValue(false);
    (document.getElementById('abc') as HTMLElement).focus();
  }

  onSubmit(form: any) {
   
    if (this.fm.toDate.value < this.fm.fromDate.value) {
      this.swal.info('Please enter the to date grater than from date.');
      return;
    }
     this.loader.start();
    this.shipmasterService.addOverdueActivityRatio(form.value)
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
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import Overdue Activity Ratio", tablename: "tblOverdueActivityRatio", columname: "TMSA" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }
  close() {
    this.overdueActivityRatioForm.reset();
    this.overdueActivityRatioForm.controls.overdueActivityRatioId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }
  Updatedata(id) {
    this.selectedIndex = id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.shipmasterService.getOverdueActivityRatioById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.overdueActivityRatioForm.patchValue(response.data);
          this.pkey = response.data.overdueActivityRatioId;
          if (response.data.fromDate != null && response.data.fromDate != undefined)
            this.overdueActivityRatioForm.controls.fromDate.setValue(response.data.fromDate.split("T")[0]);
          if (response.data.toDate != null && response.data.toDate != undefined)
            this.overdueActivityRatioForm.controls.toDate.setValue(response.data.toDate.split("T")[0]);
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
          this.shipmasterService.UnarchiveOverdueActivityRatio(numSelected).subscribe(result => {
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
    message = "Archived successfully.";
    title = "you want to archive data."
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
          this.shipmasterService.archiveOverdueActivityRatio(numSelected).subscribe(result => {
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
    //this.page = 1; 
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
    this.shipmasterService.getOverdueActivityRatioss(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {

    data = data.map(item => ({
      TMSA: item.tmsa, companyTMSA: item.companyTMSA, FromDate: moment(new Date(item.fromDate)).format("DD-MMM-YYYY"), ToDate: moment(new Date(item.toDate)).format("DD-MMM-YYYY"),

    }))

    data.forEach((item) => {
      delete item.overdueActivityRatioId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Overdue Activity Ratio', 'Overdue Activity Ratio');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.overdueActivityRatioId, delete item.isActive
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else
      data = [{ tmsa: '' }];
    this.exportExcelService.LoadSheet(data, 'OverdueActivityRatioLoadSheet', 'Overdue Activity Ratio Load Sheet', 1);
  }

  //#region Pagination 22.07.2025

  // onChangePage(event: PaginatorState) {
  //   this.first = event.first ?? 0;
  // }

  //   onPageChange(event: any) {
  //   if (event == undefined) {

  //   }
  //   else {
  //     this.rows = event.rows;
  //     this.pageNumber = event.page;
  //     this.loadData(this.flag);
  //   }
  // }

  loadDataOverdueActivityToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblOverdueActivityRatio'; 
    const pk = row.overdueActivityRatioId.toString();
  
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
