import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
@Component({
  selector: 'app-data-sync-log',
  templateUrl: './data-sync-log.component.html',
  styleUrls: ['./data-sync-log.component.css']
})
export class DataSyncLogComponent implements OnInit{
  DataImportForm: FormGroup; flag; flag2;pkey: number = 0;
  importDataSource:any[];selection:any[];
  exportDataSource:any[];rights:RightsModel;
  PageTotal: any;PageTotal2: any; pageNumber: number = 0;
  rows: number = 20;iSearchForm: FormGroup;eSearchForm: FormGroup;
  constructor(
    private exportExcelService: ExportExcelService,private fb: FormBuilder,
     private userManagementService: UserManagementService,private swal: SwalToastService,
  ) { }

  ngOnInit(): void {
    // this.DataImportForm = this.fb.group({
    //   RID: [0],
    //   DataFilename: ['', [Validators.required]],
    // });

    this.iSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      excel: ['']
    });
    this.eSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      excel: ['']
    });
this.loadImportData(0);
this.loadExportData(0);
  }

  get ifm() { return this.iSearchForm.controls };
  get efm() { return this.eSearchForm.controls };



  loadImportData(status: number) {
this.ifm.excel.setValue('False');
this.ifm.pageNumber.setValue(this.pageNumber);
this.ifm.pageSize.setValue(this.rows);
    this.userManagementService.getImportdataDetailss(this.iSearchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.importDataSource = response.data;
        this.PageTotal = response.total;
      });
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.loadImportData(this.flag);
    }
}
  loadExportData(status: number) {
    this.efm.excel.setValue('False');
    this.efm.pageNumber.setValue(this.pageNumber);
    this.efm.pageSize.setValue(this.rows);
    this.userManagementService.getExportdataDetailss(this.eSearchForm.value)
      .subscribe(response => {
        this.flag2 = status;
        this.exportDataSource = response.data;
        this.PageTotal2 = response.total;
      });
  }
  onPageChange2(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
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
    data.forEach((item) => {
      delete item.id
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
    data.forEach((item) => {
      delete item.rid
    })
    this.exportExcelService.exportAsExcelFile(data, 'Export Data', 'Export Data');
  }

  extrectFileClick(status){
    this.userManagementService.extrectFileClick(status)
    .subscribe(response => {
      if(response.status==1){
        this.swal.success('Extract the zip file successfully.');
      }
    });
  }

  exportAgain(vesselId,rid){
    this.userManagementService.Exportdata()
    .subscribe(response => {
    });
  }


}
