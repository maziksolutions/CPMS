import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Keys } from '../../Shared/localKeys';
import { RightsModel } from '../../Models/page-rights';
import { DialogModule } from 'primeng/dialog';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Router } from '@angular/router';
import { UserManagementService } from 'src/app/services/user-management.service';
import { moduleEnum, registerNavEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { DialogService } from 'primeng/dynamicdialog';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { finalize } from 'rxjs';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';

declare let Swal, $, PerfectScrollbar: any;
@Component({
  selector: 'app-inventory-type-master',
  templateUrl: './inventory-type-master.component.html',
  styleUrls: ['./inventory-type-master.component.css'],
  providers: [DialogService]
})
export class InventoryTypeMasterComponent extends PaginatedListBase implements OnInit {
  InventoryTypefrm: FormGroup;  pkey: number = 0;
  dataSource: any[]; selectedIndex: any;
  selection: any[]; 
  // rows: number = 200; PageTotal: any; first: number = 0; pageNumber: number = 0; flag;
  rights: RightsModel; searchForm: FormGroup; currentPage = 0; page: number = 1;
  deletetooltip: any; hierarchyComp: boolean = false;
  @ViewChild('searchInput') searchInput: ElementRef;
  

  constructor(private fb: FormBuilder, public dialog: DialogService, private exportExcelService: ExportExcelService,
    private unitmasterService: UnitmasterService, private swal: SwalToastService,private router: Router, private userManagementService: UserManagementService, 
    private loader: NgxUiLoaderService,
    private centralAuditLogService: CentralAuditLogService) { super(); }
  ngOnDestroy() {
    $('#jobType').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#jobType').addClass('active');
    }, 500)
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    this.InventoryTypefrm = this.fb.group({
      inventoryTypeId: [0],
      inventoryTypeCode: ['', [Validators.required]],
      inventoryType: ['', [Validators.required]],
      description: [''],
      consumables: ['', [Validators.required]],
      isHierarchyComponent: ['']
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
  }
  get fm() { return this.InventoryTypefrm.controls };
  get sfm() { return this.searchForm.controls };
  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, registerNavEnum.inventorytype).subscribe((response) => {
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
  // onPageChange(event: any) {
  //   if (event == undefined) {

  //   }
  //   else {
  //     this.rows = event.rows;
  //     this.pageNumber = event.page;
  //     this.loadData(this.flag);
  //   }
  // }
  loadData(status: number) {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.loader.start();
    this.unitmasterService.getinventorydatas(this.searchForm.value)
    .pipe(
      finalize(() => this.loader.stop())
    )
      .subscribe({
      next: (response) => {
        this.flag = status;
        this.dataSource = response.data;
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
  onSubmit(form: any) {
    this.loader.start();
    this.unitmasterService.addinventorytype(form.value)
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
          (error) => {
            //  this.loader.stop();
          }
        }
      });
    this.loader.stop();
  }
  resetform() {
    this.InventoryTypefrm.reset();
    this.fm.inventoryTypeId.setValue(0);
  }
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import Inventory Type Master Data", tablename: "tblInventoryType", columname: "InventoryTypeCode", columname1: "InventoryType" },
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
    this.unitmasterService.getinventoryid(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.InventoryTypefrm.patchValue(response.data);
          this.pkey = response.data.inventoryTypeId;
        }
      },
        (error) => {

        });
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
          this.unitmasterService.Unarchiveinventortype(numSelected).subscribe(result => {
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
          this.unitmasterService.deleteinventortype(numSelected).subscribe(result => {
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
  applyFilter() {
    // this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
    // this.pageChanged(this.pageEvent);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  // showMessage(msg: string, type: string = '') {
  //   this.snackBar.open(msg, '', {
  //     duration: 1500,
  //     panelClass: type == 'danger' ? ['red-snackbar'] : ['blue-snackbar']
  //   });
  // }
  clear() {
    this.InventoryTypefrm.reset();
    this.InventoryTypefrm.controls.consumables.setValue('');
    this.InventoryTypefrm.controls.inventoryTypeId.setValue(0);
    (document.getElementById('abc') as HTMLElement).focus();
  }

  close() {
    this.InventoryTypefrm.reset();
    this.InventoryTypefrm.controls.consumables.setValue('');
    this.InventoryTypefrm.controls.inventoryTypeId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.unitmasterService.getinventorydatas(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.inventoryTypeId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Inventory', 'Inventory Master');
  }

  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.inventoryTypeId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else
      data = [{ InventoryTypeCode: '', InventoryType: '', Consumables: '', hierarchyComponent: '', Description: '' }];
    this.exportExcelService.LoadSheet(data, 'InventoryLoadSheet', 'Inventory Load Sheet', 3);
  }


  //#region Pagination
  // onChangePage(event: PaginatorState) {
  //   this.first = event.first ?? 0;
  // }


  loadDataInventoryTypeToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }

   openHistoryPopup(row: any) {
    const tableName = 'tblInventoryType'; 
    const pk = row.inventoryTypeId.toString();
  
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
