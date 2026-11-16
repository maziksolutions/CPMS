import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { CommonHistoryPopupComponentComponent } from 'src/app/Pages/common/common-history-popup-component/common-history-popup-component.component';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, VesselLevelNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs/operators';
import { RouteService } from 'src/app/services/route.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { MachineryService } from 'src/app/services/machinery.service';

declare let Swal: any, $: any;
@Component({
  selector: 'app-ship-maintenance-list',
  templateUrl: './ship-maintenance-list.component.html',
  styleUrls: ['./ship-maintenance-list.component.css'],
  providers: [DialogService],
})
export class ShipMaintenanceListComponent
  extends PaginatedListBase
  implements OnInit
{
  ShipMaintenanceId: any; Id: any; searchForm: FormGroup; selection: any[]; rights: RightsModel;
  dataSource: any[]; VesselId: any; targetLoc: string;
  
  // ---------- Side Filter ----------
searchFormMain: FormGroup;
isSearch = false;
maintenanceNames: any[] = [];

criticalOptions = [
  { label: 'Yes', value: 'Yes' },
  { label: 'No', value: 'No' },
];

private readonly defaultSearch = {
  sfVesselId: '',
  jobName: '',
  jobCode: '',
  sfMacMaintenanceId: '',
  jobTypeId: '',
  sfCritical: '',
  filterType: 8,        // 8 = Match All, 9 = Match Any
};  

vessels: any[] = [];
maintenanceMachineries: any[] = [];
jobTypes: any[] = []


  constructor(
    private fb: FormBuilder,
    private exportExcelService: ExportExcelService,
    private router: Router,
    private vesselLevelService: VesselLevelService,
    private route: ActivatedRoute,
    public dialog: DialogService,
    private swal: SwalToastService,
    private userManagementService: UserManagementService,
    private centralAuditLogService: CentralAuditLogService,
    private loader: NgxUiLoaderService,private activeRoute: RouteService,
    private vesselService: VesselLevelService,
    private unitmasterService: UnitmasterService,
    private machineryService: MachineryService
  ) {
    super(); //Normalization Pagination Gurmani
  }

  ngOnInit(): void {
    $('#shipMaintenance').addClass('active');
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp(
        'Your session has expired. please log in again to continue',
      );
      this.router.navigateByUrl('/login');
    }

    this.ShipMaintenanceId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      vesselId: ['0'],
      excel: [''],
    });

    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
    }
    this.loadRights();

    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
      this.loadData(0);
    } else
    //    {
    //   if (localStorage.getItem('searchVessel')) {
    //     this.searchForm.controls.vesselId.patchValue(
    //       JSON.parse(localStorage.getItem('searchVessel') as string),
    //     );
    //     this.VesselId = localStorage.getItem('searchVessel');
    //     this.loadData(0);
    //   } else {
    //     this.VesselId = null;
    //   }
    // }
      this.activeRoute.getVessel().subscribe(vesselId => {
      if (vesselId) {
        this.VesselId = vesselId;
        this.searchForm.controls.vesselId.setValue(vesselId);
        this.pageNumber = 0;
        this.first = 0;
        this.loadData(0);
      }
    });

     this.searchFormMain = this.fb.group({ ...this.defaultSearch });
       this.loadMachineryjobs();
       this.loadJobTypes();
       this.loadVessels();  
  }

  get sfm() {
    return this.searchForm.controls;
  }

  loadRights() {
    this.userManagementService
      .checkAccessRight(moduleEnum.PMS, VesselLevelNavEnum.ShipMaintenance)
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

  loadData(status: number) {

      if (this.isSearch) {
    this.searchData(status);
    return;
  }

    this.loader.start();
    this.selection = [];
    if (this.VesselId == 0 || this.VesselId == null) {
      this.swal.info('Please select Vessel.');
      return;
    }
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    localStorage.setItem(
      'searchCompany',
      JSON.stringify(this.searchForm.value),
    );

    this.vesselLevelService
      .GetShipMaintenance(this.searchForm.value)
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
        error: (error) => {
          this.dataSource = [];
          this.PageTotal = 0;
          this.swal.info('Something went wrong. Please try again.');

        }
      });
  }
  
  routerLinkAdd() {
    if (this.sfm.vesselId.value == 0) {
      this.swal.error('Please select the Ship then click on add button');
      return;
    }
    this.router.navigateByUrl(
      '/ship/addShipMaintenance' +
        '/' +
        btoa('0') +
        '/' +
        btoa(this.sfm.vesselId.value),
    );
  }
  routerLinkUpdate(shipMaintenanceId, vesselId) {
    this.router.navigateByUrl(
      '/ship/addShipMaintenance' +
        '/' +
        btoa(shipMaintenanceId) +
        '/' +
        btoa(vesselId),
    );
  }

  DeleteData() {
    var message = '';
    var title = '';

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = 'Archived successfully.';
    title = 'you want to archive data.';

    // }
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
          this.vesselLevelService
            .ArchiveShipMaintenance(numSelected)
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
    // if (this.flag == 1) {
    message = 'Un-archived successfully.';
    title = 'you want to un-archive data.';
    // }
    // else {
    //   message = "Archived successfully.";
    //   title = "you want to archive data."

    // }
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
          this.vesselLevelService
            .UnArchiveShipMaintenance(numSelected)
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
    this.vesselLevelService
      .GetShipMaintenance(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0) this.swal.info('No data to Export');
        else this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
      });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map((item) => ({
      VesselName: item.vesselName,
      Name: item.jobName,
      Code: item.jobCode,
      MachineryJob: item.macJobName,
      JobType: item.jobType,
      Critical: item.isCritical == true ? 'Yes' : 'No',
    }));
    this.exportExcelService.exportAsExcelFile(
      data,
      'Ship Maintenance',
      'Ship Maintenance',
    );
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

  getLink(Id) { return `${btoa(Id)}`; } 
  
  loadDataMaintenanceMasterToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblVesselMaintenance';
    const pk = row.shipMaintenanceId.toString();

    this.centralAuditLogService
      .getRecordHistory(tableName, pk)
      .subscribe((logs: any[]) => {
        console.log('Audit Logs:', logs);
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
      });
  }

  //side filter

loadMaintenanceNames() {
  this.vesselLevelService.getShipMaintenanceNames(0, this.VesselId).subscribe((response) => {
    // the API returns plain text, so wrap each name for the dropdown
    this.maintenanceNames = response.status
      ? response.data.map((n: string) => ({ label: n, value: n }))
      : [];
  });
}

SearchSubmit() {
  this.first = 0;
  this.pageNumber = 0;
  this.isSearch = true;
  this.loadData(this.flag);    // keeps the selected vessel
}

ResetSearch() {
  this.isSearch = false;
  this.first = 0;
  this.pageNumber = 0;
  this.searchFormMain.reset({ ...this.defaultSearch });
  this.loadData(this.flag);
}

private searchData(status: number) {
  if (this.VesselId == 0 || this.VesselId == null) {
    this.swal.info('Please select Vessel.');
    return;
  }

  this.loader.start();
  this.selection = [];
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows);
  this.sfm.excel.setValue('False');

  // side filter values are added on top of the normal searchForm values
  const payload = { ...this.searchForm.value, ...this.searchFormMain.getRawValue() };

  this.vesselLevelService.ShipMaintenanceSearch(payload)
    .pipe(finalize(() => this.loader.stop()))
    .subscribe({
      next: (response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
        if (response.total == 0) {
          this.first = 0; // Normalization Pagination Gurmani
        }
      },
      error: () => {
        this.dataSource = [];
        this.PageTotal = 0;
        this.swal.info('Something went wrong. Please try again.');
      }
    });
}

loadVessels() {
  this.userManagementService.getUserVesselHierarchy().subscribe((response) => {      // CHANGE: same call as on the Ship Component page
    this.vessels = response.status ? response.data : [];
  });
}

loadMachineryjobs() {
  this.machineryService.getMaintenanceMachineriess(0).subscribe((response) => {
    this.maintenanceMachineries = response.status ? response.data : [];
  });
}

loadJobTypes() {
  this.unitmasterService.getJobTypes(0).subscribe((response) => {
    this.jobTypes = response.status ? response.data : [];
  });
}

}
