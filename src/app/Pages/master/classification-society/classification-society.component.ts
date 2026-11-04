import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { UserManagementService } from 'src/app/services/user-management.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { Router } from '@angular/router';
import { SwalToastService } from 'src/app/services/swal-toast.service';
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

declare let Swal,$;
@Component({
  selector: 'app-classification-society',
  templateUrl: './classification-society.component.html',
  styleUrls: ['./classification-society.component.css'],
  providers: [DialogService]
})
export class ClassificationSocietyComponent extends PaginatedListBase implements OnInit{
  societyfrm: FormGroup;  pkey: number = 0; searchForm: FormGroup;
  dataSource:any[]; rights:RightsModel;selection:any[]; 
  selectedIndex: any;page: number = 1;

  // PageTotal: any; pageNumber: number = 0; rows: number = 200; first: number = 0; flag;

  constructor(private fb: FormBuilder,private userManagementService: UserManagementService, private exportExcelService: ExportExcelService,
    private unitmasterService: UnitmasterService, private router:Router,public dialog: DialogService, private swal: SwalToastService,
    private loader: NgxUiLoaderService,private centralAuditLogService: CentralAuditLogService) {super(); }

    ngOnInit(): void {
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
  
      this.societyfrm = this.fb.group({
        classificationId: [0],
        classificationName: ['', [Validators.required]],
        classificationCode: ['', [Validators.required]]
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
    get fm() { return this.societyfrm.controls };
    get sfm() { return this.searchForm.controls };
    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,registerNavEnum.classificationsociety).subscribe((response)=>{
  if(response.status){
  this.rights=response.data;
  }else{
    this.rights=new RightsModel(); 
    this.rights.addRight=this.rights.ammendRight=this.rights.deleteRight=this.rights.importRight=this.rights.viewRight=false;
  }
  if(!this.rights.viewRight){
    alert('you have no view right')
    this.router.navigate(['welcome']);
  }
      },(error)=>{
  console.log(error);
      })
    } 
    
  loadData(status: number) {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.loader.start();
    this.unitmasterService
      .getClassificationLists(this.searchForm.value)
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
            this.unitmasterService.deleteclassification(numSelected).subscribe(result => {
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
            this.unitmasterService.UnDeleteclassification(numSelected).subscribe(result => {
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
    onSubmit(form: any) {
      this.loader.start();
      this.unitmasterService.addclassification(form.value)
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
      this.societyfrm.reset();
      this.fm.classificationId.setValue(0);
    }
    Updatedata(id) {
  this.selectedIndex=id;
  
      (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.add("show");
      this.unitmasterService.getclassificationbyid(id)
        .subscribe((response) => {
          if (response.status) {
            $("html, body").animate({ scrollTop: 0  }, "fast");
            this.societyfrm.patchValue(response.data);
            this.pkey = response.data.classificationId;
          }
        },
          (error) => {
  
          });
    }
    applyFilter() {
      //this.page = 1; 
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(this.flag);
    }
    clearSearchInput(){
      this.sfm.keyword.setValue('');
      this.applyFilter();
   }
   openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: "Import Classification Society",data:{modalTitle:"",tablename:"tblClassification",columname:"ClassificationName",columname1:"ClassificationCode"},
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }  
  clear() {
    this.societyfrm.reset();
    this.societyfrm.controls.classificationId.setValue(0);
    (document.getElementById('abc') as HTMLElement).focus();
  }
  close() {
    this.societyfrm.reset();
    this.societyfrm.controls.classificationId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.unitmasterService.getClassificationLists(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.classificationId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'classification', 'classification Master');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.classificationId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else
      data = [{ classificationName: '', ClassificationCode: '' }];
    this.exportExcelService.LoadSheet(data, 'ClassificationLoadSheet', 'Classification Load Sheet',2);
  }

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
  

  loadDataClassificationSocietyToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblClassification'; 
    const pk = row.classificationId.toString();
  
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
