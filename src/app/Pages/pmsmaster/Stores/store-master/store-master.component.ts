import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, pmsMasterNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import * as fs from 'file-saver';
import { Workbook } from 'exceljs';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { PaginatorState } from 'primeng/paginator';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { CommonHistoryPopupComponentComponent } from 'src/app/Pages/common/common-history-popup-component/common-history-popup-component.component';
declare let Swal, $: any;
@Component({
  selector: 'app-store-master',
  templateUrl: './store-master.component.html',
  styleUrls: ['./store-master.component.css'],
  providers: [DialogService]
})
export class StoreMasterComponent implements OnInit {
  flag; pkey: number = 0;
  searchForm: FormGroup;
  status: number = 0;
  rights: RightsModel; page: number = 1;
  dataSource: any[];
  selection: any[];
  PageTotal: number;
  StoreId: any;
  Id: any; pageNumber: number = 0;
  rows: number = 200; StoreSearchForm: FormGroup; FilterToggle: string = '8'; selected: any[]; inventories: any[];
  priorities: any[]; categories: any[]; Hazardous: boolean = false; pageSizeSearch = 200; isSearch: boolean = false;
  currentPageS = 0; SearchPagination: string; pageTotal1: number = 0;
  first: number = 0;

  constructor(private fb: FormBuilder, private typeService: TypemasterService,
    private exportExcelService: ExportExcelService, private router: Router, private unitService: UnitmasterService,
    private pmsService: PmsgroupService, private route: ActivatedRoute, public dialog: DialogService,
    private swal: SwalToastService, private userManagementService: UserManagementService,
    private centralAuditLogService: CentralAuditLogService
) { }

  ngAfterViewInit() {
    
    setTimeout(() => {
      $('#stores').addClass('active');
    }, 500)
  }
  ngOnDestroy() {
    $('#stores').removeClass('active');
  }

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    this.StoreId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });

    this.StoreSearchForm = this.fb.group({
      filterType: ['8'],
      groupId: [''],
      inventoryTypeId: [''],
      priorityId: [''],
      categoryId: [''],
      groupName: [''],
      hazardous: [''],
      pageNumber: [''],
      pageSize: [this.pageSizeSearch],
      excel:['']

    });
    this.loadData(0);
    this.loadRights();
  }

  get sfm() { return this.searchForm.controls };
  get ssfm() { return this.StoreSearchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsMasterNavEnum.stores).subscribe((response) => {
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
    this.isSearch=false;
    if (this.Id != '0' && localStorage.getItem("searchCompany") != null) {
      this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
      this.pageNumber = this.sfm.pageNumber.value;
      this.rows = this.sfm.pageSize.value;
      this.Id = '0'
    }
    else {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
    }
    this.sfm.excel.setValue('False');
    localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.value));
    this.pmsService.GetStores(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.SearchPagination = 'No';
        this.dataSource = response.data;
        this.PageTotal = response.total;

        if (response.total == 0) {
          this.first = -1;
        }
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
          this.pmsService.ArchiveStore(numSelected).subscribe(result => {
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
          this.pmsService.UnArchiveStore(numSelected).subscribe(result => {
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
    //this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
  }

  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  generateExcel() {
     if (this.isSearch == false){
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.pmsService.GetStores(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
    }
    else{
      // this.ngxUiLoaderService.start();
            this.ssfm.excel.setValue('True');
            this.pmsService.StorelistSearch(this.StoreSearchForm.value)
              // .pipe(finalize(() => this.ngxUiLoaderService.stop())) 
              .subscribe({
                next: (response) => {
                 if (response.data.length == 0)
                  this.swal.info('No data to Export');
                else
                  this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
                },
                error: (err) => {
                  console.error(err);
                  this.swal.error('Something went wrong');
                }
              });
    }
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      Name: item.inventoryName, Code: item.inventoryCode, Type: item.inventoryType, MakerReference: item.makerReference,
      GroupSubgroup: item.group?.groupName, Criticality: item.critical == true ? 'Yes' : 'No', ReorderQty: item.reOrderQty,
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Store & Consumable', 'Store & Consumable');
  }


  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }


  loadDataStoreMasterToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }





  //Open Modal Pop-up to Importdata
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: 'Import Store Master',
      data: { modalTitle: "Import Store Master", columncheck: "inventoryCode", tablename: "tblStoreMaster" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }

  Updatedata(id) {
    this.router.navigateByUrl('/PMSmaster/addstore?id=' + id)
  }

  exportLoadSheet() {
    let workbook = new Workbook();
    let worksheet = workbook.addWorksheet('Store & Consumable');
    let worksheet_Attachment = workbook.addWorksheet('Attachment');

    worksheet.columns = [
      { header: 'inventoryCode', key: 'inventoryCode', width: 15 },
      { header: 'inventoryName', key: 'inventoryName', width: 15 },
      { header: 'inventoryType', key: 'inventoryType', width: 18 },
      { header: 'group', key: 'group', width: 15 },
      { header: 'makerReference', key: 'makerReference', width: 18 },
      // { header: 'referenceCode1', key: 'referenceCode1', width: 18 },
      // { header: 'referenceCode2', key: 'referenceCode2', width: 18 },
      // { header: 'referenceCode3', key: 'referenceCode3', width: 18 },
      { header: 'minimumLevel', key: 'minimumLevel', width: 15 },
      { header: 'capacity', key: 'capacity', width: 15 },
      { header: 'priority', key: 'priority', width: 15 },
      { header: 'unit', key: 'unit', width: 15 },
      { header: 'reOrderQty', key: 'reOrderQty', width: 15 },
      { header: 'category', key: 'category', width: 15 },
      { header: 'partNo', key: 'partNo', width: 20 },
      { header: 'critical', key: 'critical', width: 20 },
      // { header: 'environmentlyCritical', key: 'environmentlyCritical', width: 15 },
      { header: 'inactive', key: 'inactive', width: 15 },
      // { header: 'tools', key: 'tools', width: 15 },
      { header: 'instrument', key: 'instrument', width: 15 },
      // { header: 'FFA', key: 'FFA', width: 15 },
      // { header: 'LSA', key: 'LSA', width: 15 },
      // { header: 'PPE', key: 'PPE', width: 20 },
      { header: 'autoReOrder', key: 'autoReOrder', width: 15 },
      { header: 'description', key: 'description', width: 15 },
      { header: 'remarks', key: 'remarks', width: 17 },
      { header: 'accountCode', key: 'accountCode', width: 15 },
      { header: 'costCenter', key: 'costCenter', width: 18 },
      { header: 'assetCost', key: 'assetCost', width: 15 },
      { header: 'asset', key: 'asset', width: 15 },
    ];
    worksheet_Attachment.columns = [
      { header: 'inventoryName', key: 'inventoryName', width: 15 },
      { header: 'attachmentType', key: 'attachmentType', width: 15 },
      { header: 'filename', key: 'filename', width: 10 },
      { header: 'fileSize', key: 'fileSize', width: 10 },
      { header: 'filePath', key: 'filePath', width: 10 }
    ];
    worksheet.eachRow({ includeEmpty: true }, function (row, rowNumber) {
      row.eachCell(function (cell, colNumber) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: '253b5b' }
        }
        cell.font = {
          name: 'Calibri Light',
          family: 2,
          bold: false,
          size: 12,
          color: { argb: 'FFFFFF' }
        }
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
        cell.alignment = {
          vertical: 'middle', horizontal: 'centerContinuous'
        }
      });
    });
    worksheet_Attachment.eachRow({ includeEmpty: true }, function (row, rowNumber) {
      row.eachCell(function (cell, colNumber) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: '253b5b' }
        }
        cell.font = {
          name: 'Calibri Light',
          family: 2,
          bold: false,
          size: 12,
          color: { argb: 'FFFFFF' }
        }
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
        cell.alignment = {
          vertical: 'middle', horizontal: 'centerContinuous'
        }
      });
    });
    worksheet.getCell('A1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet.getCell('B1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('B1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet.getCell('C1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('C1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Attachment.getCell('A1').font = {
      color: { argb: '000000' },
    };
    worksheet_Attachment.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Attachment.getCell('B1').font = {
      color: { argb: '000000' },
    };
    worksheet_Attachment.getCell('B1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    let header: any = [];
    let headerRow = worksheet.addRow(header);
    workbook.xlsx.writeBuffer().then((data) => {
      let blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      fs.saveAs(blob, 'StoreLoadSheet.xlsx');
    });
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.SearchSubmit();
    }
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

  //#region Side Search

  LoadSearchData() {
    this.loadInventoryType();
    this.loadPriority();
    this.loadCategory();
  }
  SearchSubmit() {
    this.isSearch = true;

    if (this.isSearch = true) {
      this.ssfm.pageNumber.setValue(this.currentPageS);
      this.ssfm.pageSize.setValue(this.pageSizeSearch);
      this.ssfm.excel.setValue("False");
      this.pmsService.StorelistSearch(this.StoreSearchForm.value)
        .subscribe((response) => {
          this.SearchPagination = 'Yes';
          this.dataSource = response.data;
          this.pageTotal1 = response.total;


        })

    }
  }
  onPageChangeSearch(event: any) {
    if (event == undefined) {

    }
    else {


      this.pageSizeSearch = event.rows;
      this.currentPageS = event.page;
      this.SearchSubmit();
    }
  }
  ResetSearch() {
    this.StoreSearchForm.reset();
    this.ssfm.filterType.setValue('8');
    this.ssfm.groupId.setValue('');
    this.ssfm.inventoryTypeId.setValue('');
    this.ssfm.priorityId.setValue('');
    this.ssfm.categoryId.setValue('');
    this.ssfm.hazardous.setValue('');
    this.ssfm.groupName.setValue('');
    this.selected = [];

    this.loadData(0);
  }
  searchGroups($event: any) {
    this.pmsService.loadGroupsautodata($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }
  getEngPosts(event) {
    this.ssfm.groupId.setValue(event.pmsGroupId);
    this.StoreSearchForm.controls.groupId.setValue(event.pmsGroupId);
  }
  loadInventoryType() {
    this.unitService.getinventorydata(0)
      .subscribe((response) => {
        if (response.status) {
          this.inventories = response.data;
        } else {
          this.inventories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadPriority() {
    this.typeService.getPriorityList(0)
      .subscribe((response) => {
        if (response.status) {
          this.priorities = response.data;
        } else {
          this.priorities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadCategory() {
    this.typeService.GetcategoryList(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType.toLowerCase() == 'component');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  //#endregion

  openHistoryPopup(row: any) {
    const tableName = 'tblStoreMaster'; 
    const pk = row.storeId.toString();
  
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
