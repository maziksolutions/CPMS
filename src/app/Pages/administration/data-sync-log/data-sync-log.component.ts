import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { DatePipe } from '@angular/common';
import * as moment from 'moment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs';


@Component({
  selector: 'app-data-sync-log',
  templateUrl: './data-sync-log.component.html',
  styleUrls: ['./data-sync-log.component.css']
})
export class DataSyncLogComponent implements OnInit {
  DataImportForm: FormGroup; flag; flag2; pkey: number = 0;
  importDataSource: any[]; selection: any[];
  exportDataSource: any[]; rights: RightsModel;
  PageTotal: any; PageTotal2: any; pageNumber: number = 0; PageTotalReport: any;
  rows: number = 20; iSearchForm: FormGroup; eSearchForm: FormGroup; page: number = 1;
  vessels: any; rSearchForm: FormGroup;
  vesselsE: any; reportDataSource: any[];
  constructor(
    private exportExcelService: ExportExcelService, private fb: FormBuilder, private ngxUiLoaderService: NgxUiLoaderService,
    private userManagementService: UserManagementService, private swal: SwalToastService, private vesselManagementService: VesselManagementService, private datePipe: DatePipe, private loader: NgxUiLoaderService) { }

  ngOnInit(): void {
    // this.DataImportForm = this.fb.group({
    //   RID: [0],
    //   DataFilename: ['', [Validators.required]],
    // });

    this.iSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      excel: [''],
      vesselId: ['0'],
      dataImportStatus: ['0'],
      fromTime: [''],
      toTime: [''],
    });
    this.eSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      excel: [''],
      vesselId: ['0'],
      dataImportStatus: ['0'],
      fromTime: [''],
      toTime: [''],

    });

    this.rSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      excel: [''],
      vesselId: ['0'],
      dataImportStatus: ['0'],
      fromTime: [''],
      toTime: [''],
    });

    this.loadImportData(0);
    this.loadExportData(0);
    this.loadVesselss();
    this.loadReportData(0);
  }

  get ifm() { return this.iSearchForm.controls };
  get efm() { return this.eSearchForm.controls };
  get rfm() { return this.rSearchForm.controls };


  loadVesselss() {
    this.vesselManagementService.getVessels(0)
      .subscribe((response) => {
        if (response.status) {
          this.vessels = response.data;
          this.vesselsE = response.data;
        }
      });
  }

  filteredData() {
    this.loadImportData(0);
  }

  filteredDataExport() {
    this.loadExportData(0);
  }

  searchData() {
    this.loadImportData(0);
  }

  searchExtractData() {
    this.loadExportData(0);
  }

  clearSearchInput() {
    this.ifm.vesselId.setValue('0');
    this.ifm.dataImportStatus.setValue('0');
    this.ifm.fromTime.setValue('');
    this.ifm.toTime.setValue('');
    this.applyFilter();
  }

  clearSearchInputExtract() {
    this.efm.vesselId.setValue('0');
    this.efm.dataImportStatus.setValue('0');
    this.efm.fromTime.setValue('');
    this.efm.toTime.setValue('');
    this.applyFilterExtract();
  }

  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadImportData(0);
  }

  applyFilterExtract() {
    this.page = 1; this.pageNumber = 0;
    this.loadExportData(0);
  }

  loadImportData(status: number) {
    this.loader.start();
    if (this.ifm.dataImportStatus.value == 'NA') {
      this.ifm.dataImportStatus.setValue(null);
    }

    this.ifm.excel.setValue('False');
    this.ifm.pageNumber.setValue(this.pageNumber);
    this.ifm.pageSize.setValue(this.rows);

    this.userManagementService.getImportdataDetailss(this.iSearchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.importDataSource = response.data;
        this.importDataSource.forEach(i => {
          if (i.fromTime)
            i.fromTime = new Date(i.fromTime)
          if (i.toTime)
            i.toTime = new Date(i.toTime)
        })
        this.loader.stop();
        this.PageTotal = response.total;
      });
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadImportData(this.flag);
    }
  }
  loadExportData(status: number) {

    if (this.efm.dataImportStatus.value == 'NA') {
      this.efm.dataImportStatus.setValue(null);
    }

    this.efm.excel.setValue('False');
    this.efm.pageNumber.setValue(this.pageNumber);
    this.efm.pageSize.setValue(this.rows);
    this.userManagementService.getExportdataDetailss(this.eSearchForm.value)
      .subscribe(response => {
        this.flag2 = status;
        this.exportDataSource = response.data;

        this.exportDataSource.forEach(i => {
          if (i.fromTime)
            i.fromTime = new Date(i.fromTime)
          if (i.toTime)
            i.toTime = new Date(i.toTime)
        })


        this.PageTotal2 = response.total;
      });
  }

  onPageChange2(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadExportData(this.flag2);
    }
  }
  generateExcelImport() {
    this.ifm.excel.setValue('True');
    this.ifm.pageNumber.setValue(this.pageNumber);
    this.ifm.pageSize.setValue(this.rows);
    this.userManagementService.getImportdataDetailss(this.iSearchForm.value)
      .subscribe((response) => {

        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
      });
  }

  exportAsXLSX(data: any[]): void {

    data = data.map(item => ({
      Vessel: item.vesselName || (item.vessel ? item.vessel.vesselName : 'N/A'), DataImportStatus: item.dataImportStatus, DocumentFileName: item.documentFileName, DocumentImportStatus: item.documentImportStatus, FromTime: moment(new Date(item.fromTime)).format("DD-MMM-YYYY"), ToTime: moment(new Date(item.toTime)).format("DD-MMM-YYYY")

    }))
    data.forEach((item) => {
      //  item.vessel = item.vessel.vesselName;
      delete item.id, delete item.isDeleted, delete item.vesselId
    })
    this.exportExcelService.exportAsExcelFile(data, 'Import Data', 'Import Data');


  }

  generateExcelExport() {
    this.efm.excel.setValue('True');
    this.efm.pageNumber.setValue(this.pageNumber);
    this.efm.pageSize.setValue(this.rows);
    this.userManagementService.getExportdataDetailss(this.eSearchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSXExpo(JSON.parse(JSON.stringify(response.data)));
      });
  }

  exportAsXLSXExpo(data: any[]): void {
    // data.forEach((item) => {           
    //   item.vessel = item.vessel;      
    //   delete item.rid, delete item.vesselId, delete item.recDate
    // })
    // this.exportExcelService.exportAsExcelFile(data, 'Export Data', 'Export Data');

    data = data.map(item => ({
      Vessel: item.vesselName || (item.vessel ? item.vessel.vesselName : 'N/A'), DataImportStatus: item.dataFilename, DocumentFileName: item.documentFileName, FromTime: moment(new Date(item.fromTime)).format("DD-MMM-YYYY"), ToTime: moment(new Date(item.toTime)).format("DD-MMM-YYYY"), SentStatus: item.sentStatus,

    }))
    data.forEach((item) => {
      delete item.id, delete item.isDeleted, delete item.vesselId
    })
    this.exportExcelService.exportAsExcelFile(data, 'Import Data', 'Import Data');
  }

  extrectFileClick(status) {
    this.userManagementService.extrectFileClick(status)
      .subscribe(response => {
        if (response.status == 1) {
          this.swal.success('Extract the zip file successfully.');
        }
      });
  }

  exportAgain(vesselId, rid) {
    this.userManagementService.Exportdata()
      .subscribe(response => {
      });
  }

ChangeImportStatus(vesselId: number, rid: number) {
  const isConfirmed = confirm('Are you sure you want to change the import status?');
  if (!isConfirmed) {
    return;
  }
  const payload = {
    vesselId: vesselId,
    id: rid
  };
  this.userManagementService.ChangeImportStatus(payload)
    .subscribe({
      next: (response: any) => {

        if (response.status) {
          this.swal.success(response.message);
          this.loadExportData(0);
        } else {
          this.swal.error(response.message);
        }
      },
      error: (error) => {
        console.error(error);
        this.swal.error('Error while updating status');
      }
    });
}



  //#region  Report Data

  // loadReportData(status: number) {
  //   if (this.ifm.dataImportStatus.value == 'NA') {
  //     this.ifm.dataImportStatus.setValue(null);
  //   }
  //   // this.rfm.excel.setValue('False');
  //   // this.rfm.pageNumber.setValue(this.pageNumber);
  //   // this.rfm.pageSize.setValue(this.rows);
  //   this.userManagementService.getReportdataDetails()
  //     .subscribe(response => {
  //       this.flag = status;
  //       this.reportDataSource = response.data;
  //       this.reportDataSource.forEach(i => {
  //         if (i.fromTime)
  //           i.fromTime = new Date(i.fromTime)
  //         if (i.toTime)
  //           i.toTime = new Date(i.toTime)
  //       })
  //       this.PageTotalReport = response.data.length;
  //     });
  // }

// Analytics KPI Variables
totalVesselsCount: number = 0;
importSuccessCount: number = 0;
importSuccessPercentage: number = 0;
importFailedCount: number = 0;
importFailedPercentage: number = 0;
exportSuccessCount: number = 0;
exportSuccessPercentage: number = 0;
exportPendingFailedCount: number = 0;
exportPendingFailedPercentage: number = 0;
lastSyncTime: Date | null = null;

loadReportData(status: number) {
  if (this.ifm.dataImportStatus.value == 'NA') {
    this.ifm.dataImportStatus.setValue(null);
  }

  this.userManagementService.getReportdataDetails()
    .subscribe(response => {
      this.flag = status;
      this.reportDataSource = response.data || [];
      
      this.reportDataSource.forEach(i => {
        if (i.fromTime) i.fromTime = new Date(i.fromTime);
        if (i.toTime) i.toTime = new Date(i.toTime);
      });
      
      this.PageTotalReport = this.reportDataSource.length;

      // --- Calculate Analytics Dashboard KPIs ---
      this.calculateAnalytics();
    });
}

calculateAnalytics() {
  this.totalVesselsCount = this.reportDataSource.length;
  
  if (this.totalVesselsCount === 0) {
    this.resetAnalytics();
    return;
  }

  // 1. Import Metrics
  this.importSuccessCount = this.reportDataSource.filter(i => i.importStatus === 'Success').length;
  this.importFailedCount = this.reportDataSource.filter(i => i.importStatus === 'Fail').length;
  
  this.importSuccessPercentage = (this.importSuccessCount / this.totalVesselsCount) * 100;
  this.importFailedPercentage = (this.importFailedCount / this.totalVesselsCount) * 100;

  // 2. Export Metrics
  this.exportSuccessCount = this.reportDataSource.filter(i => i.exportStatus === 'Success').length;
  // Accounts for both explicitly marked 'Fail' and empty/pending lines '-' as seen on your image
  this.exportPendingFailedCount = this.reportDataSource.filter(i => i.exportStatus === 'Fail' || !i.exportStatus || i.exportStatus === '-').length;

  this.exportSuccessPercentage = (this.exportSuccessCount / this.totalVesselsCount) * 100;
  this.exportPendingFailedPercentage = (this.exportPendingFailedCount / this.totalVesselsCount) * 100;

  // 3. Last Sync Time (Find the latest timestamp from either lastImported or lastExported)
  let latestTime = 0;
  this.reportDataSource.forEach(i => {
    if (i.lastImported) {
      const impTime = new Date(i.lastImported).getTime();
      if (impTime > latestTime) latestTime = impTime;
    }
    if (i.lastExported) {
      const expTime = new Date(i.lastExported).getTime();
      if (expTime > latestTime) latestTime = expTime;
    }
  });

  this.lastSyncTime = latestTime > 0 ? new Date(latestTime) : null;
}

resetAnalytics() {
  this.importSuccessCount = 0; this.importSuccessPercentage = 0;
  this.importFailedCount = 0; this.importFailedPercentage = 0;
  this.exportSuccessCount = 0; this.exportSuccessPercentage = 0;
  this.exportPendingFailedCount = 0; this.exportPendingFailedPercentage = 0;
  this.lastSyncTime = null;
}


  onPageChangeReport(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadReportData(this.flag);
    }
  }
  //#endregion


  /* function created to read the last response recevied from the vessel */
 readlastreponse(vesselname: string) {

  //this.ngxUiLoaderService.start();

  this.userManagementService.readlastreponse(vesselname)
    .pipe(
      finalize(() => this.ngxUiLoaderService.stop())
    )
    .subscribe({

      next: (response: any[]) => {

        if (response && response.length > 0) {

          const message = response
            .map(item => item.vessel)
            .join('\n');

          this.swal.info(
            `Backups processed successfully for:\n\n${message}`
          );

        } else {

          this.swal.warning('No backup data found.');
        }
      },

      error: (error) => {

        console.error('Error while processing backups:', error);

        const errorMessage =
          error?.error?.message ||
          error?.message ||
          'Backup processing failed.';

        this.swal.error(errorMessage);
      }
    });
}
  /* function created to read the last backup recevied from the vessel */

  readlastbackup(vesselname: string) {

  this.ngxUiLoaderService.start();

  this.userManagementService.readlastbackup(vesselname)
    .pipe(
      finalize(() => this.ngxUiLoaderService.stop())
    )
    .subscribe({

      next: (response: any[]) => {

        if (response && response.length > 0) {

          const message = response
            .map(item => item.vessel)
            .join('\n');

          this.swal.info(
            `Backups processed successfully for:\n\n${message}`
          );

        } else {

          this.swal.warning('No backup data found.');
        }
      },

      error: (error) => {

        console.error('Error while processing backups:', error);

        const errorMessage =
          error?.error?.message ||
          error?.message ||
          'Backup processing failed.';

        this.swal.error(errorMessage);
      }
    });
}

}
