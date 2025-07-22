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


@Component({
  selector: 'app-data-sync-log',
  templateUrl: './data-sync-log.component.html',
  styleUrls: ['./data-sync-log.component.css']
})
export class DataSyncLogComponent implements OnInit{
  DataImportForm: FormGroup; flag; flag2;pkey: number = 0;
  importDataSource:any[];selection:any[];
  exportDataSource:any[];rights:RightsModel;
  PageTotal: any;PageTotal2: any; pageNumber: number = 0;PageTotalReport: any;
  rows: number = 20;iSearchForm: FormGroup;eSearchForm: FormGroup; page: number = 1;
  vessels: any; rSearchForm:FormGroup;
  vesselsE: any;reportDataSource:any[];
  constructor(
    private exportExcelService: ExportExcelService,private fb: FormBuilder,
     private userManagementService: UserManagementService,private swal: SwalToastService,private vesselManagementService: VesselManagementService,private datePipe: DatePipe, private loader: NgxUiLoaderService ) { }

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
      vesselId:['0'],
      dataImportStatus:['0'],
      fromTime:[''],
      toTime:[''],
    });
    this.eSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      excel: [''],
      vesselId:['0'],
      dataImportStatus:['0'],
      fromTime:[''],
      toTime:[''],
      
    });

    this.rSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      excel: [''],
      vesselId:['0'],
      dataImportStatus:['0'],
      fromTime:[''],
      toTime:[''],
    });

    this.loadImportData(0);
    this.loadExportData(0);
    this.loadVesselss(); 
    this.loadReportData(0);  
      }

    get ifm() { return this.iSearchForm.controls };
    get efm() { return this.eSearchForm.controls };
    get rfm() { return this.rSearchForm.controls };

  
  loadVesselss(){
    this.vesselManagementService.getVessels(0)
    .subscribe((response) => {
      if (response.status) {
        this.vessels = response.data;      
        this.vesselsE = response.data;      
      } 
    });
  }

  filteredData(){    
   this.loadImportData(0);
  }

  filteredDataExport(){    
   this.loadExportData(0);
  }

  searchData(){
    this.loadImportData(0);
  }

  searchExtractData(){
    this.loadExportData(0);
  }

  clearSearchInput(){
    this.ifm.vesselId.setValue('0');
    this.ifm.dataImportStatus.setValue('0');
    this.ifm.fromTime.setValue('');
    this.ifm.toTime.setValue('');    
    this.applyFilter();
 }

  clearSearchInputExtract(){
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
    if(this.ifm.dataImportStatus.value=='NA'){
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
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.loadImportData(this.flag);
    }
}
  loadExportData(status: number) {

    if(this.efm.dataImportStatus.value=='NA'){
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

    data = data.map(item => ({       
      Vessel: item.vesselName || (item.vessel ? item.vessel.vesselName : 'N/A'), DataImportStatus: item.dataImportStatus, DocumentFileName: item.documentFileName, DocumentImportStatus: item.documentImportStatus, FromTime: moment(new Date(item.fromTime)).format("DD-MMM-YYYY"),ToTime: moment(new Date(item.toTime)).format("DD-MMM-YYYY")           
      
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
     Vessel: item.vesselName || (item.vessel ? item.vessel.vesselName : 'N/A'), DataImportStatus: item.dataFilename, DocumentFileName: item.documentFileName, FromTime: moment(new Date(item.fromTime)).format("DD-MMM-YYYY"),ToTime: moment(new Date(item.toTime)).format("DD-MMM-YYYY"),  SentStatus: item.sentStatus,  
 
     }))
     data.forEach((item) => {
       delete item.id, delete item.isDeleted, delete item.vesselId
     })
     this.exportExcelService.exportAsExcelFile(data, 'Import Data', 'Import Data');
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

//#region  Report Data

loadReportData(status: number) { 
  if(this.ifm.dataImportStatus.value=='NA'){
    this.ifm.dataImportStatus.setValue(null);
  }
// this.rfm.excel.setValue('False');
// this.rfm.pageNumber.setValue(this.pageNumber);
// this.rfm.pageSize.setValue(this.rows);
  this.userManagementService.getReportdataDetails()
    .subscribe(response => {
      this.flag = status;
      this.reportDataSource = response.data;
      this.reportDataSource.forEach(i => {
        if (i.fromTime)
          i.fromTime = new Date(i.fromTime)
        if (i.toTime)
          i.toTime = new Date(i.toTime)        
      })
      this.PageTotalReport = response.data.length;
    });
}

onPageChangeReport(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loadReportData(this.flag);
  }
}
//#endregion


}
