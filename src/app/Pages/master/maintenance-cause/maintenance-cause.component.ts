import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, pmsMasterNavEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { DialogService } from 'primeng/dynamicdialog';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { finalize } from 'rxjs';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';

declare let Swal, $, PerfectScrollbar: any;
@Component({
  selector: 'app-maintenance-cause',
  templateUrl: './maintenance-cause.component.html',
  styleUrls: ['./maintenance-cause.component.css'],
  providers: [DialogService]
})
export class MaintenanceCauseComponent extends PaginatedListBase implements OnInit{
  // flag: number; pageTotal: number; rows: number = 200; first: number = 0; pageNumber: number = 0;
  dataSource:any[];selection:any[]; deletetooltip:any;  Swal: any;
  keyword: string = '';
  searchForm: FormGroup;
  Causes: any[];
  selectedIndex: any;
  neworderarray: any[];
  causeForm: FormGroup;
  rights:RightsModel;
  page: number = 1;
  PageTotal: any;
  
  constructor(private fb: FormBuilder,
    private pmsGroupService: PmsgroupService,
    // private excelservice: ExcelExportService,
    private swal: SwalToastService,
    public dialog: DialogService,private exportExcelService: ExportExcelService,
    private userManagementService: UserManagementService,private router:Router,private authStatusService: AuthStatusService,    
    private loader: NgxUiLoaderService,private centralAuditLogService: CentralAuditLogService   
  ) { super(); }
  ngOnDestroy()
  {
    $('#category').removeClass('active');  
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined)
    {
     this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
  
  
    $('#category').addClass('active');  
      //var userId = this.authStatusService.userId();
      this.causeForm = this.fb.group({
        maintenanceCauseId: ['0'],
        maintenanceCause: ['', [Validators.required]],      
        type: ['', [Validators.required]],
        description:[''] 
  
      });
  
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: [''],
      });
  
      this.loadRights();
      this.loadData(0);
      //this.loadCategoryMaster();
    }
    get tfm() { return this.causeForm.controls };
    get sfm() { return this.searchForm.controls };
  
    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsMasterNavEnum.cause).subscribe((response)=>{
  if(response.status){
  this.rights=response.data;
  }else{
    this.rights=new RightsModel(); 
    this.rights.addRight=this.rights.ammendRight=this.rights.deleteRight=this.rights.importRight=this.rights.viewRight=false;
  }
  if(!this.rights.viewRight){
    alert('you have no view right')
    //this.router.navigate(['welcome']);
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
    this.pmsGroupService.Filtercauses(this.searchForm.value)
      .pipe(
        finalize(() => this.loader.stop())
      )
      .subscribe({
        next: (response) => {
          this.flag = status;
          this.dataSource = response.data;
          // this.dataSource.paginator = this.paginator;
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

    filteredData() {
   //   this.page = 1; 
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(this.flag);
      //this.pageChanged(this.pageEvent);
    }
    clearSearchInput(){
      this.sfm.keyword.setValue('');
      this.filteredData()
    }
    resetform() {
      this.causeForm.reset();
      this.tfm.maintenanceCauseId.setValue(0);
      this.causeForm.controls.categoryType.setValue('');
    }
    // loadCategoryMaster() {
    //   this.pmsGroupService.getMaintenanceCausesPaginate(this.page, this.sfm.pageSize.value, this.status)
    //     .subscribe((response) => {
    //       if (response.status) {
    //         this.Causes = response.data;
    //       } else {
    //         this.Causes = [];
    //       }
    //     },
    //       (error) => {
    //         console.log(error);
    //       })
    // }
      onSubmit(form: any) {
      this.loader.start()  ;
      this.pmsGroupService.addMaintenanceCause(form.value)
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
      this.causeForm.reset();
      this.causeForm.controls.maintenanceCauseId.setValue(0);
      this.causeForm.controls.type.setValue('');
      (document.getElementById('abc') as HTMLElement).focus();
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
            this.pmsGroupService.archiveMaintenanceCause(numSelected).subscribe(result => {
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
            this.pmsGroupService.UnArchiveMaintenanceCause(numSelected).subscribe(result => {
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
    generateExcel() {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('True');
      this.pmsGroupService.Filtercauses(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
        this.swal.info('No data to Export');
      else
      this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
      });
    }
  
    exportAsXLSX(data: any[]): void {
  
      this.neworderarray = data.sort((a, b) => a[1] - (b[1]));
      this.neworderarray.forEach(function (item) {
        delete item.maintenanceCauseId, delete item.isDeleted, delete item.recDate, delete item.modifiedDate, delete item.modifiedBy, delete item.createdBy
      });
      this.exportExcelService.exportAsExcelFile(data, 'MaintenanceCause', 'Maintenance Cause');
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
      data = [{ maintenanceCause: '', type: '' }];
      this.exportExcelService.LoadSheet(data, 'MaintenanceCauseLoadSheet', 'Maintenance Cause Load Sheet',2);
    }
    openModal() {
      const dialogRef = this.dialog.open(ImportDataComponent, {
        width: '500px',
        header: "Import Maintenance Cause Data",data:{modalTitle:"",tablename:"tblMaintenanceCause",columname:"maintenanceCause"},
      });
      dialogRef.onClose.subscribe(result => {
        if (result === 'success') {
          this.loadData(this.flag);
        }
      });
    }
    Updatedata(id) {
      this.selectedIndex=id;
      (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.add("show");
      this.pmsGroupService.getMaintenanceCausesById(id)
        .subscribe((response) => {
          if (response.status) {
            $("html, body").animate({ scrollTop: 0  }, "fast");
            this.causeForm.patchValue(response.data);
          }
        
        },
          (error) => {
  
          });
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

  loadDataMaintenanceCauseToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblMaintenanceCause'; 
    const pk = row.maintenanceCauseId.toString();
  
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
