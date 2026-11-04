import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { Router } from '@angular/router';
import { UserManagementService } from 'src/app/services/user-management.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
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
declare let Swal, $: any;
@Component({
  selector: 'app-unitmaster',
  templateUrl: './unitmaster.component.html',
  styleUrls: ['./unitmaster.component.css'],
  providers: [DialogService]
})
export class UnitmasterComponent extends PaginatedListBase implements OnInit{
  unitfrm: FormGroup; pkey: number = 0; modalTitle: string; tablename: string;
  dataSource:any[]; searchForm: FormGroup;rights:RightsModel;IsBasic: boolean = true;
  selection:any[];selectedIndex: any; unitMaster:any;
  // PageTotal: any; pageNumber: number = 0; rows: number = 200; first: number = 0; flag; 
  page: number = 1;
  
  constructor(private fb: FormBuilder,
    private unitmasterService: UnitmasterService,public dialog: DialogService, private router:Router,private userManagementService: UserManagementService, private exportExcelService: ExportExcelService, private swal: SwalToastService,
    private loader: NgxUiLoaderService,private centralAuditLogService: CentralAuditLogService) { super(); }
    ngOnInit(): void {

      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
  
      this.IsBasic=true;
      this.unitfrm = this.fb.group({
        unitMasterId: [0],
        unitName: ['', [Validators.required]],
        shortCode: ['', [Validators.required]],
        isBasic: [''],
        quantity: [''],
        basicUnit: ['']
      });
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });
      this.loadRights();
      this.fillBasicUnit();
      this.loadData(0);
    }
    get fm() { return this.unitfrm.controls };
    get sfm() { return this.searchForm.controls };
    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,registerNavEnum.unitmaster).subscribe((response)=>{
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
    fillBasicUnit() {
      this.unitmasterService.GetunitLists(0)
        .subscribe(response => {
          if (response.status) {
            this.unitMaster = response.data;
          } else {
            this.unitMaster = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }

  loadData(status: number) {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.loader.start();
    this.unitmasterService.GetunitListss(this.searchForm.value)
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
  
    onSubmit(form: any) {
       
      if(this.fm.isBasic.value==true){
        this.fm.quantity.setValue(0);
        this.fm.basicUnit.setValue(null);
      }
      this.loader.start();
          this.unitmasterService.addunit(form.value)
            .subscribe(data => {
              if (data.message == "data added") {
                this.swal.success('Added successfully.');
                this.loader.stop();
                this.clear();
                this.loadData(0);
                this.fillBasicUnit();
              }
              else if (data.message == "updated") {
                this.swal.success('Data has been updated successfully.');
                this.loader.stop();
                this.clear();
                this.loadData(0);
                this.fillBasicUnit();
              }
              else if (data.message == "duplicate") {
                this.swal.info('Data already exist. Please enter new data');
                this.loader.stop();
                this.loadData(0);
                this.fillBasicUnit();
              }
              else if (data.message == "not found") {
                this.swal.info('Data exist not exist');
                this.loader.stop();
                this.loadData(0);
                this.fillBasicUnit();
              }
              else {
      
              }
            });
            this.loader.start();
        }
        resetform() {
          this.unitfrm.reset();
          this.fm.unitMasterId.setValue(0);
        }
        openModal() {
          const dialogRef = this.dialog.open(ImportDataComponent, {
            width: '500px',
            header: "Import Unit Master Data",data:{modalTitle:"",tablename:"tblUnitMaster",columname:"UnitName",columname1:"ShortCode"},
          });
          dialogRef.onClose.subscribe(result => {
            if (result === 'success') {
              this.loadData(this.flag);
            }
          });
        }
        OnDelete(id) {
          if (confirm('Are you sure to change status of this record ?') === true) {
            this.unitmasterService.Deleteunit(id).subscribe(x => {
              this.unitmasterService.getunitbyid(0);
              this.loadData(this.flag);
              this.fillBasicUnit();
            });
          }
        }
        Updatedata(id) {
          this.selectedIndex=id;
          (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
          (document.getElementById('collapse1') as HTMLElement).classList.add("show");
          this.unitmasterService.getunitbyid(id)
            .subscribe((response) => {
              if (response.status) {
                $("html, body").animate({ scrollTop: 0  }, "fast");
                this.unitfrm.patchValue(response.data);
                this.pkey = response.data.unitMasterId;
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
                this.unitmasterService.deleteData(numSelected).subscribe(result => {
                  if (result.message!='Delete') 
                  {
                     this.swal.error('Warning: ('+result.message+') Short Code are linked with a Requisition.Archiving is not allowed in this case.');
                   this.selection=[];
                 this.loadData(this.flag);
                 return;
                  }
                  else if(result.message=='Delete')
                  {
                    this.swal.success(message);
                   this.selection=[];
                   this.loadData      (this.flag);
                  }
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
                this.unitmasterService.UnDeleteData(numSelected).subscribe(result => {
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
          // this.pageChanged(this.pageEvent);
        }
        clearSearchInput(){
          this.sfm.keyword.setValue('');
          this.applyFilter()
       }
    
      clear() {
        this.unitfrm.reset();
        this.IsBasic=true;
        this.fm.basicUnit.setValue('');
        this.unitfrm.controls.isBasic.setValue(true);
        this.unitfrm.controls.unitMasterId.setValue(0);
        (document.getElementById('abc') as HTMLElement).focus();    
      }
      close() {
        this.unitfrm.reset();
        this.unitfrm.controls.unitMasterId.setValue(0);
        this.IsBasic=true;
        (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
        (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      }
      generateExcel() {
        this.sfm.pageNumber.setValue(this.pageNumber);
        this.sfm.pageSize.setValue(this.rows);
        this.sfm.excel.setValue('True');
        this.unitmasterService.GetunitListss(this.searchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
        this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
    
        });
      }
      exportAsXLSX(data: any[]): void {
        data.forEach((item) => {
          delete item.unitMasterId, delete item.basicUnit,
            delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
        })
        this.exportExcelService.exportAsExcelFile(data, 'Unit', 'Unit Master');
      }
      exportLoadSheet() {
        var data;
        const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
        if (numSelected.length > 0) {
          data = numSelected;
          data.forEach((item) => {
            delete item.unitMasterId,
              delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
          })
        }
        else
          data = [{ unitName: '', shortCode: '',isBasic:'', basicUnit:'',quantity:'' }];
        this.exportExcelService.LoadSheet(data, 'UnitLoadSheet', 'Unit Load Sheet',2);
      }

  //     onPageChange(event: any) {
  //       if (event == undefined) {
    
  //       }
  //       else {
  //       this.rows =  event.rows;
  //       this.pageNumber =  event.page;
  //       this.loadData(this.flag);
  //       }
  //   }

  //   //#region Pagination 22.07.2025

  //     onChangePage(event: PaginatorState) {
  //   this.first = event.first ?? 0;
  // }
  

  loadDataUnitToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblUnitMaster'; 
    const pk = row.unitMasterId.toString();
  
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
