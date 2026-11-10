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
  selector: 'app-vesseldata-sync',
  templateUrl: './vesseldata-sync.component.html',
  styleUrls: ['./vesseldata-sync.component.css']
})
export class VesseldataSyncComponent  implements OnInit {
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

  loadImportData(status: number) {
    this.loader.start();
    if (this.ifm.dataImportStatus.value == 'NA') {
      this.ifm.dataImportStatus.setValue(null);
    }

    this.ifm.excel.setValue('False');
    this.ifm.pageNumber.setValue(this.pageNumber);
    this.ifm.pageSize.setValue(this.rows);

    this.userManagementService.getVesselImportdata(this.iSearchForm.value)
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
    this.userManagementService.getVesselExportdata(this.eSearchForm.value)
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
   
ChangeImportStatus(vesselId: number, rid: number) {
  const isConfirmed = confirm('Are you sure you want to change the import status?');
  if (!isConfirmed) {
    return;
  }
  const payload = {
    id: rid
  };
  this.userManagementService.VesselChangeImportStatus(payload)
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

 /* function created to read the last response recevied from the vessel */
 vesselreadLastResponse(vesselname: string) {

  //this.ngxUiLoaderService.start();

  this.userManagementService.VesselReadLastResponse(vesselname)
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

  vesselreadLastBackup(vesselname: string) {

  this.ngxUiLoaderService.start();

  this.userManagementService.vesselreadLastBackup(vesselname)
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
