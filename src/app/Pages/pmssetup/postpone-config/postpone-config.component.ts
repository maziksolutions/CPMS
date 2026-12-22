import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import * as moment from 'moment';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, pmsStepEnum } from 'src/app/Pages/Shared/rights-enum';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { PMSHierarchyCentralService } from 'src/app/services/pmshierarchy-central.service';
declare let Swal, $: any;

@Component({
  selector: 'app-postpone-config',
  templateUrl: './postpone-config.component.html',
  styleUrls: ['./postpone-config.component.css'],
  providers: [DialogService],
})
export class PostponeConfigComponent implements OnInit {
  //#region  Variable Define
  postponeConfigForm: FormGroup;
  flag;
  pkey: number = 0;
  dataSource: any[];
  selectedIndex: number;
  selection: any[];
  searchForm: FormGroup;
  page: number = 1;
  maintenanceTypes: any;
  componentTypes: any;
  maintenancePriorities: any;
  PageTotal: number;
  rights: RightsModel;
  componentPriorities: any;
  IsSecondPostponeActive: boolean = false;
  IsCriticalMaintenance: boolean = false;
  IsCriticalComponent: boolean = false;
  isRiskAssessment: boolean = false;
  pageNumber: number = 0;
  rows: number = 200;
  deletetooltip: any;
  first: number = 0;

  @ViewChild('searchInput') searchInput: ElementRef;

  //#endregion

  constructor(
    private fb: FormBuilder,
    private swal: SwalToastService,
    public dialog: DialogService,
    private exportExcelService: ExportExcelService,
    private router: Router,
    private userManagementService: UserManagementService,
    private hierarchyService: PMSHierarchyCentralService,
    private unitmasterService: UnitmasterService,
    private typemasterService: TypemasterService,
    private loader: NgxUiLoaderService,
  ) {}

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp(
        'Your session has expired. please log in again to continue',
      );
      this.router.navigateByUrl('/login');
    }
    this.selectedIndex = 0;
    this.postponeConfigForm = this.fb.group({
      postponeConfigId: [0],
      postponeFirstInterval: ['', [Validators.required]],
      postponeSecondInterval: [''],
      isSecondPostponeActive: [''],

      maintenanceTypeId: [''],
      componentTypeId: [''],
      maintenancePriorityId: [''],
      componentPriorityId: [''],
      isCriticalMaintenance: [''],
      isCriticalComponent: [''],
      isRiskAssessment: [''],
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
    });
    this.loadData(0);
    this.loadMaintenanceType();
    this.loadcomponentType();
    this.loadPriorityMaster();
    this.loadRights();
  }

  get fm() {
    return this.postponeConfigForm.controls;
  }

  get sfm() {
    return this.searchForm.controls;
  }

  loadData(status: number) {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.hierarchyService
      .getPostponeConfigss(this.searchForm.value)
      .subscribe((response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
        this.clear();

        if (response.total == 0) {
          this.first = -1;
        }
        (document.getElementById('collapse1') as HTMLElement).classList.remove(
          'show',
        );
      });
  }

  loadMaintenanceType() {
    this.unitmasterService.getJobTypes(0).subscribe(
      (response) => {
        if (response.status) {
          this.maintenanceTypes = response.data.filter(
            (x) => x.isPostpone == true,
          );
        } else {
          this.maintenanceTypes = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }

  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter();
  }

  loadRights() {
    this.userManagementService
      .checkAccessRight(moduleEnum.PMS, pmsStepEnum.postponeConfigComponent)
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

  loadcomponentType() {
    this.unitmasterService.getComponentTypes(0).subscribe(
      (response) => {
        if (response.status) {
          this.componentTypes = response.data;
        } else {
          this.componentTypes = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }

  loadPriorityMaster() {
    this.typemasterService.getPriorityList(0).subscribe(
      (response) => {
        if (response.status) {
          this.maintenancePriorities = response.data.filter(
            (x) => x.priorityType == 'Maintenance',
          );
          this.componentPriorities = response.data.filter(
            (x) => x.priorityType == 'Component',
          );
        } else {
          this.maintenancePriorities = [];
          this.componentPriorities = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }

  close() {
    this.postponeConfigForm.reset();
    this.postponeConfigForm.controls.postponeConfigId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add(
      'collapse',
    );
    (document.getElementById('collapse1') as HTMLElement).classList.remove(
      'show',
    );
  }

  clear() {
    this.postponeConfigForm.reset();
    this.postponeConfigForm.controls.postponeConfigId.setValue(0);
    this.postponeConfigForm.controls.maintenanceTypeId.setValue('');
    this.postponeConfigForm.controls.componentTypeId.setValue('');
    this.postponeConfigForm.controls.componentPriorityId.setValue('');
    this.postponeConfigForm.controls.maintenancePriorityId.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();
  }

  onSubmit(form: any) {
    this.loader.start();
    this.hierarchyService.addPostponeConfig(form.value).subscribe((data) => {
      if (data.message == 'data added') {
        this.swal.success('Added successfully.');
        this.loader.stop();
        this.clear();
        this.loadData(0);
      } else if (data.message == 'updated') {
        this.swal.success('Data has been updated successfully.');
        this.loader.stop();
        this.clear();
        this.loadData(0);
      } else if (data.message == 'duplicate') {
        this.swal.info('Data already exist. Please enter new data');
        this.loader.stop();
        //this.loadData(0);
      } else if (data.message == 'not found') {
        this.swal.info('Data exist not exist');
        this.loader.stop();
        // this.loadData(0);
      }
      // else if (data.message == "AllReadyData") {
      //   this.swal.info(' Please archive previous postpone configuration before adding new..');
      //  // this.loadData(0);
      // }
      else {
        (error) => {
          //  this.loader.stop();
        };
      }
    });
    this.loader.stop();
  }

  applyFilter() {
    //this.page = 1;
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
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
          this.hierarchyService
            .archivePostponeConfig(numSelected)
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
    // const numSelected = this.selection.selected;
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
          this.hierarchyService
            .UnArchivePostponeConfig(numSelected)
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

  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.hierarchyService
      .getPostponeConfigss(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0) this.swal.info('No data to Export');
        else this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
      });
  }

  exportAsXLSX(data: any[]): void {
    data = data.map((item) => ({
      FirstInterval: item.postponeFirstInterval,
      SecondInterval: item.postponeSecondInterval,
      MaintenanceType: item.jobTypeMaster?.jobType,
      ComponentType: item.componentTypeMaster?.componentType,
      MaintenancePriority: item.maintenancePriorityMaster?.priorityName,
      ComponentPriority: item.componentPriorityMaster?.priorityName,
      StartDate: moment(item.startDate).format('DD-MMM-YYYY'),
      EndDate: moment(item.endDate).format('DD-MMM-YYYY'),
      RARequired: item.isRiskAssessment == true ? 'Yes' : 'No',
    }));
    // data.forEach((item) => {
    //   delete item.postponeConfigId,
    //     delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    this.exportExcelService.exportAsExcelFile(
      data,
      'Postpone Config',
      'Postpone Config',
    );
  }

  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) =>
      this.selection?.includes(val),
    );
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        (delete item.postponeConfigId,
          delete item.recDate,
          delete item.isDeleted,
          delete item.modifiedBy,
          delete item.modifiedDate,
          delete item.createdBy);
      });
    } else data = [{ AttachmentTypeName: '' }];
    this.exportExcelService.LoadSheet(
      data,
      'PostponeConfigLoadSheet',
      'Postpone Config Load Sheet',
      1,
    );
  }

  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: 'Import Postpone Config Master',
      data: {
        modalTitle: '',
        tablename: 'tblPostponeConfig',
        columname: 'PostponeFirstInterval',
      },
    });

    dialogRef.onClose.subscribe((result) => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }

  Updatedata(id) {
    this.selectedIndex = id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove(
      'collapse',
    );
    (document.getElementById('collapse1') as HTMLElement).classList.add('show');
    this.hierarchyService.getPostponeConfigById(id).subscribe(
      (response) => {
        if (response.status) {
          $('html, body').animate({ scrollTop: 0 }, 'fast');
          this.postponeConfigForm.patchValue(response.data);
          this.pkey = response.data.postponeConfigId;
        }
      },
      (error) => {},
    );
  }

  onPageChange(event: any) {
    if (event == undefined) {
    } else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData(this.flag);
    }
  }

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }

  loadDataPostponeToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }
}
