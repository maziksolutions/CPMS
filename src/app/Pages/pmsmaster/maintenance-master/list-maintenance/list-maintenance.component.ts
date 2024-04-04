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
declare let Swal: any;
@Component({
  selector: 'app-list-maintenance',
  templateUrl: './list-maintenance.component.html',
  styleUrls: ['./list-maintenance.component.css'],
  providers: [DialogService]
})
export class ListMaintenanceComponent implements OnInit {
  flag; modalTitle: string; tablename: string;
  Inventorytypelist: any; PMSGlist: any; pkey: number = 0; selected: boolean = false;
  searchForm: FormGroup; PageTotal: number;page: number = 1; rights: RightsModel;
  dataSource: any[];selection: any[];GroupName: string = ""; GroupCode: string = ""; ParentGroup: string = ""; InventoryType: string = ""; Consumables: string = ""; AccountCode: string = "";
  MaintenanceId: any;
  Id: any;
  pageNumber: number = 0;

  rows: number = 20;
  constructor(private router: Router, private fb: FormBuilder,
    private pmsgroupService: PmsgroupService, public dialog: DialogService,private exportExcelService: ExportExcelService, private swal: SwalToastService, private route: ActivatedRoute, private userManagementService: UserManagementService) { }

    ngOnInit(): void {
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
  
      this.MaintenanceId = this.route.snapshot.paramMap.get('id');
      this.route.params.subscribe(params => { this.Id = params['id']; });
  
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: [''],
      });
       this.loadRights();
      this.loaddata(0);
    }
    get sfm() { return this.searchForm.controls };
    loadRights() {
      this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsMasterNavEnum.listmaintenance).subscribe((response) => {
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
    loaddata(status: number) {
      this.selection=[];
      if (this.Id > 0) {
        this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
        this.pageNumber = this.sfm.pageNumber.value;
        this.rows = this.sfm.pageSize.value;
        this.sfm.excel.setValue('False');
        this.pmsgroupService.Getmaintenancelist(this.searchForm.value)
          .subscribe(response => {
            //localStorage.removeItem('searchCompany');
            this.router.navigateByUrl(this.router.url.replace(this.Id, '0'))
            // this.CompanyId=0;
            this.flag = status;
            this.dataSource = response.data;
            // this.dataSource.paginator = this.paginator;
            this.PageTotal = response.total;
          });
      }
      else {
        this.sfm.pageNumber.setValue(this.pageNumber);
        this.sfm.pageSize.setValue(this.rows);
        this.sfm.excel.setValue('False');
        localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.value))
        this.pmsgroupService.Getmaintenancelist(this.searchForm.value)
          .subscribe(response => {
            this.flag = status;
            this.dataSource = response.data;
            // this.dataSource.paginator = this.paginator;
            this.PageTotal = response.total;
          })
      }
    }

    filteredData() {
      this.page = 1; this.pageNumber = 0;
      this.loaddata(this.flag);
      // this.pageChanged(this.pageEvent);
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
            this.pmsgroupService.archivemaintenance(numSelected).subscribe(result => {
              if (result.message!='Delete') 
                 {
                    this.swal.error('Warning: ('+result.message+') jobs are linked with a component.Archiving is not allowed in this case.');
                  this.selection=[];
                this.loaddata(this.flag);
                return;
                 }
                 else if(result.message=='Delete')
                 {
                   this.swal.success(message);
                  this.selection=[];
                  this.loaddata(this.flag);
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
            this.pmsgroupService.UnArchivemaintenance(numSelected).subscribe(result => {
              this.selection=[];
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
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('True');
      this.pmsgroupService.Getmaintenancelist(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
        this.swal.info('No data to Export');
      else
      this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
      });
    }
    exportAsXLSX(data: any[]): void {
      data = data.map(item => ({
        Name: item.jobName,Category: item.jobCategory,Group: item.jobGroupType,Type: item.jobType, Responsibility: item.positionName,
        CalendarFrequency: item.frequencyType, Interval: item.frequency,
        // alternateFrequencyType: item.alternateFrequencyType, alternateFrequency: item.alternateFrequency
      }));
      data.forEach((item) => {
  
  
        delete item.jobCode,delete item.jobGroupId, delete item.jobTypeId, delete item.responsibilityId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy,
          delete item.inventoryTypeMaster, delete item.pmsGroups
      })
      this.exportExcelService.exportAsExcelFile(data, 'Maintenance Master', 'Maintenance Master');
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
      this.pmsgroupService.GetPMSGrouplist(this.searchForm.value)
        .subscribe(response => {
          this.dataSource = response.data;
          // this.dataSource.paginator = this.paginator;
          this.PageTotal = response.total;
        });
    }
    openModal() {
      const dialogRef = this.dialog.open(ImportDataComponent, {
        width: '500px',
        data: { modalTitle: "Maintenance Master", tablename: "tblMaintenanceMaster", columname: "jobName", columname1: "jobType" },
      });
      dialogRef.onClose.subscribe(result => {
        if (result === 'success') {
          this.loaddata(this.flag);
        }
      });
    }
    //
    exportLoadSheet() {
      let workbook = new Workbook();
      let worksheet = workbook.addWorksheet('Maintenance Master');
      let worksheet_Classification = workbook.addWorksheet('Classification Society');
      let worksheet_Spares = workbook.addWorksheet('Spares');
      let worksheet_Attachment = workbook.addWorksheet('Attachment');
      worksheet.columns = [
        { header: 'JobName', key: 'jobName', width: 15 },
        { header: 'jobCategory', key: 'jobCategory', width: 15 },
        { header: 'jobGroup', key: 'jobGroup', width: 15 },
        { header: 'jobDescription', key: 'jobDescription', width: 15 },
        { header: 'responsibility', key: 'responsibility', width: 15 },
        { header: 'frequencyType', key: 'frequencyType', width: 15 },
        { header: 'frequency', key: 'frequency', width: 15 },
        { header: 'alternateFrequencyType', key: 'alternateFrequencyType', width: 20 },
        { header: 'alternateFrequency', key: 'alternateFrequency', width: 20 },
        { header: 'nonRoutine', key: 'nonRoutine', width: 15 },
        { header: 'nonRoutineValue', key: 'nonRoutineValue', width: 18},
        { header: 'jobType', key: 'jobType', width: 15},  
        { header: 'isInactive', key: 'isInactive', width: 15 },
        { header: 'isCritical', key: 'isCritical', width: 15 },
        { header: 'procedure', key: 'procedure', width: 15 },
        // { header: 'LastDoneDate', key: 'LastDoneDate', width: 15 },
        // { header: 'NextScheduleDate', key: 'NextScheduleDate', width: 15 },
        // { header: 'EstScheduleDate', key: 'EstScheduleDate', width: 15 },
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
        { header: 'Task', key: 'task', width: 15 },
      ];
  
      worksheet.getColumn("B").eachCell({ includeEmpty: true }, function (cell, rowNumber) {
        cell.dataValidation = {
          type: 'custom',
          allowBlank: true,
          formulae: [0]
        };
      });
  
      worksheet_Classification.columns = [
        { header: 'JobName', key: 'jobName', width: 10 },
        { header: 'CSMjob', key: 'CSMjob', width: 10 },
      ];
      worksheet_Spares.columns = [
        { header: 'JobName', key: 'jobName', width: 10 },
        { header: 'spare', key: 'spare', width: 10 },
        { header: 'Quantity', key: 'quantity', width: 10 }
      ];
      worksheet_Attachment.columns = [
        { header: 'jobName', key: 'jobName', width: 10 },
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
      worksheet_Classification.eachRow({ includeEmpty: true }, function (row, rowNumber) {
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
  
      worksheet_Classification.getCell('A1').font = {
        color: { argb: '000000' },
      };
      worksheet_Classification.getCell('A1').fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF0000' }
      };
      worksheet_Classification.getCell('B1').font = {
        color: { argb: '000000' },
      };
      worksheet_Classification.getCell('B1').fill = {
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
        fs.saveAs(blob, 'MaintenanceMasterLoadSheet.xlsx');
      });
    }
    onPageChange(event: any) {
      if (event == undefined) {
  
      }
      else {
      this.rows =  event.rows;
      this.pageNumber =  event.page;
      this.loaddata(this.flag);
      }
  }
}
