import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Router } from '@angular/router';
import { UserManagementService } from 'src/app/services/user-management.service';
import { moduleEnum, registerNavEnum } from '../../Shared/rights-enum';
import { Keys } from '../../Shared/localKeys';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { finalize } from 'rxjs';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';
declare let Swal, $: any;
@Component({
  selector: 'app-defect-type',
  templateUrl: './defect-type.component.html',
  styleUrls: ['./defect-type.component.css'],

  providers: [DialogService]
})
export class DefectTypeComponent extends PaginatedListBase implements OnInit {
  @ViewChild('searchInput') searchInput: ElementRef;
  defectForm: FormGroup; pkey: number = 0;

  otherToggle: boolean = false;
  dataSource: any[]; rights: RightsModel; searchForm: FormGroup;
  deletetooltip: any; 
   page: number = 1; categories: any[];
  selection: any[]; 
  selectedIndex: number; 
  // first: number = 0; rows: number = 200; PageTotal: any; pageNumber: number = 0;  flag; 

  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService, private typemasterService: TypemasterService,
    private unitmasterService: UnitmasterService, public dialog: DialogService, private swal: SwalToastService, 
    private router: Router, private userManagementService: UserManagementService, private loader: NgxUiLoaderService,
    private centralAuditLogService: CentralAuditLogService) { super(); }

  ngOnDestroy() {
    $('#category').removeClass('active');
  }
  ngAfterViewInit() {    
    setTimeout(() => {
      $('#category').addClass('active');
    }, 500)
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };
    this.selectedIndex = 0;
    this.defectForm = this.fb.group({
      defectTypeId: [0],
      defectType: ['', [Validators.required]],
      otherRequired: [''],
      categoryId: ['', [Validators.required]],
      description: ['']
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
    this.loadCategories();
  }
  get fm() { return this.defectForm.controls };
  get sfm() { return this.searchForm.controls };
  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, registerNavEnum.defectType).subscribe((response) => {
      if (response.status) {
        this.rights = response.data;
      } else {
        this.rights = new RightsModel();
        this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = false;
      }
      if (!this.rights.viewRight) {
        alert('you dont have view rights.')
        this.router.navigate(['welcome']);
      }
    }, (error) => {
      console.log(error);
    })
  }
  loadCategories() {
    this.typemasterService.getCategories(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType == 'Defect');
        } else {
          this.categories = [];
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
    this.unitmasterService
      .filterDefectTypes(this.searchForm.value)
      .pipe(finalize(() => this.loader.stop()))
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
    this.unitmasterService.addDefectType(form.value)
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
    this.unitmasterService.getDefectTypeById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.defectForm.patchValue(response.data);
          this.pkey = response.data.defectTypeId;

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
          this.unitmasterService.archiveDefectType(numSelected).subscribe(result => {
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
          this.unitmasterService.UnArchiveDefectType(numSelected).subscribe(result => {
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
    this.defectForm.reset();
    this.defectForm.controls.defectTypeId.setValue(0);
    this.defectForm.controls.categoryId.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();
  }
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.unitmasterService.filterDefectTypes(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {

    data = data.map(item => ({
      DefectSubCategory: item.defectType, DefectCategory: item.categoryMaster?.categoryName, Description: item.description,
      OtherSpecificationRequired: item.otherRequired == true ? 'Yes' : 'No'

    }));

    // data.forEach((item) => {
    //   delete item.defectTypeId,
    //     delete item.recDate, delete item.categoryMaster,delete item.categoryId, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    this.exportExcelService.exportAsExcelFile(data, 'Defect Sub Category', 'Defect Sub Category');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.defectTypeId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else
      data = [{ defectType: '', otherRequired: '' }];
    this.exportExcelService.LoadSheet(data, 'DefectTypeLoadSheet', 'Defect type Load Sheet', 2);
  }

  close() {
    this.defectForm.reset();
    this.defectForm.controls.defectTypeId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }
  // Open Modal Pop-up to Importdata
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import defect type data", tablename: "tblDefectType", columname: "defectType" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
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

  // //#region Pagination 22.07.2025

  // onChangePage(event: PaginatorState) {
  //   this.first = event.first ?? 0;
  // }


  loadDataDefectTypeToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblMaintenanceProcedureLibrary'; 
    const pk = row.procedureId.toString();
  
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

