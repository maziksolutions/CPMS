import { Component, ElementRef, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Table } from 'primeng/table';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { MaterialReceiptService } from 'src/app/services/material-receipt.service';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { RfqMasterService } from 'src/app/services/rfq-master.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { RightsModel } from '../../Models/page-rights';
import { SortEvent } from 'primeng/api';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter } from 'rxjs/operators';
import { NavigationStart, Event as NavigationEvent } from '@angular/router';
import { SideNavService } from 'src/app/services/sidenavi-service';

declare var $: any;

@Component({
  selector: 'app-vessel-material-list',
  templateUrl: './vessel-material-list.component.html',
  styleUrls: ['./vessel-material-list.component.css']
})
export class VesselMaterialListComponent {
  searchSubject: Subject<string> = new Subject<string>();
  private subscription: any;
  dataSource: any[]; selectedRfq: any[]; @ViewChild('dt1') dt1: Table;
  @ViewChild('searchInput') searchInput: ElementRef;
  @ViewChildren('colFilter') columnFilters!: QueryList<any>;

  Vessels: any; selectedVesselId: number = 0; rights: any;
  fullVesselList: any; targetLoc: any; searchForm: FormGroup; pageSize: any; VesselId: any; FleetId: any;
  pageNumber: number = 0; page: number; fleetVessel: any; rows: number = 20; flag; pkey: number = 0;
  PageTotal: any; userId: string; modifiycolumnList: any; displayDialog: boolean = false; vesselName: string;
  selectedCategory: string = ''; openStatus: HTMLSelectElement;
  filterData: any[] = [];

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
  ];

  categoryDisplay: string; fromDateDisplay: string | null; ToDateDisplay: string | null; AssigneeDisplay: string;
  TypeDataDisplay: string; maxDate: string = ''; AssigneeValue: number; selecteCategory: string = "0"; OrderTypeData: any;
  workflow: number; searchKeyword: string; VesselGroupId: string | null; columnName: string = ''; keyword: any; Departments: any;
  selectedMatId: number[] = [];
  filters: { [key: string]: any } = {};
  fullDatasource: any;

  constructor(private vesselService: VesselManagementService,
    private fb: FormBuilder, private rfqService: RfqMasterService, private route: Router,
    private userManagementService: UserManagementService, private authStatusService: AuthStatusService,
    private purchaseService: PurchaseMasterService, private swal: SwalToastService, private activeroute: ActivatedRoute,
    private exportExcelService: ExportExcelService, private materialReceiptService: MaterialReceiptService,
    private sideNavService: SideNavService,) { }

  ngOnDestroy(): void {
    $('#vesselMaterialList').removeClass('active');
    this.subscription.unsubscribe();
  }

  ngOnInit(): void {
    const saved = localStorage.getItem('selectedMatId');
    if (saved) {
      this.selectedMatId = JSON.parse(saved);
    }

    // Now route change detection logic
    this.route.events
      .pipe(filter((event: NavigationEvent) => event instanceof NavigationStart))
      .subscribe((event: NavigationEvent) => {
        const nav = event as NavigationStart;
        const nextUrl = nav.url;

        const allowKeep =
          /^\/pmsOverview\/vesselMaterial(\/\d+)?$/.test(nextUrl) ||
          nextUrl === '/pmsOverview/vesselMaterialList';

        if (!allowKeep) {
          localStorage.removeItem('selectedMatId');
          localStorage.removeItem('searchKeyword');
          localStorage.removeItem('ColumnName');
          localStorage.removeItem('MRVHeaderFilterData');
          this.selectedMatId = [];
        }
      });

    this.userId = this.authStatusService.userId();

    this.targetLoc = environment.location;
    this.workflow = environment.workflow;
    $('#vesselMaterialList').addClass('active');
    this.VesselGroupId = this.activeroute.snapshot.paramMap.get('vesselGroupId');
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
    }

    const today = new Date();
    const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
    this.maxDate = this.formatDate(today);

    const storedFromDate = localStorage.getItem('fromDate');
    const storedToDate = localStorage.getItem('toDate');
    const fromDate = storedFromDate ? this.formatDate(storedFromDate) : firstDayOfYear;
    const toDate = storedToDate ? this.formatDate(storedToDate) : today;

    this.searchForm = this.fb.group({
      fromDate: [this.formatDate(fromDate)],
      toDate: [this.formatDate(toDate)],
      pageNumber: [''],
      status: ['0'],
      isOpen: ['0'],
      pageSize: [this.pageSize],
      keyword: [''],
      columnName: [''],
      vesselId: ['0'],
      assignee: ['0'],
      department: ['0'],
      fleetId: [''],
      targetLoc: [environment.location],
      category: [''],
    });

    this.loadRights();
    this.LoadDepartment();
    this.loadReqModifyColumn();
    this.loadFleetVessels();
    this.LoadOrdertype();

    this.searchForm.valueChanges.subscribe(values => {
      localStorage.setItem('fromDate', values.fromDate);
      localStorage.setItem('toDate', values.toDate);
    });

    this.subscription = this.searchSubject
      .pipe(
        debounceTime(1000),           // Wait 300ms after last input
        distinctUntilChanged()       // Only emit if value changed
      )
      .subscribe((keyword: string) => {
        if (keyword === '')
          localStorage.removeItem('searchKeyword')
        const searchKeyword = localStorage.getItem('searchKeyword')
        if (!searchKeyword || keyword.toLowerCase() !== searchKeyword.toLowerCase())
          this.onSearch(keyword);        // Call your search method
      });
  }

  get sfm() { return this.searchForm.controls };

  LoadDepartment() {
    this.userManagementService.getDepartment(0)
      .subscribe(response => {
        this.Departments = response.data;
      })
  }

  ngAfterViewInit() {
    const storedKeyword = localStorage.getItem('searchKeyword');
    if (storedKeyword && this.searchInput) {
      this.searchInput.nativeElement.value = storedKeyword;
      this.searchSubject.next(storedKeyword);
    }

    if (this.targetLoc == 'Vessel') {
      if (this.workflow === 1)
        this.searchForm.controls.assignee.setValue(this.userId);
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
      this.searchForm.controls.fleetId.setValue(this.VesselGroupId);
      this.loadData(0);
    }
    else {
      if (this.workflow === 1)
        this.searchForm.controls.assignee.setValue(this.userId);
      if (localStorage.getItem('searchVessels')) {
        this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessels') as string));
        this.VesselId = localStorage.getItem('searchVessels');
        this.filteredVessels(localStorage.getItem('searchFleet'));
        //this.loadUserFleetData();
      }
      else {
        this.filteredVessels(localStorage.getItem('searchFleet'));
        //this.loadUserFleetData();
      }
    }
  }

  onSearch(query: string) {
    this.searchKeyword = query.toLowerCase();
    this.sfm.keyword.setValue(query);
    if (this.columnName)
      localStorage.setItem('ColumnName', this.columnName);
    localStorage.setItem('searchKeyword', query);
    this.loadData(this.flag);
  }

  loadRights() {
    if (this.userId) {
      if (this.userId === '2') {
        this.rights = new RightsModel();
        this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = true;
      } else {
        this.userManagementService.checkAccessRight(moduleEnum.PURCHASE, pmsOverviewEnum.VesselMaterialList).subscribe({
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
    }
  }

  loadReqModifyColumn() {
    let tableName = 'MaterialReceiptlistVessel';
    let HeaderName = this.HeaderName;
    this.purchaseService.GetMaterialVesselListModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });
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
    this.page = 1; this.pageNumber = 0;
    this.loadData(0);
  }

  loadFleetVessels() {
    this.vesselService.getVessels(0)
      .subscribe({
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

  onSearchColumnName(event: any) {
    const selectedColumn = event.target.value;
    this.searchForm.get('columnName')?.setValue(selectedColumn);
    this.keyword = this.searchForm.get('keyword')?.value;
    if (this.columnName && this.keyword.length > 0) {
      localStorage.setItem('ColumnName', this.columnName)
      this.loadData(0);
    }
  }

  ClearSearch(searchInput: HTMLInputElement, openStatus: HTMLSelectElement) {
    this.searchKeyword = '';
    searchInput.value = '';
    this.columnName = '';
    this.sfm.keyword.setValue('');
    this.sfm.columnName.setValue('');
    localStorage.removeItem('searchKeyword');
    localStorage.removeItem('ColumnName');
    localStorage.removeItem('MRVHeaderFilterData');

    this.columnFilters.forEach(filter => {
      if (filter?.overlayVisible) {
        filter.hide();
      }
    });
    this.dt1.clear();
    this.clearFilter(openStatus);
  }


  ColumnFilter() {
    localStorage.removeItem('MRVHeaderFilterData');
    this.dt1.clear();
    this.loadData(0);
  }

  onFilter(event: any) {
    this.filters = event.filters;

    this.filterData = this.sideNavService.filterData(this.fullDatasource, this.filters);
    if (this.filterData.length >= this.fullDatasource.length) {
      this.dataSource = this.fullDatasource
      this.PageTotal = this.fullDatasource.length;
      localStorage.removeItem('MRVHeaderFilterData');
    } else {
      this.dataSource = this.filterData
      this.PageTotal = this.filterData.length;
      // Prepare cleaned filters
      const cleanedFilters: Record<string, any> = {};

      for (const key in this.filters) {
        const filterArr = this.filters[key];

        if (Array.isArray(filterArr) && filterArr.length > 0) {
          const filter = filterArr[0];

          if (
            filter.value !== null &&
            filter.value !== undefined &&
            filter.value !== ''
          ) {
            const clonedFilter = { ...filter };

            if (clonedFilter.value instanceof Date) {
              clonedFilter.value = clonedFilter.value.toISOString();
            }
            cleanedFilters[key] = [clonedFilter];
          }
        }
      }

      const previousFilters = localStorage.getItem('MRVHeaderFilterData');
      const previousParsed = previousFilters ? JSON.parse(previousFilters) : null;

      if (JSON.stringify(previousParsed) !== JSON.stringify(cleanedFilters)) {
        localStorage.setItem('MRVHeaderFilterData', JSON.stringify(cleanedFilters));
      }
    }
  }

  loadData(status: number) {
    this.selectedRfq = [];

    const storedKeyword = localStorage.getItem('searchKeyword');
    if (storedKeyword) {
      this.sfm.keyword.setValue(storedKeyword);
      this.searchKeyword = storedKeyword;
    }

    const columnName = localStorage.getItem('ColumnName');
    if (columnName) {
      this.sfm.columnName.setValue(columnName);
      this.columnName = columnName;
    } else {
      this.sfm.columnName.setValue('');
    }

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

    if (localStorage.getItem('AssigneeValue')) {
      this.sfm.assignee.setValue(localStorage.getItem('AssigneeValue'))
    }
    else {
      this.sfm.assignee.setValue(this.userId)
    }
    if (localStorage.getItem('Category')) {
      this.sfm.category.setValue(localStorage.getItem('Category'));
      this.categoryDisplay = `${localStorage.getItem('CategoryName')}`;
    }
    if (localStorage.getItem('isOpen')) {
      this.sfm.isOpen.setValue(localStorage.getItem('isOpen'));
    }
    if (localStorage.getItem('fromDate')) {
      this.fromDateDisplay = localStorage.getItem('fromDate')
    } else {
      this.fromDateDisplay = null
    }
    if (localStorage.getItem('toDate')) {
      this.ToDateDisplay = localStorage.getItem('toDate')
    } else {
      this.ToDateDisplay = null
    }
    if (this.sfm.assignee.value == "-1") {
      this.AssigneeDisplay = "Assigned to All"
    }
    else {
      this.AssigneeDisplay = "Assigned to Me"
    }

    if (this.sfm.isOpen.value == "0") {
      this.TypeDataDisplay = "Open Data"
    }
    else if (this.sfm.isOpen.value == "1") {
      this.TypeDataDisplay = "Close Data"
    }
    else {
      this.TypeDataDisplay = "All Data"
    }
    this.materialReceiptService.GetVesselMaterialReceiptList(this.searchForm.getRawValue())
      .subscribe((response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.fullDatasource = response.data;

        this.dataSource.forEach(i => {
          if (i.recDate)
            i.recDate = new Date(i.recDate)
          if (i.expectedDate)
            i.expectedDate = new Date(i.expectedDate)
        })

        const storedFilters = localStorage.getItem('MRVHeaderFilterData');
        if (storedFilters) {
          const parsedFilters = JSON.parse(storedFilters);

          for (let key in parsedFilters) {
            let filter = parsedFilters[key];

            if (!Array.isArray(filter)) {
              filter = [filter];
            }

            if (
              filter[0]?.value &&
              typeof filter[0].value === 'string' &&
              key.toLowerCase().includes('date') &&
              !isNaN(Date.parse(filter[0].value))
            ) {
              filter[0].value = new Date(filter[0].value);
            }
            this.filters[key] = filter;
          }

          if (this.dt1) {
            this.dt1.filters = this.filters;
            this.dt1._filter();
          }
        }

      });
  }

  clearFilter(openStatus: HTMLSelectElement) {
    const today = new Date();
    const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
    this.maxDate = this.formatDate(today);
    this.selectedRfq = []

    localStorage.removeItem('AssigneeValue');
    localStorage.removeItem('Category');
    localStorage.removeItem('isOpen');
    localStorage.removeItem('CategoryName');
    localStorage.removeItem('department');

    this.AssigneeValue = 0;
    this.selecteCategory = "0";
    openStatus.value = '0';
    this.categoryDisplay = "";

    this.sfm.department.setValue('0');
    this.sfm.fromDate.setValue(this.formatDate(firstDayOfYear))
    this.sfm.toDate.setValue(this.formatDate(today))
    this.sfm.assignee.setValue(this.userId)
    this.sfm.isOpen.setValue(0)
    this.sfm.category.setValue(0);
    if (this.dt1) {
      this.dt1.filterGlobal('', 'contains');
    }
    this.loadData(0);
  }

  private formatDate(dateString: string | Date): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().split('T')[0];
  }

  FilterSearch(form) {
    this.sfm.toDate.setValue(form.value.toDate);
    this.sfm.fromDate.setValue(form.value.fromDate);
    this.sfm.category.setValue(form.value.category);
    this.sfm.isOpen.setValue(form.value.isOpen);
    this.sfm.department.setValue(form.value.department);
    // this.sfm.hazCri.setValue(form.value.hazCri);

    localStorage.setItem('department', form.value.department);
    localStorage.setItem('isOpen', form.value.isOpen);
    localStorage.setItem('Category', form.value.category);
    // localStorage.setItem('hazCri', form.value.hazCri);

    const cat = this.OrderTypeData.filter(x => x.orderTypeId == form.value.category);
    if (cat.length > 0) {
      localStorage.setItem('CategoryName', cat[0].orderTypes);
    }

    localStorage.setItem('AssigneeValue', form.value.assignee.toString());
    this.loadData(0);
  }

  applyFilter(value, inputType) {
    if (!value) return;

    if (inputType === 'Todate') {
      const selectedDate = new Date(value);
      const maxAllowedDate = new Date(this.maxDate);
      const fromDate = new Date(this.searchForm.get('fromDate')?.value);

      if (selectedDate > maxAllowedDate) {
        this.searchForm.patchValue({ toDate: '' });
        this.swal.info('The selected "To Date" cannot be later than today\'s date.');
        return;
      }

      if (selectedDate < fromDate) {
        this.searchForm.patchValue({ toDate: '' });
        this.swal.info('The selected "To Date" cannot be earlier than the "From Date".');
        return;
      }

      if (selectedDate <= maxAllowedDate) {
        this.searchForm.patchValue({ toDate: value });
      } else {
        this.searchForm.patchValue({ toDate: '' });
        this.swal.info('To date cannot be greater than the current date.');
      }
    }
  }

  LoadOrdertype() {
    this.purchaseService.getOrderTypes(0)
      .subscribe(response => {
        this.OrderTypeData = response.data;
      })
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
      // 'EXW / FOB': item.termsOfDelivery,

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

  showDialog() {
    let tableName = 'MaterialReceiptlistVessel';
    let HeaderName = this.HeaderName;
    this.purchaseService.GetMaterialVesselListModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
        this.displayDialog = true
      });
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
      }
      );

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

  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }

  EditMaterialReceipt(MaterialData) {
    debugger
    const HeaderFilterData: Record<string, any> = {};
    for (let key in this.filters) {
      const filterArr = this.filters[key];

      if (Array.isArray(filterArr) && filterArr.length > 0) {
        const originalFilter = filterArr[0];

        if (
          originalFilter.value === null ||
          originalFilter.value === undefined ||
          originalFilter.value === ''
        ) {
          continue;
        }

        const clonedFilter = { ...originalFilter };

        if (clonedFilter.value instanceof Date) {
          clonedFilter.value = clonedFilter.value.toISOString();
        }

        HeaderFilterData[key] = [clonedFilter];
      }
    }

    try {
      localStorage.setItem("MRVHeaderFilterData", JSON.stringify(HeaderFilterData));
    } catch (e) {
      console.error("Failed to store MRVHeaderFilterData", e);
    }
    debugger
    this.selectedMatId = [MaterialData.materialRecId]; // Replace existing with new one
    localStorage.setItem('selectedMatId', JSON.stringify(this.selectedMatId));
    this.route.navigate(['/pmsOverview/vesselMaterial', MaterialData.materialRecId]);
  }

  updateSave() {
    this.purchaseService.UpdateMaterialVesselListModifyColumn(this.modifiycolumnList).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false
      this.loadReqModifyColumn();
      this.loadFleetVessels();
    })
  }
}
