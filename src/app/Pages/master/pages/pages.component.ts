import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Router } from '@angular/router';
import { Keys } from '../../Shared/localKeys';
import { configurationEnum, moduleEnum } from '../../Shared/rights-enum';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { finalize } from 'rxjs';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';

declare let Swal, $: any;
@Component({
  selector: 'app-pages',
  templateUrl: './pages.component.html',
  styleUrls: ['./pages.component.css'],
  providers: [DialogService]
})
export class PagesComponent extends PaginatedListBase implements OnInit{
  pageCategory: any;html: ''; page: number = 1;
  pageAlertNoti: number = 1; pageAlert: number = 1;
  pageForm: FormGroup; pkey: number = 0; flagalarmNotif;
  dataSource:any[]; deletetooltipss: any;
  notificationDataSource:any[];
  alertDataSource:any[];
  selection:any[];
  notificationSelection:any[];
  alertSelection:any[];
  rights: RightsModel; searchFormAlarmNotif: FormGroup;
  PageTotalAlert: any;
  PageTotalNotification: any;
  searchForm: FormGroup; alertFrm: FormGroup; pageAlertFrm: FormGroup; searchAlertFrm: FormGroup;
  flagNoti;
  PageId: any;
  flagAlert: number;
  Page: any;
  pageAlerts: any;
  allAlerts: any;
  selectedIndex: any;
  userName: any; alertNotipageNumber: number = 0;alertpageNumber: number = 0;
  deletetooltip: any;
  // rows: number = 200; pageNumber: number = 0; first: number = 0; PageTotal: any; flag;
  rowsAlarmNotif: number = 20;
  rowsAlarm: number = 20;
  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService,public dialog: DialogService,
    private unitmasterService: UnitmasterService, private swal: SwalToastService, private userManagementService: UserManagementService, private router: Router, private loader: NgxUiLoaderService,) { 
      super();
    }
    ngOnInit(): void {
      this.userName = localStorage.getItem(Keys.userName);
      this.pageForm = this.fb.group({
        pageId: [0],
        pageCategoryId: ['', [Validators.required]],
        url: ['', [Validators.required]],
        page: ['', [Validators.required]],
        specialFields: ['']
      });
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });
      this.searchFormAlarmNotif = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rowsAlarmNotif],
        status: ['0'],
        keyword: [''],
        pageId: [''],
      });
      this.alertFrm = this.fb.group({
        alertConfigId: [0],
        pageAlertId: ['', [Validators.required]],
        description: [''],
        frequency: ['', [Validators.required]],
        emailTemplate: [''],
        pageId: [''],
      });
      this.searchAlertFrm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rowsAlarm],
        status: ['0'],
        keyword: [''],
        pageId: [''],
      });
  
      this.pageAlertFrm = this.fb.group({
        pageAlertId: [0],
        alertName: ['', [Validators.required]],
        pageId: [''],
      });
      this.loadData(0);
    this.loadRights();
    this.loadPageCategory();
    this.loadAllAlerts();
    this.loadAlertData(0);
    
}
get fm() { return this.pageForm.controls };
get sfm() { return this.searchForm.controls };
get afm() { return this.alertFrm.controls };
get sfman() { return this.searchFormAlarmNotif.controls };
get sfa() { return this.searchAlertFrm.controls };
loadPageCategory() {
  this.unitmasterService.getPageCategories(0)
    .subscribe((response) => {
      if (response.status) {
        this.pageCategory = response.data;
      } else {
        this.pageCategory = [];
      }
    },
      (error) => {
        console.log(error);
      })
}

loadRights() {
  this.userManagementService.checkAccessRight(moduleEnum.PMS,configurationEnum.pages).subscribe((response) => {
    if (response.status) {
      this.rights = response.data;
    } else {
      this.rights = new RightsModel();
      this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = false;
    }
    if (!this.rights.viewRight) {
      alert('You have no view right')
      //this.router.navigate(['welcome']);
    }
  }, (error) => {
    console.log(error);
  })
}

loadData(status: number) {
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows)
  this.sfm.excel.setValue('False');
  this.loader.start();
  this.unitmasterService.getPages(this.searchForm.value)
   .pipe(finalize(() => this.loader.stop()))
    .subscribe(response => {
      this.flag = status;
      this.dataSource = response.data;
      this.PageTotal = response.total;
      this.clear();
      if (response.total == 0) {
          this.first = 0;
          // this.first = -1;
        }
      // (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      // (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    });
}
onSubmit(form: any) {
   this.loader.start();
  this.unitmasterService.addPage(form.value)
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
Updatedata(id) {
  this.selectedIndex = id;
  (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
  (document.getElementById('collapse1') as HTMLElement).classList.add("show");
  this.unitmasterService.getPageById(id)
    .subscribe((response) => {
      if (response.status) {
        $("html, body").animate({ scrollTop: 0  }, "fast");
        this.pageForm.patchValue(response.data);
        this.pkey = response.data.pageId;

      }
    },
      (error) => {

      });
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
        this.unitmasterService.archivePage(numSelected).subscribe(result => {
          this.selection=[];
          this.swal.success(message);
          this.loadData(this.flag);
        })
      }
    })
  } else {
    this.swal.info('Select at least one row');
  }
}
UnArchiveData(){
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
        this.unitmasterService.UnArchivePage(numSelected).subscribe(result => {
          this.selection=[];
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
clear() {
  this.pageForm.reset();
  this.pageForm.controls.pageId.setValue(0);
  this.pageForm.controls.pageCategoryId.setValue('');
  (document.getElementById('abc') as HTMLElement).focus();
}
generateExcel() {
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows)
  this.sfm.excel.setValue('True');
  this.unitmasterService.getPages(this.searchForm.value)
  .subscribe((response) => {
    if (response.data.length == 0)
    this.swal.info('No data to Export');
  else
  this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

  });
}
exportAsXLSX(data: any[]): void {
  data.forEach((item) => {

    item.pageCategories = item.pageCategories.pageCategory;

    delete item.pageId, delete item.pageCategoryId
      delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
  })
  this.exportExcelService.exportAsExcelFile(data, 'Pages', 'Pages');
}

exportLoadSheet() {
  var data;
  const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
  if (numSelected.length > 0) {
    data = numSelected;
    data.forEach((item) => {
      delete item.pageId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
  }
  else {
    data = [{ page: '' ,url: ''}];
  }
  this.exportExcelService.LoadSheet(data, 'PageLoadSheet', 'Page Load Sheet', 1);
}

close() {
  this.pageForm.reset();
  this.pageForm.controls.pageId.setValue(0);
  this.pageForm.controls.pageCategoryId.setValue('');
  (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
  (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
}

openModal() {
  const dialogRef = this.dialog.open(ImportDataComponent, {
    width: '500px',
    data: { modalTitle: "Import Page Master", tablename: "tblPage", columname: "Page" },
  });
  dialogRef.onClose.subscribe(result => {
    if (result === 'success') {
      this.loadData(this.flag);
    }
  });
}


  //#region  Notification/Alerts


  OpenModalPopup(id) {
    this.PageId = id;
    $("#OpenModalPopup").modal('show');
    this.loadNotificationData(0);
    this.loadPageAlerts();
  }


  loadNotificationData(status: number) {

    this.notificationSelection=[];
    this.sfman.pageNumber.setValue(this.alertNotipageNumber);
      this.sfman.pageSize.setValue(this.rowsAlarmNotif);
      this.sfman.pageId.setValue(this.PageId);
    this.userManagementService.getAlertss(this.searchFormAlarmNotif.value)
      .subscribe(response => {
        this.flagNoti = status;
        this.notificationDataSource = response.data;
        this.PageTotalNotification = response.total;
        // this.notificationDataSource.sort = this.notificationSort;
        // this.notificationDataSource.paginator = this.notificationPaginator;
      });
  }

  onPageChangeNotificationData(event: any) {
    if (event == undefined) {

    }
    else {
    this.rowsAlarmNotif =  event.rows;
    this.alertNotipageNumber =  event.page;
    this.loadNotificationData(this.flag);
    }
}
  applyFilterNotification() {
    this.pageAlertNoti = 1; this.alertNotipageNumber = 0;
    this.loadNotificationData(this.flagNoti);
    // filterValue = filterValue.trim();
    // filterValue = filterValue.toLowerCase();
    // this.notificationDataSource.filter = filterValue;
  }
  clearSearchInputNotification() {
this.sfman.keyword.setValue('');
    // this.searchInputNoti.nativeElement.value = '';
    //this.applyFilter(this.searchInputNoti.nativeElement.value)
    this.applyFilterNotification();
  }

  clearNotification() {
    this.alertFrm.reset();
    this.alertFrm.controls.alertConfigId.setValue(0);
    this.alertFrm.controls.pageAlertId.setValue('');
   (document.getElementById('collapse2') as HTMLElement).classList.add("collapse");
   (document.getElementById('collapse2') as HTMLElement).classList.remove("show");
  }

  // clearNotification() {
  //   this.alertFrm.reset();
  //   this.alertFrm.controls.alertConfigId.setValue(0);
  //   $('#summernote').summernote('reset');
  //   // $('#summernote').reset();
  //   (document.getElementById('collapse2') as HTMLElement).classList.remove("collapse");
  //   // (document.getElementById('summernote') as HTMLElement).focus();

  // }

  DeleteNotificationData() {
    var message = ""
    var title = "";

    // if (this.flagNoti == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
      message = "Archived successfully.";
      title = "you want to archive data."

    // }
    const numSelected = this.notificationDataSource.filter((val) => this.notificationSelection?.includes(val));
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
          this.userManagementService.archiveAlert(numSelected).subscribe(result => {
            this.notificationSelection=[];
            this.swal.success(message);
            this.loadNotificationData(this.flagNoti);
          })


        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveNotificationData(){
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
      // const numSelected = this.selection.selected;
      const numSelected = this.notificationDataSource.filter((val) => this.notificationSelection?.includes(val));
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
          this.userManagementService.UnarchiveAlert(numSelected).subscribe(result => {
            this.notificationSelection=[];
            this.swal.success(message);
            this.loadNotificationData(this.flagNoti);
          })


        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  onSubmitNotification(form: any) {
    this.loader.start();
    // var data = $("#summernote").val();
    this.afm.emailTemplate.setValue(this.afm.emailTemplate.value);
    this.afm.pageId.setValue(this.PageId);
    this.userManagementService.addAlert(form.value)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.clearNotification();
          this.loadNotificationData(0);
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.clearNotification();
          this.loadNotificationData(0);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
          this.loadNotificationData(0);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
          this.loadNotificationData(0);
        }
        else {
        }
      });
      this.loader.stop();
  }


  // isAllNotificationSelected() {
  //   const numSelected = this.notificationSelection.selected.length;
  //   const numRows = !!this.notificationDataSource && this.notificationDataSource.filteredData.length;
  //   return numSelected === numRows;
  // }
  // masterNotificationToggle() {
  //   this.isAllSelected() ? this.notificationSelection.clear() : this.notificationDataSource.filteredData.forEach(r => this.notificationSelection.select(r));
  // }
  // /** The label for the checkbox on the passed row */
  // checkboxNotificationLabel(row: any): string {
  //   //console.log(row);
  //   if (!row) {
  //     return `${this.isAllSelected() ? 'select' : 'deselect'} all`;
  //   }
  //   return `${this.notificationSelection.isSelected(row) ? 'deselect' : 'select'} row ${row.UserId + 1}`;
  // }

  UpdateNotificationdata(id) {
    (document.getElementById('collapse2') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse2') as HTMLElement).classList.add("show");
    this.userManagementService.getAlert(id)
      .subscribe((response) => {
        if (response.status) {
          this.alertFrm.patchValue(response.data);
          this.alertFrm.controls.emailTemplate.setValue(response.data.emailTemplate)
        }
      },
        (error) => {

        });
  }

  //#endregion

  //#region  Page Alerts

  openModalPage(id, page) {
    this.clearAlerts();
    this.PageId = id;
    this.Page = page;
    $("#openModalPage").modal('show');
    this.loadAlertData(0);
  }

  checkAlerts(pageId) {
    var checkAlert = this.allAlerts.filter(x => x.pageId == pageId);
    if (checkAlert.length > 0)
      return true;
    else
      return false;
  }

  loadPageAlerts() {
    this.userManagementService.getPageAlerts(0, this.PageId)
      .subscribe(response => {
        this.pageAlerts = response.data;
        this.alertFrm.controls.pageAlertId.setValue('');
      });
  }
  loadAllAlerts() {
    this.userManagementService.getAllAlerts()
      .subscribe(response => {
        this.allAlerts = response.data;
      });
  }
  loadAlertData(status: number) {
    this.alertSelection=[];
    this.sfa.pageNumber.setValue(this.alertpageNumber);
      this.sfa.pageSize.setValue(this.rowsAlarm);
      this.sfa.pageId.setValue(this.PageId);
    this.userManagementService.getPageAlertss(this.searchAlertFrm.value)
      .subscribe(response => {
        this.flagAlert = status;
        this.alertDataSource = response.data;
        this.PageTotalAlert = response.total;
        // this.alertDataSource.sort = this.alertSort;
        // this.alertDataSource.paginator = this.alertPaginator;
        this.clear();
          (document.getElementById('collapse3') as HTMLElement).classList.remove("show");      
      });
  }

  applyFilterAlert() {
    this.pageAlert = 1; this.alertpageNumber = 0;
    this.loadAlertData(this.flagAlert);
  }


  clearSearchInputAlert() {
    this.sfa.keyword.setValue('');
    this.applyFilterAlert();
  }

  clearAlerts() {
    this.pageAlertFrm.reset();
    this.pageAlertFrm.controls.pageAlertId.setValue(0);
   (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
   (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }
  
  DeleteAlerts() {
    var message = ""
    var title = "";

    // if (this.flagAlert == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
      message = "Archived successfully.";
      title = "you want to archive data."

    // }
    const numSelected = this.alertDataSource.filter((val) => this.alertSelection?.includes(val));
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
          this.userManagementService.archivePageAlert(numSelected).subscribe(result => {
            this.alertSelection=[];
            this.swal.success(message);
            this.loadAlertData(this.flagAlert);
          })


        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }

  UnArchiveAlerts(){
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
    // const numSelected = this.selection.selected;
    const numSelected = this.alertDataSource.filter((val) => this.alertSelection?.includes(val));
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
          this.userManagementService.UnArchivePageAlert(numSelected).subscribe(result => {
            this.alertSelection=[];
            this.swal.success(message);
            this.loadAlertData(this.flagAlert);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }
  }
  onPageChangeAlert(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rowsAlarm;
    this.pageNumber =  event.alertpageNumber;
    this.loadAlertData(this.flagAlert);
    }
}
  
  onSubmitAlert() {
    this.loader.start();
    this.pageAlertFrm.controls.pageId.setValue(this.PageId);
    this.userManagementService.addPageAlert(this.pageAlertFrm.value)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.clearAlerts();
          this.loadAlertData(0);
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.clearAlerts();
          this.loadAlertData(0);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
          this.loadAlertData(0);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
          this.loadAlertData(0);
        }
        else {
        }
      });
      this.loader.stop();
  }


  // isAllAlertSelected() {
  //   const numSelected = this.alertSelection.selected.length;
  //   const numRows = !!this.alertDataSource && this.alertDataSource.filteredData.length;
  //   return numSelected === numRows;
  // }
  // masterAlertToggle() {
  //   this.isAllAlertSelected() ? this.alertSelection.clear() : this.alertDataSource.filteredData.forEach(r => this.alertSelection.select(r));
  // }
  // /** The label for the checkbox on the passed row */
  // checkboxAlertLabel(row: any): string {
  //   //console.log(row);
  //   if (!row) {
  //     return `${this.isAllAlertSelected() ? 'select' : 'deselect'} all`;
  //   }
  //   return `${this.alertSelection.isSelected(row) ? 'deselect' : 'select'} row ${row.UserId + 1}`;
  // }

  UpdateAlertdata(id) {
    (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.add("show");
    this.userManagementService.getPageAlert(id)
      .subscribe((response) => {
        if (response.status) {
          this.pageAlertFrm.patchValue(response.data);
        }
      },
        (error) => {

        });
  }

  //#endregion
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.loadData(this.flag);
    }
}

//#region Pagination 22.07.2025

// onChangePage(event: PaginatorState) {
//     this.first = event.first ?? 0;
//   }
  

  loadDataPagesToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }

}
