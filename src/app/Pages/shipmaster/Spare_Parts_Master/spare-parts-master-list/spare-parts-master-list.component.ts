import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import * as fs from 'file-saver';
import { Workbook } from 'exceljs';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { PaginatorState } from 'primeng/paginator';
declare let Swal, $;
  
 import { finalize } from 'rxjs/operators';


@Component({
  selector: 'app-spare-parts-master-list',
  templateUrl: './spare-parts-master-list.component.html',
  styleUrls: ['./spare-parts-master-list.component.css'],
  providers: [DialogService]
})
export class SparePartsMasterListComponent implements OnInit{
  dataSource:any[];
  selection:any[];
  page: number = 1;
  ShipSpareId: any; flag; PageTotal: number = 0; pageTotal: number = 0; pageNumberS: number = 0;
  Id: any; vessels: any;pageTotalSearch: number = 0;
  VesselId: any;searchForm: FormGroup;
  rights: RightsModel;
  targetLoc: string;
  pageNumber: number = 0;
  rows: number = 200;

  OverviewSearchForm: FormGroup;  checkFlag: boolean = false;
  FilterToggle: string = '9'; activeMaker: any;
  priorities:any;
  isMultiSelectDisable: boolean;
  categories:any;
  AutoReOrder: boolean = false;OwnerEssential: boolean = false;
  Assettoggle: boolean = false;
  Instrumenttoggle: boolean = false; Inactivetoggle: boolean = false;
  Criticaltoggle: boolean = false; Hazardoustoggle: boolean = false; EnvironmentlyCriticaltoggle: boolean = false;
  FleetId: string | null;
  SearchPagination: string;
  isSearch: boolean = false;
selectedSpares:any[];copySpareForm: FormGroup;
  first: number = 0;


  constructor(private router: Router, private fb: FormBuilder,public dialog: DialogService, private userManagementService: UserManagementService,private ngxUiLoaderService: NgxUiLoaderService,
    private exportExcelService: ExportExcelService, private swal: SwalToastService, private route: ActivatedRoute,
    private shipmasterService: ShipmasterService, private pmsgroupService: PmsgroupService, private vesselManagementService: VesselManagementService, public typemasterservice: TypemasterService,) { }

    ngOnDestroy() {
      $('#sparePartsMaster').removeClass('active');
    }
    ngOnInit(): void {
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined) {
        this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
      this.targetLoc = environment.location;
      $('#sparePartsMaster').addClass('active');
      this.ShipSpareId = atob(this.route.snapshot.paramMap.get('id')!);
      this.Id= atob(this.route.snapshot.paramMap.get('id')!);
      this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
    
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: [''],
        vesselId: ['0'],
        criticalStatus:['']
      });
      this.copySpareForm = this.fb.group({
      vesselId: [0]
    });
      if (this.targetLoc == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.searchForm.controls.vesselId.setValue(environment.vesselId);
      }
      
    this.OverviewSearchForm = this.fb.group({

      pageNumber: [''],
      pageSize: [this.rows],
      vesselId: ['0'],
      inventoryCode:[''],
      inventoryName:[''],
      partNo:[''],
      priorityId: [''],
      categoryId: [''],
      critical: [''],
      hazardous: [''],
      isOwnerEssential: [''],    
      fleetId: ['0'], 
      filterType: [''],
     
    });
      
      this.loadRights();
      //this.loadVessels();   
      
    }
    //Set Serach for Location Vessel
    ngAfterViewInit() {
      if (this.targetLoc == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.searchForm.controls.vesselId.setValue(environment.vesselId);
        this.searchForm.controls.vesselId.disable();
       this.loaddata(0);
      }
      {
        if(localStorage.getItem('searchVessel')){
      this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
        this.VesselId = localStorage.getItem('searchVessel');
        this.loaddata(0);
      }
        else{
          this.VesselId =null;
        }
      }
       
    }

    get sfm() { return this.searchForm.controls };
    get ssfm() { return this.OverviewSearchForm.controls };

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
  
    loadRights() {
      this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.sparePartsMaster).subscribe((response) => {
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

  if (this.VesselId == 0 || this.VesselId == null) {
    this.swal.info('Please select Vessel.');
    return; // ✅ no loader before this
  }

  this.isSearch = false;
  this.selection = [];

  if (this.Id != '0' && localStorage.getItem("searchCompany") != null) {
    this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
    this.pageNumber = this.sfm.pageNumber.value;
    this.rows = this.sfm.pageSize.value;
    this.Id = '0';
  } else {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
  }

  this.sfm.excel.setValue('False');
  localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.getRawValue()));

  this.ngxUiLoaderService.start(); // ✅ start only once

  this.shipmasterService.GetShipSpareslist(this.searchForm.getRawValue())
    .pipe(finalize(() => this.ngxUiLoaderService.stop())) // ✅ always stop
    .subscribe({
      next: (response) => {
        this.SearchPagination = 'No';
        this.flag = status;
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
      //this.page = 1;
      this.pageNumber = 0;
      this.first = 0;
      this.loaddata(this.flag);
    }
    Updatedata(id) {
      this.router.navigateByUrl('/shipmaster/addShipSpareParts?id=' + id)
    }
  
    routerLinkAdd() {
      if (this.sfm.vesselId.value == 0) {
        this.swal.error('Please select the Ship then click on add button')
        return;
      }
      this.router.navigateByUrl('/shipmaster/addShipSpareParts' + '/' + btoa('0') + '/' +  btoa(this.sfm.vesselId.value))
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
            this.shipmasterService.archiveShipSpareParts(numSelected).subscribe(result => {
              if (result.message!='Delete') 
              {
                 this.swal.error('Warning: ('+result.message+') spares are linked with a component.Archiving is not allowed in this case.');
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
            this.shipmasterService.UnArchiveShipSpareParts(numSelected).subscribe(result => {
              if (result.message!='Delete') 
              {
                 this.swal.error('Warning: ('+result.message+') spares are linked with a component.UnArchiving is not allowed in this case.');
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
        this.swal.info('Select at least one row')
      }
    }


    generateExcel() {    
      this.ngxUiLoaderService.start();
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('True');
      this.shipmasterService.GetShipSpareslist(this.searchForm.getRawValue())
      .subscribe((response) => {

if(this.isSearch==true){
  response.data=this.dataSource;
}
else{
  response.data=response.data;
}

        if (response.data.length == 0)
        this.swal.info('No data to Export');
      else
      this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
      });
      this.ngxUiLoaderService.stop();
    }
    exportAsXLSX(data: any[]): void {
      var exceldata = data;
      data = data.map(item => ({
        Name: item.inventoryName, Code: item.inventoryCode, SpareAssembly: item.shipSpareAssembly, MakeReference: item.makerReference,
        Criticality: item.critical==true?'Yes':'No', Location: item.position, ReorderQuantity: item.reOrderQty
      }));
     
      // exceldata.forEach((item) => {
  
      //   item.vessel = item.vessel?.vesselName;
  
      //   delete item.shipSpareId, delete item.vesselId, delete item.spareId, delete item.spareAssemblyId, delete item.locationId, delete item.priorityId,
      //     delete item.electronicCode, delete item.categoryId, delete item.spareAssemblies, delete item.positions, delete item.priorities, delete item.categories,
      //     delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy, delete item.priority, delete item.poistion, delete item.category, delete item.spareAssembly, delete item.spare, delete item.ffa, delete item.lsa, delete item.ppe, delete item.environmentlyCritical
      // })
      this.exportExcelService.exportAsExcelFile(data, 'Ship SpareParts Master', 'Ship SpareParts Master');
    }
  
    openModal() {
      const dialogRef = this.dialog.open(ImportDataComponent, {
        width: '500px',
        header: 'Import Ship SpareParts Master',
        data: { modalTitle: "Ship SpareParts Master", tablename: "tblShipSpareMaster", columname: "partNo", columname1: "inventoryName" },
      });
      dialogRef.onClose.subscribe(result => {
        if (result === 'success') {
          this.loaddata(this.flag);
        }
      });
    }
    exportLoadSheet() {
      let workbook = new Workbook();
      let worksheet = workbook.addWorksheet('Ship Spare Parts');
      let worksheet_Attachment = workbook.addWorksheet('Attachment');
      worksheet.columns = [
        { header: 'vesselName', key: 'vesselName', width: 15 },
        { header: 'inventoryCode', key: 'inventoryCode', width: 15 },
        { header: 'inventoryName', key: 'inventoryName', width: 15 },
        { header: 'minimumLevel', key: 'minimumLevel', width: 15 },
        { header: 'priority', key: 'priority', width: 15 },
        { header: 'partNo', key: 'partNo', width: 15 },
        { header: 'makerReference', key: 'makerReference', width: 18 },
        { header: 'capacity', key: 'capacity', width: 15 },
        { header: 'category', key: 'category', width: 15 },
        { header: 'critical', key: 'critical', width: 15 },
      //  { header: 'environmentlyCritical', key: 'environmentlyCritical', width: 22 },
        { header: 'spareAssembly', key: 'spareAssembly', width: 18 },
        // { header: 'referenceCode1', key: 'referenceCode1', width: 18 },
        // { header: 'referenceCode2', key: 'referenceCode2', width: 18 },
        // { header: 'referenceCode3', key: 'referenceCode3', width: 18 },
        { header: 'ROB', key: 'ROB', width: 15 },
        { header: 'reOrderQty', key: 'reOrderQty', width: 20 },
        // { header: 'reservedQuantity', key: 'reservedQuantity', width: 15 },
        // { header: 'availableQty', key: 'availableQty', width: 15 },
        //{ header: 'electronicCode', key: 'electronicCode', width: 20 },
        { header: 'Location', key: 'Location', width: 15 },
        { header: 'inactive', key: 'inactive', width: 15 },
        { header: 'IsOwnerEssential', key: 'IsOwnerEssential', width: 15 },
        //{ header: 'tools', key: 'tools', width: 20 },
        { header: 'instrument', key: 'instrument', width: 15 },
        // { header: 'FFA', key: 'FFA', width: 15 },
        // { header: 'LSA', key: 'LSA', width: 17 },
        // { header: 'PPE', key: 'PPE', width: 18 },
        { header: 'autoReOrder', key: 'autoReOrder', width: 15 },
        { header: 'partpostionno', key: 'partpostionno', width: 15 },
        // { header: 'accountCode', key: 'accountCode', width: 15 },
        // { header: 'costCenter', key: 'costCenter', width: 18 },
        // { header: 'assetCost', key: 'assetCost', width: 15 },
        // { header: 'asset', key: 'asset', width: 15 },
      ];
      worksheet_Attachment.columns = [
        { header: 'vesselName', key: 'vesselName', width: 17 },
        { header: 'inventoryName', key: 'inventoryName', width: 17 },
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
      // worksheet.getCell('B1').font = {
      // color: { argb: '000000' },   
      // };
      // worksheet.getCell('B1').fill = {
      // type: 'pattern',
      // pattern: 'solid',
      // fgColor:{argb:'FF0000'}
      // };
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
      //   worksheet.getCell('G1').font = {
      //     color: { argb: '000000' },   
      //     };
      //     worksheet.getCell('G1').fill = {
      //     type: 'pattern',
      //     pattern: 'solid',
      //     fgColor:{argb:'FF0000'}
      //     };
      //     worksheet.getCell('H1').font = {
      //       color: { argb: '000000' },   
      //       };
      //       worksheet.getCell('H1').fill = {
      //       type: 'pattern',
      //       pattern: 'solid',
      //       fgColor:{argb:'FF0000'}
      //       };
      //       worksheet.getCell('I1').font = {
      //         color: { argb: '000000' },   
      //         };
      //         worksheet.getCell('I1').fill = {
      //         type: 'pattern',
      //         pattern: 'solid',
      //         fgColor:{argb:'FF0000'}
      //         };
      //         worksheet.getCell('J1').font = {
      //           color: { argb: '000000' },   
      //           };
      //           worksheet.getCell('J1').fill = {
      //           type: 'pattern',
      //           pattern: 'solid',
      //           fgColor:{argb:'FF0000'}
      // };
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
        fs.saveAs(blob, 'Ship Spare Parts Master LoadSheet.xlsx');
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

  onPageChangeSearch(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumberS =  event.page; 
    this.SearchSubmit();
    }
}
  
  getLink(Id) {
    return `${btoa(Id)}`;
  }  


  //#region Pagination 23.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }  




  onChangePageSearch(event: PaginatorState) {
    this.first = event.first ?? 0;
  }  
  loadDataSparePartsToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(value); 
  }



  //#region Serach Code by Ajay


SearchSubmit() { 

  this.isSearch = true;

  this.ssfm.pageNumber.setValue(this.pageNumberS);
  this.ssfm.pageSize.setValue(this.rows); 

  if (localStorage.getItem('searchVessel')) {
    this.ssfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
    this.VesselId = localStorage.getItem('searchVessel');      
  }

  if (environment.location == 'Vessel') {
    this.VesselId = environment.vesselId;
    this.ssfm.vesselId.setValue(environment.vesselId);
  }

  if (localStorage.getItem('searchFleet')) {
    this.ssfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    this.FleetId = localStorage.getItem('searchFleet');
  }

  this.ssfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
  this.ssfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);

  // ✅ Start loader
  this.ngxUiLoaderService.start();

  this.shipmasterService.ShipComponentSearch(this.OverviewSearchForm.value)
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

  SideNavLoad() {
    if (this.checkFlag == false) {
      this.checkFlag = true;
      this.sfm.keyword.setValue('');     
      this.loadPriority();
      this.loadCategory();     
    }
  }

  loadPriority() {
    this.typemasterservice.getPriorityList(0)
      .subscribe((response) => {
        if (response.status) {
          this.priorities = response.data.filter(x=>x.priorityType=='Inventory');
        } else {
          this.priorities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadCategory() {
    this.typemasterservice.GetcategoryList(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x=>x.categoryType=='Inventory');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  
  SearchReset() {    
    if (!localStorage.getItem('searchVessel')) {
      this.ssfm.vesselsss.setValue('');
    }
    this.ssfm.filterType.setValue('8');
    this.ssfm.inventoryCode.setValue('');
    this.ssfm.inventoryName.setValue('');
    this.ssfm.partNo.setValue('');  
    this.ssfm.priorityId.setValue('');
    this.ssfm.categoryId.setValue('');
    this.ssfm.critical.setValue(false);   
    this.ssfm.hazardous.setValue(false);   
    this.ssfm.isOwnerEssential.setValue(false);  
    this.isSearch=false;
  this.loaddata(0);
  }

  //#endregion

//#region  Copy Spares

  copyDataPopup() {
    var message = ""
    var title = "";
    message = "Data copied successfully.";
    title = "you want to copy data."
if(this.dataSource && this.dataSource.length > 0){
const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      this.selectedSpares = numSelected;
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
}else{
  this.swal.info('Select at least one row')
}
    
  }

 closeCopyDataModal() {
    $("#copyDataModal").modal('hide');
    this.selection = [];
    this.selectedSpares = [];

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
copySpares() {
  this.ngxUiLoaderService.start();

  const fromVessel = this.VesselId;
  const toVessel = this.copySpareForm.controls.vesselId.value;

  // ✅ Check if ToVessel has a valid value
  if (!toVessel || toVessel <= 0) {
    this.ngxUiLoaderService.stop();
    this.swal.error("Please select a valid target vessel.");
    return;
  }

  // Proceed with API call
  this.shipmasterService
    .copySpares(fromVessel, this.selectedSpares, toVessel)
    .subscribe({
      next: (result) => {
        this.ngxUiLoaderService.stop(); // stop loader here
        if (result.status) {
          this.swal.success("Data copied successfully");
          this.selection = [];
          this.selectedSpares = [];
          $("#copyDataModal").modal('hide');
          this.loaddata(0);
        } else {
          this.swal.error(result.message || "Copy failed");
        }
      },
      error: (err) => {
        this.ngxUiLoaderService.stop(); // stop loader here as well
        console.error("CopySpares error:", err);
        this.swal.error("An error occurred while copying spares.");
      }
    });
}
//#endregion
}
