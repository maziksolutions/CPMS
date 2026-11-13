import { Component } from '@angular/core';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { UserManagementService } from 'src/app/services/user-management.service';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-central-audit-log',
  templateUrl: './central-audit-log.component.html',
  styleUrls: ['./central-audit-log.component.css'],
   providers: [DialogService]
})
export class CentralAuditLogComponent extends PaginatedListBase {
  auditLogs: any[] = [];
  allGroupedLogs: any[] = [];
  filteredLogs: any[] = [];
  groupedLogs: any[] = [];

  searchForm: FormGroup;
  ref: DynamicDialogRef | undefined;
  //Normalization Pagination Gurmani
  // pageNumber: number = 0; rows: number = 50; first: number = 0; PageTotal: number = 0;
  // page: number = 1;
  // pageSize: number = 50;
  // totalRecords: number = 0;

  users: any;
  Total = 0;

  constructor(private auditService: CentralAuditLogService, private dialogService: DialogService,
    private fb: FormBuilder, private userManagementService: UserManagementService, private loader: NgxUiLoaderService) 
    {
      super();
      this.rows = 50;
      this.rowsPerPageOptions = [50, 100, 200];
    }

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      keyword: [''],
      actionType: [''],
      fromDate: [''],
      toDate: [''],
      userId: [''],
    });

    // this.loaddata();
    this.loadData();
    this.loadUsers();
  }

  // loaddata() {
  //   this.auditService
  //     .getAuditLogs(this.pageNumber, this.rows)
  //     .subscribe((res) => {
  //       console.log('hh', res.data);
  //       this.auditLogs = res.data || [];
  //       this.Total = res.total || 0;
  //       this.PageTotal = res.total || 0;

  //       if (this.PageTotal === 0) {
  //         this.first = -1;
  //       }

  //       this.groupAuditLogs();
  //     });
  // }

  hasActiveFilter(): boolean {
    const v = this.searchForm.value;
    return !!(
      v.actionType ||
      v.keyword?.trim() ||
      v.fromDate ||
      v.toDate ||
      v.userId
    );
  }

  groupAuditLogs() {
    const groupMap = new Map<string, any>();

    this.auditLogs.forEach((log) => {
      const tName = (log.tableName || '').toString().trim().toLowerCase();
      const pKey = (log.primaryKey || '').toString().trim().toLowerCase();
      const key = `${tName}_${pKey}`;

      //Gurmani
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          tableName: log.tableName,
          primaryKey: log.primaryKey,
          recordName: log.recordName || log.primaryKey,
          latestOperation: log.operation,
          latestUser: log.userName,
          lastChangeDate: log.changedDate,
          firstChangeDate: log.changedDate,
          totalChanges: 0,
          totalRelatedCount: 0,
          history: [],
        });
      }

      const group = groupMap.get(key);
      group.history.push(log);
      group.totalChanges++;
      group.firstChangeDate = log.changedDate;

      if (log.relatedRecordsCount > 0) {
        group.totalRelatedCount += log.relatedRecordsCount;
      }
    });

    this.allGroupedLogs = Array.from(groupMap.values());
    this.applyFilter(false);
  }

  loadUsers() {
    this.userManagementService.getUser(0).subscribe(
      (response) => {
        if (response.status) {
          this.users = response.data.map((user: any) => ({
            ...user,
            fullName: `${user.firstName} ${user.lastName}`,
          }));
        } else {
          this.users = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }

  applyFilter(fromUser = true) {
    const formValues = this.searchForm.value;
    const filterAction = formValues.actionType
      ? formValues.actionType.toLowerCase()
      : '';
    const filterKeyword = formValues.keyword
      ? formValues.keyword.toLowerCase().trim()
      : '';
    const filterUserId = formValues.userId;

    let start: Date | null = null;
    let end: Date | null = null;

    if (formValues.fromDate) {
      start = new Date(formValues.fromDate);
      start.setHours(0, 0, 0, 0);
    }

    if (formValues.toDate) {
      end = new Date(formValues.toDate);
      end.setHours(23, 59, 59, 999);
    }

    this.filteredLogs = this.allGroupedLogs.filter((group) => {
      if (filterUserId) {
        const logUserId =
          group.history && group.history.length > 0
            ? group.history[0].userId
            : null;
        if (logUserId !== filterUserId) return false;
      }

      if (
        filterAction &&
        group.latestOperation?.toLowerCase() !== filterAction
      ) {
        return false;
      }

      if (start || end) {
        const logDate = new Date(group.lastChangeDate);
        if (start && logDate < start) return false;
        if (end && logDate > end) return false;
      }

      if (filterKeyword) {
        const matchTable = group.tableName
          ?.toLowerCase()
          .includes(filterKeyword);
        const matchRecord = group.recordName
          ?.toLowerCase()
          .includes(filterKeyword);
        const matchUser = group.latestUser
          ?.toLowerCase()
          .includes(filterKeyword);
        if (!matchTable && !matchRecord && !matchUser) return false;
      }

      return true;
    });

    this.groupedLogs = this.filteredLogs;

    if (this.hasActiveFilter()) {
      this.PageTotal = this.filteredLogs.length;
      if (fromUser) {
        //this.first = this.PageTotal === 0 ? -1 : 0;
        this.first = 0; 
      }
    } else {
      this.PageTotal = this.Total;
    }
  }

  clearSearchInput() {
    this.searchForm.patchValue({
      keyword: '',
      actionType: '',
      fromDate: '',
      toDate: '',
      userId: '',
    });
    this.pageNumber = 0;
    this.first = 0;
    // this.loaddata();
    this.loadData();
  }

  getOperationClass(operation: string, isLight: boolean = false): string {
    const op = (operation || '').toLowerCase();

    if (op.includes('modif') || op.includes('update'))
      return isLight ? 'op-update-light' : 'bg-warning text-dark';
    if (op.includes('insert') || op.includes('creat') || op === 'added')
      return isLight ? 'op-insert-light' : 'bg-success text-white';
    if (op.includes('delet') || op === 'archive')
      return isLight ? 'op-delete-light' : 'bg-danger text-white';
    if (op === 'unarchive')
      return isLight ? 'op-update-light' : 'bg-info text-white';

    return 'bg-secondary text-white';
  }

  getRelatedText(group: any): string {
    let childTable = '';
    for (let log of group.history) {
      if (log.relatedLogs && log.relatedLogs.length > 0) {
        childTable = log.relatedLogs[0].tableName.toLowerCase();
        break;
      }
    }
    const count = group.totalRelatedCount;

    if (childTable.includes('spareslink'))
      return `${count} spare links updated`;
    if (childTable.includes('joblink')) return `${count} job links updated`;
    if (childTable.includes('shipstore')) return `${count} ship stores updated`;
    if (childTable.includes('componentlink'))
      return `${count} component links updated`;
    if (childTable.includes('remarks')) return `${count} remarks updated`;
    if (childTable.includes('attachment'))
      return `${count} attachments updated`;
    if (childTable.includes('postpone'))
      return `${count} postponements updated`;

    return `${count} related records updated`;
  }

  viewDetails(group: any) {
    this.ref = this.dialogService.open(CommonHistoryPopupComponentComponent, {
      showHeader: false,
      width: '90%',
      styleClass: 'outside-scroll-dialog',
      contentStyle: { overflow: 'auto', padding: '0' },
      baseZIndex: 10000,
      dismissableMask: true,
      data: {
        auditGroupData: group,
      },
    });
  }

  // onPageChange(event: any) {
  //   if (event !== undefined) {
  //     this.rows = event.rows;
  //     this.pageNumber = event.page;
  //     this.loaddata();
  //   }
  // }

  // onChangePage(event: any) {
  //   this.first = event.first ?? 0;
  // }

//   loadData() {
//   this.auditService.getAuditLogs(this.pageNumber, this.rows).subscribe((res) => {
//     this.auditLogs = res.data || [];
//     this.Total = res.total || 0;
//     this.PageTotal = res.total || 0;
//     this.groupAuditLogs();
//   });
// }

loadData() {
  this.loader.start();
  this.auditService.getAuditLogs(this.pageNumber, this.rows)
    .pipe(finalize(() => this.loader.stop()))
    .subscribe({
      next: (res) => {
        this.auditLogs = res.data || [];
        this.Total = res.total || 0;
        this.PageTotal = res.total || 0;
        this.groupAuditLogs();
      },
      error: () => {
        this.auditLogs = [];
        this.Total = 0;
        this.PageTotal = 0;
        this.groupAuditLogs();
      }
    });
}
}
