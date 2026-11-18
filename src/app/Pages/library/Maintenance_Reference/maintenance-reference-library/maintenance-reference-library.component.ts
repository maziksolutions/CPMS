import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { CommonHistoryPopupComponentComponent } from 'src/app/Pages/common/common-history-popup-component/common-history-popup-component.component';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { LibraryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { LibraryService } from 'src/app/services/library.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base'; //Normalization Pagination Gurmani
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs/operators';

declare let Swal,$: any;
@Component({
  selector: 'app-maintenance-reference-library',
  templateUrl: './maintenance-reference-library.component.html',
  styleUrls: ['./maintenance-reference-library.component.css'],
    providers: [DialogService]
})

export class MaintenanceReferenceLibraryComponent extends PaginatedListBase implements OnInit {
  pkey: number = 0;dataSource: any[]; searchForm: FormGroup; 
  rights: RightsModel;referenceId: any; Id: any; selection: any[]; 

  //Normalization Pagination Gurmani
  //PageTotal: any; pageNumber: number = 0; rows: number = 200; page: number = 1; first: number = 0; flag; 

  // ---------- Side Filter ----------
searchFormMain: FormGroup;
isSearch = false;

typeOptions = [
  { label: 'Procedure', value: 'Procedure' },
  { label: 'Schedule', value: 'Schedule' },
];

private readonly defaultSearch = {
  reference: '',
  referenceCode: '',
  referenceType: '',
  filterType: 8,        // 8 = Match All, 9 = Match Any
};

constructor(private fb: FormBuilder, public dialog: DialogService, private router: Router, private userManagementService: UserManagementService,
            private exportExcelService: ExportExcelService,private swal: SwalToastService, private route: ActivatedRoute,private libraryService: LibraryService,
            private loader: NgxUiLoaderService,
            private centralAuditLogService: CentralAuditLogService) 
            {
              super(); //Normalization Pagination Gurmani
             }
 ngOnDestroy() {
    $('#maintenanceReferenceLibrary').removeClass('active');
  }  
  ngAfterViewInit() {
    setTimeout(() => {
      $('#maintenanceReferenceLibrary').addClass('active');
    }, 500)
  }

ngOnInit(): void {  

const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

    this.referenceId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);


    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      type:['']
    });

    // Side Filter
    this.searchFormMain = this.fb.group({ ...this.defaultSearch });


    this.loadData(0);
    this.loadRights();

}
get sfm() { return this.searchForm.controls };

loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, LibraryNavEnum.maintenanceReferenceLibrary).subscribe((response) => {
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

    this.loader.start();
    this.selection = [];
    if (this.Id != '0') {
      this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchData') as string));
      this.pageNumber = this.sfm.pageNumber.value;
      this.rows = this.sfm.pageSize.value;
      this.Id = '0';
    }
    else {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
    }

    this.sfm.excel.setValue('False');
    localStorage.setItem('searchData', JSON.stringify(this.searchForm.getRawValue()))
    this.libraryService.getMaintenanceReferencess(this.searchForm.value)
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
          this.libraryService.archiveMaintenanceReference(numSelected).subscribe(result => {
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
          this.libraryService.UnArchiveMaintenanceReference(numSelected).subscribe(result => {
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
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.libraryService.getMaintenanceReferencess(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.referenceId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Maintenance Reference', 'Maintenance Reference');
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

  // //#region Pagination 22.07.2025

  // onChangePage(event: PaginatorState) {
  //   this.first = event.first ?? 0;
  // }

    getLink(Id) {
    return `${btoa(Id)}`;
  }

  loadDataMaintenanceRefToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }
loadDataMaintenanceRefToType(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.sfm.type.setValue(value);
    this.loadData(this.flag);
  }

  openHistoryPopup(row: any) {;
    const tableName = 'tblMaintenanceReferenceLibrary';
    const pk = row.referenceId.toString();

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

  const payload = {
    ...this.searchFormMain.getRawValue(),
    pageNumber: this.pageNumber,
    pageSize: this.rows,
    status: this.searchForm.value.status ?? 0,   // CHANGE: use the real active/archived control
    excel: 'False'
  };

  this.libraryService.MaintenanceReferenceSearch(payload)
    .pipe(finalize(() => this.loader.stop()))
    .subscribe({
      next: (response) => {
        if (status !== undefined) { this.flag = status; }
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

}
