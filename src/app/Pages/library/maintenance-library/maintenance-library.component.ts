import { Component, OnInit } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { Keys } from '../../Shared/localKeys';
import { Router } from '@angular/router';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { LibraryNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { RightsModel } from '../../Models/page-rights';
import { LibraryService } from 'src/app/services/library.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { PaginatorState } from 'primeng/paginator';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';
import { finalize } from 'rxjs/operators';


declare let Swal, $: any;
@Component({
  selector: 'app-maintenance-library',
  templateUrl: './maintenance-library.component.html',
  styleUrls: ['./maintenance-library.component.css'],
  providers: [DialogService]
})
export class MaintenanceLibraryComponent extends PaginatedListBase implements OnInit {
  searchForm: FormGroup; selection: any[]; dataSource: any[];
  
  //Normalization Pagination Gurmani
  // pageNumber: number = 0; first: number = 0; rows: number = 200; flag; PageTotal: any;

  rights: RightsModel; pkey: number = 0;  categories: any[];
  jobLibraryForm: FormGroup; jobTypes: any[]; jobGroups: any[]; responsibilities: any[];
  selectedIndex: any;

  // ---------- Side Filter ----------
searchFormMain: FormGroup;
isSearch = false;

private readonly defaultSearch = {
  jobCode: '',           // CHANGE: final names are fixed in the backend step
  jobName: '',           // CHANGE
  jobTypeId: '',         // CHANGE
  jobGroupId: '',        // CHANGE
  categoryId: '',
  responsibilityId: '',  // CHANGE
  filterType: 8,         // 8 = Match All, 9 = Match Any
};

  constructor(private swal: SwalToastService, private userManagementService: UserManagementService, private loader: NgxUiLoaderService, private unitservice: UnitmasterService, private TypemasterService: TypemasterService,
    private router: Router, private fb: FormBuilder, private exportExcelService: ExportExcelService, private libraryService: LibraryService, private centralAuditLogService: CentralAuditLogService, private dialog: DialogService
  ) { 
    super(); //Normalization Pagination Gurmani
  }

  ngOnInit(): void {
    $('#maintenanceLibrary').addClass('active');
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };
    this.jobLibraryForm = this.fb.group({
      libMaintenanceId: [0],
      jobCode: [''],
      jobName: [''],
      jobTypeId: [''],
      jobGroupId: [''],
      categoryId: [''],
      description: [''],
      responsibilityId: ['']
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
    this.loadJobType();
    this.loadJobGroup();
    this.loadCategory();
    this.loadResponsibility();
    // Side Filter
    this.searchFormMain = this.fb.group({ ...this.defaultSearch });
  }
  get fm() { return this.jobLibraryForm.controls };
  get sfm() { return this.searchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, LibraryNavEnum.MaintenanceLibrary).subscribe((response) => {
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
    //Side Filter
    if (this.isSearch) {
      this.searchData(status);
      return;
    }

    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.loader.start();
    this.libraryService.getJobLibrary(this.searchForm.value)
      .pipe(finalize(() => { this.loader.stop()}))
      .subscribe({ next: (response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
        this.clear();
        if (response.total == 0) {
         // this.first = -1;
            this.first = 0; //This Is For Normalization Pagination Gurmani
        }
        (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      },
        error: () => {
          this.dataSource = [];
          this.PageTotal = 0;
          this.swal.info('Something went wrong. Please try again.');
        }
      });
  }
  applyFilter() {
    //  this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }

  clear() {
    this.jobLibraryForm.reset();
    this.fm.libMaintenanceId.setValue(0);
    this.fm.jobCode.setValue('');
    this.fm.jobName.setValue('');
    this.fm.jobTypeId.setValue('');
    this.fm.jobGroupId.setValue('');
    this.fm.categoryId.setValue('');
    this.fm.description.setValue('');
    this.fm.responsibilityId.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();
  }

  loadMaintenanceLibraryToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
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
          this.libraryService.archiveJobLibrary(numSelected).subscribe(result => {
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

  UnArchiveData() {
    var message = ""
    var title = "";
    message = "Un-archived successfully.";
    title = "you want to un-archive data."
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
          this.libraryService.UnArchiveJobLibrary(numSelected).subscribe(result => {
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

  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.libraryService.getJobLibrary(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }

  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.libMaintenanceId, delete item.jobTypeId, delete item.jobGroupId, delete item.categoryId, delete item.responsibilityId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Maintenance Library', 'Maintenance Library');
  }

  onSubmit(form: any) {
    this.loader.start();
    this.libraryService.addJobLibrary(form.value)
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

        }
      });
    this.loader.stop();
  }

  loadJobType() {
    this.unitservice.getJobTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.jobTypes = response.data;
        } else {
          this.jobTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadJobGroup() {
    this.unitservice.getJobGroups(0)
      .subscribe((response) => {
        if (response.status) {
          this.jobGroups = response.data;
        } else {
          this.jobGroups = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadCategory() {
    this.TypemasterService.getCategories(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType == 'Maintenance');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadResponsibility() {
    this.userManagementService.getUserPostions(0)
      .subscribe((response) => {
        if (response.status) {
          this.responsibilities = response.data
        } else {
          this.responsibilities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  close() {
    this.jobLibraryForm.reset();
    this.jobLibraryForm.controls.libMaintenanceId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  Updatedata(id) {
    this.selectedIndex = id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.libraryService.getJobLibraryById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.jobLibraryForm.patchValue(response.data);
          this.pkey = response.data.libMaintenanceId;

        }
      },
        (error) => {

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
  // onChangePage(event: PaginatorState) {
  //   this.first = event.first ?? 0;
  // }

  openHistoryPopup(row: any) {
    const tableName = 'tblMaintenanceLibrary';
    const pk = row.libMaintenanceId.toString();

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

  //Side Filter Gurmani
  SearchSubmit() {
  this.first = 0;
  this.pageNumber = 0;
  this.isSearch = true;
  this.searchData(this.flag);
}

ResetSearch() {
  this.isSearch = false;
  this.first = 0;
  this.pageNumber = 0;
  this.searchFormMain.reset({ ...this.defaultSearch });
  this.loadData(0);          // isSearch is false, so the old API runs
}

private searchData(status?: number) {
  this.loader.start();
  this.selection = [];

  const payload = {
    ...this.searchFormMain.getRawValue(),
    pageNumber: this.pageNumber,
    pageSize: this.rows,
    status: this.searchForm.value.status ?? 0,   // CHANGE: use the real active/archived control
    excel: 'False'
  };

  this.libraryService.JobLibrarySearch(payload)
    .pipe(finalize(() => this.loader.stop()))
    .subscribe({
      next: (response) => {
        if (status !== undefined) { this.flag = status; }
        this.dataSource = response.data;
        this.PageTotal = response.total;
        this.clear();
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
}
