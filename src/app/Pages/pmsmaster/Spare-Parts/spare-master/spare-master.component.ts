import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Workbook } from 'exceljs';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, pmsMasterNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import * as fs from 'file-saver';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { PaginatorState } from 'primeng/paginator';
declare let Swal,$: any;
@Component({
  selector: 'app-spare-master',
  templateUrl: './spare-master.component.html',
  styleUrls: ['./spare-master.component.css'],
  providers: [DialogService]
})
export class SpareMasterComponent implements OnInit {
  flag; pkey: number = 0;
  searchForm: FormGroup;status: number = 0;
  rights:RightsModel;page: number = 1;
  dataSource:any[];
  selection:any[];
  PageTotal: any;
  Id: any;
  SpareId: any;pageNumber: number = 0;
  rows: number = 200;
  first: number = 0;
  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService, private router:Router,public dialog: DialogService,
     private pmsService: PmsgroupService,  private route: ActivatedRoute,
    private swal: SwalToastService,private userManagementService: UserManagementService ) { }

    ngOnDestroy()
    {
      $('#spareparts').removeClass('active');  
    }
    ngOnInit(): void {
      $('#spareparts').addClass('active');
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }   
      this.SpareId =atob(this.route.snapshot.paramMap.get('id')!);
      this.Id =atob(this.route.snapshot.paramMap.get('id')!);
      
    this.searchForm = this.fb.group({
      pageNumber:[''],
      pageSize:[this.rows],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });
    
    this.loadData(0);
    this.loadRights();
      }
      get sfm() { return this.searchForm.controls };
      loadRights(){
        this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsMasterNavEnum.spareparts).subscribe((response)=>{
    if(response.status){
    this.rights=response.data;
    }else{
      this.rights=new RightsModel(); 
      this.rights.addRight=this.rights.ammendRight=this.rights.deleteRight=this.rights.importRight=this.rights.viewRight=false;
    }
    if(!this.rights.viewRight){
      alert('you have no view right')
      this.router.navigate(['welcome']);
    }
        },(error)=>{
    console.log(error);
        })
      } 
      loadData(status: number) {
        this.selection=[];

        if (this.Id !='0' && localStorage.getItem("searchCompany") != null) {
          this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
          this.pageNumber = this.sfm.pageNumber.value;
          this.rows = this.sfm.pageSize.value;
          this.Id ='0'
        }
        else {
          this.sfm.pageNumber.setValue(this.pageNumber);
          this.sfm.pageSize.setValue(this.rows );
        }
        this.sfm.excel.setValue('False');
        localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.value));
        this.pmsService.GetSpares(this.searchForm.value)
          .subscribe(response => {
            this.dataSource = response.data;
            this.flag = status;
            this.PageTotal = response.total;    
            
          if (response.total == 0) {
          this.first = -1;
        }
          });
        // }
      }

      DeleteData() {
        var messages = ""
        var title = "";
        // if (this.flag == 1) {
        //   messages = "Un-archived successfully.";
        //   title = "you want to un-archive data."
        // }
        // else {
          messages = "Archived successfully.";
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
              this.pmsService.ArchiveSpare(numSelected).subscribe(res => {
                 if (res.message!='Delete') 
                 {
                    this.swal.error('Warning: ('+res.message+') spares are linked with a component.Archiving is not allowed in this case.');
                  this.selection=[];
                this.loadData(this.flag);
                return;
                 }
                 else if(res.message=='Delete')
                 {
                   this.swal.success(messages);
                  this.selection=[];
                  this.loadData(this.flag);
                 }
              })
            }
          })
        } else {
          this.swal.info('Select at least one row');
        }
      }
  
      UnArchiveData(){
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
              this.pmsService.UnArchiveSpare(numSelected).subscribe(result => {
                this.selection=[];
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
      clearSearchInput(){
        this.sfm.keyword.setValue('');
        this.applyFilter();
     }
     generateExcel() {
      this.sfm.pageNumber.setValue(this.pageNumber );
      this.sfm.pageSize.setValue(this.rows );
      this.sfm.excel.setValue('True');
      this.pmsService.GetSpares(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
        this.swal.info('No data to Export');
      else
      this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
      });
    }
    exportAsXLSX(data: any[]): void {
      data=data.map(item=>({
        Name:item.inventoryName,Code:item.inventoryCode,spareAssembly: item.spareAssembly?.spareAssembly,
        MakerReference:item.makerReference, Criticality:item.critical==true?'Yes':'No',
        ReorderQty:item.reOrderQty
       }));   
      this.exportExcelService.exportAsExcelFile(data, 'Spare Parts Master', 'Spare Parts Master');
    }
    openModal() {
      const dialogRef = this.dialog.open(ImportDataComponent, {
        width: '500px',
        header: "Import Spare Parts Master",data:{modalTitle:"",tablename:"tblSpareMaster",columncheck:"Type1"},
      });
      dialogRef.onClose.subscribe(result => {
        if (result === 'success') {
          this.loadData(this.flag);
        }
      });
    } 
    Updatedata(id) {
     this.router.navigateByUrl('/PMSmaster/addspare?id='+ id)
    }

    exportLoadSheet() {
      let workbook = new Workbook();
    let worksheet = workbook.addWorksheet('Spare Parts');
    let worksheet_Attachment = workbook.addWorksheet('Attachment');
    worksheet.columns = [
      { header: 'inventoryCode', key: 'inventoryCode', width: 15 },
      { header: 'inventoryName', key: 'inventoryName', width: 15 },
      { header: 'spareAssembly', key: 'spareAssembly', width: 18},
      { header: 'minimumLevel', key: 'minimumLevel', width: 15 },
      { header: 'reOrderQty', key: 'reOrderQty', width: 20 },
      // { header: 'reservedQuantity', key: 'reservedQuantity' , width: 15},
      // { header: 'ROB', key: 'ROB', width: 15},
      // { header: 'availableQty', key: 'availableQty', width: 15 },
      { header: 'makerReference', key: 'makerReference', width: 18},
      { header: 'referenceCode1', key: 'referenceCode1', width: 18 },
      { header: 'referenceCode2', key: 'referenceCode2', width: 18},
      { header: 'referenceCode3', key: 'referenceCode3', width: 18 },  
      { header: 'positionNo', key: 'positionNo' , width: 15},    
      { header: 'capacity', key: 'capacity', width: 15},
      { header: 'priority', key: 'priority' , width: 15},     
      { header: 'electronicCode', key: 'electronicCode', width: 20},
      { header: 'category', key: 'category', width: 15 },
      { header: 'partNo', key: 'partNo', width: 15 },     
      { header: 'critical', key: 'critical' , width: 15},
      { header: 'environmentlyCritical', key: 'environmentlyCritical', width: 15},
      { header: 'inactive', key: 'inactive', width: 15 },
      { header: 'tools', key: 'tools' , width: 20},
      { header: 'instrument', key: 'instrument', width: 15},
      { header: 'FFA', key: 'FFA', width: 15 },
      { header: 'LSA', key: 'LSA', width: 17},
      { header: 'PPE', key: 'PPE' , width: 18},
      { header: 'autoReOrder', key: 'autoReOrder', width: 15 },
      { header: 'accountCode', key: 'accountCode',width: 15}, 
      { header: 'costCenter', key: 'costCenter', width: 18 },
      { header: 'assetCost', key: 'assetCost', width: 15},
      { header: 'asset', key: 'asset', width: 15},
  ];
  worksheet_Attachment.columns = [
    { header: 'inventoryName', key: 'inventoryName', width: 15 },
    { header: 'attachmentType', key: 'attachmentType', width: 15 },
    { header: 'filename', key: 'filename', width: 10 },
    { header: 'fileSize', key: 'fileSize', width: 10 },
    { header: 'filePath', key: 'filePath', width: 10 }
  ];
  worksheet.eachRow({ includeEmpty: true }, function(row, rowNumber){
    row.eachCell(function(cell, colNumber){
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
  worksheet_Attachment.eachRow({ includeEmpty: true }, function(row, rowNumber){
    row.eachCell(function(cell, colNumber){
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
    fgColor:{argb:'FF0000'}
  };
  worksheet.getCell('B1').font = {
    color: { argb: '000000' },   
  };
  worksheet.getCell('B1').fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor:{argb:'FF0000'}
  };
  worksheet.getCell('C1').font = {
    color: { argb: '000000' },   
  };
  worksheet.getCell('C1').fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor:{argb:'FF0000'}
  };
  worksheet.getCell('D1').font = {
    color: { argb: '000000' },   
  };
  worksheet.getCell('D1').fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor:{argb:'FF0000'}
  };
  worksheet.getCell('E1').font = {
    color: { argb: '000000' },   
  };
  worksheet.getCell('E1').fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor:{argb:'FF0000'}
  };
  worksheet_Attachment.getCell('A1').font = {
    color: { argb: '000000' },   
  };
  worksheet_Attachment.getCell('A1').fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor:{argb:'FF0000'}
  };
  worksheet_Attachment.getCell('B1').font = {
    color: { argb: '000000' },   
  };
  worksheet_Attachment.getCell('B1').fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor:{argb:'FF0000'}
  };
  let header:any = [];   
let headerRow = worksheet.addRow(header);

    workbook.xlsx.writeBuffer().then((data) => {
      let blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      fs.saveAs(blob, 'Spare Parts Master LoadSheet.xlsx');
    });
}
onPageChange(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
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
  

  loadDataSpareMasterToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }
}
