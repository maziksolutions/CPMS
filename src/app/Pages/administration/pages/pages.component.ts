import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Keys } from '../../Shared/localKeys';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { RouteService } from 'src/app/services/route.service';
declare let Swal, $: any;
@Component({
  selector: 'app-pages',
  templateUrl: './pages.component.html',
  styleUrls: ['./pages.component.css'],
  providers: [DialogService]
})
export class PagesComponent implements OnInit {
  pageCategory: any; pageForm: FormGroup; flag; pkey: number = 0; searchForm: FormGroup;
  dataSource: any[]; page: number = 1; selectedIndex: number;
  notificationDataSource: any[]; pageTotalNoti: any = 0;
  alertDataSource: any[]; @ViewChild('searchInputNoti') searchInputNoti: ElementRef;
  selection: any[]; @ViewChild('searchInputAlert') searchInputAlert: ElementRef;
  notificationSelection: any[];
  alertSelection: any[];
  alertFrm: FormGroup; pageAlertFrm: FormGroup;
  flagNoti; PageTotal: number; PageId: any; html: '';
  pageName: any;

  config = {
    placeholder: '',
    tabsize: 2,
    toolbar: [
      ['misc', ['codeview', 'undo', 'redo']],
      ['style', ['bold', 'italic', 'underline', 'clear']],
      ['font', ['bold', 'italic', 'underline', 'strikethrough', 'superscript', 'subscript', 'clear']],
      ['fontsize', ['fontname', 'fontsize', 'color']],
      ['para', ['style', 'ul', 'ol', 'paragraph', 'height']],
      ['insert', ['table', 'picture', 'link', 'video', 'hr']]
    ],
    fontNames: ['Helvetica', 'Arial', 'Arial Black', 'Comic Sans MS', 'Courier New', 'Roboto', 'Times']
  }
  flagAlert: number;
  Page: any;
  pageAlerts: any;
  allAlerts: any; userName: any; pageNumber: number = 0;
  rows: number = 20;
  deletetooltips: any;
  alertTotal: any = 0;
  userId: any; currentRoute: string;

  constructor(private fb: FormBuilder, public dialog: DialogService, private exportExcelService: ExportExcelService,
    private unitmasterService: UnitmasterService, private swal: SwalToastService, private userManagementService: UserManagementService,
    private router: Router, private authStatusService: AuthStatusService, private routeService: RouteService) { }

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    this.userId = this.authStatusService.userId();
    if (this.userId === 'userId')
      this.userId = localStorage.getItem(Keys.userId);
    //const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined || this.userId === 'userId') {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    this.userName = localStorage.getItem(Keys.userName);

    this.routeService.getCurrentRoute().subscribe(route => {
      this.currentRoute = route;
    });
    // this.editor = new Editor();
    this.selectedIndex = 0;
    this.pageForm = this.fb.group({
      pageId: [0],
      pageCategoryId: ['', [Validators.required]],
      url: ['', [Validators.required]],
      page: ['', [Validators.required]],
      specialFields: ['']
    });

    this.alertFrm = this.fb.group({
      alertConfigId: [0],
      pageAlertId: [''],
      description: [''],
      frequency: [''],
      emailTemplate: [''],
      pageId: [''],
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });
    this.pageAlertFrm = this.fb.group({
      pageAlertId: [0],
      alertName: ['', [Validators.required]],
      pageId: [''],
    });
    this.loadPageCategory();
    this.loadData(0);
    $('#summernote').summernote({
      placeholder: 'Email Template',
      tabsize: 2,
      height: 120,
      toolbar: [
        ['style', ['style']],
        ['font', ['bold', 'underline', 'clear']],
        ['color', ['color']],
        ['para', ['ul', 'ol', 'paragraph']],
        ['table', ['table']],
        ['insert', ['link', 'picture', 'video']],
        ['view', ['fullscreen', 'codeview', 'help']]
      ]
    });
    this.loadAllAlerts();
  }
  get fm() { return this.pageForm.controls };
  get afm() { return this.alertFrm.controls };
  get sfm() { return this.searchForm.controls };

  loadPageCategory() {
    this.unitmasterService.getAdministrationPageCategories(0)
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

  loadData(status: number) {
    //   if (status == 1) {
    //     this.deletetooltip ='UnArchive';
    //     if ((document.querySelector('.fa-trash') as HTMLElement) != null) {
    //     (document.querySelector('.fa-trash') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
    //     (document.querySelector('.fa-trash') as HTMLElement).classList.remove("fa-trash", "text-danger");
    //   }
    // }
    //   else {
    //     this.deletetooltip='Archive';
    //     if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
    //       (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
    //       (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
    //     }
    //   }
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.unitmasterService.getAdministrationPagess(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
      });
  }
  onSubmit(form: any) {


    this.unitmasterService.addAdministrationPage(form.value)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.clear();
          this.loadData(0);

        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clear();
          this.loadData(0);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loadData(0);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loadData(0);
        }
        else {

        }

      });
  }
  Updatedata(id) {
    this.selectedIndex = id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.unitmasterService.getAdministrationPageById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.pageForm.patchValue(response.data);
          this.pkey = response.data.pageId;
          this.pageName = response.data.page;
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
          this.unitmasterService.archiveAdministrationPage(numSelected).subscribe(result => {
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
          this.unitmasterService.UnArchiveAdministrationPage(numSelected).subscribe(result => {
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
    this.page = 1; this.pageNumber = 0;
    this.loadData(0);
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
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.unitmasterService.getAdministrationPagess(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    // data.forEach((item) => {
    //   delete item.pageId,
    //     delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    data = data.map(item => ({
      Pages: item.page, PageURL: item.url, PageCategory: item.pageCategories?.pageCategory, SpecialPermissionsRequired: item.specialFields == true ? 'Yes' : 'No'
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Administration Pages', 'Administration Pages');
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
      data = [{ page: '' }];
    }
    this.exportExcelService.LoadSheet(data, 'AdministrationPageLoadSheet', 'Administration Page Load Sheet', 1);
  }
  close() {
    this.pageForm.reset();
    this.pageForm.controls.pageId.setValue(0);
    this.pageForm.controls.pageCategoryId.setValue('');
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  //Open Modal Pop-up to Importdata
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import Administration Page Master", tablename: "tblPage", columname: "Page" },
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
    //   if (status == 1) {
    //     this.deletetooltips ='UnArchive';
    //     if ((document.querySelector('.fa-trash') as HTMLElement) != null) {
    //     (document.querySelector('.fa-trash') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
    //     (document.querySelector('.fa-trash') as HTMLElement).classList.remove("fa-trash", "text-danger");
    //   }
    // }
    //   else {
    //     this.deletetooltips='Archive';
    //     if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
    //       (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
    //       (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
    //     }
    //   }
    this.userManagementService.getAlerts(status, this.PageId)
      .subscribe(response => {
        this.flagNoti = status;
        this.notificationDataSource = response.data;
        this.pageTotalNoti = response.total;
      });
  }

  applyFilterNotification(filterValue: string) {
    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();
  }
  clearSearchInputNotification() {
    this.searchInputNoti.nativeElement.value = '';
    this.applyFilter()
  }

  clearNotification() {
    this.alertFrm.reset();
    this.alertFrm.controls.alertConfigId.setValue(0);
    // $('#summernote').reset();
    (document.getElementById('collapse2') as HTMLElement).classList.remove("show");
    // (document.getElementById('collapse2') as HTMLElement).classList.remove("collapse");
    // (document.getElementById('summernote') as HTMLElement).focus();

  }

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
            this.notificationSelection = [];
            this.swal.success(message);
            this.loadNotificationData(this.flagNoti);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveNotificationData() {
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
            this.notificationSelection = [];
            this.swal.success(message);
            this.loadNotificationData(this.flagNoti);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }



  onSubmitNotification(form: any) {
    this.afm.emailTemplate.setValue(this.afm.emailTemplate.value);
    this.afm.pageId.setValue(this.PageId);
    this.userManagementService.addAlert(form.value)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.clearNotification();
          this.loadNotificationData(this.flagNoti);
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clearNotification();
          this.loadNotificationData(this.flagNoti);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loadNotificationData(this.flagNoti);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loadNotificationData(this.flagNoti);
        }
        else {

        }

      });
  }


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
    //   if (status == 1) {
    //     this.deletetooltips ='UnArchive';
    //     if ((document.querySelector('.fa-trash') as HTMLElement) != null) {
    //     (document.querySelector('.fa-trash') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
    //     (document.querySelector('.fa-trash') as HTMLElement).classList.remove("fa-trash", "text-danger");
    //   }
    // }
    //   else {
    //     this.deletetooltips='Archive';
    //     if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
    //       (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
    //       (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
    //     }
    //   }
    this.userManagementService.getPageAlerts(status, this.PageId)
      .subscribe(response => {
        this.flagAlert = status;
        this.alertDataSource = response.data;
        this.alertTotal = response.total;
      });
  }

  applyFilterAlert(filterValue: string) {
    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();
    // this.notificationDataSource.filter = filterValue;
  }
  clearSearchInputAlert() {
    this.searchInputAlert.nativeElement.value = '';
    this.applyFilter()
  }

  clearAlerts() {
    this.pageAlertFrm.reset();
    this.pageAlertFrm.controls.pageAlertId.setValue(0);
    // (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");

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
            this.alertSelection = [];
            this.swal.success(message);
            this.loadAlertData(this.flagAlert);
          })


        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveAlert() {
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
            this.alertSelection = [];
            this.swal.success(message);
            this.loadAlertData(this.flagAlert);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  onSubmitAlert() {
    this.pageAlertFrm.controls.pageId.setValue(this.PageId);
    this.userManagementService.addPageAlert(this.pageAlertFrm.value)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.clearAlerts();
          this.loadAlertData(0);
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clearAlerts();
          this.loadAlertData(0);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loadAlertData(0);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loadAlertData(0);
        }
        else {

        }

      });
  }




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
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData(this.flag);
    }
  }
  onPageChangeAlertss(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadAlertData(this.flagAlert);
    }
  }
  onPageChangeAlert(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadNotificationData(this.flagNoti);
    }
  }
}
