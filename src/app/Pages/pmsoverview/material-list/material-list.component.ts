import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { Table } from 'primeng/table';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { RfqMasterService } from 'src/app/services/rfq-master.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { RightsModel } from '../../Models/page-rights';
import { SortEvent } from 'primeng/api';
import { MaterialReceiptService } from 'src/app/services/material-receipt.service';
import { Keys } from '../../Shared/localKeys';

declare var $: any;

@Component({
  selector: 'app-material-list',
  templateUrl: './material-list.component.html',
  styleUrls: ['./material-list.component.css']
})
export class MaterialListComponent {

  dataSource: any[]; selectedRfq: any[]; @ViewChild('dt1') dt1: Table;

  Vessels: any; selectedVesselId: number = 0; rights: any;

  fullVesselList: any; targetLoc: any; searchForm: FormGroup; pageSize: any; VesselId: any; FleetId: any;
  pageNumber: number; page: number; fleetVessel: any; rows: number = 200; flag; pkey: number = 0;
  PageTotal: any; userId: string; modifiycolumnList: any; displayDialog: boolean = false;

  HeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'Vessel Name', tooltip: 'Vessel Name', index: 1 },
    { name: 'Requisition Number', tooltip: 'Requisition Number', index: 2 },
    { name: 'Purchase Order Number', tooltip: 'Purchase Order Number', index: 3 },
    { name: 'Delivery Note No', tooltip: 'Delivery Note No', index: 4 },
    { name: 'Expected Port', tooltip: 'Expected Port', index: 5 },
    { name: 'Material Create Date', tooltip: 'Material Create Date', index: 6 },
    { name: 'Material Status', tooltip: 'Material Status', index: 7 },
    { name: 'Expected Date', tooltip: 'Expected Date', index: 8 },
    { name: 'Delivery Address', tooltip: 'Delivery Address', index: 9 },
    { name: 'Delivery At', tooltip: 'Delivery At', index: 10 },
    { name: 'Delivery Status', tooltip: 'Delivery Status', index: 11 },
    { name: 'EXW / FOB', tooltip: 'EXW / FOB', index: 12 },
  ];

  constructor(private vesselService: VesselManagementService,
    private fb: FormBuilder, private rfqService: RfqMasterService, private route: Router,
    private userManagementService: UserManagementService, private authStatusService: AuthStatusService,
    private purchaseService: PurchaseMasterService, private swal: SwalToastService,
    private exportExcelService: ExportExcelService, private materialReceiptService: MaterialReceiptService) { }

  ngOnDestroy(): void {
    $('#materialList').removeClass('active');
  }

  ngOnInit(): void {
    this.userId = this.authStatusService.userId();
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined || this.userId === 'userId') {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.route.navigateByUrl('/login');
    }
    this.targetLoc = environment.location;
    $('#materialList').addClass('active');

    this.searchForm = this.fb.group({
      pageNumber: [''],
      status: ['0'],
      pageSize: [this.pageSize],
      keyword: [''],
      vesselId: ['0'],
      fleetId: [''],
      targetLoc: [environment.location]
    });
    this.loadRights();
    this.loadReqModifyColumn();
    this.loadFleetVessels();

  }
  get sfm() { return this.searchForm.controls };

  ngAfterViewInit() {
    if (this.targetLoc == 'Office') {
      if (localStorage.getItem('searchVessels')) {
        this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessels') as string));
        this.VesselId = localStorage.getItem('searchVessels');
        this.filteredVessels(localStorage.getItem('searchFleet'));
        this.loadData(0);
      }
      else {
        this.filteredVessels(localStorage.getItem('searchFleet'));
      }
    }
  }

  filteredVessels(id) {
    this.FleetId = id;
    //this.sfm.fleetId.setValue(id);
    this.VesselId = localStorage.getItem('searchVessel');
    var vesselList = localStorage.getItem('vesselList');

    if (vesselList != null && vesselList != undefined && this.fullVesselList != undefined) {
      this.Vessels = this.fullVesselList.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
    }
    this.FleetId = id;
    this.page = 1;
    this.pageNumber = 1;
    this.loadData(0);
  }

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PURCHASE, pmsOverviewEnum.Materiallist).subscribe({
      next: (response) => {
        if (response.status) {
          this.rights = response.data;
        } else {
          this.rights = new RightsModel();
          this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = false;
        }
        if (!this.rights.viewRight) {
          alert('you have no view right')
          this.route.navigate(['welcome']);
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  editRFQ(rfq, isDeleted): void {

    if (isDeleted == false) {
      if (rfq.orderReferenceType !== 'Dispatch') {
        this.route.navigate(['/pmsOverview/RfqCreate', rfq.rfqId]);
      }
      else {
        this.route.navigate(['/pmsOverview/CreateDisRfq', rfq.rfqId]);
      }
    }
  }

  customSort(event: SortEvent) {
    if (event.data) {
      const data: any[] = event.data;
      const indexMap = new Map();
      this.selectedRfq?.forEach((item, index) => {
        indexMap.set(item.prefenceId, index);
      });

      data.sort((data1, data2) => {
        const value1 = indexMap.get(data1.rfqId);
        const value2 = indexMap.get(data2.rfqId);
        let result: number | null = null;
        if (value1 == null && value2 != null)
          result = -1;
        else if (value1 != null && value2 == null)
          result = 1;
        else if (value1 == null && value2 == null)
          result = 0;
        else
          result = (value1 < value2) ? -1 : (value1 > value2) ? 1 : 0;

        return (event.order! * result);
      });

      data.sort((data1, data2) => {
        const value1 = data1[event.field!];
        const value2 = data2[event.field!];
        let result: number | null = null;
        if (value1 == null && value2 != null)
          result = -1;
        else if (value1 != null && value2 == null)
          result = 1;
        else if (value1 == null && value2 == null)
          result = 0;
        else if (typeof value1 === 'string' && typeof value2 === 'string')
          result = value1.localeCompare(value2);
        else
          result = (value1 < value2) ? -1 : (value1 > value2) ? 1 : 0;
        return (event.order! * result);
      });
    }
  }


  loadFleetVessels() {
    this.vesselService.getVessels(0).subscribe({
      next: (response) => {
        if (response.status) {
          this.fleetVessel = response.data;
          this.fullVesselList = response.data;
        } else {
          this.fleetVessel = [];
          this.fullVesselList = [];
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  onSearch(query: string) {
    this.sfm.keyword.setValue(query);
    this.loadData(this.flag);
  }
  ClearSearch(searchInput: HTMLInputElement) {
    searchInput.value = '';
    this.sfm.keyword.setValue('');
    this.loadData(0);
  }
  loadData(status: number) {
    this.selectedRfq = [];
    if (localStorage.getItem('searchVessel')) {
      this.VesselId = environment.vesselId;
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel'));
    }
    else if (this.VesselId == undefined || this.VesselId == null) {
      this.sfm.vesselId.setValue(0);
    }
    else {
      this.sfm.vesselId.setValue(this.VesselId);
    }
    if (this.sfm.fleetId.value == undefined || this.sfm.fleetId.value == null || this.sfm.fleetId.value == '') {
      this.sfm.fleetId.setValue(0);
    }
    if (localStorage.getItem('searchFleet')) {
      this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    }
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.status.setValue(status);

    this.materialReceiptService.GetMaterialReceiptList(this.searchForm.getRawValue())
      .subscribe((response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.dataSource.forEach(i => {
          if (i.recDate)
            i.recDate = new Date(i.recDate)
          if (i.expectedDate)
            i.expectedDate = new Date(i.expectedDate)
        })
        this.PageTotal = response.total;
      });
  }

  loadReqModifyColumn() {
    let tableName = 'MaterialReceiptlist';
    let HeaderName = this.HeaderName;
    this.purchaseService.GetMaterialListModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });

  }

  showDialog() {
    let tableName = 'MaterialReceiptlist';
    let HeaderName = this.HeaderName;
    this.purchaseService.GetMaterialListModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
        this.displayDialog = true
      });
  }

  updateSave() {

    this.purchaseService.UpdateMaterialListModifyColumn(this.modifiycolumnList).subscribe(result => {

      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false
      this.loadReqModifyColumn();
      this.loadFleetVessels();
    })
  }

  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }

  generateExcel() {

    if (this.dataSource.length == 0)
      this.swal.info('No data to Export');
    else {
      if (this.dt1.filteredValue) {
        this.exportAsXLSX(JSON.parse(JSON.stringify(this.dt1.filteredValue)));
      } else {
        this.exportAsXLSX(JSON.parse(JSON.stringify(this.dataSource)));
      }
    }
  }
  exportAsXLSX(data: any[]): void {

    // function formatDate(dateString: string): string {
    //   const date = new Date(dateString);
    //   const day = date.getDate().toString().padStart(2, '0');
    //   const month = (date.getMonth() + 1).toString().padStart(2, '0');
    //   const year = date.getFullYear();
    //   return `${day}/${month}/${year}`;
    // }

    const visibleColumnNames = this.modifiycolumnList.filter(x => x.visible == true).map(x => x.columnName);

    let Showdata = data.map(item => ({
      'Vessel Name': item.vessel,
      'Requisition Number': item.reqNo,
      'Purchase Order Number': item.poNo,
      'Delivery Note No': item.lastDelNoteNo,
      'Expected Port': item.expectedPort,
      'Material Create Date': new Date(item.recDate).toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
      }).replace(/ /g, '-'),
      'Material Status': item.status,
      'Expected Date': new Date(item.expectedDate).toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
      }).replace(/ /g, '-'),
      'Delivery Address': item.lastDeliveryAddress,
      'Delivery At': item.lastDeliveryAt,
      'Delivery Status': item.lastStatus,
      'EXW / FOB': item.termsOfDelivery,

    }))

    const filteredShowdata = Showdata.map(item => {
      let newItem = {};
      Object.keys(item).forEach(key => {
        if (visibleColumnNames.includes(key)) {
          newItem[key] = item[key];
        }
      });
      return newItem;
    });

    this.exportExcelService.exportAsExcelFile(filteredShowdata, 'Material Receipt', 'Material Receipt');


  }

  EditMaterialReceipt(MaterialData) {

    this.route.navigate(['/pmsOverview/MaterialReceiptNew', MaterialData.materialRecId]);
  }


}
