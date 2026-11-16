import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { CommonHistoryPopupComponentComponent } from 'src/app/Pages/common/common-history-popup-component/common-history-popup-component.component';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { LibraryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { LibraryService } from 'src/app/services/library.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs/operators';

declare let Swal, $: any;
@Component({
  selector: 'app-maintenance-procedure-library',
  templateUrl: './maintenance-procedure-library.component.html',
  styleUrls: ['./maintenance-procedure-library.component.css'],
    providers: [DialogService]
})
export class MaintenanceProcedureLibraryComponent extends PaginatedListBase implements OnInit  {

 maintenanceProcedureForm: FormGroup; flag; pkey: number = 0;
  dataSource: any[]; searchForm: FormGroup; rights: RightsModel;
  selection: any[];
  procedureId: any; Id: any;
  //Normalization Pagination Gurmani
  // PageTotal: any; pageNumber: number = 0; rows: number = 200; first: number = 0; page: number = 1; 

  // ---------- Side Filter ----------
searchFormMain: FormGroup;
isSearch = false;

typeOptions = [
  { label: 'Safety', value: 'Safety' },
  { label: 'Operational', value: 'Operational' },
];

private readonly defaultSearch = {
  procedure: '',
  procedureCode: '',
  procedureType: '',
  filterType: 8,        // 8 = Match All, 9 = Match Any
};
  
constructor(private fb: FormBuilder, private router: Router, public dialog: DialogService, 
            private userManagementService: UserManagementService,private exportExcelService: ExportExcelService, 
            private swal: SwalToastService, private route: ActivatedRoute,private libraryService: LibraryService,
            private CentralAuditLogService: CentralAuditLogService, private loader: NgxUiLoaderService) {
                    super(); //Normalization Pagination Gurmani

             }
ngOnDestroy() {
    $('#maintenanceProcedureLibrary').removeClass('active');
  }
  ngAfterViewInit() {    
    setTimeout(() => {
      $('#maintenanceProcedureLibrary').addClass('active');
    }, 500)
  }
ngOnInit(): void {
  const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined) {
        this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
      this.procedureId = atob(this.route.snapshot.paramMap.get('id')!);
          this.Id = atob(this.route.snapshot.paramMap.get('id')!);
      
          this.maintenanceProcedureForm = this.fb.group({
            procedureId: [0],
            procedureType: ['', [Validators.required]],
            procedure: ['', [Validators.required]],
            procedureCode: ['', [Validators.required]],
            description: ['']
          });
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

          this.loadRights();
          this.loadData(0);
}

get sfm() { return this.searchForm.controls };
  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, LibraryNavEnum.maintenanceProcedureLibrary).subscribe((response) => {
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
    this.loader.start();
    this.libraryService.getMaintenanceProceduress(this.searchForm.value)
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

  Updatedata(id) {
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.libraryService.getMaintenanceProcedureById(id)
      .subscribe((response) => {
        if (response.status) {
          this.maintenanceProcedureForm.patchValue(response.data);
          this.pkey = response.data.procedureId;
        }
      },
        (error) => {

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
          this.libraryService.archiveMaintenanceProcedure(numSelected).subscribe(result => {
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
          this.libraryService.UnArchiveMaintenanceProcedure(numSelected).subscribe(result => {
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
    this.libraryService.getMaintenanceProceduress(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.procedureId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Safety Maintenance Procedure', 'Safety Maintenance Procedure');
  }
  
  getLink(Id) {
    return `${btoa(Id)}`;
  }

  //#region Pagination 22.07.2025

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


  loadDataMaintenanceProToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }
loadDataMaintenanceProToType(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.sfm.type.setValue(value);
    this.loadData(this.flag);
  }

    openHistoryPopup(row: any) {
    const tableName = 'tblMaintenanceProcedureLibrary'; 
    const pk = row.procedureId.toString();
  
    this.CentralAuditLogService.getRecordHistory(tableName, pk).subscribe((logs: any[]) => {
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

  //side filter gurmani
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

  this.libraryService.MaintenanceProcedureSearch(payload)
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
