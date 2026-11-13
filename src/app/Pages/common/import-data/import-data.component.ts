import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { ImportExcelService } from 'src/app/services/import-excel.service';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { DomSanitizer } from '@angular/platform-browser';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import * as XLSX from 'xlsx';
@Component({
  selector: 'app-import-data',
  templateUrl: './import-data.component.html',
  styleUrls: ['./import-data.component.css']
})
export class ImportDataComponent implements OnInit{
  fileToUpload: File;fileUrl;shownote:string;
  importfrm: FormGroup;errormessage: string;
  FileName: string = "Choose file";
  tablename : string; column :string;column1 :string;column2 :string;VesselId:any;
  constructor(public dialogRef: DynamicDialogRef, public config: DynamicDialogConfig,
    private swal: SwalToastService,private sanitizer: DomSanitizer,private fb: FormBuilder,
    private unitmasterService: UnitmasterService, private importexcelservice :ImportExcelService,private exportExcelService: ExportExcelService,
    ) { }

   ngOnInit(): void {
  this.VesselId = localStorage.getItem('searchVessel');
    this.tablename = this.config.data.tablename; this.column = this.config.data.columname;
    this.column2 = this.config.data.columname1;this.column1 = this.config.data.columname2;
    this.importfrm = this.fb.group({
      attachment:[],
      importType: [this.config.data.importType],
      tablename : [this.tablename],
      columnname : [this.column],
      columnname1 : [this.column1],
      columnname2 : [this.column2]
    });
    if(this.tablename =='tblComponentMaster' ||this.tablename =='tblMaintenanceMaster' ||this.tablename =='tblStoreMaster'||this.tablename =='tblSpareMaster')
    {
      this.shownote = 'true';
    }
  }
  FileSelect(event) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.fileToUpload = file;
      this.FileName = file.name;
    } else {
      this.FileName = "Choose file";
    }
  }
  Importdata()
  {
     if (this.fileToUpload == null) {
      this.swal.info('Please select the data load file.');
      return true;
 }
    // const formData = new FormData();
    // formData.append('data', JSON.stringify(this.importfrm.value));
    const formData = new FormData();
    const payload = {
      ...this.importfrm.value,
      templateId: this.config.data.templateId
    };

    formData.append('data', JSON.stringify(payload));
    if (this.fileToUpload != null) {
       formData.append('attachment', this.fileToUpload, this.fileToUpload.name);
    }
    if(this.config.data.columncheck == "Type1" || this.config.data.tablename == "tblSpareAssemblys" || this.config.data.tablename == "tblReasonMaster" || this.config.data.tablename == "tblJobType" || this.config.data.tablename == "tblEngineModel" || this.config.data.tablename == "tblECDIS" || this.config.data.tablename == "tblShipType" || this.config.data.tablename == "tblEngineSubType" || this.config.data.tablename == "tblJobGroup" || this.config.data.tablename == "tblComponentType" || this.config.data.tablename == "tblComponentCondition"
    || this.config.data.tablename == "tblAttachmentType" || this.config.data.tablename == "tblEngineType" || this.config.data.tablename == "tblUserPosition"  || this.config.data.tablename == "tblMaintenanceCause" || this.config.data.tablename == "tblMaintenanceProcedure" || this.config.data.tablename == "tblMaintenanceReference" || this.config.data.tablename == "tblShipMaintenanceProcedure" || this.config.data.tablename == "tblShipMaintenanceReference"|| this.config.data.tablename == "tblFlagState"|| this.config.data.tablename == "tblCertificate"|| this.config.data.tablename == "tblIssuedBy")
   {
    
      this.unitmasterService.ImportSinglecolumn(formData).subscribe(response =>{       
        if(response.data[0].status == 0)
        {
          this.swal.info('Duplicate data found, data has not been imported.');
          response.data.forEach((item)=>{     
            delete item.status
          })
          // this.dyanmicDownloadByHtmlTag({
          //   fileName: 'duplicate data',
          //   text: JSON.stringify(response.data)
          // });
          this.dialogRef.close('success');
        }
        else
        {
          if(response.data.length >0)
          {
            response.data.forEach((item)=>{     
              delete item.status
            })
            // this.dyanmicDownloadByHtmlTag({
            //   fileName: 'duplicate data',
            //   text: JSON.stringify(response.data)
            // });
            if(response.data[0].columnname =="imported")
            this.swal.success('Data has been imported successfully.');
            else
            this.swal.info('Duplicate data found, data has not been imported.');
           // this.swal.success('New data has been imported successfully and duplicate has been discarded.');    
          }
          else
          {
            this.swal.success('Data has been imported successfully.');
          }
          this.dialogRef.close('success');
        }
            })
    }
    else if(this.config.data.tablename == "tblCodeList")
    {
      this.unitmasterService.ImportCodelist(formData).subscribe(response =>{
              //         this.dyanmicDownloadByHtmlTag({
              //   fileName: 'duplicate data',
              //   text: JSON.stringify(response.data)
              // });
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
            })
    }
    else if(this.config.data.tablename == "tblPMSGroup")
    {
      this.importexcelservice.importpmsgroupdata(formData).subscribe(response =>{
              //         this.dyanmicDownloadByHtmlTag({
              //   fileName: 'duplicate data',
              //   text: JSON.stringify(response.data)
              // });
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
            })
    }
    else if(this.config.data.tablename == "tblMaintenanceMaster")
    {
      this.importexcelservice.importmaintenancemaster(formData).subscribe(response =>{         
        if (response.status == "-10") {          
          this.swal.error('Data is not imported. Please check the error. ' + response.Message);
        }
        else{
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
        }
if(response.data.length >0)
{
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Maintenance');
        XLSX.writeFile(wb, "Maintenance Master.xlsx");          
}
            })
    }
    else if(this.config.data.tablename == "tblComponentMaster")
    {
      this.importexcelservice.importcomponentMaster(formData).subscribe(response =>{
        if (response.status == "-10") {          
          this.swal.error('Data is not imported. Please check the error. ' + response.Message);
        }
        else{
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
        }
if(response.data.length >0)
{
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Component');
        XLSX.writeFile(wb, "Component Master.xlsx");          
}
            })
    }
    else if(this.config.data.tablename == "tblShipComponentMaster")
    {
      this.importexcelservice.importShipPMSMaster(formData).subscribe(response =>{
        if (response.status == "-10") {          
          this.swal.error('Data is not imported. Please check the error. ' + response.Message);
        }
        else{
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
        }
if(response.data.length >0)
{
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Ship Component');
        XLSX.writeFile(wb, "Ship Component Master.xlsx");          
}
            })
    }
    else if(this.config.data.tablename == "tblShipMaintenanceMaster")
    {
      this.importexcelservice.importShipJobsmaster(formData).subscribe(response =>{
        if (response.status == "-10") {          
          this.swal.error('Data is not imported. Please check the error. ' + response.message);
          this.errormessage = "Error : " + response.message; 
        }
        else{
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
        }
if(response.data.table1.length >0 || response.data.table2.length >0)
{ const wb: XLSX.WorkBook = XLSX.utils.book_new();       
  if(response.data.table1.length > 0)
  {
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data.table1);
   XLSX.utils.book_append_sheet(wb, ws, 'Ship Maintenance Master');
  }
if(response.data.table2.length > 0)
{
  const linkingws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data.table2);
   XLSX.utils.book_append_sheet(wb, linkingws, 'Job Component Link');
  }
        XLSX.writeFile(wb, "Ship Maintenance Master.xlsx");          
}
            })
    }
    else if(this.config.data.tablename == "tblShipSpareMaster")
    {
      this.importexcelservice.importShipsparesmaster(formData).subscribe(response =>{
        if (response.status == "-10") {       
          this.errormessage = "Error : " + response.message;   
          this.swal.error('Data is not imported. Please check the error. ' + response.message);
        }
        else{
          this.errormessage = '';  
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
        }
if(response.data.length >0)
{
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Maintenance');
        XLSX.writeFile(wb, "Ship Maintenance Master.xlsx");          
}
            })
    }
    else if(this.config.data.tablename == "tblPosition")
    {
      this.importexcelservice.importPositionMasterdata(formData).subscribe(response =>{
        if (response.status == "-10") { 
          this.errormessage = "Error : " + response.message;          
          this.swal.error('Data is not imported. Please check the error. ' + response.message);
        }
        else{
          if(response.data.length >0)
          {
            this.swal.success('Duplicate data is not imported. Please check the downloaded file.');
            this.dialogRef.close('success');
          }
          else
          {
            this.swal.success('Data has been imported successfully.');
            this.dialogRef.close('success');
          }              
        }
if(response.data.length >0)
{
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Maintenance');
        XLSX.writeFile(wb, "Position_Master.xlsx");          
}
            })
    }
    else if(this.config.data.tablename == "tblStoreMaster")
    {     
      this.importexcelservice.importstoremaster(formData).subscribe(response =>{ 
        if (response.status == "-10") {          
          this.swal.error('Data is not imported. Please check the error. ' + response.Message);
        }
        else{
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
        }
if(response.data.length >0)
{
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Store');
        XLSX.writeFile(wb, "Store Master.xlsx");          
}
            })
    }
    else if(this.config.data.tablename == "tblShipSpareAssemblys")
    {
      this.importexcelservice.ImportShipSpareAssem(formData).subscribe(response =>{
        if (response.status == "-10") {          
          this.swal.error('Data is not imported. Please check the error. ' + response.Message);
        }
        else{
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
        }
if(response.data.length >0)
{
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Ship Component');
        XLSX.writeFile(wb, "Ship Component Master.xlsx");          
}
            })
    }

    else if(this.config.data.tablename == "tblCounterMaster")
    {
      this.importexcelservice.ImportShipCounterMaster(formData).subscribe(response =>{
        if (response.status == "-10") {          
          this.swal.error('Data is not imported. Please check the error. ' + response.Message);
        }
        else{
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
        }
if(response.data.length >0)
{
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Ship Component');
        XLSX.writeFile(wb, "Ship counter Master.xlsx");          
}
            })
    }

    else if(this.config.data.tablename == "tblSpareMaster")
    {
      this.importexcelservice.importSparePartsMaster(formData).subscribe(response =>{
        if (response.status == "-10") {          
          this.swal.error('Data is not imported. Please check the error. ' + response.Message);
        }
        else{
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
        }
if(response.data.length >0)
{
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(response.data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Spare');
        XLSX.writeFile(wb, "Spare Master.xlsx");          
}
            })
    }
    else if(this.config.data.tablename == "tblClassificationSurvey")
    {
      this.importexcelservice.importclassificationSurvey(formData).subscribe(response =>{
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
            })
    }
    else if(this.config.data.tablename == "tblMakerMaster")
    {
      this.unitmasterService.ImportMaker(formData).subscribe(response =>{
        if(response.data[0].status == 0)
        {
          this.swal.info('Duplicate data found, data has not been imported.');
          response.data.forEach((item)=>{     
            delete item.status
          })
          this.dialogRef.close('success');
        }
        else
        {
          if(response.data.length >0)
          {
            response.data.forEach((item)=>{     
              delete item.status
            })
            if(response.data[0].columnname =="imported")
            this.swal.success('Data has been imported successfully.');
            else
            this.swal.info('Duplicate data found, data has not been imported.');  
          }
          else
          {
            this.swal.success('Data has been imported successfully.');
          }
          this.dialogRef.close('success');
        }
            })
    }
    else if(this.config.data.tablename == "tblDepartment")
    {
      this.importexcelservice.importdepartment(formData).subscribe(response =>{
              this.dyanmicDownloadByHtmlTag({
                fileName: 'duplicate data',
                text: JSON.stringify(response.data)
              });
              this.swal.success('Data has been imported successfully.');
              this.dialogRef.close('success');
            })
    }
    
    else if (this.config.data.tablename == "tblPurchaseTemplateItems") {
      this.unitmasterService.ImportPurchaseTemplates(formData).subscribe(response => {
        const contentType = response.headers.get('content-type');
        if (contentType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {

          const blob = new Blob([response.body], { type: contentType });
          const url = window.URL.createObjectURL(blob);

          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = 'Invalid_Items_Report.xlsx';
          anchor.click();

          window.URL.revokeObjectURL(url);
          this.swal.info('Data Processed.An Excel file with missing codes has been downloaded.');
          this.dialogRef.close('success');

        } else {
          this.swal.success('The data has been imported successfully.');
          this.dialogRef.close('success');
        }
      }, error => {
        this.swal.error('Import Failed: ' + error.message);
      });
    }
      else if (this.config.data.tablename == "tblDefect") {
      this.unitmasterService.ImportDefects(formData).subscribe(response => {
        const contentType = response.headers.get('content-type');
        if (contentType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {

          const blob = new Blob([response.body], { type: contentType });
          const url = window.URL.createObjectURL(blob);

          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = 'Invalid_Items_Report.xlsx';
          anchor.click();

          window.URL.revokeObjectURL(url);
          this.swal.info('Data processed. An Excel file containing the invalid records and missing details has been downloaded.');
          this.dialogRef.close('success');

        } else {
          this.swal.success('The data has been imported successfully to the selected vessels.');
          this.dialogRef.close('success');
        }
      }, error => {
        this.swal.error('Import Failed: ' + error.message);
      });
    }

   else if (this.config.data.importType === "LastDoneDate") {

  this.unitmasterService.ImportLastDoneDate(formData,this.VesselId)
    .subscribe(response => {

      const contentType = response.headers.get('content-type');

      if (contentType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' && response.body) {

        const blob = new Blob([response.body as BlobPart], { type: contentType });
        const url = window.URL.createObjectURL(blob);

        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'Invalid_LastDoneDate_Report.xlsx';
        anchor.click();

        window.URL.revokeObjectURL(url);

        this.swal.info('Data Processed. An Excel file with invalid rows has been downloaded.');
        this.dialogRef.close('success');

      } else {

        this.swal.success('Last Done Date data imported successfully.');
        this.dialogRef.close('success');
      }

    }, error => {
      this.swal.error('Import Failed: ' + error.message);
    });
}

    // else if(this.config.data.tablename == "tblComponentCondition")
    // {
    //   this.unitmasterService.ImportSinglecolumn(formData).subscribe(response =>{
    //     console.log(response.data);console.log(response);
    //           this.dyanmicDownloadByHtmlTag({
    //             fileName: 'duplicate data',
    //             text: JSON.stringify(response.data)
    //           });
    //           this.swal.success('Data has been imported successfully.');
    //           this.dialogRef.close('success');
    //         })
    // }
    // else if(this.config.data.tablename == "tblAttachmentType")
    // {
    //   this.unitmasterService.ImportSinglecolumn(formData).subscribe(response =>{
    //     console.log(response.data);
    //           this.dyanmicDownloadByHtmlTag({
    //             fileName: 'duplicate data',
    //             text: JSON.stringify(response.data)
    //           });
    //           this.swal.success('Data has been imported successfully.');
    //           this.dialogRef.close('success');
    //         })
    // }
    else
    {
    this.unitmasterService.importunit(formData).subscribe(response =>{
if(response.data[0].status == 0)
{
  this.swal.info('Duplicate data found, data has not been imported.');
  response.data.forEach((item)=>{     
    delete item.status
  })
  // this.dyanmicDownloadByHtmlTag({
  //   fileName: 'duplicate data',
  //   text: JSON.stringify(response.data)
  // });
  this.dialogRef.close('success');
}
else
{
  if(response.data.length >0)
  {
    response.data.forEach((item)=>{     
      delete item.status
    })
    // this.dyanmicDownloadByHtmlTag({
    //   fileName: 'duplicate data',
    //   text: JSON.stringify(response.data)
    // });
    if(response.data[0].columnname =="imported")
            this.swal.success('Data has been imported successfully.');
            else
            this.swal.info('Duplicate data found, data has not been imported.');
    //this.swal.success('New data has been imported successfully and duplicate has been discarded.');    
  }
  else
  {
    this.swal.success('Data has been imported successfully.');
  }
  this.dialogRef.close('success');
}
    })
  }
}

  private setting = {
    element: {
      dynamicDownload: null as unknown as HTMLElement
    }
  }
  private dyanmicDownloadByHtmlTag(arg: {
    fileName: string,
    text: string
  }) {
    if (!this.setting.element.dynamicDownload) {
      this.setting.element.dynamicDownload = document.createElement('a');
    }
    const element = this.setting.element.dynamicDownload;
    const fileType = arg.fileName.indexOf('.json') > -1 ? 'text/json' : 'text/plain';
    element.setAttribute('href', `data:${fileType};charset=utf-8,${encodeURIComponent(arg.text)}`);
    element.setAttribute('download', arg.fileName);
    var event = new MouseEvent("click");
    element.dispatchEvent(event);
  }
}
