import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import * as fs from 'file-saver';
import { Workbook } from 'exceljs';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { PaginatorState } from 'primeng/paginator';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs/operators';

declare let Swal, $;
@Component({
  selector: 'app-maintenance-master-list',
  templateUrl: './maintenance-master-list.component.html',
  styleUrls: ['./maintenance-master-list.component.css'],
  providers: [DialogService]
})
export class MaintenanceMasterListComponent implements OnInit {
  dataSource: any[];
  selection: any[]; page: number = 1; ShipMaintenanceId: any; flag; PageTotal: number;
  Id: any;
  VesselId: any; searchForm: FormGroup;
  targetLoc: string;
  rights: RightsModel; currentPageS = 0;
  pageNumber: number = 0; FilterToggle: string = '8';
  rows: number = 200; ShipMaintenanceSearchForm: FormGroup;
  jobcategorylist: any[]; jobTypes: any[]; jobGroups: any[]; responsibilities: any[]; Critical: boolean = false; Inactive: boolean = false; pageSizeSearch = 200; isSearch: boolean = false; FleetId: any; SearchPagination: string;
  PageTotalS: number = 0;
  first: number = 0; selectedJobs: any[]; vessels: any[];
  copyJobForm: FormGroup;
  constructor(private router: Router, private fb: FormBuilder, public dialog: DialogService, private userManagementService: UserManagementService, private ngxUiLoaderService: NgxUiLoaderService,
    private exportExcelService: ExportExcelService, private swal: SwalToastService, private route: ActivatedRoute,
    private shipmasterService: ShipmasterService, private vesselManagementService: VesselManagementService, public typemasterservice: TypemasterService, private unitmasterService: UnitmasterService,) { }


  ngOnDestroy() {
    $('#maintenanceMasterList').removeClass('active');
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    this.targetLoc = environment.location;

    $('#maintenanceMasterList').addClass('active');
    this.ShipMaintenanceId = atob(this.route.snapshot.paramMap.get('id')!);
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
    this.ShipMaintenanceSearchForm = this.fb.group({
      filterType: [''],
      categoryId: [''],
      jobTypeId: [''],
      jobGroupId: [''],
      responsibilityId: [''],
      critical: [''],
      inactive: [''],
      pageNumber: [''],
      pageSize: [this.pageSizeSearch],
      vesselId: ['0'],
      fleetId: ['0'],
      excel: [''],
    });
    this.copyJobForm = this.fb.group({
      vesselId: [0]
    });
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
    }

    this.loadRights();
    //this.loadVessels();

  }

  ngAfterViewInit() {
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
      this.loaddata(0);
    }
    {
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
  get sfm() { return this.searchForm.controls };
  get smfm() { return this.ShipMaintenanceSearchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.maintenanceMasterList).subscribe((response) => {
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
  //         this.vessels = response.data;
  //       } else {
  //         this.vessels = [];
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }
  // Updatedata(id) {
  //   this.router.navigateByUrl('/shipmaster/addShipPms?id='+ id)
  //  }

  routerLinkAdd() {
    if (this.sfm.vesselId.value == 0) {
      this.swal.error('Please select the Ship then click on add button')
      return;
    }
    this.router.navigateByUrl('/shipmaster/addMaintenanceMaster' + '/' + btoa('0') + '/' + btoa(this.sfm.vesselId.value))
  }



  loaddata(status: number) {

    this.selection = [];
    this.isSearch=false;
    if (this.VesselId == 0 || this.VesselId == null) {
      this.swal.info('Please select Vessel.');
      return; // ✅ no loader needed here
    }

    this.ngxUiLoaderService.start(); // ✅ start only after validation

    if (this.Id != '0' && localStorage.getItem("searchCompany") != null) {
      this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
      this.pageNumber = this.sfm.pageNumber.value;
      this.rows = this.sfm.pageSize.value;
      this.sfm.excel.setValue('False');
      this.Id = '0';
    } else {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
    }

    this.sfm.excel.setValue('False');
    localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.getRawValue()));

    this.shipmasterService.GetShipMaintenancelist(this.searchForm.getRawValue())
      .pipe(finalize(() => this.ngxUiLoaderService.stop())) // ✅ auto stop
      .subscribe({
        next: (response) => {
          this.flag = status;
          this.SearchPagination = 'No';
          this.dataSource = response.data;
          this.PageTotal = response.total;

          if (response.total == 0) {
            this.first = -1;
          }
        },
        error: (err) => {
          console.error(err);
          this.swal.error('Something went wrong');
        }
      });
  }

  filteredData() {
    this.VesselId = this.sfm.vesselId.value;
    // localStorage.setItem('searchVessel',this.VesselId)
    //  this.page = 1; 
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
          this.shipmasterService.archiveShipMaintenance(numSelected).subscribe(result => {
            if (result.message != 'Delete') {
              this.swal.error('Warning: (' + result.message + ') Jobs are linked with a component.Archiving is not allowed in this case.');
              this.selection = [];
              this.loaddata(this.flag);
              return;
            }
            else if (result.message == 'Delete') {
              this.swal.success(message);
              this.selection = [];
              this.loaddata(this.flag);
            }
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
          this.shipmasterService.UnarchiveShipMaintenance(numSelected).subscribe(result => {
            if (result.message != 'Delete') {
              this.swal.error('Warning: (' + result.message + ') Jobs are linked with a component.UnArchiving is not allowed in this case.');
              this.selection = [];
              this.loaddata(this.flag);
              return;
            }
            else if (result.message == 'Delete') {
              this.swal.success(message);
              this.selection = [];
              this.loaddata(this.flag);
            }
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  generateExcel() {
     if (this.isSearch == false){
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.shipmasterService.GetShipMaintenancelist(this.searchForm.getRawValue())
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
    }
    else{
      this.ngxUiLoaderService.start();
      this.smfm.excel.setValue('True');
      this.shipmasterService.ShipMaintenancelistSearch(this.ShipMaintenanceSearchForm.value)
        .pipe(finalize(() => this.ngxUiLoaderService.stop())) 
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
    var excelData = data;
    data = data.map(item => ({
      Vessel: item.vesselName, Name: item.shipJobName, Group: item.jobGroup, Responsibility: item.responsibilityName,
      Frequency: (item.frequency > 0 ? (item.frequency + '' + item.frequencyType) : '') + '' + ((item.frequency > 0 && item.alternateFrequency > 0) ? ', ' : '') + '' + (item.alternateFrequency > 0 ? (item.alternateFrequency + '' + item.alternateFrequencyType) : '')


    }));

    //   excelData.forEach((item) => {
    // item.vessel = item.vessel?.vesselName;
    // item.jobType = item.jobTypeMaster?.jobType;
    // item.userPosition = item.userPosition?.positionName;
    // item.jobGroupMaster = item.jobGroupMaster?.jobGroup;
    // item.maintenanceMaster = item.maintenanceMaster?.jobName;
    // item.category = item.category?.categoryName;
    // item.isCritical = item.isCritical!=true?'No':'Yes';

    // delete item.jobCode,
    // delete item.jobTypeMaster, delete item.categoryId,  delete item.lastDoneDate,
    // delete item.asRequired,delete item.createdBy, delete item.isDeleted,delete item.isInactive,
    // delete item.isUnitBased,delete item.jobGroupId,delete item.jobTypeId,delete item.maintenanceId, delete item.manualWindow, delete item.moc, delete item.modifiedBy, delete item.modifiedDate, delete item.recDate, delete item.responsibilityId,  delete item.shipMaintenanceId,delete item.vesselId, delete item.windowEnd, delete item.windowStart

    //   })
    this.exportExcelService.exportAsExcelFile(data, 'Ship Maintenance Master', 'Ship Maintenance Master');
  }
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: 'Import Ship Maintenance Master',
      data: { modalTitle: "Ship Maintenance Master", tablename: "tblShipMaintenanceMaster", columname: "jobName", columname1: "jobcode" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loaddata(this.flag);
      }
    });
  }

  exportLoadSheet() {
    let workbook = new Workbook();
    let worksheet = workbook.addWorksheet('Ship Maintenance Master');
    let worksheet_Component = workbook.addWorksheet('Job Component Link');
    let worksheet_Spares = workbook.addWorksheet('Job Spares Link');
    let worksheet_CSMMaintenance = workbook.addWorksheet('CSM Maintenance Link');
    let worksheet_Attachment = workbook.addWorksheet('Attachment');
    worksheet.columns = [
      { header: 'vesselName', key: 'vesselName', width: 15 },
      { header: 'JobName', key: 'jobName', width: 15 },
      // { header: 'ShipComponentCode', key: 'ShipComponentCode', width: 20 },
      // { header: 'jobcode', key: 'jobcode', width: 15 },
      { header: 'jobCategory', key: 'jobCategory', width: 15 },
      { header: 'jobGroup', key: 'jobGroup', width: 15 },
      // { header: 'JobManual', key: 'JobManual', width: 15},
      { header: 'isInactive', key: 'isInactive', width: 15 },
      { header: 'isCritical', key: 'isCritical', width: 15 },
      { header: 'jobDescription', key: 'jobDescription', width: 15 },
      { header: 'responsibility', key: 'responsibility', width: 15 },
      { header: 'frequencyType', key: 'frequencyType', width: 15 },
      { header: 'frequency', key: 'frequency', width: 15 },
      { header: 'alternateFrequencyType', key: 'alternateFrequencyType', width: 20 },
      { header: 'alternateFrequency', key: 'alternateFrequency', width: 20 },
      // { header: 'nonRoutine', key: 'nonRoutine', width: 15 },
      // { header: 'nonRoutineValue', key: 'nonRoutineValue', width: 18},
      { header: 'jobType', key: 'jobType', width: 15, style: { numFmt: '25' } },
      { header: 'SafetyProcedureCode', key: 'SafetyProcedureCode', width: 20 },
      { header: 'OperationalProcedureCode', key: 'OperationalProcedureCode', width: 25 },
      { header: 'DocumentReferenceCode', key: 'DocumentReferenceCode', width: 20 },
      { header: 'ProcedureReferenceCode', key: 'ProcedureReferenceCode', width: 25 },
      // { header: 'LastDoneDate', key: 'LastDoneDate', width: 15 },
      // { header: 'NextScheduleDate', key: 'NextScheduleDate', width: 20 },
      // { header: 'EstScheduleDate', key: 'EstScheduleDate', width: 20 },
      { header: 'windowStart', key: 'windowStart', width: 15 },
      { header: 'windowEnd', key: 'windowEnd', width: 15 },
      { header: 'AsRequired', key: 'asRequired', width: 15 },
      { header: 'IsConditionBased', key: 'isConditionBased', width: 20 },
      { header: 'IsUnitBased', key: 'isUnitBased', width: 15 },
      { header: 'RiskAssesment', key: 'riskAssesment', width: 15 },
      { header: 'SafetyChecklist', key: 'safetyChecklist', width: 17 },
      { header: 'CompanyApproval', key: 'companyApproval', width: 18 },
      { header: 'TechForm', key: 'techForm', width: 15 },
      { header: 'MOC', key: 'moc', width: 15 },
      { header: 'IsPhotoMandatory', key: 'isPhotoMandatory', width: 18 },
      //{ header: 'Task', key: 'task', width: 15 },
    ];
    worksheet.getColumn("B").eachCell({ includeEmpty: true }, function (cell, rowNumber) {
      cell.dataValidation = {
        type: 'custom',
        allowBlank: true,
        formulae: [0]
      };
    });

    worksheet_Component.columns = [
      { header: 'vesselName', key: 'vesselName', width: 15 },
      { header: 'ShipComponentCode', key: 'ShipComponentCode', width: 20 },
      { header: 'JobName', key: 'jobName', width: 15 },
      // { header: 'jobcode', key: 'jobcode', width: 15 },
      //{ header: 'MaintenanceManual', key: 'MaintenanceManual', width: 15 },
      { header: 'IsInactive', key: 'IsInactive', width: 20 },
      { header: 'IsCritical', key: 'IsCritical', width: 15 },
      { header: 'JobDescription', key: 'JobDescription', width: 15 },
      // { header: 'Procedure', key: 'Procedure', width: 15 },  
      { header: 'Responsibility', key: 'Responsibility', width: 20 },
      { header: 'FrequencyType', key: 'FrequencyType', width: 15 },
      { header: 'Frequency', key: 'Frequency', width: 15 },
      { header: 'AlternateFrequencyType', key: 'AlternateFrequencyType', width: 15 },
      { header: 'AlternateFrequency', key: 'AlternateFrequency', width: 20 },
      { header: 'LastDoneDate', key: 'LastDoneDate', width: 15 },
      { header: 'lastCounterValue', key: 'lastCounterValue', width: 20 },
      // { header: 'NextScheduleDate', key: 'NextScheduleDate', width: 15 },
      // { header: 'EstScheduleDate', key: 'EstScheduleDate', width: 15 },
      { header: 'WindowStart', key: 'WindowStart', width: 15 },
      { header: 'WindowEnd', key: 'WindowEnd', width: 20 },
      { header: 'AsRequired', key: 'AsRequired', width: 15 },
      { header: 'CompanyApproval', key: 'CompanyApproval', width: 15 },
      { header: 'TechForm', key: 'TechForm', width: 15 },
      // { header: 'Task', key: 'Task', width: 20 },
    ];
    worksheet_Spares.columns = [
      { header: 'vesselName', key: 'vesselName', width: 15 },
      { header: 'JobName', key: 'jobName', width: 10 },
      { header: 'SpareCode', key: 'SpareCode', width: 10 },
      { header: 'ReqQuantity', key: 'ReqQuantity', width: 10 }
    ];
    worksheet_CSMMaintenance.columns = [
      { header: 'JobName', key: 'jobName', width: 20 },
      { header: 'surveycode', key: 'surveycode', width: 20 },
      // { header: 'duedate', key: 'duedate', width: 10 },
      // { header: 'donedate', key: 'donedate', width: 10 }
    ];
    worksheet_Attachment.columns = [
      { header: 'vesselName', key: 'vesselName', width: 17 },
      { header: 'JobName', key: 'JobName', width: 17 },
      { header: 'attachmentType', key: 'attachmentType', width: 18 },
      { header: 'filename', key: 'filename', width: 20 },
      { header: 'filePath', key: 'filePath', width: 20 },
      { header: 'description', key: 'description', width: 20 },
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
    worksheet_Component.eachRow({ includeEmpty: true }, function (row, rowNumber) {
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
    worksheet_Spares.eachRow({ includeEmpty: true }, function (row, rowNumber) {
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
    worksheet.getCell('J1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('J1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet.getCell('K1').font = {
      color: { argb: '000000' },
    };
    worksheet.getCell('K1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };

    worksheet_Component.getCell('A1').font = {
      color: { argb: '000000' },
    };
    worksheet_Component.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Component.getCell('B1').font = {
      color: { argb: '000000' },
    };
    worksheet_Component.getCell('B1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };

    worksheet_CSMMaintenance.eachRow({ includeEmpty: true }, function (row, rowNumber) {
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
    worksheet_Component.getCell('C1').font = {
      color: { argb: '000000' },
    };
    worksheet_Component.getCell('C1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Component.getCell('D1').font = {
      color: { argb: '000000' },
    };
    worksheet_Component.getCell('D1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };

    worksheet_CSMMaintenance.getCell('A1').font = {
      color: { argb: '000000' },
    };
    worksheet_CSMMaintenance.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_CSMMaintenance.getCell('B1').font = {
      color: { argb: '000000' },
    };
    worksheet_CSMMaintenance.getCell('B1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };

    worksheet_Spares.getCell('A1').font = {
      color: { argb: '000000' },
    };
    worksheet_Spares.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Spares.getCell('B1').font = {
      color: { argb: '000000' },
    };
    worksheet_Spares.getCell('B1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Spares.getCell('C1').font = {
      color: { argb: '000000' },
    };
    worksheet_Spares.getCell('C1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0000' }
    };
    worksheet_Spares.getCell('D1').font = {
      color: { argb: '000000' },
    };
    worksheet_Spares.getCell('D1').fill = {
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
    let header: any = [];
    let headerRow = worksheet.addRow(header);

    workbook.xlsx.writeBuffer().then((data) => {
      let blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      fs.saveAs(blob, 'Maintenance_Ship_Master_LoadSheet.xlsx');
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

  //#region Pagination 23.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }

  loadDataMaintenaceMasterToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(value);
  }

  //#region  Side Search
  loadSearchData() {
    this.fillJobCategory();
    this.loadJobTypes();
    this.loadJobGroups();
    this.loadResponsibility();
  }

SearchSubmit() {

  this.isSearch = true;

  this.smfm.pageNumber.setValue(this.currentPageS);
  this.smfm.pageSize.setValue(this.pageSizeSearch);

  if (localStorage.getItem('searchVessel')) {
    this.smfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
    this.VesselId = localStorage.getItem('searchVessel');
  }

  if (environment.location == 'Vessel') {
    this.VesselId = environment.vesselId;
    this.smfm.vesselId.setValue(environment.vesselId);
  }

  if (localStorage.getItem('searchFleet')) {
    this.smfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    this.FleetId = localStorage.getItem('searchFleet');
  }

  this.Critical = this.smfm.critical.value === true;
  this.Inactive = this.smfm.inactive.value === true;

  this.smfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
  this.smfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
  this.smfm.excel.setValue("False");
  // ✅ START loader
  this.ngxUiLoaderService.start();

  this.shipmasterService.ShipMaintenancelistSearch(this.ShipMaintenanceSearchForm.value)
    .pipe(finalize(() => this.ngxUiLoaderService.stop())) // ✅ ALWAYS stop
    .subscribe({
      next: (response) => {
        this.SearchPagination = 'Yes';
        this.dataSource = response.data;
        this.PageTotalS = response.total;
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

  fillJobCategory() {
    this.typemasterservice.getMaintenanceCategories(0)
      .subscribe(response => {
        if (response.status) {
          this.jobcategorylist = response.data;
        } else {
          this.jobcategorylist = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadJobTypes() {
    this.unitmasterService.getJobTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.jobTypes = response.data;
        } else {
          this.jobTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadJobGroups() {
    this.unitmasterService.getJobGroups(0)
      .subscribe((response) => {
        if (response.status) {
          this.jobGroups = response.data;
        } else {
          this.jobGroups = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadResponsibility() {
    this.userManagementService.getUserPostions(0)
      .subscribe((response) => {
        if (response.status) {
          this.responsibilities = response.data;
        } else {
          this.responsibilities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  ResetSearch() {
    // this.ShipMaintenanceSearchForm.reset();
    this.smfm.filterType.setValue(8);
    this.smfm.categoryId.setValue('');
    this.smfm.jobTypeId.setValue('');
    this.smfm.jobGroupId.setValue('');
    this.smfm.responsibilityId.setValue('');
    this.smfm.critical.setValue(false);
    this.smfm.inactive.setValue(false);
    this.Critical = false;
    this.Inactive = false;
    this.FilterToggle = '8';
    this.SearchPagination = 'No';
    this.loaddata(0);
  }

  //#endregion

  //#region  Copy Data

  copyDataPopup() {
    var message = ""
    var title = "";
    message = "Data copied successfully.";
    title = "you want to copy data."
    if (this.dataSource && this.dataSource.length > 0) {
      const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
      if (numSelected.length > 0) {
        this.selectedJobs = numSelected;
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
    } else {
      this.swal.info('Select at least one row')
    }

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

  closeCopyDataModal() {
    $("#copyDataModal").modal('hide');
    this.selection = [];
    this.selectedJobs = [];

  }

  copyJobs() {
    this.ngxUiLoaderService.start();

    const fromVessel = this.VesselId;
    const toVessel = this.copyJobForm.controls.vesselId.value;

    // ✅ Check if ToVessel has a valid value
    if (!toVessel || toVessel <= 0) {
      this.ngxUiLoaderService.stop();
      this.swal.error("Please select a valid target vessel.");
      return;
    }

    // Proceed with API call
    this.shipmasterService
      .copyJobs(fromVessel, this.selectedJobs, toVessel)
      .subscribe({
        next: (result) => {
          this.ngxUiLoaderService.stop(); // stop loader here
          if (result.status) {
            this.swal.success("Data copied successfully");
            this.selection = [];
            this.selectedJobs = [];
            $("#copyDataModal").modal('hide');
            this.loaddata(0);
          } else {
            this.swal.error(result.message || "Copy failed");
          }
        },
        error: (err) => {
          this.ngxUiLoaderService.stop(); // stop loader here as well
          console.error("CopyJobs error:", err);
          this.swal.error("An error occurred while copying jobs.");
        }
      });
  }

  //#endregion

}
