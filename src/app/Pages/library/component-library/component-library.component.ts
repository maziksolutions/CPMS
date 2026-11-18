import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { DialogService } from 'primeng/dynamicdialog';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { LibraryService } from 'src/app/services/library.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { Keys } from '../../Shared/localKeys';
import { UserManagementService } from 'src/app/services/user-management.service';
import { LibraryNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { RightsModel } from '../../Models/page-rights';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base'; //Normalization Pagination Gurmani
import { finalize } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

declare let Swal, $: any;
@Component({
  selector: 'app-component-library',
  templateUrl: './component-library.component.html',
  styleUrls: ['./component-library.component.css'],
  providers: [DialogService]
})
export class ComponentLibraryComponent extends PaginatedListBase implements OnInit {
  searchForm: FormGroup; 
  //Normalization Pagination Gurmani
  //pageNumber: number = 0; first: number = 0; rows: number = 200; PageTotal: any; flag;
  selection: any[]; dataSource: any[];
   componentLibraryForm: FormGroup; rights: RightsModel; pkey: number = 0;
  componentTypes: any[]; categories: any[]; priorities: any[]; selectedIndex: any;

  // ---------- Side Filter (sf = Side Filter) ----------
  searchFormMain: FormGroup;
isSearch = false;

sfComponentTypes: any[] = [];
sfCategories: any[] = [];
sfPriorities: any[] = [];

private readonly defaultSearch = {
  libComponentName: '',     // CHANGE: use the exact request field names of your backend DTO
  libComponentCode: '',     // CHANGE
  componentTypeId: '',      // CHANGE
  categoryId: '',           // CHANGE
  priorityId: '',           // CHANGE
  filterType: 8,            // 8 = Match All, 9 = Match Any
};

private toList(res: any): any[] {
  if (Array.isArray(res)) return res;
  return res?.status === false ? [] : (res?.data ?? []);
}

  constructor(private fb: FormBuilder, private exportExcelService: ExportExcelService,
    private libraryService: LibraryService, private swal: SwalToastService,
    private router: Router, public dialog: DialogService, private userManagementService: UserManagementService,
    private loader: NgxUiLoaderService, private unitService: UnitmasterService, private typemasterService: TypemasterService,
    private centralAuditLogService: CentralAuditLogService,) {
       super(); //Normalization Pagination Gurmani
     }
  ngOnDestroy() {
    $('#componentLibrary').removeClass('active');
  }
  ngOnInit(): void {
    $('#componentLibrary').addClass('active');
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };

    this.componentLibraryForm = this.fb.group({
      libComponentId: [0],
      libComponentName: ['', [Validators.required]],
      libComponentCode: ['', [Validators.required]],
      componentTypeId: [''],
      categoryId: [''],
      priorityId: [''],
      isAutoSaved: [''],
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
    this.loadcomponentType();
    this.loadCategory();
    this.loadPriority();

    // Side Filter Gurmani
    this.searchFormMain = this.fb.group({ ...this.defaultSearch });
    this.loadDropdowns();
    }

  get fm() { return this.componentLibraryForm.controls };
  get sfm() { return this.searchForm.controls };
  get sf() { return this.searchFormMain.controls; }

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, LibraryNavEnum.ComponentLibrary).subscribe((response) => {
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

  loadcomponentType() {
    this.unitService.getComponentTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.componentTypes = response.data;
        } else {
          this.componentTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadCategory() {
    this.typemasterService.getCategories(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType == 'Component');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadPriority() {
    this.typemasterService.getPriorityList(0)
      .subscribe((response) => {
        if (response.status) {
          this.priorities = response.data.filter(x => x.priorityType == 'Component');
        } else {
          this.priorities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  close() {
    this.componentLibraryForm.reset();
    this.componentLibraryForm.controls.libComponentId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  loadData(status: number) {

    if (this.isSearch) {
      this.searchData(status);
      return;
    }
  
    this.loader.start();
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.libraryService.getComponentLibrary(this.searchForm.value)
    .pipe(finalize(() => this.loader.stop()))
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

  loadComponentLibraryToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }
  clear() {
    this.componentLibraryForm.reset();
    this.fm.libComponentId.setValue(0);
    this.fm.libComponentName.setValue('');
    this.fm.componentTypeId.setValue('');
    this.fm.categoryId.setValue('');
    this.fm.priorityId.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();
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
          this.libraryService.archiveComponentLibrary(numSelected).subscribe(result => {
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
          this.libraryService.UnArchiveComponentLibrary(numSelected).subscribe(result => {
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
    this.libraryService.getComponentLibrary(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }

  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.libComponentId, delete item.componentTypeId, delete item.categoryId, delete item.priorityId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Component Library', 'Component Library');
  }

  onSubmit(form: any) {
    this.loader.start();
    this.libraryService.addComponentLibrary(form.value)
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
  Updatedata(id) {
    this.selectedIndex = id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.libraryService.getComponentLibraryById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.componentLibraryForm.patchValue(response.data);
          this.pkey = response.data.libComponentId;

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
  
  linkComponent(id) {
    this.router.navigate(['/library/addcomponentLinkLibrary/' + id])
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblComponentLibrary';
    const pk = row.libComponentId.toString();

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

  //Gurmani
  loadDropdowns() {
    const status = 0; // same value your loadcomponentType() uses

    forkJoin({
      types: this.unitService.getComponentTypes(status),
      categories: this.typemasterService.getCategories(status),
      priorities: this.typemasterService.getPriorityList(status),
    }).subscribe({
      next: (r: any) => {
        this.sfComponentTypes = this.toList(r.types);
        this.sfCategories = this.toList(r.categories);
        this.sfPriorities = this.toList(r.priorities);
      },
      error: () => this.swal.info('Could not load filter lists.'),
    });
  }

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
    this.loadData(0);
  }

  private searchData(status?: number) {
    this.loader.start();
    this.selection = [];

    const payload = {
      ...this.searchFormMain.getRawValue(),
      pageNumber: this.pageNumber,
      pageSize: this.rows,
      status: this.searchForm.value.status ?? 0,
      excel: 'False',
    };

    this.libraryService
      .ComponentLibrarySearch(payload)
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (response) => {
          if (status !== undefined) {
            this.flag = status;
          }
          this.dataSource = response.data;
          this.PageTotal = response.total;
          this.clear();
          if (response.total == 0) {
            this.first = 0;
          }
        },
        error: () => {
          this.dataSource = [];
          this.PageTotal = 0;
          this.swal.info('Something went wrong. Please try again.');
        },
      });
  }
  
}
