import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { HttpClient } from '@angular/common/http';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Router } from '@angular/router';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, registerNavEnum } from '../../Shared/rights-enum';
import { debounceTime, finalize, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';

declare let Swal,$;
@Component({
  selector: 'app-maker-master',
  templateUrl: './maker-master.component.html',
  styleUrls: ['./maker-master.component.css'],
  providers: [DialogService]
})
export class MakerMasterComponent extends PaginatedListBase implements OnInit{
  makerForm: FormGroup;  pkey: number = 0;
  searchEngCtrl: FormControl = new FormControl();
  @ViewChild('searchInput') searchInput: ElementRef;
  dataSource:any[];LocationList: any; searchForm: FormGroup;
  selection:any[];page: number = 1;
  isLoading: boolean;
  rights: RightsModel;selectedIndex: any;
  // PageTotal: any;pageNumber: number = 0;   first: number = 0;  rows: number = 200; flag;
  selected: any[];

  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService,public dialog: DialogService, private http: HttpClient,
    private swal: SwalToastService, private router: Router, private typemasterService: TypemasterService, 
    private userManagementService: UserManagementService, private loader: NgxUiLoaderService,
    private centralAuditLogService: CentralAuditLogService) { super();  }
    ngOnInit(): void {

      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined) {
        this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
  
  
      const urlRegex = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w\.-]+)+[\w\-\._~:/?#[\]@!\$&'\(\)\*\+,;=.]+$/;
  
      this.makerForm = this.fb.group({
        makerId: [0],
        makerCode: ['', [Validators.required]],
        makerName: ['', [Validators.required]],
        locationCode: ['0'],
        address1: ['', [Validators.required]],
        address2: [''],
        address3: [''],
        city: ['0'],
        country: ['0'],
        zipCode: ['', [Validators.required]],
        phoneNumber1: ['', [Validators.required]],
        phoneNumber2: ['0'],
        phoneNumber3: ['0'],
        email1: ['', [Validators.required]],
        email2: ['0'],
        email3: ['0'],
        website1: ['', [Validators.required, Validators.pattern(urlRegex)]],
        website2: ['0', [Validators.pattern(urlRegex)]],
        website3: ['0', [Validators.pattern(urlRegex)]],
      });
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });
      this.loadData(0);
      this.loadRights();
      this.FillLocation();
    }
    get fm() { return this.makerForm.controls };
    get sfm() { return this.searchForm.controls };
    loadRights() {
      this.userManagementService.checkAccessRight(moduleEnum.PMS, registerNavEnum.makerMaster).subscribe((response) => {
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
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.loader.start();
    this.typemasterService
      .getMakerss(this.searchForm.value)
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (response) => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;
          this.clear();
          if (response.total == 0) {
            this.first = 0;
            // this.first = -1;
          }
          (
            document.getElementById('collapse1') as HTMLElement
          ).classList.remove('show');
        },
        error: () => {
          this.dataSource = [];
          this.PageTotal = 0;
        },
      });
  }

    onSubmit(form: any) {
      this.loader.start();
      this.typemasterService.addMakers(form.value)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
             this.loader.stop();
            this.clear();
            this.loadData(this.flag);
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
      this.typemasterService.getMakerById(id)
        .subscribe((response) => {
          if (response.status) {
            $("html, body").animate({ scrollTop: 0  }, "fast");
            this.makerForm.patchValue(response.data);
            this.pkey = response.data.makerId;
            if (response.data.locationCode != null) {
              this.searchEngCtrl.setValue(response.data.codeList);
              this.makerForm.controls.city.setValue(response.data.codeList?.locationName + ',' + response.data.codeList?.state);
              this.makerForm.controls.country.setValue(response.data.codeList?.countryMaster?.countryName);
            }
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
            this.typemasterService.archiveMaker(numSelected).subscribe(result => {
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
            this.typemasterService.UnArchiveMaker(numSelected).subscribe(result => {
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
      this.makerForm.reset();
      this.searchEngCtrl.setValue("");
      this.makerForm.controls.makerId.setValue(0);
      (document.getElementById('abc') as HTMLElement).focus();
    }
  
    close() {
      this.makerForm.reset();
      this.makerForm.controls.makerId.setValue(0);
      (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
    }
    openModal() {
      const dialogRef = this.dialog.open(ImportDataComponent, {
        width: '500px',
        data: { modalTitle: "Import Maker Master Data", tablename: "tblMakerMaster", columname: "MakerCode", columname1: "MakerName" },
      });
      dialogRef.onClose.subscribe(result => {
        if (result === 'success') {
          this.loadData(this.flag);
        }
      });
    }
    generateExcel() {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('True');
      this.typemasterService.getMakerss(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
        this.swal.info('No data to Export');
      else
      this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
      });
    }
    exportAsXLSX(data: any[]): void {
      data = data.map(item => ({

        Code: item.makerCode, MakerName: item.makerName, Location: item.codeList?.countryMaster?.countryName, PhoneNumber: item.phoneNumber1,Email: item.email1,Website: item.website1,
                              }))
      data.forEach((item) => {
        //item.countryName = item.codeList?.countryMaster?.countryName;
        delete item.makerId, delete item.address1, delete item.city, delete item.address2, delete item.zipCode, delete item.address3, delete item.phoneNumber2, delete item.phoneNumber3, delete item.email2, delete item.email3, delete item.website2, delete item.website3, delete item.email3
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy, delete item.locationCode, delete item.codeList
      })
      this.exportExcelService.exportAsExcelFile(data, 'Maker Master', 'Maker Master');
    }
    //#region   Search Locatioon
  
  FillLocation() {
    this.searchEngCtrl.valueChanges
      .pipe(
        debounceTime(500),
        tap(() => {
          this.LocationList = [];
          this.isLoading = true;
        }),
        switchMap(value => this.http.get(environment.apiurl + "categoryMaster/searchLocation?search=" + value)
          .pipe(
            finalize(() => {
              this.isLoading = false
            }),
          )
        )
      )
      .subscribe(data => {
        if (data == undefined) {
          this.LocationList = [];
        } else {
          this.LocationList = data;
        }
      });
  }
  displayFn(user: any) {
    if (user) { return user.location; }
    else {
      return "";
    }
  }


  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.jobTypeId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else {
      data = [{
        MakerCode: '', MakerName: '', ZipCode: '', Address1: '', PhoneNumber1: '', Email1: '', Website1: '', Address2: '', Address3: '', PhoneNumber2: '',
        PhoneNumber3: '', Email2: '', Email3: '', Website2: '', Website3: '', LocationCode: ''
      }];
    }
    this.exportExcelService.LoadSheet(data, 'MakerMasterLoadSheet', 'Maker Master Load Sheet', 7);
  }
  // select crew
  getEngPosts(City) {
    this.makerForm.controls.locationCode.setValue(City.locationId);
    this.makerForm.controls.city.setValue(City.locationName + ',' + City.state);
    this.makerForm.controls.country.setValue(City.countryMaster?.countryName);
  }
  search($event: any) {

    this.typemasterService.loadautodata($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }
  //#endregion
//   onPageChange(event: any) {
//     if (event == undefined) {

//     }
//     else {
//     this.rows =  event.rows;
//     this.pageNumber =  event.page;
//     this.loadData(this.flag);
//     }
// }

// //#region Pagination 22.07.2025

//   onChangePage(event: PaginatorState) {
//     this.first = event.first ?? 0;
//   }
  

  loadDataMakerToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblMakerMaster'; 
    const pk = row.makerId.toString();
  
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
