import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Router } from '@angular/router';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, registerNavEnum } from '../../Shared/rights-enum';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { finalize } from 'rxjs';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';

declare let Swal, $, PerfectScrollbar: any;
@Component({
  selector: 'app-category-master',
  templateUrl: './category-master.component.html',
  styleUrls: ['./category-master.component.css'],
  providers: [DialogService]
})
export class CategoryMasterComponent extends PaginatedListBase implements OnInit {
  dataSource: any[]; errorMsg; otherToggle: boolean = false;
  indLoading = false; page: number = 1;
  status: number = 0; deletetooltip: any;
  math: Math = Math;
  size: number = 200; editAddModal: boolean;
  categoryId: any; 
  total: number; 
  selectedIndex: any;
  exceldata: any; pkey: number = 0;
  selection: any[]; Swal: any;
  LocalStorgaecategoryId: string = '0';
  keyword: string = '';
  searchForm: FormGroup;
  categories: any[];
  neworderarray: any[];
  typefrm: FormGroup;
  rights: RightsModel;
  // first: number = 0; PageTotal: any; pageNumber: number = 0; rows: number = 200; flag: number;
  constructor(private fb: FormBuilder,
    private typemasterService: TypemasterService,
    private swal: SwalToastService,
    private exportExcelService: ExportExcelService,
    private userManagementService: UserManagementService, private router: Router, private authStatusService: AuthStatusService, public dialog: DialogService,
    private loader: NgxUiLoaderService,private centralAuditLogService: CentralAuditLogService
  ) { super(); }
  ngOnDestroy() {
    $('#category').removeClass('active');
  }
  ngAfterViewInit() {
    $('#category').addClass('active');
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    //var userId = this.authStatusService.userId();
    this.typefrm = this.fb.group({
      categoryId: ['0'],
      categoryName: ['', [Validators.required]],
      categoryCode: ['', [Validators.required]],
      categoryType: ['', [Validators.required]],
      description: [''],
      otherRequired: ['']
    });

    this.searchForm = this.fb.group({
      categoryId: [''],
      pageSize: [this.rows],
      pageNumber: [''],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });
    this.loadRights();
    this.loadData(0);
    //this.loadCategoryMaster();
  }
  get tfm() { return this.typefrm.controls };
  get sfm() { return this.searchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, registerNavEnum.category).subscribe((response) => {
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
  applyFilter() {
    //  this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
    // this.pageChanged(this.pageEvent);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  
  loadData(status: number) {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.loader.start();
    this.typemasterService.getCategoriess(this.searchForm.value)
      .pipe(
        finalize(() => this.loader.stop())
      )
      .subscribe({
        next: (response) => {
          this.flag = status;
          this.dataSource = response.data;
          //  this.PageTotal = response.total;
          // this.dataSource.paginator = this.paginator;
          //  this.clear();

          this.PageTotal = response.total;
          this.clear();
          if (response.total == 0) {
            // this.first = -1;
            this.first = 0;
          }

          (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
        },
        error: () => {
          this.dataSource = [];
          this.PageTotal = 0;
        }
      });
  }

  resetform() {
    this.typefrm.reset();
    this.tfm.categoryId.setValue(0);
    this.typefrm.controls.categoryType.setValue('');
  }
  loadCategoryMaster() {
    this.typemasterService.getCategoryMasterPaginate(this.page, this.sfm.pageSize.value, this.status)
      .subscribe((response) => {
        if (response.status) {
          this.total = response.total;
          this.categories = response.data;
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  onSubmit(form: any) {
    this.loader.start();
    this.typemasterService.addCategory(form.value)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.clear();
          this.loadData(0);
          this.clear();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.clear();
          this.loadData(0);
          this.clear();
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist.');
          this.loader.stop();
          this.loadData(0);
        }
        else if (data.message == "not found") {
          this.swal.info('Data does not exist');
          this.loader.stop();
          this.loadData(0);
          this.clear();
        }
        else {
          (error) => {
            //  this.loader.stop();
          }
        }

      });
    this.loader.stop();
  }
  clear() {
    this.typefrm.reset();
    this.typefrm.controls.categoryId.setValue(0);
    this.typefrm.controls.categoryType.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();

    // classList.remove("collapse");
  }
  DeleteData() {
    var message = ""
    var title = "";

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Archived successfully.";
    title = "you want to archive data."

    // }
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
          this.typemasterService.archiveCategory(numSelected).subscribe(result => {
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
    // if (this.flag == 1) {
    message = "Un-archived successfully.";
    title = "you want to un-archive data."
    // }
    // else {
    //   message = "Archived successfully.";
    //   title = "you want to archive data."

    // }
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
          this.typemasterService.UnArchiveCategory(numSelected).subscribe(result => {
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
    this.typemasterService.getCategoriess(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }

  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      CategoryCode: item.categoryCode, CategoryName: item.categoryName, CategoryType: item.categoryType, Description: item.description,
      OtherSpecificationRequired: item.otherRequired == true ? 'Yes' : 'No'

    }));
    // this.neworderarray = data.sort((a, b) => a[1] - (b[1]));
    // this.neworderarray.forEach(function (item) {
    //   delete item.categoryId, delete item.isDeleted, delete item.recDate, delete item.modifiedDate, delete item.modifiedBy, delete item.createdBy
    // });
    this.exportExcelService.exportAsExcelFile(data, 'Category Master', 'Category Master');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.categoryId, delete item.isDeleted, delete item.recDate, delete item.modifiedDate, delete item.modifiedBy, delete item.createdBy
      });
    }
    else
      data = [{ categoryCode: '', categoryName: '', categoryType: '', description: '' }];
    this.exportExcelService.LoadSheet(data, 'CategoryTypeLoadSheet', 'CategoryType Load Sheet', 3);
  }
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import Category Master Data", tablename: "tblCategory", columname: "CategoryName", columname1: "CategoryCode" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }
  Updatedata(id) {
    this.selectedIndex = id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.typemasterService.getCategorybyid(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.typefrm.patchValue(response.data);
          this.pkey = response.data.jobTypeId;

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

  loadDataCategoryToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblCategory'; 
    const pk = row.categoryId.toString();
  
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
