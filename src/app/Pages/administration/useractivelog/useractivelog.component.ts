import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { administrationNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
declare let Swal, $: any;

@Component({
  selector: 'app-useractivelog',
  templateUrl: './useractivelog.component.html',
  styleUrls: ['./useractivelog.component.css']
})
export class UseractivelogComponent {
  departmentForm: FormGroup; flag; pkey: any = 0; searchForm: FormGroup; searchForm1: FormGroup;
  dataSource: any[];
  dataSource2: any[]
  page: number = 1; selection: any[];
  departments: any; PageTotal: number; status: number = 0;
  rights: RightsModel; pageNumber: number = 0; selectedIndex: number;
  rows: number = 20;
  UserSpendingTime: any;
  PageTotal2: any;
  flag2;
  users: any[];
  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService,
    private userManagementService: UserManagementService,
    private router: Router, private swal: SwalToastService) { }

  ngOnInit(): void {
    this.selectedIndex = 0;

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      userId: [0],      
    });

      this.searchForm1 = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      userId: [0],
      fromDate: [''],
      toDate: [''],
    });

    this.loadRights();
    this.loadData(0);
    this.loadData2(0)
    this.loadUser()
  }

  get sfm() { return this.searchForm.controls };
  get sfm1() { return this.searchForm1.controls };



  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION, administrationNavEnum.department).subscribe((response) => {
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



  loadUser() {
    this.userManagementService.getUser(0)
      .subscribe((response) => {
        if (response.status) {
          this.users = response.data;
        }
      });
  }


  loadData(status: number) {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.userManagementService.getActiveRecord(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.data.length;

      });
  }


  loadData2(status: number) {
    debugger
    this.selection = [];
    this.sfm1.pageNumber.setValue(this.pageNumber);
    this.sfm1.pageSize.setValue(this.rows);
    this.sfm1.excel.setValue('False');

    this.searchForm1.value   

    this.userManagementService.getActiveRecord2(this.searchForm1.value)
      .subscribe(response => {
        this.flag2 = status;
        this.dataSource2 = response.data;
        console.log("tabb2",this.dataSource2)
        this.PageTotal2 = response.total;

      });
  }


  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadData2(this.flag2);

    if(this.sfm1.fromDate.value != "" || this.sfm1.fromDate.value != 0){
      this.loadData2(this.flag2);
    }

    else if(this.sfm1.toDate.value != "" || this.sfm1.toDate.value != 0 ){
      this.loadData2(this.flag2);
    }

    
  }

  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData(this.flag);
    }
  }


  onPageChange2(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData2(this.flag2);
    }
  }


  clearSearchInput() {
    debugger
    this.sfm1.keyword.setValue('');
    this.sfm1.userId.setValue(0);
    this.sfm1.fromDate.setValue('');
    this.sfm1.toDate.setValue('');
    this.applyFilter();
  }

  //Convert Minutes to Hours & minutes
  getFormattedTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  }


  //#region Tab 1 For Excel Download

  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.userManagementService.getActiveRecord(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }


  exportAsXLSX(data: any[]): void {

    let numSelected = this.dataSource.filter((val) => this.selection?.includes(val));

    if (numSelected.length != 0) {

      numSelected = this.dataSource.filter((val) => this.selection?.includes(val))

      numSelected.forEach((item) => {

        delete item.userId,
          delete item.RecDate, delete item.IsDeleted, delete item.ModifiedBy, delete item.ModifiedDate, delete item.CreatedBy

      })
      this.exportExcelService.exportAsExcelFile(numSelected, 'Application Usage Report', 'Application Usage Report');
    }
    else {
      data.forEach((item) => {

         item.loginTime = this.formatDate(item.loginTime);
         item.totalMinutesForToday = this.getFormattedTime(item.totalMinutesForToday);
         item.totalMinutesForLastWeek = this.getFormattedTime(item.totalMinutesForLastWeek);
         item.totalMinutesForLastMonth = this.getFormattedTime(item.totalMinutesForLastMonth);
         item.averageMinutes = this.getFormattedTime(item.averageMinutes);

        delete item.userId, delete item.loginTime,
        delete item.RecDate, delete item.IsDeleted, delete item.ModifiedBy, delete item.ModifiedDate, delete item.CreatedBy

      })
      this.exportExcelService.exportAsExcelFile(data, 'Application Usage Report', 'Application Usage Report');      
    }
  //  location.reload();
  }

  //#endregion



  //#region Excel Tab 2

  generateExcel1() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.userManagementService.getActiveRecord2(this.searchForm1.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX1(JSON.parse(JSON.stringify(response.data)));

      });
  }

  exportAsXLSX1(data: any[]): void {
    data.forEach((item) => {
      console.log("data", data)

      item.userName = item.user.userName,
      item.loginTime = this.formatDate(item.loginTime);

      delete item.userId, delete item.user, delete item.module, delete item.ip, delete item.country, delete item.city,
        delete item.recDate, delete item.userActiveRecordId, delete item.minutes, delete item.IsDeleted, delete item.ModifiedBy, delete item.ModifiedDate, delete item.CreatedBy
    })
    
    this.exportExcelService.exportAsExcelFile(data, 'User Active Details', 'User Active Details');
  }



private formatDate(dateString: string): string {
  if (dateString == null) {
    return '';
  } else {
    const date = new Date(dateString);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const day = date.getDate().toString().padStart(2, '0');
    const monthIndex = date.getMonth();
    const year = date.getFullYear();

    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');  // ✅ Added seconds

    return `${day}-${monthNames[monthIndex]}-${year} ${hours}:${minutes}:${seconds}`;
  }
}

  //#endregion




}
