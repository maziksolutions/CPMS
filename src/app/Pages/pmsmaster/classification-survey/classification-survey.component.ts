import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { Router } from '@angular/router';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, pmsMasterNavEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { DialogService } from 'primeng/dynamicdialog';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';
import { finalize } from 'rxjs';

declare let Swal,$: any;
@Component({
  selector: 'app-classification-survey',
  templateUrl: './classification-survey.component.html',
  styleUrls: ['./classification-survey.component.css'],
  providers: [DialogService]
})
export class ClassificationSurveyComponent extends PaginatedListBase implements OnInit {
  classificationSurveyfrm: FormGroup; pkey: number = 0;
  dataSource:any[];classificationlist:any;page: number = 1;
  selection:any[];
  rights:RightsModel;
  searchForm: FormGroup;selectedIndex: number; 
  // rows: number = 200; first: number = 0; pageNumber: number = 0; flag;   PageTotal: number;
    constructor(private fb: FormBuilder ,public dialog: DialogService, private router:Router,private exportExcelService: ExportExcelService,
    private swal: SwalToastService, private pmsgroupService: PmsgroupService,private unitservice : UnitmasterService,
    private userManagementService: UserManagementService, private loader: NgxUiLoaderService,
    private centralAuditLogService: CentralAuditLogService) { super(); }
    ngOnInit(): void {
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
      this.selectedIndex=0;
      this.classificationSurveyfrm = this.fb.group({
        surveyId: [0],
        classificationId: ['', [Validators.required]],
        code: ['', [Validators.required]],
        csmJob: ['', [Validators.required]],
        csmHeader: ['', [Validators.required]],
      });
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: [''],
      });
      this.loadRights();
  this. fillclassification();
  this.loadData(0);
    }
    get sfm() { return this.searchForm.controls };
    get csfm(){return this.classificationSurveyfrm.controls};

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsMasterNavEnum.classificationSurvey).subscribe((response)=>{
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
      this.selection=[];
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('False');
      this.loader.start();
      this.pmsgroupService.getClassificationSurvey(this.searchForm.value)
        .pipe(finalize(() => this.loader.stop()))
            .subscribe({
      next: (response) => {
          this.dataSource = response.data;
          this.flag = status;
          this.PageTotal = response.total;        
          this.clear();
          if (response.total == 0) {
          this.first = 0;
          // this.first = -1;
        }
            (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      },
      error: () => {
        this.dataSource = [];
        this.PageTotal = 0;
      }
    });
}
  
    fillclassification()
    {
      this.unitservice.getClassificationList(0)
      .subscribe(response => {
        if (response.status) {
          this.classificationlist = response.data;
        } else {
          this.classificationlist = [];
        }
      },
        (error) => {
          console.log(error);
        })   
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
            this.pmsgroupService.deleteClassificationSurvey(numSelected).subscribe(result => {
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
            this.pmsgroupService.UnDeleteClassificationSurvey(numSelected).subscribe(result => {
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
      this.pmsgroupService.addClassificationSurvey(form.value)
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
      this.selectedIndex=id;
      (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.add("show");
      this.pmsgroupService.getClassificationSurveybyid(id)
        .subscribe((response) => {
          if (response.status) {
            $("html, body").animate({ scrollTop: 0  }, "fast");
            this.classificationSurveyfrm.patchValue(response.data);
            this.pkey = response.data.surveyId;
          }
        },
          (error) => {
  
          });
    }
  
    clear() {
      this.classificationSurveyfrm.reset();
      this.classificationSurveyfrm.controls.surveyId.setValue(0);
      this.classificationSurveyfrm.controls.classificationId.setValue('');
      (document.getElementById('abc') as HTMLElement).focus();
    }
  
  
    filteredData() {
      //this.page = 1; 
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(this.flag);
      // this.pageChanged(this.pageEvent);
    }
    clearSearchInput(){
      this.sfm.keyword.setValue('');
      this.filteredData()
    }

    openModal() {
      const dialogRef = this.dialog.open(ImportDataComponent, {
        width: '500px',
        header: "Import Classification Survey Data",data:{modalTitle:"",tablename:"tblClassificationSurvey",columname:"slassificationId"},
      });
      dialogRef.onClose.subscribe(result => {
        if (result === 'success') {
          this.loadData(this.flag);
        }
      });
    }
    close() {
      this.classificationSurveyfrm.reset();
      this.classificationSurveyfrm.controls.surveyId.setValue(0);
      this.classificationSurveyfrm.controls.classificationId.setValue('');
      (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
    }

    generateExcel() {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('True');
      this.pmsgroupService.getClassificationSurvey(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
        this.swal.info('No data to Export');
      else
      this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
      });
    }
  
    exportAsXLSX(data: any[]): void {
      data = data.map(item => ({

        ClassificationSociety: item.classificationName, SurveyCode: item.code, CSMMaintenance: item.csmJob,CSMHeader: item.csmHeader
      }))
      data.forEach((item) => {
        delete item.surveyId,delete item.classificationId,delete item.classifications,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
      this.exportExcelService.exportAsExcelFile(data, 'CSM Maintenances', 'CSM Maintenances');
    }
    exportLoadSheet() {
      var data;
      const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
      if (numSelected.length > 0) {
        data = numSelected;
        data.forEach((item) => {
          delete item.priorityId,delete item.classificationId,delete item.classifications,
            delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
        })
      }
      else
        data = [{ classification: '', code: '', csmJob: '', csmHeader: '' }];
      this.exportExcelService.LoadSheet(data, 'CSMJobsLoadSheet', 'CSM Maintenances Load Sheet',4);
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
  //   this.first = event.first ?? 0;
  // }
  

  loadDataClassificationSurveyToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblClassificationSurvey'; 
    const pk = row.surveyId.toString();
  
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
