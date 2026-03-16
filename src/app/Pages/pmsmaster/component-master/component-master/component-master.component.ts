import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import * as fs from 'file-saver';
import { moduleEnum, pmsMasterNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Workbook } from 'exceljs';
import { Message } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { PaginatorState } from 'primeng/paginator';
declare let Swal: any, $: any;
@Component({
  selector: 'app-component-master',
  templateUrl: './component-master.component.html',
  styleUrls: ['./component-master.component.css'],
  providers: [DialogService]
})
export class ComponentMasterComponent implements OnInit {
  flag; pkey: number = 0; searchForm: FormGroup;
  status: number = 0; page: number = 1;
  rights: RightsModel; dataSource: any[];
  selection: any[];
  PageTotal: any;
  ComponentId: any;
  Id: any; pageNumber: number = 0;
  rows: number = 200;
  first: number = 0;
  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService, private router: Router,
    private pmsService: PmsgroupService, private route: ActivatedRoute, public dialog: DialogService,
    private swal: SwalToastService, private userManagementService: UserManagementService) { }

  ngOnDestroy() {
    $('#component').removeClass('active');
  }
  ngAfterViewInit() {
    debugger
    setTimeout(() => {
      $('#component').addClass('active');
    }, 500)
  }

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

    this.ComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });

    this.loadData(0);
    this.loadRights();
  }
  get sfm() { return this.searchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsMasterNavEnum.component).subscribe((response) => {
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

    this.pmsService.GetComponentsByDTO(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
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
          this.pmsService.ArchiveComponent(numSelected).subscribe(result => {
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
          this.pmsService.UnArchiveComponent(numSelected).subscribe(result => {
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
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.pmsService.GetComponents(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      Name: item.componentName, Code: item.componentCode, Type: item.componentType?.componentType,
      Category: item.category?.categoryName, priority: item.priority?.priorityName, Critical: item.critical == true ? 'Yes' : 'No'
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Component', 'Component');
  }

  //Open Modal Pop-up to Importdata
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: 'Import Component Master',
      data: { modalTitle: "Import Component Master", columname: "ComponentName", tablename: "tblComponentMaster" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }
  Updatedata(id) {
    this.router.navigateByUrl('/PMSmaster/addComponent?id=' + id)
  }

  exportLoadSheet() {
    let workbook = new Workbook();
    let worksheet = workbook.addWorksheet('Component Master');
    let worksheet_Spare = workbook.addWorksheet('Spare Parts');
    let worksheet_Components = workbook.addWorksheet('Components');
    let worksheet_Maintenance = workbook.addWorksheet('Maintenance');
    let worksheet_Attachment = workbook.addWorksheet('Attachment');
    worksheet.columns = [
      { header: 'ComponentName', key: 'ComponentName', width: 20 },
      { header: 'ComponentCode', key: 'ComponentCode', width: 20 },
      { header: 'ComponentType', key: 'ComponentType', width: 20 },
      { header: 'Priority', key: 'Priority', width: 15 },
      { header: 'Quantity', key: 'Quantity', width: 15 },
      { header: 'Category', key: 'Category', width: 15 },
      { header: 'Department', key: 'Department', width: 15 },
      { header: 'AccountCode', key: 'AccountCode', width: 18 },
      // { header: 'ReferenceCode1', key: 'ReferenceCode1', width: 20 },
      // { header: 'ReferenceCode2', key: 'ReferenceCode2', width: 20},
      // { header: 'ReferenceCode3', key: 'ReferenceCode3', width: 20 },
      // { header: 'ElectronicCode', key: 'ElectronicCode', width: 20 },     
      { header: 'Critical', key: 'Critical', width: 15 },
      //  { header: 'EnvironmentlyCritical', key: 'EnvironmentlyCritical' , width: 20},
      { header: 'UnitBased', key: 'UnitBased', width: 15 },
      { header: 'Rotate', key: 'Rotate', width: 15 },
      // { header: 'FFA', key: 'FFA', width: 15 },
      // { header: 'LSA', key: 'LSA', width: 15},
      // { header: 'PPE', key: 'PPE', width: 15 },
      { header: 'Spare', key: 'Spare', width: 15 },
      //{ header: 'Tools', key: 'Tools', width: 15 },
      { header: 'Instrument', key: 'Instrument', width: 15 },
      // { header: 'CalibrationEquipment', key: 'CalibrationEquipment', width: 20},
      { header: 'Inactive', key: 'Inactive', width: 15 },
      { header: 'Power', key: 'Power', width: 15 },
      { header: 'Poles', key: 'Poles', width: 15 },
      { header: 'RPM', key: 'RPM', width: 15 },
      { header: 'Volts', key: 'Volts', width: 15 },
      { header: 'AMPs', key: 'AMPs', width: 15 },
      { header: 'Hz', key: 'Hz', width: 15 },
      { header: 'FiringOrder', key: 'FiringOrder', width: 15 },
      { header: 'FrameType', key: 'FrameType', width: 15 },
      { header: 'Specifications', key: 'Specifications', width: 15 },
      { header: 'Maker', key: 'Maker', width: 15 },
      { header: 'DateofManufacture', key: 'DateofManufacture', width: 20 },
      { header: 'ModelNo', key: 'ModelNo', width: 15 },
      { header: 'DrawingNo', key: 'DrawingNo', width: 15 },
      { header: 'SerialNo', key: 'SerialNo', width: 15 },
      { header: 'PartNo', key: 'PartNo', width: 15 },
    ];
    worksheet_Spare.columns = [
      { header: 'Components', key: 'Components', width: 15 },
      { header: 'SpareAssembly', key: 'SpareAssembly', width: 15 },
      { header: 'Spares', key: 'Spares', width: 15 },
      { header: 'DrawingNo', key: 'DrawingNo', width: 15 },
      { header: 'PartNo', key: 'PartNo', width: 15 },
      { header: 'ModelNo', key: 'ModelNo', width: 15 },
      { header: 'Quantity', key: 'Quantity', width: 15 },
      { header: 'DRGPosition', key: 'DRGPosition', width: 15 }
    ];
    worksheet_Components.columns = [
      { header: 'ComponentCode', key: 'ComponentCode', width: 20 },
      { header: 'ChildComponentCode', key: 'ChildComponentCode', width: 25 }
    ];
    worksheet_Maintenance.columns = [
      { header: 'Components', key: 'Components', width: 15 },
      { header: 'Maintenance', key: 'Maintenance', width: 15 }
    ];
    worksheet_Attachment.columns = [
      { header: 'ComponentName', key: 'ComponentName', width: 20 },
      { header: 'attachmentType', key: 'attachmentType', width: 20 },
      { header: 'filename', key: 'filename', width: 10 },
      { header: 'fileSize', key: 'fileSize', width: 10 },
      { header: 'filePath', key: 'filePath', width: 10 }
    ];
    let header: any = [];
    let headerRow = worksheet.addRow(header);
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
    worksheet_Spare.eachRow({ includeEmpty: true }, function (row, rowNumber) {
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
    worksheet_Components.eachRow({ includeEmpty: true }, function (row, rowNumber) {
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
    worksheet_Maintenance.eachRow({ includeEmpty: true }, function (row, rowNumber) {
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
    worksheet.getCell('D1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('D1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet.getCell('E1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('E1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet.getCell('F1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('F1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };

    worksheet_Spare.getCell('A1').font = {
      color: { argb: '000000' },
    };
    worksheet_Spare.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Spare.getCell('B1').font = {
      color: { argb: '000000' },
    };
    worksheet_Spare.getCell('B1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Spare.getCell('C1').font = {
      color: { argb: '000000' },
    };
    worksheet_Spare.getCell('C1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Components.getCell('A1').font = {
      color: { argb: '000000' },
    };
    worksheet_Components.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Components.getCell('B1').font = {
      color: { argb: '000000' },
    };
    worksheet_Components.getCell('B1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Maintenance.getCell('A1').font = {
      color: { argb: '000000' },
    };
    worksheet_Maintenance.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Maintenance.getCell('B1').font = {
      color: { argb: '000000' },
    };
    worksheet_Maintenance.getCell('B1').fill = {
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
    workbook.xlsx.writeBuffer().then((data) => {
      let blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      fs.saveAs(blob, 'Component Master_LoadSheet.xlsx');
    });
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
  getLink(Id) {
    return `${btoa(Id)}`;
  }


  //#region Pagination 22.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }


  loadDataComponentMasterToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }

}
