import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { CommonHistoryPopupComponentComponent } from 'src/app/Pages/common/common-history-popup-component/common-history-popup-component.component';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { MachineryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs/operators';

declare let Swal: any, $: any;
@Component({
  selector: 'app-maintenance-machinery',
  templateUrl: './maintenance-machinery.component.html',
  styleUrls: ['./maintenance-machinery.component.css'],
  providers: [DialogService],
})
export class MaintenanceMachineryComponent extends PaginatedListBase implements OnInit
{
  MaintenanceId: any; searchForm: FormGroup; selection: any[];
  //Normalization Pagination Gurmani
  //rows: number = 200; pageNumber: number = 0; PageTotal: number=0; flag; first: number = 0;
  Id: any; rights: RightsModel; dataSource: any[]; vessels: any[]; singleMaintenanceWithVesselsForm: FormGroup;
  selectedVessels: any[] = []; MaintenanceName: string; selectedMaintenances: any[] = [];

  constructor(private fb: FormBuilder,private exportExcelService: ExportExcelService,  private router: Router,
    private machineryService: MachineryService,  private route: ActivatedRoute,  public dialog: DialogService,
    private swal: SwalToastService,  private userManagementService: UserManagementService,
    private vesselManagementService: VesselManagementService, private CentralAuditLogService: CentralAuditLogService,
    private loader: NgxUiLoaderService
  ) {
    super();
  }

  ngOnDestroy() {
    $('#maintenanceMachinery').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#maintenanceMachinery').addClass('active');
    }, 500);
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp(
        'Your session has expired. please log in again to continue',
      );
      this.router.navigateByUrl('/login');
    }
    this.MaintenanceId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
    });

    this.singleMaintenanceWithVesselsForm = this.fb.group({
      maintenanceId: [''],
      vesselIds: [''],
      maintenanceIds: [''],
    });
    this.loadRights();
    this.loadData(0);
  }
  get sfm() {
    return this.searchForm.controls;
  }
  get smvfm() {
    return this.singleMaintenanceWithVesselsForm.controls;
  }

  loadRights() {
    this.userManagementService
      .checkAccessRight(moduleEnum.PMS, MachineryNavEnum.MaintenanceMachinery)
      .subscribe(
        (response) => {
          if (response.status) {
            this.rights = response.data;
          } else {
            this.rights = new RightsModel();
            this.rights.addRight =
              this.rights.ammendRight =
              this.rights.deleteRight =
              this.rights.importRight =
              this.rights.viewRight =
                false;
          }
          if (!this.rights.viewRight) {
            alert('you have no view right');
            this.router.navigate(['welcome']);
          }
        },
        (error) => {
          console.log(error);
        },
      );
  }
  loadDataMaintenanceMasterToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }

  loadData(status: number) {
    this.loader.start();
    this.selection = [];
    if (this.Id != '0' && localStorage.getItem('searchCompany') != null) {
      this.searchForm.patchValue(
        JSON.parse(localStorage.getItem('searchCompany') as string),
      );
      this.pageNumber = this.sfm.pageNumber.value;
      this.rows = this.sfm.pageSize.value;
      this.Id = '0';
    } else {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
    }
    this.sfm.excel.setValue('False');
    localStorage.setItem(
      'searchCompany',
      JSON.stringify(this.searchForm.value),
    );

    this.machineryService
      .GetMaintenanceMachinery(this.searchForm.value)
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (response) => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;

          if (response.total == 0) {
            // this.first = -1;
            this.first = 0; //This Is For Normalization Pagination Gurmani
          }
        },
        error: () => {
          this.dataSource = [];
          this.PageTotal = 0;
          this.swal.info('Something went wrong. Please try again.');

        }
      });
  }

  DeleteData() {
    var message = '';
    var title = '';

    message = 'Archived successfully.';
    title = 'you want to archive data.';

    const numSelected = this.dataSource.filter((val) =>
      this.selection?.includes(val),
    );
    if (numSelected.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No',
      }).then((result) => {
        if (result.value) {
          this.machineryService
            .ArchiveMaintenanceMachinery(numSelected)
            .subscribe((result) => {
              this.selection = [];
              this.swal.success(message);
              this.loadData(this.flag);
            });
        }
      });
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveData() {
    var message = '';
    var title = '';
    message = 'Un-archived successfully.';
    title = 'you want to un-archive data.';
    const numSelected = this.dataSource.filter((val) =>
      this.selection?.includes(val),
    );
    if (numSelected.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No',
      }).then((result) => {
        if (result.value) {
          this.machineryService
            .UnArchiveMaintenanceMachinery(numSelected)
            .subscribe((result) => {
              this.selection = [];
              this.swal.success(message);
              this.loadData(this.flag);
            });
        }
      });
    } else {
      this.swal.info('Select at least one row');
    }
  }

  // onPageChange(event: any) {
  //   if (event == undefined) {
  //   } else {
  //     this.rows = event.rows;
  //     this.pageNumber = event.page;
  //     this.loadData(this.flag);
  //   }
  // }
  // onChangePage(event: PaginatorState) {
  //   this.first = event.first ?? 0;
  // }

  applyFilter() {
    //this.page = 1;
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter();
  }
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.machineryService
      .GetMaintenanceMachinery(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0) this.swal.info('No data to Export');
        else this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
      });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map((item) => ({
      Name: item.jobName,
      Code: item.jobCode,
      LibMaintenanceName: item.libMaintenanceName,
      JobType: item.jobTypeName,
      JobGroup: item.jobGroupName,
      Category: item.categoryName,
    }));
    this.exportExcelService.exportAsExcelFile(
      data,
      'Maintenance Machinery',
      'Maintenance Machinery',
    );
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

  openHistoryPopup(row: any) {
    debugger;
    const tableName = 'tblMaintenanceMachinery';
    const pk = row.macMaintenanceId.toString();

    this.CentralAuditLogService.getRecordHistory(tableName, pk).subscribe(
      (logs: any[]) => {
        if (!logs || logs.length === 0) {
          this.swal.info('No history found for this record.');
          return;
        }

        let totalRelated = 0;
        logs.forEach((log) => {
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

          history: logs,
        };

        this.dialog.open(CommonHistoryPopupComponentComponent, {
          showHeader: false,
          width: '90%',
          styleClass: 'outside-scroll-dialog',
          contentStyle: { overflow: 'auto', padding: '0' },
          baseZIndex: 10000,
          dismissableMask: true,
          data: {
            auditGroupData: groupData,
          },
        });
      },
    );
  }
}
