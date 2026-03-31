import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import * as fs from 'file-saver';
import { environment } from 'src/environments/environment';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { Workbook } from 'exceljs';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { DialogService } from 'primeng/dynamicdialog';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { PaginatorState } from 'primeng/paginator';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs/operators';
import { DatePipe } from '@angular/common';
declare let Swal, $: any;

@Component({
  selector: 'app-ship-pms-list',
  templateUrl: './ship-pms-list.component.html',
  styleUrls: ['./ship-pms-list.component.css'],
  providers: [DialogService]
})
export class ShipPmsListComponent implements OnInit {
  dataSource: any[]; GroupName: string = ""; GroupCode: string = ""; ParentGroup: string = ""; InventoryType: string = ""; Consumables: string = ""; AccountCode: string = "";
  selection: any[]; page: number = 1; ShiPmsId: any; flag; PageTotal: number = 0;
  Id: any;
  VesselId: any; pageTotalSearch: number = 0;
  VesselName: any;
  vessels: any; searchForm: FormGroup;
  targetLoc: string; copyComponentForm: FormGroup;
  rights: RightsModel;
  pageNumber: number = 0;
  rows: number = 200; ShipComponentSearchForm: FormGroup; pageSizeSearch = 200; FilterToggle: string = '8';
  componentTypes: any[]; departments: any[]; priorities: any[]; categories: any[]; Critical: boolean = false; OwnerEssential: boolean = false;
  currentPageS = 0; isSearch: boolean = false; FleetId: any; SearchPagination: string; pageTotal: number = 0;
  makers: any[];
  first: number = 0; selectedComponents: any[];

  constructor(private router: Router, public dialog: DialogService, private fb: FormBuilder, private userManagementService: UserManagementService, private unitService: UnitmasterService,
    private exportExcelService: ExportExcelService, private swal: SwalToastService, private route: ActivatedRoute, private ngxUiLoaderService: NgxUiLoaderService,private datePipe: DatePipe,
    private shipmasterService: ShipmasterService, private pmsgroupService: PmsgroupService, private vesselManagementService: VesselManagementService, private typeService: TypemasterService,) { }

  ngOnDestroy() {
    $('#listShipPms').removeClass('active');
  }
  ngOnInit(): void {

    this.targetLoc = environment.location;

    $('#listShipPms').addClass('active');

    this.ShiPmsId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      vesselId: ['0'],
      criticalStatus: [''],
    });
    this.ShipComponentSearchForm = this.fb.group({
      componentTypeId: [''],
      departmentId: [''],
      priorityId: [''],
      categoryId: [''],
      makerId: [''],
      modelNo: [''],
      critical: [''],
      isOwnerEssential: [''],
      filterType: [''],
      pageNumber: [''],
      pageSize: [this.pageSizeSearch],
      vesselId: ['0'],
      fleetId: ['0'],
      excel: [''],
    });

    this.copyComponentForm = this.fb.group({
      vesselId: [0],
      copyOption: ['All']
    });
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
    }

    this.loadRights();

    // this.loadVessels();
  }
  get sfm() { return this.searchForm.controls };
  get scfm() { return this.ShipComponentSearchForm.controls };

  ngAfterViewInit() {
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
      this.loaddata(0);
    }
    else {
      if (localStorage.getItem('searchVessel')) {
        this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
        this.VesselId = localStorage.getItem('searchVessel');
        this.loaddata(0);
      }
      else {
        this.VesselId = null;
      }
    }
  }

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.listShipPms).subscribe((response) => {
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

  // loadVessels() {
  //   this.vesselManagementService.getVessels(0)
  //     .subscribe((response) => {
  //       if (response.status) {
  //         if (this.targetLoc == 'Vessel')
  //           this.vessels = response.data.filter(x => x.vesselId == environment.vesselId);
  //         else
  //           this.vessels = response.data;
  //       } else {
  //         this.vessels = [];
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }

  Updatedata(id) {
    this.router.navigateByUrl('/shipmaster/addShipPms?id=' + id)
  }

  routerLinkAdd() {
    if (this.sfm.vesselId.value == 0) {
      this.swal.error('Please select the Ship then click on add button')
      return;
    }
    this.router.navigateByUrl('/shipmaster/addShipPms' + '/' + btoa('0') + '/' + btoa(this.sfm.vesselId.value))
  }


  loaddata(status: number) {
    this.ngxUiLoaderService.start();
    this.isSearch=false;
    if (this.VesselId == 0 || this.VesselId == null) {
      this.swal.info('Please select Vessel.');
      return;
    }
    this.selection = [];
    if (this.Id != '0' && localStorage.getItem("searchCompany") != null) {

      this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
      this.pageNumber = this.sfm.pageNumber.value;
      this.rows = this.sfm.pageSize.value;
      this.Id = '0';
    }
    else {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
    }
    this.sfm.excel.setValue('False');
    localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.getRawValue()));

    this.shipmasterService.GetShipPmslist(this.searchForm.getRawValue())
      .subscribe(response => {
        this.SearchPagination = 'No';
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;

        if (response.total == 0) {
          this.first = -1;
        }
        this.ngxUiLoaderService.stop();
      });
  }


  filteredData() {
    
    this.VesselId = this.sfm.vesselId.value;
    // localStorage.setItem('searchVessel',this.VesselId)
    //this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(this.flag);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.filteredData()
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
          this.shipmasterService.archiveShipPms(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loaddata(this.flag);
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
          this.shipmasterService.UnArchiveShipPms(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loaddata(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }


  generateExcel() {
    if (this.isSearch == false) {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('True');
      this.shipmasterService.GetShipPmslist(this.searchForm.getRawValue())
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
        });
    }
    else {
      this.ngxUiLoaderService.start();
      this.scfm.excel.setValue('True');
      this.shipmasterService.ShipPmslistSearch(this.ShipComponentSearchForm.value)
        .pipe(finalize(() => this.ngxUiLoaderService.stop())) // ✅ always stop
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
      Name: item.shipComponentName, MakerName: item.makerName, ModelNo: item.modelNo, Code: item.shipComponentCode, Priority: item.priorityName, Type: item.componentType,
      Critical: item.critical == true ? 'Yes' : 'No'
    }));
    // data.forEach((item) => {

    //   delete item.shipComponentId, delete item.vessel, delete item.componentType, delete item.priority, delete item.maker, delete item.category,
    //     delete item.positionMaster, delete item.componentTypeId, delete item.priorityId, delete item.makerId, delete item.categoryId, delete item.counterId,
    //     delete item.positionId,
    //     delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy,
    //     delete item.inventoryTypeMaster, delete item.pmsGroups
    // })
    this.exportExcelService.exportAsExcelFile(data, 'Ship Component Master', 'Ship Component Master');
  }

  filterdataoncolumnbased() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.GroupName.setValue(this.GroupName)
    this.sfm.GroupCode.setValue(this.GroupCode);
    this.sfm.ParentGroup.setValue(this.ParentGroup);
    this.sfm.InventoryType.setValue(this.InventoryType)
    this.sfm.Consumables.setValue(this.Consumables);
    this.sfm.AccountCode.setValue(this.AccountCode);
    this.pmsgroupService.GetPMSGrouplist(this.searchForm.getRawValue())
      .subscribe(response => {
        this.dataSource = response.data;
        // this.dataSource.paginator = this.paginator;
        this.PageTotal = response.total;
      });
  }

  // openModal() {
  //   const dialogRef = this.dialog.open(ImportDataComponent, {
  //     width: '500px',
  //     header: 'Import Ship Component Master',
  //     data: { modalTitle: "Ship Component Master", tablename: "tblShipComponentMaster", columname: "ShipComponentName", columname1: "ShipComponentCode" },
  //   });
  //   dialogRef.onClose.subscribe(result => {
  //     if (result === 'success') {
  //       this.loaddata(this.flag);
  //     }
  //   });
  // }

  openModal(type: string) {debugger
    let modalData: any;
    if (type === 'component') {
      modalData = {modalTitle: "Ship Component Master",tablename: "tblShipComponentMaster",columname: "ShipComponentName",columname1: "ShipComponentCode"
      };
    }

    if (type === 'lastdone') {
      modalData = {modalTitle: "Last Done Date Data",importType: "LastDoneDate",columname: "LastDoneDate",columname1: "LastCounterValue",columname2: "Responsibility"
      };
    }

    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: `Import ${modalData.modalTitle}`,
      data: modalData
    });

    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loaddata(this.flag);
      }
    });
  }

  ExportLastDoneDate() {
  const vesselId = this.searchForm.controls.vesselId.value;
   if (vesselId=='0') {
    this.swal.error('Please select vessel');
    return;
  }
  
  this.shipmasterService.ExportLastDoneDate(vesselId)
    .subscribe((data: any[]) => {

      let workbook = new Workbook();
      let worksheet = workbook.addWorksheet('Last Done Date Data');

      worksheet.columns = [
        { header: 'ShipComponentJobLinkId', key: 'ShipComponentJobLinkId', width: 25 },
        { header: 'VesselName', key: 'VesselName', width: 20 },
        { header: 'ShipComponentName', key: 'ShipComponentName', width: 25 },
        { header: 'ShipComponentCode', key: 'ShipComponentCode', width: 22 },
        { header: 'JobCode', key: 'JobCode', width: 20 },
        { header: 'JobName', key: 'JobName', width: 20 },
        { header: 'FrequencyType', key: 'FrequencyType', width: 15 },
        { header: 'Frequency', key: 'Frequency', width: 15 },
        { header: 'AlternateFrequencyType', key: 'AlternateFrequencyType', width: 15 },
        { header: 'AlternateFrequency', key: 'AlternateFrequency', width: 15 },
        { header: 'LastDoneDate', key: 'LastDoneDate', width: 20 },
        { header: 'LastCounterValue', key: 'LastCounterValue', width: 20 },
        { header: 'Responsibility', key: 'Responsibility', width: 20 },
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
      data.forEach(x => {
        worksheet.addRow({
          ShipComponentJobLinkId: x.shipComponentJobLinkId,
          VesselName: x.vesselName,
          ShipComponentName: x.shipComponentName,
          ShipComponentCode: x.shipComponentCode,
          JobCode: x.jobCode,
          JobName: x.jobName,
          FrequencyType: x.frequencyType,
          AlternateFrequencyType:x.alternateFrequencyType,
          AlternateFrequency:x.alternateFrequency,
          Frequency: x.frequency,
          LastDoneDate: x.lastDoneDate? this.datePipe.transform(x.lastDoneDate, 'dd-MM-yyyy') : '',
          LastCounterValue: x.lastCounterValue,
          Responsibility:x.responsibility
        });
      });

      this.autoAdjustColumnWidth(worksheet);
      workbook.xlsx.writeBuffer().then((data) => {
        let blob = new Blob([data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        fs.saveAs(blob, 'Last_Done_Date_LoadSheet.xlsx');
      });

    });
}


autoAdjustColumnWidth(worksheet) {
  worksheet.columns.forEach(column => {
    let maxLength = 10;

    column.eachCell({ includeEmpty: true }, cell => {
      const columnLength = cell.value ? cell.value.toString().length : 0;
      if (columnLength > maxLength) {
        maxLength = columnLength;
      }
    });

    column.width = maxLength + 2;
  });
}


  exportLoadSheet() {
    let workbook = new Workbook();
    let worksheet = workbook.addWorksheet('Ship PMS Master');
    let worksheet_Spare = workbook.addWorksheet('Spare Parts');
    let worksheet_Attachment = workbook.addWorksheet('Attachment');
    worksheet.columns = [
      { header: 'vesselName', key: 'vesselName', width: 20 },
      { header: 'ShipComponentName', key: 'ShipComponentName', width: 25 },
      { header: 'HierarchyComponentCode', key: 'HierarchyComponentCode', width: 25 },
      { header: 'ShipComponentCode', key: 'ShipComponentCode', width: 22 },
      { header: 'ComponentType', key: 'ComponentType', width: 20 },
      { header: 'Priority', key: 'Priority', width: 15 },
      { header: 'Status', key: 'Status', width: 15 },
      { header: 'Quantity', key: 'Quantity', width: 15 },
      { header: 'Category', key: 'Category', width: 15 },
      { header: 'Capacity', key: 'Capacity', width: 15 },
      { header: 'Department', key: 'Department', width: 15 },
      { header: 'AccountCode', key: 'AccountCode', width: 18 },
      { header: 'RunningAverage', key: 'RunningAverage', width: 15 },
      { header: 'LifeTimeHrs', key: 'LifeTimeHrs', width: 15 },
      { header: 'InstallationDate', key: 'InstallationDate', width: 15 },
      // { header: 'ReferenceCode1', key: 'ReferenceCode1', width: 20 },
      // { header: 'ReferenceCode2', key: 'ReferenceCode2', width: 20 },
      // { header: 'ReferenceCode3', key: 'ReferenceCode3', width: 20 },
      // { header: 'ElectronicCode', key: 'ElectronicCode', width: 20 },
      { header: 'WorkLocation', key: 'WorkLocation', width: 20 },
      { header: 'StorageLocation', key: 'StorageLocation', width: 20 },
      { header: 'Critical', key: 'Critical', width: 15 },
      //{ header: 'EnvironmentlyCritical', key: 'EnvironmentlyCritical', width: 20 },
      { header: 'UnitBased', key: 'UnitBased', width: 15 },
      { header: 'Rotate', key: 'Rotate', width: 15 },
      // { header: 'FFA', key: 'FFA', width: 15 },
      // { header: 'LSA', key: 'LSA', width: 15 },
      // { header: 'PPE', key: 'PPE', width: 15 },
      { header: 'Spare', key: 'Spare', width: 15 },
      // { header: 'Tools', key: 'Tools', width: 15 },
      { header: 'Instrument', key: 'Instrument', width: 15 },
      // { header: 'CalibrationEquipment', key: 'CalibrationEquipment', width: 20 },
      { header: 'Inactive', key: 'Inactive', width: 15 },
      { header: 'IsOwnerEssential', key: 'IsOwnerEssential', width: 15 },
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
      { header: 'IMONo', key: 'IMONo', width: 15 },
    ];
    worksheet_Spare.columns = [
      { header: 'vesselName', key: 'vesselName', width: 20 },
      { header: 'Components', key: 'Components', width: 15 },
      { header: 'SpareAssembly', key: 'SpareAssembly', width: 15 },
      { header: 'Spares', key: 'Spares', width: 15 },
      { header: 'DrawingNo', key: 'DrawingNo', width: 15 },
      { header: 'PartNo', key: 'PartNo', width: 15 },
      { header: 'ModelNo', key: 'ModelNo', width: 15 },
      { header: 'Quantity', key: 'Quantity', width: 15 },
      { header: 'DRGPosition', key: 'DRGPosition', width: 15 }
    ];
    worksheet_Attachment.columns = [
      { header: 'vesselName', key: 'vesselName', width: 17 },
      { header: 'ShipComponentCode', key: 'ShipComponentCode', width: 20 },
      { header: 'attachmentType', key: 'attachmentType', width: 18 },
      { header: 'filename', key: 'filename', width: 20 },
      { header: 'filePath', key: 'filePath', width: 20 },
      { header: 'description', key: 'description', width: 20 },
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
    worksheet.getCell('G1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('G1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet.getCell('H1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('H1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet.getCell('I1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('I1').fill = {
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
    worksheet_Spare.getCell('D1').font = {
      color: { argb: '000000' },
    };
    worksheet_Spare.getCell('D1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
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
    worksheet_Attachment.getCell('C1').font = {
      color: { argb: '000000' },
    };
    worksheet_Attachment.getCell('C1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Attachment.getCell('D1').font = {
      color: { argb: '000000' },
    };
    worksheet_Attachment.getCell('D1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Attachment.getCell('E1').font = {
      color: { argb: '000000' },
    };
    worksheet_Attachment.getCell('E1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    workbook.xlsx.writeBuffer().then((data) => {
      let blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      fs.saveAs(blob, 'Component_Ship_Master_LoadSheet.xlsx');
    });
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loaddata(this.flag);
    }
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }
  //#region Side Search

  loadcomponentType() {
    this.unitService.getComponentTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.componentTypes = response.data;
        } else {
          this.componentTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadDepartment() {
    this.userManagementService.getDepartment(0)
      .subscribe((response) => {
        if (response.status) {
          this.departments = response.data.filter(x => x.siteDepartment == 'Vessel');
        } else {
          this.departments = [];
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
          this.priorities = response.data.filter(x => x.priorityType == 'Component');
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
  LoadSearchData() {
    this.loadcomponentType();
    this.loadDepartment();
    this.loadPriority();
    this.loadCategory();
    this.loadMaker();
  }
  ResetSearch() {
    this.isSearch=false;
    this.ShipComponentSearchForm.reset();
    this.scfm.componentTypeId.setValue('');
    this.scfm.departmentId.setValue('');
    this.scfm.priorityId.setValue('');
    this.scfm.categoryId.setValue('');
    this.scfm.makerId.setValue('');
    this.scfm.modelNo.setValue('');
    this.scfm.critical.setValue(false);
    this.scfm.isOwnerEssential.setValue(false);
    this.scfm.filterType.setValue('');
    this.scfm.filterType.setValue(8);
    this.OwnerEssential = false;
    this.Critical = false;
    this.loaddata(0);

  }

  SearchSubmit() {
    this.isSearch = true;

    this.scfm.pageNumber.setValue(this.currentPageS);
    this.scfm.pageSize.setValue(this.pageSizeSearch);

    if (localStorage.getItem('searchVessel')) {
      this.scfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }

    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.scfm.vesselId.setValue(environment.vesselId);
    }

    if (localStorage.getItem('searchFleet')) {
      this.scfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.scfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.scfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.scfm.excel.setValue("False");

    // ✅ Start loader
    this.ngxUiLoaderService.start();

    this.shipmasterService.ShipPmslistSearch(this.ShipComponentSearchForm.value)
      .pipe(finalize(() => this.ngxUiLoaderService.stop())) // ✅ always stop
      .subscribe({
        next: (response) => {
          this.SearchPagination = 'Yes';
          this.dataSource = response.data;
          this.pageTotalSearch = response.total;
        },
        error: (err) => {
          console.error(err);
          this.swal.error('Something went wrong');
        }
      });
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
  //#endregion


  //#region Pagination 23.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }

  loadDataShipPMSListToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(value);
  }

  copyDataPopup() {
    var message = ""
    var title = "";
    message = "Data copied successfully.";
    title = "you want to copy data."

    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      this.selectedComponents = numSelected;
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          $("#copyDataModal").modal('show');
          this.loadActiveVessels();
        }
      })

    } else {
      this.swal.info('Select at least one row')
    }
  }
  closeCopyDataModal() {
    $("#copyDataModal").modal('hide');
    this.selection = [];
    this.selectedComponents = [];

  }


  loadActiveVessels() {
    this.shipmasterService.getActiveVessels(0)
      .subscribe((response) => {
        if (response.status) {
          this.vessels = response.data.filter(v => v.vesselId !== this.VesselId);
        } else {
          this.vessels = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  copyComponents() {
    this.ngxUiLoaderService.start();

    const fromVessel = this.VesselId;
    const toVessel = this.copyComponentForm.controls.vesselId.value;
    const copyOption = this.copyComponentForm.controls.copyOption.value;

    // ✅ Check if ToVessel has a valid value
    if (!toVessel || toVessel <= 0) {
      this.ngxUiLoaderService.stop();
      this.swal.error("Please select a valid target vessel.");
      return;
    }

    // Proceed with API call
    this.shipmasterService
      .copyComponents(fromVessel, this.selectedComponents, toVessel, copyOption)
      .subscribe({
        next: (result) => {
          this.ngxUiLoaderService.stop(); // stop loader here
          if (result.status) {
            this.swal.success("Data copied successfully");
            this.selection = [];
            this.selectedComponents = [];
            $("#copyDataModal").modal('hide');
            this.loaddata(0);
          } else {
            this.swal.error(result.message || "Copy failed");
          }
        },
        error: (err) => {
          this.ngxUiLoaderService.stop(); // stop loader here as well
          console.error("CopyComponents error:", err);
          this.swal.error("An error occurred while copying components.");
        }
      });
  }

  loadMaker() {
    this.typeService.getMakers(0).subscribe({
      next: (response) => {
        if (response.status) {
          this.makers = response.data;
        } else {
          this.makers = [];
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

}
