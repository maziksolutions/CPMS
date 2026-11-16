import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { DialogService } from 'primeng/dynamicdialog';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { LibraryService } from 'src/app/services/library.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Keys } from '../../Shared/localKeys';
import { RightsModel } from '../../Models/page-rights';
import { LibraryNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';
import { finalize } from 'rxjs/operators';

declare let Swal, $: any;
@Component({
  selector: 'app-spare-library',
  templateUrl: './spare-library.component.html',
  styleUrls: ['./spare-library.component.css'],
  providers: [DialogService]
})
export class SpareLibraryComponent extends PaginatedListBase implements OnInit {
  searchForm: FormGroup; selection: any[];  dataSource: any[]; rights: RightsModel; pkey: number = 0;
  //Normalization Pagination Gurmani
  // pageNumber: number = 0; first: number = 0; rows: number = 200; flag; PageTotal: any;
  categories: any[]; spareLibraryForm: FormGroup; selectedIndex: any; makers: any[]; units: any[];

  // ---------- Side Filter ----------
  searchFormMain: FormGroup;
  isSearch = false;

  private readonly defaultSearch = {
  inventoryName: '',
  inventoryCode: '',
  drawingNo: '',
  partNo: '',
  partPositionNumber: '',
  makerId: '',
  categoryId: '',
  unitId: '',
  filterType: 8,        // 8 = Match All, 9 = Match Any
};

  constructor(private swal: SwalToastService, private userManagementService: UserManagementService, private loader: NgxUiLoaderService, 
    private unitservice: UnitmasterService, private typemasterService: TypemasterService, private router: Router, private fb: FormBuilder, 
    private exportExcelService: ExportExcelService, private libraryService: LibraryService,
    private centralAuditLogService: CentralAuditLogService, private dialog: DialogService
  ) { 
    super(); //Normalization Pagination Gurmani
  }

  ngOnInit(): void {

    $('#spareLibrary').addClass('active');
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };

    this.spareLibraryForm = this.fb.group({
      libSpareId: [0],
      inventoryName: ['', [Validators.required]],
      inventoryCode: ['', [Validators.required]],
      makerId: [''],
      categoryId: [''],
      unitId: [''],
      drawingNo: [''],
      partNo: [''],
      partPositionNumber: [''],
      makerReference: ['']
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
    this.loadMakers();
    this.loadCategory();
    this.loadUnits();

    // Side Filter
    this.searchFormMain = this.fb.group({ ...this.defaultSearch });
  }

  get fm() { return this.spareLibraryForm.controls };
  get sfm() { return this.searchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, LibraryNavEnum.SpareLibrary).subscribe((response) => {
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
    if (this.isSearch) {
    this.searchData(status);
    return;
    }
   
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.loader.start();
    this.libraryService.getSpares(this.searchForm.value)
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (response) => {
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

  clear() {
    this.spareLibraryForm.reset();
    this.fm.libSpareId.setValue(0);
    this.fm.inventoryName.setValue('');
    this.fm.makerId.setValue('');
    this.fm.categoryId.setValue('');
    this.fm.unitId.setValue('');
    this.fm.makerReference.setValue('');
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
  loadSpareLibraryToStatus(value: number) {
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
          this.libraryService.archiveSpareLibrary(numSelected).subscribe(result => {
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
          this.libraryService.UnArchiveSpareLibrary(numSelected).subscribe(result => {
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
    this.libraryService.getSpares(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }

  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.libSpareId, delete item.unitId, delete item.makerId, delete item.categoryId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Maintenance Library', 'Maintenance Library');
  }

  onSubmit(form: any) {
    this.loader.start();
    this.libraryService.addSpareLibrary(form.value)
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

  loadMakers() {
    this.typemasterService.getMakersss(0)
      .subscribe((response) => {
        if (response.status) {
          this.makers = response.data;
        } else {
          this.makers = [];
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
          this.categories = response.data.filter(x => x.categoryType.toLowerCase() == 'inventory');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadUnits() {
    this.unitservice.GetunitList(0)
      .subscribe((response) => {
        if (response.status) {
          this.units = response.data;
        } else {
          this.units = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  close() {
    this.spareLibraryForm.reset();
    this.spareLibraryForm.controls.libSpareId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  Updatedata(id) {
    this.selectedIndex = id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.libraryService.getSpareLibraryById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.spareLibraryForm.patchValue(response.data);
          this.pkey = response.data.libSpareId;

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

    const tableName = 'tblSpareLibrary';
    const pk = row.libSpareId.toString();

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

  //Side Filter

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
  debugger
  const payload = {
    ...this.searchFormMain.getRawValue(),
    pageNumber: this.pageNumber,
    pageSize: this.rows,
    status: this.searchForm.value.status ?? 0,   // CHANGE: use the real active/archived control
    excel: 'False'
  };

  this.libraryService.SpareLibrarySearch(payload)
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
