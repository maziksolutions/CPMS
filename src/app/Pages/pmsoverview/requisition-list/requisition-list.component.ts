import { DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router, NavigationStart, Event as NavigationEvent } from '@angular/router';
import { Table } from 'primeng/table';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { RequisitionService } from 'src/app/services/requisition.service';
import { RouteService } from 'src/app/services/route.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { saveAs } from 'file-saver';
import { ColumnConfiguration } from '../../Models/req-column-configuration';
// import { SelectionModel } from '@angular/cdk/collections';
import { RightsModel } from '../../Models/page-rights';
import { FilterService, SortEvent } from 'primeng/api';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { Keys } from '../../Shared/localKeys';
import { WorkflowService } from 'src/app/services/workflow.service';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { SideNavService } from 'src/app/services/sidenavi-service';
import { filter } from 'rxjs/operators';
import { map, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';

declare var $: any; declare let Swal, PerfectScrollbar: any;
@Component({
  selector: 'app-requisition-list',
  templateUrl: './requisition-list.component.html',
  styleUrls: ['./requisition-list.component.css'],
})
export class RequisitionListComponent implements OnInit {
  searchSubject: Subject<string> = new Subject<string>();
  private subscription: any;

  //ng prime
  dataSource1: any[]; selectedReqTypes: any[]; @ViewChild('dt1') dt1: Table;
  @ViewChild('spareAutoRef') spareAutoRef: any;
  @ViewChildren('colFilter') columnFilters!: QueryList<any>;
  //end
  flag; Itemflag; pkey: number = 0; @ViewChild('searchInput') searchInput: ElementRef; requisitionList: any;
  deletetooltip: any; targetLoc: string; currentRoute: string; VesselId: any; myFleet: any; pageSize: number = 200;
  accountcode: any; itemdata: any; serviceTypeDataSource: any[]; ReqData: any[]; rowsPerPageOptions: number[] = [200, 400, 600, 1000];

  displayDialog: boolean = false; userId: any; columnConfiguration: ColumnConfiguration[] = []
  sortableColumns: string[] = ['vessel.vesselName', 'documentHeader', 'approvedReq', 'departments.departmentName', 'recDate', 'description',
    'orderReferenceNames', 'originSite', 'pmProjectNameCode.projectName', 'deliverySiteNames', 'pmOrderType.orderTypes'];
  rights: RightsModel; fileDes: string; fleetVessel: any; fullVesselList: any; page: number; currentPage: number; PageTotal: any;
  pageNumber: number = 1; FleetId: any; rows: number = 200; searchForm: FormGroup; VesselGroupId: any; modifiycolumnList: any;
  filterPageTotal: number = 0; columnList: any;
  filters: { [key: string]: any } = {};

  HeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'Vessel Name', tooltip: 'Vessel Name', index: 1 },
    { name: 'Requisition Number', tooltip: 'Requisition Number', index: 2 },
    { name: 'Status', tooltip: 'Status', index: 3 },
    { name: 'Assignee', tooltip: 'Assignee', index: 4 },
    { name: 'Req Syncing Date', tooltip: 'Requisition Syncing Date', index: 5 },
    { name: 'Req Approved Date', tooltip: 'Requisition Approved Date', index: 6 },
    { name: 'Req Create Date', tooltip: 'Requisition Create Date', index: 7 },
    { name: 'Priority', tooltip: 'Priority', index: 8 },
    { name: 'Description', tooltip: 'Description', index: 9 },
    { name: 'Origin', tooltip: 'Origin', index: 10 },
    { name: 'Department', tooltip: 'Department', index: 11 },
    { name: 'Type', tooltip: 'Type', index: 12 },
    { name: 'Category', tooltip: 'Category', index: 13 },
    { name: 'Remarks', tooltip: 'Remarks', index: 14 },
    { name: 'Delivery Site', tooltip: 'Delivery Site', index: 15 },
    { name: 'Expected Delivery Date', tooltip: 'Expected Delivery Date', index: 16 },
    { name: 'Vessel ETA', tooltip: 'Vessel ETA', index: 17 },
    { name: 'Vessel ETB', tooltip: 'Vessel ETB', index: 18 },
  ];

  ItemHeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'Attachments', tooltip: 'Attachments', index: 1 },
    { name: 'LN', tooltip: 'Line Number', index: 2 },
    { name: 'Item Name', tooltip: 'Item Name', index: 3 },
    { name: 'SCN/Group Name', tooltip: 'Ship Component Name / Group Name', index: 4 },
    { name: 'Item Code', tooltip: 'Item Code', index: 5 },
    { name: 'Part Number / IMPA Code', tooltip: 'Part Number / IMPA Code', index: 6 },
    { name: 'DWG', tooltip: 'Drawing Number', index: 7 },
    { name: 'Make', tooltip: 'Maker', index: 8 },
    { name: 'Maker Reference', tooltip: 'Maker Reference', index: 9 },
    { name: 'Model', tooltip: 'Model Number', index: 10 },
    { name: 'LDD', tooltip: 'Last Delivery Date', index: 11 },
    { name: 'LDQ', tooltip: 'Last Delivered Quantity', index: 12 },
    { name: 'QOO', tooltip: 'Quantity On Order', index: 13 },
    { name: 'ROB', tooltip: 'Remainig On Board', index: 14 },
    { name: 'Req Qty', tooltip: 'Required Quantity', index: 15 },
    { name: 'Unit', tooltip: 'Unit', index: 16 },
    { name: 'OtherSpecs', tooltip: 'Other Specifications', index: 17 },
    { name: 'Remarks', tooltip: 'Remarks', index: 18 },
  ];

  workflow: number; wfStatus: string = ''; vesselName: any; vessels: any; selectedVessel: any; selecteCategory: string = "0";
  AssigneeValue: number; selectedMatchMode: string = 'Date is'; maxDate: string = '';
  matchModeOptions = [
    { label: 'Date is', value: 'Date is' },
    { label: 'Date is not', value: 'Date is not' },
    { label: 'Date is before', value: 'Date is before' },
    { label: 'Date is after', value: 'Date is after' },
  ];

  OrderTypeData: any; AssigneeDisplay: string; categoryDisplay: string; fromDateDisplay: string | null; ToDateDisplay: string | null;
  TypeDataDisplay: string; HazCriDisplay: string | null; fullDatasource: any[] = []; filterData: any[] = []; reqData: any;
  searchKeyword: string; displayItemDialog: boolean = false; unitMasterList: any[] = []; itemDataSource: any[] = [];
  selectedItems: any[] = []; modifiyItemColumnList: any; itemPageNumber: number = 0; Itemsrows: number = 200; ItemPaginationForm: FormGroup;
  itemRow: number = 200; totalRecords: number = 0; tempItems: number = 0; TempItemIcon: boolean = false; ShowUserName: boolean = false;
  AddTempItemSpare: FormGroup; AddTempItemStore: FormGroup; TempItemsForm: FormGroup; TempStoreItemsForm: FormGroup;
  TempItemRejectForm: FormGroup; TempStoreItemRejectForm: FormGroup; SpareAddRejectForm: FormGroup; StoreAddRejectForm: FormGroup;
  GroupAddForm: FormGroup; addModalOfficeItem: boolean = false; filteredComponent: any; filteredShipComponent: any[];
  selectedComp: { componentId: number, componentCode: string }[] = []; selected: any; ShipComponentData: any;
  selectedShipComp: { shipComponentId: number, shipComponentName: string }[] = [];
  selectedShipSpareAssembly: { shipSpareAssemblyId: number, spareAssembly: string }[] = [];
  selectedHierarchy: { componentId: number, componentCode: string }[] = [];
  selectedrejectShipComp: { shipComponentId: number, shipComponentName: string }[] = [];
  RejectShipSpareAssembly: { shipSpareAssemblyId: number, spareAssembly: string }[] = [];
  addModalOfficeStoreItem: boolean = false; selectedGroup: any | undefined; selectGroup: any;
  rejectModalOfficeItem: boolean = false; selectedIndexRejectSpareAdd: any; rejectSpareAdd: boolean = false;
  rejectModalOfficeStoreItem: boolean = false; selectedstore: any[]; rejectStoreAdd: boolean = false; selectedStoreVal: any;
  PlaceholderStore: string = 'Search Store Item'; myPlaceholder: string = 'Select Port/Country';
  tempGroupItemPlaceHolder = 'Select Group Name'; PlaceholderSpare: string = 'Search Spare Item';
  PlaceholderSpareHierarchy: string = 'Search Hierarchy'; PlaceholderComponent: string = 'Search Ship Component';
  filteredHierarchy: any[]; RejectShipComponent: any; selectedSpareAssembly: any[]; filteredSpare: any[] = [];
  selectedSpareItem: { shipSpareId: number, inventoryName: string }[] = []; shipSpareData: any; filteredShipSpares: any[];
  sparesData: any[] = []; selectedSpares: any; componentsList: any[] = []; childComponentsList: any[] = [];
  spareAssemblyList: any[] = []; shipSpareList: any[] = []; selectedRequisitionIds: number[] = []; tableName: string;
  TempDataDisplay: string; currentEditingLineNo: any; columnName: string = ''; keyword: any; Departments: any;
  DataPageTotal: any;

  constructor(private sideNavService: SideNavService, private activeroute: ActivatedRoute, private route: Router, private fb: FormBuilder,
    private authStatusService: AuthStatusService, private routeService: RouteService, private filterService: FilterService,
    private userManagementService: UserManagementService, private vesselService: VesselManagementService, private wfService: WorkflowService,
    private requisitionService: RequisitionService, private swal: SwalToastService, private exportExcelService: ExportExcelService,
    private datePipe: DatePipe, private purchaseService: PurchaseMasterService, private ngxUiLoaderService: NgxUiLoaderService,
    private pmsService: PmsgroupService, private shipmasterService: ShipmasterService) {
    this.route.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.sideNavService.initSidenav();
      }
    })
    this.registerCustomDateFilter();
  }

  ngOnInit(): void {
    const saved = localStorage.getItem('selectedRequisitionIds');
    if (saved) {
      this.selectedRequisitionIds = JSON.parse(saved);
    }

    // Now route change detection logic
    this.route.events
      .pipe(filter((event: NavigationEvent) => event instanceof NavigationStart))
      .subscribe((event: NavigationEvent) => {
        const nav = event as NavigationStart;
        const nextUrl = nav.url;

        const allowKeep = /^\/pmsOverview\/RequisitionsNew(\/\d+)?$/.test(nextUrl) ||
          nextUrl === '/pmsOverview/Requisitionslist';

        if (!allowKeep) {
          localStorage.removeItem('selectedRequisitionIds');
          localStorage.removeItem('searchKeyword');
          localStorage.removeItem('ColumnName');
          localStorage.removeItem('ReqHeaderFilterData');
          localStorage.removeItem('CategoryBasedSearch');
          this.selectedRequisitionIds = [];
        }
      });


    const userSession = localStorage.getItem(Keys.token);
    this.userId = this.authStatusService.userId();
    if (this.userId === 'userId')
      this.userId = localStorage.getItem(Keys.userId);
    //const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined || this.userId === 'userId') {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.route.navigateByUrl('/login');
    }

    if (environment.location == 'Vessel')
      this.vesselName = environment.vesselname;
    this.workflow = environment.workflow;
    this.targetLoc = environment.location;
    const today = new Date();
    // const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
    this.maxDate = this.formatDate(today);

    const storedFromDate = localStorage.getItem('fromDate');
    const storedToDate = localStorage.getItem('toDate');
    const fromDate = storedFromDate ? this.formatDate(storedFromDate) : firstDayOfYear;
    const toDate = storedToDate ? this.formatDate(storedToDate) : today;

    this.sideNavService.setActiveComponent(false);
    this.sideNavService.initSidenav();
    this.loadWFStatus();

    // this.getDefaultColumnConfiguration();
    this.routeService.getCurrentRoute().subscribe(route => {
      this.currentRoute = route;
    });
    this.VesselGroupId = this.activeroute.snapshot.paramMap.get('vesselGroupId');
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
    }

    this.searchForm = this.fb.group({
      fromDate: [this.formatDate(fromDate)],
      toDate: [this.formatDate(toDate)],
      pageNumber: [''],
      status: ['0'],
      isOpen: ['0'],
      isTemp: ['0'],
      pageSize: [this.pageSize],
      keyword: [''],
      columnName: [''],
      excel: [''],
      vesselId: ['0'],
      assignee: [''],
      fleetId: [''],
      targetLoc: [environment.location],
      category: [''],
      hazCri: ['0'],
      department: ['0'],
      categorySearch: [''],
    });

    this.ItemPaginationForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.Itemsrows],
      status: ['0'],
      keyword: [''],
      reqId: [''],
      excel: ['']
    });

    this.TempItemsForm = this.fb.group({
      tempItemsId: [0],
      pMReqId: [''],
      vesselId: [''],
      itemName: ['', [Validators.required]],
      componentName: ['', [Validators.required]],
      maker: ['', [Validators.required]],
      makerReference: ['', [Validators.required]],
      model: ['', [Validators.required]],
      partNo: ['', [Validators.required]],
      drawingNo: ['', [Validators.required]],
      reqQty: ['', [Validators.required]],
      unit: ['', [Validators.required]],
      serialNumber: ['', [Validators.required]],
      itemRemarks: [''],
    });

    this.TempStoreItemsForm = this.fb.group({
      tempItemsId: [0],
      pMReqId: [''],
      vesselId: [''],
      itemName: ['', [Validators.required]],
      componentName: ['', [Validators.required]],
      partNo: ['', [Validators.required]],
      makerReference: ['', [Validators.required]],
      reqQty: ['', [Validators.required]],
      unit: ['', [Validators.required]],
      description: ['', [Validators.required]],
      itemRemarks: [''],
    });

    this.AddTempItemStore = this.fb.group({
      tempItemStore: this.fb.array([])
    });

    this.AddTempItemSpare = this.fb.group({
      tempItemSpare: this.fb.array([])
    });

    this.TempItemRejectForm = this.fb.group({
      tempItemReject: this.fb.array([
        // this.fb.group({
        //   shipSpareName: ['']
        // })
      ])
    });

    this.TempStoreItemRejectForm = this.fb.group({
      tempStoreItemReject: this.fb.array([])
    });


    this.SpareAddRejectForm = this.fb.group({
      componentId: [0],
      childComponentId: ['', [Validators.required]],
      spareAssemblyId: ['', [Validators.required]],
      shipSpareId: ['', [Validators.required]],
      shipSpareName: [''],
      tempItemId: [''],
      lineNo: [''],
      comment: [''],
      // addSpareItemReject: this.fb.array([])
    });

    this.StoreAddRejectForm = this.fb.group({
      addStoreItemReject: this.fb.array([])
    });

    this.GroupAddForm = this.fb.group({
      addGroupItem: this.fb.array([])
    });

    this.loadRights();
    this.LoadDepartment();
    this.loadReqModifyColumn();
    this.loadItemModifyColumn()
    this.loadFleetVessels();
    this.LoadOrdertype();
    this.LoadDepartment();
    // this.loadItem();
    // this.loadServiceType();
    this.loadScript('assets/js/SideNavi.js');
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
          this.onSearch(keyword);       // Call your search method
      });
  }

  LoadDepartment() {
    this.userManagementService.getDepartment(0)
      .subscribe(response => {
        this.Departments = response.data;
      })
  }


  get sfm() { return this.searchForm.controls };
  get Ipfm() { return this.ItemPaginationForm.controls };

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private formatDate(dateString: string | Date): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().split('T')[0];
  }

  onPageChange(event: any) {
    this.pageNumber = event.page;
    this.rows = event.rows;
    localStorage.setItem('Requisitionrows', JSON.stringify(event.rows));
    this.loadData(this.flag);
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

  normalizeDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Ensure two digits
    const day = date.getDate().toString().padStart(2, '0'); // Ensure two digits

    return `${year}-${month}-${day}`; // Return in yyyy-mm-dd format
  }

  loadWFStatus() {
    this.wfService.getWQStatus().subscribe({
      next: (res) => {
        if (res.status === true) {
          this.wfStatus = res.data
        }
      }
    })
  }

  registerCustomDateFilter() {
    this.filterService.register(this.selectedMatchMode, (value, filter) => {

      if (!filter || filter === undefined || filter === null) {
        return true;
      }

      if (value === undefined || value === null) {
        return false;
      }
      const filterDate = filter instanceof Date ? filter : new Date(filter);
      const valueDate = value instanceof Date ? value : new Date(value);

      if (isNaN(filterDate.getTime()) || isNaN(valueDate.getTime())) {
        return false;
      }

      const normalizedValue = this.normalizeDate(valueDate);
      const normalizedFilter = this.normalizeDate(filterDate);

      switch (this.selectedMatchMode) {
        case 'Date is':
          return normalizedValue === normalizedFilter;
        case 'Date is not':
          return normalizedValue !== normalizedFilter;
        case 'Date is before':
          return normalizedValue < normalizedFilter;
        case 'Date is after':
          return normalizedValue > normalizedFilter;
        default:
          return false;
      }
    });
  }

  onFilterChange(event: any) {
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
      this.flag = 0
      this.onPageChange({ page: 0, rows: this.pageSize });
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
  UserByRole(onComplete?: () => void) {
    this.wfService.UsersByRole('RequisitionsNew', 'Open & Start').subscribe({
      next: (response) => {
        const users = response.data;
        const currentUser = users.find(i => i.userId == this.userId);
        if (currentUser.user.site === 'Vessel') {
          this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = true;
        } else {
          this.rights.addRight = this.rights.deleteRight = this.rights.importRight = false;
          this.rights.viewRight = this.rights.ammendRight = true;
        }
        if (onComplete) {
          onComplete();
        }
      },
      error: (error) => console.error(error)
    });
  }
  loadRights() {    
    if (this.targetLoc == 'Vessel') {
      this.rights = new RightsModel();
      this.UserByRole(() => {
      });
    }
    else {
      this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.Requisitionslist).subscribe({
        next: (response) => {          
          if (response.status) {
            this.rights = response.data;           
            if (this.workflow == 1) {
              this.requisitionService.getWorkFlowRights().subscribe({
                next: (x) => {
                  if (x.status) {
                    this.rights.addRight = x.data.isCreateAllowed;
                    this.rights.deleteRight = x.data.isDeleteAllowed;
                  } else {
                    this.rights.addRight = false;
                    this.rights.deleteRight = false;
                  }
                },
                error: (error) => {
                  console.log(error);
                }
              })
            }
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

  loadReqModifyColumn() {
    let tableName = 'Requisitionslist';
    let HeaderName = this.HeaderName;
    this.purchaseService.ReqModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });
  }

  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }

  showDialog() {
    this.columnList = []
    this.tableName = 'Requisitionslist';
    this.columnList = this.modifiycolumnList
    this.displayDialog = true
  }

  updateSave() {
    const data = {
      tableName: this.tableName,
      modifyColumns: this.columnList
    }
    this.purchaseService.GetOrUpdateModifyColumn(data).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false
      if (this.tableName === 'tempReqAppvalItem') {
        this.loadItemModifyColumn()
      } else {
        this.loadReqModifyColumn();
        this.loadFleetVessels();
      }
    })
  }

  customSort(event: SortEvent) {
    if (event.data) {
      const data: any[] = event.data;
      const indexMap = new Map();
      this.selectedReqTypes.forEach((item, index) => {
        indexMap.set(item.requisitionId, index);
      });

      data.sort((data1, data2) => {
        const value1 = indexMap.get(data1.requisitionId);
        const value2 = indexMap.get(data2.requisitionId);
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

  editRequisition(id: number, isDeleted: boolean, orderType: string): void {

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
      localStorage.setItem("ReqHeaderFilterData", JSON.stringify(HeaderFilterData));
    } catch (e) {
      console.error("Failed to store ReqHeaderFilterData", e);
    }

    this.selectedRequisitionIds = [id]; // Replace existing with new one
    localStorage.setItem('selectedRequisitionIds', JSON.stringify(this.selectedRequisitionIds));


    setTimeout(() => {
      if (!isDeleted) {
        if (orderType !== 'Dispatch') {
          this.route.navigate(['/pmsOverview/RequisitionsNew', id]);
        } else {
          this.swal.info('Please use for this Purchase module.')
        }
      }
    }, 100);
  }

  DeleteData() {
    var message = ""
    var title = "";
    if (this.flag == 1) {
      message = "Un-archived successfully.";
      title = "you want to un-archive data."
    }
    else {
      message = "Archived successfully.";
      title = "you want to archive data."
    }
    const numSelected = this.dataSource1.filter((val) => this.selectedReqTypes?.includes(val)).map(i => i.requisitionId);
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

          this.requisitionService.archiveRequisitionMaster(numSelected).subscribe(result => {
            // this.selection.clear();
            this.swal.success(message);
            this.loadData(this.flag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row')
    }
  }

  UnArchiveData() {
    var message = ""
    var title = "";
    message = "Un-archived successfully.";
    title = "you want to un-archive data."
    const numSelected = this.dataSource1.filter((val) => this.selectedReqTypes?.includes(val)).map(i => i.requisitionId);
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
          this.requisitionService.unarchiveRequisitionMaster(numSelected).subscribe(result => {
            // this.selection.clear();
            this.swal.success(message);
            this.loadData(this.flag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row')
    }
  }

  LoadOrdertype() {
    this.purchaseService.getOrderTypes(0)
      .subscribe(response => {
        this.OrderTypeData = response.data;
      })
  }

  FilterSearch(form) {

    this.sfm.toDate.setValue(form.value.toDate);
    this.sfm.fromDate.setValue(form.value.fromDate);
    this.sfm.category.setValue(form.value.category);
    this.sfm.isOpen.setValue(form.value.isOpen);
    this.sfm.isTemp.setValue(form.value.isTemp);
    this.sfm.hazCri.setValue(form.value.hazCri);
    this.sfm.department.setValue(form.value.department);
    this.sfm.categorySearch.setValue(form.value.categorySearch);


    localStorage.setItem('department', form.value.department);
    localStorage.setItem('isOpen', form.value.isOpen);
    localStorage.setItem('isTemp', form.value.isTemp);
    localStorage.setItem('Category', form.value.category);
    localStorage.setItem('hazCri', form.value.hazCri);

    const categorySearchStore = localStorage.getItem('CategoryBasedSearch');
    if (categorySearchStore && categorySearchStore != this.sfm.categorySearch.value) {
      localStorage.removeItem('CategoryBasedSearch');
    }

    const cat = this.OrderTypeData.filter(x => x.orderTypeId == form.value.category);
    if (cat.length > 0) {
      localStorage.setItem('CategoryName', cat[0].orderTypes);
    }

    localStorage.setItem('AssigneeValue', form.value.assignee.toString());

    this.loadData(0);
  }


  onFilter(event: any) {
    this.filters = event.filters;

    this.filterData = this.sideNavService.filterData(this.fullDatasource, this.filters);
    if (this.filterData.length >= this.fullDatasource.length) {
      this.dataSource1 = this.fullDatasource
      this.PageTotal = this.DataPageTotal;
      localStorage.removeItem('ReqHeaderFilterData');
    } else {
      this.dataSource1 = this.filterData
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

      const previousFilters = localStorage.getItem('ReqHeaderFilterData');
      const previousParsed = previousFilters ? JSON.parse(previousFilters) : null;

      if (JSON.stringify(previousParsed) !== JSON.stringify(cleanedFilters)) {
        localStorage.setItem('ReqHeaderFilterData', JSON.stringify(cleanedFilters));
      }
    }
  }

  ColumnFilter() {
    localStorage.removeItem('ReqHeaderFilterData');
    this.dt1.clear();
    this.loadData(0);
  }

  loadData(status: number) {

    if (this.sfm.keyword.value == "") {
      this.ngxUiLoaderService.start();
    }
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

    this.selectedReqTypes = [];

    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.sfm.vesselId.setValue(environment.vesselId);
    }
    else if (localStorage.getItem('searchVessel')) {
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

    if (localStorage.getItem('Requisitionrows')) {
      this.sfm.pageSize.setValue(localStorage.getItem('Requisitionrows'));
      const storedRows = localStorage.getItem('Requisitionrows');
      if (storedRows !== null)
        this.rows = parseInt(storedRows, 10);
      this.sfm.pageSize.setValue(this.rows);
    }
    else {
      this.sfm.pageSize.setValue(this.rows);
    }

    this.sfm.pageNumber.setValue(this.pageNumber + 1);
    this.sfm.status.setValue(status);

    if (localStorage.getItem('AssigneeValue')) {
      this.sfm.assignee.setValue(localStorage.getItem('AssigneeValue'))
    } else {
      this.sfm.assignee.setValue(this.userId)
    }

    if (localStorage.getItem('Category')) {
      this.sfm.category.setValue(localStorage.getItem('Category'));
      this.categoryDisplay = `${localStorage.getItem('CategoryName')}`;
    }

    if (localStorage.getItem('isOpen')) {
      this.sfm.isOpen.setValue(localStorage.getItem('isOpen'));
    }

    if (localStorage.getItem('isTemp')) {
      this.sfm.isTemp.setValue(localStorage.getItem('isTemp'));
    }

    if (localStorage.getItem('department')) {
      this.sfm.department.setValue(localStorage.getItem('department'));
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

    if (localStorage.getItem('hazCri')) {
      this.sfm.hazCri.setValue(localStorage.getItem('hazCri'));
      this.HazCriDisplay = localStorage.getItem('hazCri')
    }

    if (localStorage.getItem('CategoryBasedSearch')) {
      this.sfm.categorySearch.setValue(localStorage.getItem('CategoryBasedSearch'));
    }
    else if (this.sfm.categorySearch.value != "") {
      localStorage.setItem('CategoryBasedSearch', this.sfm.categorySearch.value);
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

    if (this.sfm.isTemp.value == "1") {
      this.TempDataDisplay = "Temporary Requisition"
    }
    else {
      this.TempDataDisplay = ""
    }

    this.sfm.excel.setValue('');

    this.requisitionService.GetRequisitionMasterList(this.searchForm.getRawValue()).subscribe({
      next: (response) => {

        this.ngxUiLoaderService.stop();
        this.flag = status;
        if (this.targetLoc == "Vessel") {
          this.sfm.vesselId.setValue(environment.vesselId)
        }

        response.data.forEach(i => {
          if (i.reqRecvDate)
            i.reqRecvDate = new Date(i.reqRecvDate)
          if (i.recDate)
            i.recDate = new Date(i.recDate)
          if (i.expectedDeliveryDate)
            i.expectedDeliveryDate = new Date(i.expectedDeliveryDate)
          if (i.vesselETA)
            i.vesselETA = new Date(i.vesselETA)
          if (i.vesselETB)
            i.vesselETB = new Date(i.vesselETB)
        })

        this.dataSource1 = response.data;
        this.fullDatasource = response.data;
        this.DataPageTotal = response.total;

        if (localStorage.getItem('AssigneeValue')) {
          const val = localStorage.getItem('AssigneeValue');

          if (val !== null) {
            const parsedValue = parseInt(val, 10);
            if (!isNaN(parsedValue)) {
              this.AssigneeValue = parsedValue;
              this.sfm.assignee.setValue(this.AssigneeValue);
            }
          }
        }

        if (localStorage.getItem('Requisitionrows')) {
          const storedRows = localStorage.getItem('Requisitionrows');
          if (storedRows !== null)
            this.pageSize = parseInt(storedRows, 10);
        }

        const storedFilters = localStorage.getItem('ReqHeaderFilterData');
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

      },
      error: (err) => {
        this.swal.error(err)
        this.ngxUiLoaderService.stop();
      }
    });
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

  filteredData() {

    this.VesselId = this.sfm.vesselId.value;
    localStorage.setItem('searchVessels', this.VesselId);
    this.page = 1; this.currentPage = 0;
    this.loadData(0);
  }

  filteredVessels(id) {

    this.FleetId = id;
    //this.sfm.fleetId.setValue(id);
    this.VesselId = localStorage.getItem('searchVessel');
    var vesselList = localStorage.getItem('vesselList');

    if (vesselList != null && vesselList != undefined && this.fullVesselList != undefined) {
      this.vessels = this.fullVesselList.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
    }
    this.FleetId = id;
    this.page = 1; this.pageNumber = 0;
    this.loadData(0);
  }



  AssigneeFiltervalueWith(Val) {

    this.AssigneeValue = parseInt(Val);
    if (this.AssigneeValue != -1) {
      this.requisitionService.getRoleList(this.AssigneeValue)
        .subscribe(response => {
          let roleIdList = response.data.map(x => x.roleId)
          this.dataSource1 = this.dataSource1?.filter(x => roleIdList.includes(x.roleId));
          localStorage.setItem('AssigneeValue', this.AssigneeValue.toString());
        })
    }
    else {
      this.loadData(0);
    }
  }


  loadItem() {
    this.requisitionService.getDisplayItems(0)
      .subscribe(response => {
        this.itemdata = response.data;
      })
  }


  loadServiceType() {
    var status = 0;
    this.requisitionService.getServiceTypefull(status).subscribe(res => {

      if (res.status === true) {

        const dataWithExpansion = res.data.map((item) => {
          // Ensure each item in jobList has the isExpanded property
          item.jobList = item.jobList.map(job => ({ ...job, isExpanded: false }));
          return { ...item, isExpanded: false };
        });
        this.serviceTypeDataSource = dataWithExpansion
      }
    })
  }

  downloadNotepad() {

    const id = this.selectedReqTypes.filter(x => this.wfStatus != '' && (x.status == "Approved" || x.status == this.wfStatus));

    for (let i = 0; i < id.length; i++) {

      this.ReqData = this.dataSource1.filter(x => x.requisitionId == id[i].requisitionId);

      // Check for unreviewed requisitions
      if (this.ReqData.length > 0 && this.ReqData[0].requisitionReview === false) {
        const header = this.ReqData[0].documentHeader || "Unknown";
        this.swal.error(
          `'${header}' is a temporary item. Please complete and review it before downloading the RTO file.`
        );
        continue; // Skip this iteration
      }


      this.ReqData = this.dataSource1.filter(x => x.requisitionId == id[i].requisitionId && x.requisitionReview == true);

      if (this.ReqData.length > 0) {

        var CompDetails = "";

        let Dates = this.datePipe.transform(this.ReqData[0].recDate, 'yyyyMMdd');
        // let year = this.datePipe.transform(this.ReqData[0].recDate, 'yy');
        let year = this.datePipe.transform(new Date(), 'yy');

        // let documentHeader =this.ReqData[0].documentHeader.replace(/\D/g, '')
        let documentHeader = this.ReqData[0].documentHeader.slice(-3).trim();

        let PriorityNumber = 0;

        if (this.ReqData[0].preference != null) {

          let value = this.ReqData[0].preference.toLowerCase()

          if (value == "normal")
            PriorityNumber = 1
          if (value == "critical" || value == "urgent")
            PriorityNumber = 2
        }

        let stepData = '';


        if (this.ReqData[0].orderReferenceType == "Group") {
          this.accountcode = this.ReqData[0].accountCode
          this.fileDes = "StarIPS"
          CompDetails = this.ReqData[0].orderReferenceNames;
          stepData += `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('Requisition data transfer in ${this.fileDes}');
FILENAME('C:\\inetpub\\PmsAship\\ExportedFile\\Rto\\'${this.ReqData[0].vesselCode}${year + '' + documentHeader}.RTO','${Dates}');
ENDSEC;
DATA;

`;
          stepData += `
#1=Requisition_ship_to_PO_step_1('${this.ReqData[0].vesselCode}','${year + '/' + documentHeader}','${CompDetails}','${PriorityNumber}','${Dates}','','','${this.ReqData[0].departmentName}','','${this.accountcode == null ? '' : this.accountcode}','','','','','')`;

          this.addItemsToRTO(stepData, id[i].requisitionId, year, documentHeader);
        }
        if (this.ReqData[0].orderReferenceType == "Component") {
          this.accountcode = this.ReqData[0].accountCode;
          this.fileDes = "TmMASTER";
          stepData += `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('Requisition data transfer in ${this.fileDes}');
FILENAME('C:\\inetpub\\PmsAship\\ExportedFile\\Rto\\'${this.ReqData[0].vesselCode}${year + '' + documentHeader}.RTO','${Dates}');
ENDSEC;
DATA;

`;

          this.requisitionService.getDisplayComponent(this.ReqData[0].orderReference, this.ReqData[0].vesselId).subscribe(res2 => {
            if (res2.data.length > 0) {
              var x = ""
              res2.data.forEach((item, index) => {
                // x+=item.componentName+'/' +item.componentCode +'/' +res2.data[i].makerName+'/' +res2.data[i].modelNo+'/' +res2.data[i].serialNo+'-,';
                x += item.componentName;
              })
              stepData += `
#1=Requisition_ship_to_PO_step_1('${this.ReqData[0].vesselCode}','${year + '/' + documentHeader}','${x}','${PriorityNumber}','${Dates}','','','${this.ReqData[0].departmentName}','','${this.accountcode == null ? '' : this.accountcode}','','','','','${this.ReqData[0].remarks}')`;
              this.addItemsToRTO(stepData, id[i].requisitionId, year, documentHeader);

            }
          });
        }


        if (this.ReqData[0].orderReferenceType == "Store") {
          this.accountcode = this.ReqData[0].accountCode
          this.fileDes = "StarIPS"
          CompDetails = this.ReqData[0].orderReferenceNames;

          stepData += `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('Requisition data transfer in ${this.fileDes}');
FILENAME('C:\\inetpub\\PmsAship\\ExportedFile\\Rto\\'${this.ReqData[0].vesselCode}${year + '' + documentHeader}.RTO','${Dates}');
ENDSEC;
DATA;

`;
          stepData += `
#1=Requisition_ship_to_PO_step_1('${this.ReqData[0].vesselCode}','${year + '/' + documentHeader}','${CompDetails}','${PriorityNumber}','${Dates}','','','${this.ReqData[0].departmentName}','','${this.accountcode == null ? '' : this.accountcode}','','','','','')`;
          this.addItemsToRTO(stepData, id[i].requisitionId, year, documentHeader);
        }


        if (this.ReqData[0].orderReferenceType == "Spare") {
          this.accountcode = this.ReqData[0].accountCode
          this.fileDes = "TmMASTER";
          stepData += `ISO-10303-21;
        HEADER;
        FILE_DESCRIPTION(('Requisition data transfer in ${this.fileDes}');
        FILENAME('C:\\inetpub\\PmsAship\\ExportedFile\\Rto\\'${this.ReqData[0].vesselCode}${year + '' + documentHeader}.RTO','${Dates}');
        ENDSEC;
        DATA;
        `;


          this.requisitionService.getDisplayComponent(this.ReqData[0].orderReference, this.ReqData[0].vesselId).subscribe(res2 => {
            if (res2.data.length > 0) {
              var x = ""
              res2.data.forEach((item, index) => {
                // x+=item.componentName+'/' +item.componentCode +'/' +res2.data[i].makerName+'/' +res2.data[i].modelNo+'/' +res2.data[i].serialNo+'-,';
                x += item.componentName;
              })

              stepData += `
#1=Requisition_ship_to_PO_step_1('${this.ReqData[0].vesselCode}','${year + '/' + documentHeader}','${x}','${PriorityNumber}','${Dates}','','','${this.ReqData[0].departmentName}','','${this.accountcode == null ? '' : this.accountcode}','','','','','${this.ReqData[0].remarks}')`;

              this.addItemsToRTO(stepData, id[i].requisitionId, year, documentHeader);
            }
          });
        }
      }
    }
    if (id.length == 0) {
      this.swal.error('Please Select Approved Requisition. ')
    }
  }

  addItemsToRTO(stepData: any, requisitionId, year, documentHeader) {

    this.requisitionService.RTOGetItems(requisitionId, 0).subscribe(response => {

      const uniqueItems = response.data;

      uniqueItems.forEach((item, index) => {
        stepData += `
#${index + 2}=Items_for_ordering_mr('${this.ReqData[0].vesselCode}','${year + '/' + documentHeader}','${index + 1}','${item.partNo}','${item.itemName}','${item.drawingNo == null ? '' : item.drawingNo}','','','${item.makerName == null ? '' : item.makerName}','','${item.partNo}','0','${item.unit == "0" ? '' : item.unit}','${item.reqQty}','','','${item.modelNo == null ? '' : item.modelNo}','${item.shipComponentName == null ? '' : item.shipComponentName}','','${item.componentType == null ? '' : item.componentType}','${item.serialNo == null ? '' : item.serialNo}','','','','','','','');`;
      });

      this.requisitionService.getServiceType(0, requisitionId).subscribe(res => {
        if (res.status === true) {
          const dataWithExpansion = res.data.map((item) => {
            // Ensure each item in jobList has the isExpanded property
            item.jobList = item.jobList.map(job => ({ ...job, isExpanded: false }));
            return { ...item, isExpanded: false };
          });

          const jobToAdd = dataWithExpansion.map(item => ({
            serviceName: item.serviceName,
            jobList: item.jobList
          })
          );

          let jobNumber = 1;
          jobToAdd.forEach((item, index) => {
            // Add jobList details to the stepData
            item.jobList.forEach((job, jobIndex) => {
              stepData += `,
#${jobNumber + 1}=Service_for_ordering_mr('${this.ReqData[0].vesselCode}','${year + '/' + documentHeader}','${jobNumber + 0}','${job.jobDescription}','${job.qty}','','','${job.unit}','','','${job.remarks}','','','','','','','')`;
              jobNumber++;
            });
          });
        }


        stepData += `
ENDSEC;`;

        // Convert the content to a Blob
        const blob = new Blob([stepData], { type: 'text/plain;charset=utf-8' });

        let filesaveName = this.ReqData[0].vesselCode + year + documentHeader + '.RTO';
        // Use FileSaver.js to save the file
        saveAs(blob, filesaveName);
      });
    });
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
    localStorage.removeItem('ReqHeaderFilterData');

    this.columnFilters.forEach(filter => {
      if (filter?.overlayVisible) {
        filter.hide();
      }
    });
    this.dt1.clear();
    this.clearFilter(openStatus);
  }

  clearFilter(openStatus: HTMLSelectElement) {

    const today = new Date();
    const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
    this.maxDate = this.formatDate(today);

    this.selectedReqTypes = []

    localStorage.removeItem('AssigneeValue');
    localStorage.removeItem('Category');
    localStorage.removeItem('CategoryName');
    localStorage.removeItem('isOpen');
    localStorage.removeItem('isTemp');
    localStorage.removeItem('hazCri');
    localStorage.removeItem('department');
    localStorage.removeItem('CategoryBasedSearch');

    this.AssigneeValue = 0;
    this.selecteCategory = "0";
    openStatus.value = '0';
    this.categoryDisplay = "";
    this.HazCriDisplay = "";

    this.sfm.department.setValue('0');
    this.sfm.hazCri.setValue('0');
    this.sfm.isOpen.setValue(0)
    this.sfm.isTemp.setValue('0');
    this.sfm.fromDate.setValue(this.formatDate(firstDayOfYear))
    this.sfm.toDate.setValue(this.formatDate(today))
    this.sfm.assignee.setValue(this.userId)
    this.sfm.category.setValue(0);
    this.sfm.categorySearch.setValue('');
    this.loadData(0);
  }

  AddRequisition() {
    this.route.navigate(['/pmsOverview/RequisitionsNew']);
  }

  generateDetalsExcel() {
    if (this.dataSource1.length == 0)
      this.swal.info('No data to Export');
    if (this.selectedReqTypes.length > 0) {
      this.exportDetailsExcelData(JSON.parse(JSON.stringify(this.selectedReqTypes)));
    }
    else {
      this.exportDetailsExcelData(JSON.parse(JSON.stringify(this.dataSource1)));
    }
  }
  exportDetailsExcelData(data: any[]): void {
    this.requisitionService.ExportAsExcelDetailsView(data).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;

        a.download = `Requisition_Details_${new Date().toISOString()}.zip`;
        document.body.appendChild(a);
        a.click();

        // Cleanup
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading file', err);
      }
    })
  }

  generateExcel() {
    if (this.dataSource1.length == 0)
      this.swal.info('No data to Export');
    else {
      this.downLoadExcel(this.flag)
    }
  }
  exportAsXLSX(data: any[]): void {

    function formatDate(dateString: string): string {
      const date = new Date(dateString);
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }

    const visibleColumnNames = this.modifiycolumnList.filter(x => x.visible == true).map(x => x.columnName);

    let Showdata = data.map(item => ({
      'Vessel Name': item.vesselName,
      'Requisition Number': item.documentHeader,
      'Status': item.status,
      'Assignee': item.assignee,
      'Req Received Date': item.reqRecvDate == null ? '-' : item.reqRecvDate,
      'Req Create Date': item.recDate !== null ? formatDate(item.recDate) : '',
      'Priority': item.preference,
      'Description': item.orderReferenceNames,
      'Origin': item.originSite,
      'Department': item.departmentName,
      'Type': item.projectNameCode,
      'Category': item.orderType,
      'Remarks': item.remarks,
      'Delivery Site': item.deliverySiteNames,
      'Expected Delivery Date': item.expectedDeliveryDate !== null ? formatDate(item.expectedDeliveryDate) : '',
      'Vessel ETA': item.vesselETA !== null ? formatDate(item.vesselETA) : '',
      'Vessel ETB': item.vesselETB !== null ? formatDate(item.vesselETB) : '',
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
    this.exportExcelService.exportAsExcelFile(filteredShowdata, 'Requisition', 'Requisition');
  }

  private loadScript(scriptUrl: string): void {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = scriptUrl;
    script.async = true;
    document.body.appendChild(script);
  }

  downLoadExcel(status: number) {
    this.selectedReqTypes = [];

    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.sfm.vesselId.setValue(environment.vesselId);
    }
    else if (localStorage.getItem('searchVessel')) {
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

    if (localStorage.getItem('Requisitionrows')) {
      this.sfm.pageSize.setValue(localStorage.getItem('Requisitionrows'));
      const storedRows = localStorage.getItem('Requisitionrows');
      if (storedRows !== null)
        this.rows = parseInt(storedRows, 10);
      this.sfm.pageSize.setValue(this.rows);
    }
    else {
      this.sfm.pageSize.setValue(this.rows);
    }

    this.sfm.pageNumber.setValue(this.pageNumber + 1);
    this.sfm.status.setValue(status);

    if (localStorage.getItem('AssigneeValue')) {
      this.sfm.assignee.setValue(localStorage.getItem('AssigneeValue'))
    }
    if (localStorage.getItem('Category')) {
      this.sfm.category.setValue(localStorage.getItem('Category'));
      this.categoryDisplay = `${localStorage.getItem('CategoryName')}`;
    }
    if (localStorage.getItem('isOpen')) {
      this.sfm.isOpen.setValue(localStorage.getItem('isOpen'));
    }
    if (localStorage.getItem('isTemp')) {
      this.sfm.isTemp.setValue(localStorage.getItem('isTemp'));
    }
    if (localStorage.getItem('fromDate')) {
      this.fromDateDisplay = localStorage.getItem('fromDate')
    }
    if (localStorage.getItem('toDate')) {
      this.ToDateDisplay = localStorage.getItem('toDate')
    }
    if (localStorage.getItem('hazCri')) {
      this.sfm.hazCri.setValue(localStorage.getItem('hazCri'));
      this.HazCriDisplay = localStorage.getItem('hazCri')
    }

    if (localStorage.getItem('department')) {
      this.sfm.department.setValue(localStorage.getItem('department'));
    }


    if (this.sfm.assignee.value == "-1") {
      this.AssigneeDisplay = "Assignee To All"
    }
    else {
      this.AssigneeDisplay = "Assignee To Me"
    }
    if (this.sfm.isOpen.value == "0") {
      this.TypeDataDisplay = "Open Data"
    }
    else {
      this.TypeDataDisplay = "Close Data"
    }

    if (this.sfm.isTemp.value == "1") {
      this.TempDataDisplay = "Temporary Requisition"
    }
    else {
      this.TempDataDisplay = ""
    }

    this.sfm.excel.setValue('Excel');
    this.requisitionService.GetRequisitionMasterList(this.searchForm.getRawValue())
      .subscribe({
        next: (response) => {
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
        },
        error: err => {
          console.log(err)
        }
      })
  }

  onSearch(query: string) {

    this.searchKeyword = query.toLowerCase();
    this.sfm.keyword.setValue(query);
    if (this.columnName)
      localStorage.setItem('ColumnName', this.columnName);
    localStorage.setItem('searchKeyword', query);
    this.loadData(this.flag);
  }

  //#region  Temp Items Section
  isItemColumnVisible(columnName: string): boolean {
    const column = this.modifiyItemColumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }
  showTempItemDialog() {
    this.columnList = []
    this.tableName = 'tempReqAppvalItem';
    this.columnList = this.modifiyItemColumnList
    this.displayDialog = true
  }
  loadItemModifyColumn() {
    let tableName = 'tempReqAppvalItem';
    let HeaderName = this.ItemHeaderName;
    this.purchaseService.GetOrCreateModifiedColumns(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiyItemColumnList = response.data;
      });
  }
  OpenTempItem(id) {
    this.reqData = this.dataSource1.find(i => i.requisitionId == id)
    this.loadItemsData(0, id)
    this.displayItemDialog = true
  }
  RoleBackTempValue(itemsId, tempStatus) {
    this.requisitionService.RoleBackTempdata(itemsId, this.reqData.requisitionId, tempStatus).subscribe(
      (response) => {
        if (response.status == true) {
          this.swal.success('Data Roleback successfully completed.');
          this.loadItemsData(0, this.reqData.requisitionId)
        } else {
          this.swal.error('Data rollback failed. Please try again or contact support.');
        }
      });
  }
  TempItemsApproveOffice() {

    const numSelected = this.itemDataSource.filter((val) => {
      return this.selectedItems?.includes(val) && val.tempData === true && (val.tempStatus === 'NULL' || val.tempStatus === null);
    });
    if (numSelected.length <= 0) {
      this.swal.error("Please select temporary items to approve.")
      return;
    }
    if (this.reqData.defaultOrderType == 'Spare') {
      numSelected.forEach(element => {
        const dataItemSpare = this.fb.group({
          tempItemId: element.itemsId,
          lineNo: element.lineNo,
          pMReqId: element.pmReqId,
          vesselId: element.vesselId,
          itemName: element.itemName,
          reqQty: element.reqQty,
          unit: element.unit,
          componentName: element.componentName,
          partNo: element.partNo,
          drawingNo: element.dwg,
          maker: element.maker,
          itemRemarks: element.itemRemarks,
          makerReference: element.makerReference,
          serialNumber: element.serialNumber,
          model: element.model,
          shipComponentId: '',
          childComponentId: '',
          shipSpareAssemblyId: '',
        });
        this.tempItemSpare.push(dataItemSpare);
      });
      this.addModalOfficeItem = true;
    }
    if (this.reqData.defaultOrderType == 'Store') {
      numSelected.forEach(element => {
        const tempItemGroup = this.fb.group({
          tempItemId: element.itemsId,
          lineNo: element.lineNo,
          pMReqId: element.pmReqId,
          vesselId: element.vesselId,
          itemName: element.itemName,
          reqQty: element.reqQty,
          unit: element.unit,
          componentName: element.componentName,
          impa: element.partNo,
          makerReference: element.makerReference,
          itemRemarks: element.itemRemarks,
          groupId: '',
        });
        this.tempItemStore.push(tempItemGroup);
      });
      this.addModalOfficeStoreItem = true;
    }
  }
  get tempItemStore(): FormArray {
    return this.AddTempItemStore.get("tempItemStore") as FormArray;
  }
  get tempItemSpare(): FormArray {
    return this.AddTempItemSpare.get("tempItemSpare") as FormArray;
  }
  get tempItemReject(): FormArray {
    return this.TempItemRejectForm.get("tempItemReject") as FormArray;
  }
  get tempStoreItemReject(): FormArray {
    return this.TempStoreItemRejectForm.get("tempStoreItemReject") as FormArray;
  }
  get addStoreItemReject(): FormArray {
    return this.StoreAddRejectForm.get("addStoreItemReject") as FormArray;
  }
  CloseSpareTempItemsOffice() {
    this.tempItemSpare.clear();
    this.selectedComp = [];
    this.selectedShipComp = [];
    this.selectedShipSpareAssembly = [];
    this.filteredComponent = [];
    this.filteredShipComponent = [];
    this.selected = [];
    this.addModalOfficeItem = false;
  }
  onSubmitTempItemsOfficeSpare() {
    if (this.AddTempItemSpare.valid) {
      interface TempItem {
        itemName: string; itemRemarks: string; lineNo: number; pMReqId: number; reqQty: number; shipComponentId: string;
        shipSpareAssemblyId: string; partNo: string, drawingNo: string, unit: string; vesselId: string; childComponentId: string;
      }
      let spareData: TempItem[] = [];
      for (let data of this.AddTempItemSpare.value.tempItemSpare) {
        if (data.shipComponentId != null && Array.isArray(data.shipComponentId)) {
          data.shipComponentId = data.shipComponentId.map(item => item.componentId).join(',')
        }
        if (data.childComponentId != null && Array.isArray(data.childComponentId)) {
          data.childComponentId = data.childComponentId.map(item => item.shipComponentId).join(',')
        }
        if (data.shipSpareAssemblyId != null && Array.isArray(data.shipSpareAssemblyId)) {
          data.shipSpareAssemblyId = data.shipSpareAssemblyId.map(item => item.shipSpareAssemblyId).join(',')
        }
        if (data.shipSpareAssemblyId == undefined && data.shipComponentId == undefined) {
          this.swal.error("Please fill in all the required data in all items for approval.")
          spareData.length = 0;
          spareData = [];
          return;
        }
        if (data.partNo.length > 25) {
          this.swal.error("Impa Code cannot be longer than 25 characters. Please enter a valid code.");
          spareData.length = 0;
          spareData = [];
          return;
        } else {
          let item = {
            tempItemsId: data.tempItemId,
            lineNo: data.lineNo,
            itemName: data.itemName,
            itemRemarks: data.itemRemarks,
            pMReqId: data.pMReqId,
            reqQty: data.reqQty,
            shipComponentId: data.shipComponentId,
            shipSpareAssemblyId: data.shipSpareAssemblyId,
            childComponentId: data.childComponentId,
            maker: data.maker,
            makerReference: data.makerReference,
            unit: data.unit,
            vesselId: data.vesselId,
            partNo: data.partNo,
            drawingNo: data.drawingNo,
            type: 'Spare',
            componentName: data.componentName,
            model: data.model,
          };
          spareData.push(item);
        }
      }
      if (spareData.length > 0) {
        this.requisitionService.approveTempItems(spareData)
          .subscribe(response => {
            this.selectedComp = [];
            this.selectedShipComp = [];
            this.selectedShipSpareAssembly = [];
            this.loadItem()
            this.addModalOfficeItem = false
            this.swal.success('Data has been successfully updated.');
          });
      }
    }
    else {
      this.swal.error("Please enter all required data.")
    }
  }
  searchComponents2($event: any) {
    let value = $event.filter;
    this.selected = [];
    if (value.length >= 3) {
      this.pmsService.loadComponentautodata(value).subscribe(
        (response) => {
          this.filteredComponent = response;
        });
    } else {
      this.filteredComponent = [];
    }
  }
  ShipComponentAfterFilter(index: number) {
    if (this.selectedComp.length > 0) {
      if (index < 0 || index >= this.selectedComp.length) {
        this.swal.error('Invalid selection index');
        return;
      }
      const selectedComponents = this.selectedComp[index];
      let componentIds: string;
      if (Array.isArray(selectedComponents)) {
        componentIds = selectedComponents.map(item => item.componentId).join(',');
      } else if (typeof selectedComponents.componentId === 'number') {
        componentIds = selectedComponents.componentId.toString();
      } else {
        this.swal.error('Unexpected componentId type');
        return;
      }
      this.shipmasterService.getShipComponentwithvessel(this.reqData.vesselId, componentIds).subscribe(
        (response) => {
          this.ShipComponentData = response.data;
          this.filteredComponent = [];
          this.filteredShipComponent = response.data.map(item => ({
            shipComponentId: item.shipComponentId,
            shipComponentName: `${item.shipComponentCode} - ${item.shipComponentName}`,
          }));
        });
    }
  }
  searchSpareAssembly($event: any) {
    let value = $event.filter;
    this.filteredShipComponent = [];
    if (value.length >= 3) {
      if (this.reqData.vesselId == '') {
        this.swal.error('Please select vessel');
        return;
      }
      this.shipmasterService.loadShipSpareAssemblyautodata(value, this.reqData.vesselId).subscribe(
        (response) => {
          this.selected = response;
        }
      );
    } else {
      this.selected = []
    }
  }
  CloseStoreTempItemsOffice() {
    this.tempItemStore.clear();
    this.selectedGroup = [];
    // $("#addModalOfficeStoreItem").modal('hide');
    this.addModalOfficeStoreItem = false;
  }
  searchGroups($event: any) {
    this.shipmasterService.loadGroupsautodata($event.query).subscribe(
      (response) => {
        this.selectGroup = response;
      }
    )
  }
  onGroupSelect(selectedItem: any, index: number) {
    const tempItemStoreArray = this.AddTempItemStore.get('tempItemStore') as FormArray;
    const selectedRow = tempItemStoreArray.at(index) as FormGroup;
    selectedRow.get('groupId')?.setValue(selectedItem.value.groupId);
    this.selectedGroup = selectedItem.value.groupNameAndCode;
  }
  onSubmitTempItemsOfficeStore() {
    if (this.AddTempItemStore.valid) {
      interface TempItemstore {
        itemName: string; itemRemarks: string; lineNo: number; pMReqId: number; reqQty: number;
        groupId: string; makerReference: string; partNo: string, unit: string; vesselId: string;
      }
      let storeData: TempItemstore[] = [];
      for (let data of this.AddTempItemStore.value.tempItemStore) {
        if (data.groupId == undefined) {
          this.swal.error("Please select valid group name.")
          storeData.length = 0;
          storeData = [];
          return;
        }
        if (data.impa.length > 25) {
          this.swal.error("Impa Code cannot be longer than 25 characters. Please enter a valid code.");
          storeData.length = 0;
          storeData = [];
          return;
        } else {
          let storeitem = {
            tempItemsId: data.tempItemId,
            lineNo: data.lineNo,
            itemName: data.itemName,
            itemRemarks: data.itemRemarks,
            pMReqId: data.pMReqId,
            reqQty: data.reqQty,
            groupId: data.groupId,
            makerReference: data.makerReference,
            unit: data.unit,
            vesselId: data.vesselId,
            partNo: data.impa,
            type: 'Store',
            componentName: data.componentName,
          };
          storeData.push(storeitem);
        }
      }
      if (storeData.length > 0) {
        this.requisitionService.approveTempItems(storeData)
          .subscribe(response => {

            this.swal.success('Data has been successfully Update.')
            this.addModalOfficeStoreItem = false;

            this.loadItemsData(0, this.reqData.requisitionId)
          });
      }
    }
    else {
      this.swal.error("Please enter all required data.")
    }
  }
  TempItemsRejectOffice() {
    const numSelected = this.itemDataSource.filter((val) => {
      return this.selectedItems?.includes(val) && val.tempData === true;
    });
    if (numSelected.length <= 0) {
      this.swal.error("Please select temporary items to approve.")
      return;
    }
    if (this.reqData.defaultOrderType == 'Spare') {
      if (numSelected.length > 0) {
        numSelected.forEach(element => {
          const tempItemreject = this.fb.group({
            tempItemId: element.itemsId,
            lineNo: element.lineNo,
            pMReqId: element.pmReqId,
            vesselId: element.vesselId,
            itemName: element.itemName,
            reqQty: element.reqQty,
            unit: element.unit,
            itemRemarks: element.itemRemarks,
            componentName: element.componentName,
            partNo: element.partNo,
            drawingNo: element.dwg,
            maker: element.maker,
            model: element.model,
            comment: '',
            shipspareId: '',
            shipComponentId: '',
            childComponentId: '',
            shipSpareAssemblyId: '',
            shipSpareName: ''
          });
          this.tempItemReject.push(tempItemreject);
        });
        this.rejectModalOfficeItem = true;
      }
    }
    if (this.reqData.defaultOrderType == 'Store') {
      if (numSelected.length > 0) {
        numSelected.forEach(element => {
          const tempStoreItemreject = this.fb.group({
            tempItemId: element.itemsId,
            lineNo: element.lineNo,
            pMReqId: element.pmReqId,
            vesselId: element.vesselId,
            itemName: element.itemName,
            reqQty: element.reqQty,
            unit: element.unit,
            itemRemarks: element.itemRemarks,
            groupName: element.componentName,
            partNo: element.partNo,
            makerReference: element.makerReference,
            comment: '',
            shipStoreId: '',
            shipStoreName: ''
          });
          this.tempStoreItemReject.push(tempStoreItemreject);
        });
        this.rejectModalOfficeStoreItem = true;
      }
    }
  }
  loadItemsData(status: number, reqId: number) {
    // this.loaderService.setLoadingStatus(true)
    this.selectedItems = []
    this.Ipfm.pageSize.setValue(this.itemRow);
    this.Ipfm.pageNumber.setValue(this.itemPageNumber);
    this.Ipfm.status.setValue(status);
    this.Ipfm.reqId.setValue(reqId);
    this.requisitionService.getTempItemsInfoByPaginator(this.ItemPaginationForm.value).subscribe({
      next: response => {
        this.itemDataSource = [];
        this.Itemflag = status;
        this.itemDataSource = response.data.items.map(item => ({
          editMode: false,
          ...item
        }));

        this.totalRecords = response.data.totalRecords
        let HideValue = this.itemDataSource.filter(x => (x.tempStatus === "NULL" || x.tempStatus === null) && x.tempData == true);
        if (HideValue.length > 0 && this.targetLoc === 'Office') {
          this.tempItems = HideValue.length
        } else {
          this.TempItemIcon = true;
        }
        this.itemdata = response.data.items;
        if (this.itemdata.length != 0) {
          if (this.workflow == 1) {
            this.ShowUserName = true;
          }
        }
      }
    })
  }
  CloserejectItems() {
    this.tempItemReject.clear()
    this.rejectModalOfficeItem = false;
    // window.location.reload();
  }
  onSubmitTempItemsReject() {
    if (this.TempItemRejectForm.valid) {
      interface TempItemReject {
        itemName: string; itemRemarks: string; lineNo: number; pMReqId: number; reqQty: number;
        comment: string; unit: string; vesselId: string; shipspareId: string
      }
      let RejectData: TempItemReject[] = [];
      for (let data of this.TempItemRejectForm.value.tempItemReject) {
        if (data.comment == undefined || data.comment == "") {
          this.swal.error("Please Fill Comment.")
          RejectData.length = 0;
          RejectData = [];
          return;
        }
        if (data.partNo.length > 25) {
          this.swal.error("Impa Code cannot be longer than 25 characters. Please enter a valid code.");
          RejectData.length = 0;
          RejectData = [];
          return;
        }
        else {
          let rejectitem = {
            tempItemsId: data.tempItemId,
            lineNo: data.lineNo,
            itemName: data.itemName,
            itemRemarks: data.itemRemarks,
            pMReqId: data.pMReqId,
            reqQty: data.reqQty,
            comment: data.comment,
            unit: data.unit,
            vesselId: data.vesselId,
            shipspareId: data.shipspareId == "" ? 0 : data.shipspareId,
            childComponentId: data.shipComponentId == "" ? 0 : data.shipComponentId,
            shipComponentId: data.childComponentId == "" ? 0 : data.childComponentId,
            shipSpareAssemblyId: data.shipSpareAssemblyId == "" ? 0 : data.shipSpareAssemblyId,
            type: 'Spare',
            partNo: data.partNo,
          };
          RejectData.push(rejectitem);
        }
      }
      if (RejectData.length > 0) {
        this.requisitionService.RejectTempItems(RejectData)
          .subscribe(response => {
            this.swal.success('Data has been successfully Update.')
            this.CloserejectItems()
            this.loadItemsData(0, this.reqData.requisitionId)
          });
      }
    }
  }
  AddSpareIteminReject(lineNo, i) {
    this.pmsService.GetComponentId(this.reqData.orderReference).subscribe({
      next: (response) => {
        let data = response.data;
        this.selectedHierarchy[i] = data;
        const value = this.tempItemReject.value.filter(x => x.lineNo === lineNo);
        if (value.length > 0 && value[0].shipspareId == '') {
          this.SpareAddRejectForm.patchValue({
            tempItemId: value[0].tempItemId,
            lineNo: value[0].lineNo,
            comment: value[0]?.comment || '',
            componentId: 0,
            childComponentId: '',
            spareAssemblyId: '',
            shipSpareId: ''
          });

          this.selectedIndexRejectSpareAdd = i;
          this.rejectSpareAdd = true;
        } else {
          this.selectedIndexRejectSpareAdd = i;
          this.rejectSpareAdd = true;
        }
      },
      error: (error) => {
        console.error('Error fetching component data:', error);
      }
    });
  }
  CloserejectStoreItems() {
    this.tempStoreItemReject.clear();
    this.addStoreItemReject.clear();
    this.rejectModalOfficeStoreItem = false;
  }
  onSubmitTempStoreItemsReject() {
    if (this.TempStoreItemRejectForm.valid) {
      interface TempItemReject {
        itemName: string; itemRemarks: string; lineNo: number; pMReqId: number; reqQty: number;
        comment: string; unit: string; vesselId: string; shipStoreId: string
      }
      let RejectData: TempItemReject[] = [];
      for (let data of this.TempStoreItemRejectForm.value.tempStoreItemReject) {
        if (data.comment == undefined || data.comment == "") {
          this.swal.error("Please Fill Comment.")
          RejectData.length = 0;
          RejectData = [];
          return;
        }
        if (data.partNo.length > 25) {
          this.swal.error("Impa Code cannot be longer than 25 characters. Please enter a valid code.");
          RejectData.length = 0;
          RejectData = [];
          return;
        }
        else {
          let rejectitem = {
            tempItemsId: data.tempItemId,
            lineNo: data.lineNo,
            itemName: data.itemName,
            itemRemarks: data.itemRemarks,
            pMReqId: data.pMReqId,
            reqQty: data.reqQty,
            comment: data.comment,
            unit: data.unit,
            vesselId: data.vesselId,
            shipStoreId: data.shipStoreId == "" ? 0 : data.shipStoreId,
            type: 'Store',
            partNo: data.partNo,
          };
          RejectData.push(rejectitem);
        }
      }
      if (RejectData.length > 0) {
        this.requisitionService.RejectTempItems(RejectData)
          .subscribe(response => {
            this.swal.success('Data has been successfully Update.')
            this.CloserejectStoreItems()
            this.loadItemsData(0, this.reqData.requisitionId)
          });
      }
    }
    else {
      this.swal.error("Please enter all required data.")
    }
  }
  AddStoreIteminReject(lineNo, index) {

    const ids = this.reqData.orderReference.split(',').map(id => parseInt(id, 10));
    this.pmsService.GetGroupId(ids).subscribe({
      next: (response) => {

        let dataFull = response.data;
        let dataArray = {
          groupId: dataFull.groupId,
          groupName: dataFull.groupName
        };
        const value = this.tempStoreItemReject.value.filter(x => x.lineNo === lineNo);
        if (value.length > 0 && value[0].shipStoreId == '') {
          const tempAddStore = this.fb.group({
            tempItemId: value[0].tempItemId,
            lineNo: value[0].lineNo,
            comment: value[0]?.comment || '',
            shipStoreId: '',
            shipStoreName: ''
          });
          this.addStoreItemReject.push(tempAddStore);
          this.selectedstore = [];
          this.rejectStoreAdd = true;
        } else {
          this.getShipStoreMasterByid(value[0].shipStoreId).subscribe(res => {
            this.selectedstore = res
          })
          this.rejectStoreAdd = true;
        }
      },
      error: (error) => {

        console.error('Error fetching component data:', error);
      }
    });
  }
  getShipStoreMasterByid(id) {
    return this.shipmasterService.GetShipStoreById(id).pipe(map(res => {
      return res.data
    }))
  }
  CloseStoreIteminReject() {
    this.rejectStoreAdd = false
  }
  onAddStoreItemsReject() {

    this.selectedStoreVal;
    if (this.selectedStoreVal != undefined) {
      for (let data of this.StoreAddRejectForm.value.addStoreItemReject) {
        if (data.shipStoreId == "") {
          data.shipStoreId = this.selectedStoreVal.shipStoreId
        }
        const existingItemIndex = this.tempStoreItemReject.value.findIndex(x => x.lineNo === data.lineNo);
        if (existingItemIndex !== -1) {
          const updatedItem = this.tempStoreItemReject.at(existingItemIndex) as FormGroup;
          updatedItem.patchValue({
            comment: data.comment || '',
            shipStoreId: data.shipStoreId,
            shipStoreName: this.selectedStoreVal.inventoryName
          });
        }
        this.rejectStoreAdd = false;
      }
    }
  }
  filterStoreMaster(event: any) {
    if (this.reqData.vesselId == '') {
      this.swal.error('Please select vessel');
      return;
    }
    const query = event.target.value;
    if (query.length < 3) {
      this.selectedstore = [];
      return;
    }
    if (query.length > 3) {
      this.shipmasterService.loadShipStoreItemCode(query, this.reqData.vesselId).subscribe(
        (response) => {
          let data = response;
          this.selectedstore = data
        });
    }
  }
  CloseSpareIteminReject() {
    this.filteredShipSpares = []
    if (this.spareAutoRef) {
      this.spareAutoRef.inputEL.nativeElement.value = '';
      this.spareAutoRef.value = null;
    }
    this.SpareAddRejectForm.reset();
    this.rejectSpareAdd = false
  }
  onAddSpareItemsReject() {

    if (this.SpareAddRejectForm.valid) {
      const data = this.SpareAddRejectForm.value

      if (data.componentId == null) {
        this.swal.error("Please select a valid Hierarchy for all spare part items.");
        return;
      }
      if (data.childComponentId == null) {
        this.swal.error("Please select a valid ship component for all spare part items.");
        return;
      }
      if (data.shipSpareId == null) {
        this.swal.error("Please select a valid Ship spare Item for all spare part items.");
        return;
      }
      const existingItemIndex = this.tempItemReject.value.findIndex(x => x.lineNo === data.lineNo);
      if (existingItemIndex !== -1) {
        const updatedItem = this.tempItemReject.at(existingItemIndex) as FormGroup;
        updatedItem.patchValue({
          comment: data.comment || '',
          shipComponentId: data.componentId,
          childComponentId: data.childComponentId,
          shipSpareAssemblyId: data.spareAssemblyId ?? 0,
          shipspareId: data.shipSpareId,
          shipSpareName: data.shipSpareName || ''
        });
      }
      this.CloseSpareIteminReject();
    }
  }
  filterHierarchyMaster(event) {
    this.pmsService.loadComponentautodata(event.query).subscribe(
      (response) => {
        this.filteredHierarchy = response;
      });
  }
  RejectedShipCompFilter(event, LineNo: number) {

    let value: { componentId: number; componentCode: string; }[] = [];
    if (Array.isArray(this.selectedHierarchy)) {
      value = this.selectedHierarchy;
    } else {
      value = [this.selectedHierarchy];
    }
    if (value.length > 0) {
      let filtered: any[] = [];
      let query = event.query ? event.query.toLowerCase() : '';
      if (Array.isArray(value) && query) {
        for (let i = 0; i < value.length; i++) {
          let item = value[i];
          if (item && item.componentCode) {
            filtered.push(item);
          }
        }
      }
      if (filtered.length > 0) {
        let componentIds = filtered[0].componentId.toString();
        this.shipmasterService.getShipComponentwithvessel(this.reqData.vesselId, componentIds).subscribe(
          (response) => {
            this.ShipComponentData = response.data;
            this.RejectShipComponent = response.data.map(item => ({
              shipComponentId: item.shipComponentId,
              shipComponentName: `${item.shipComponentCode} - ${item.shipComponentName}`,
            }));
          });
      }
    }
    else {
      this.swal.error('Please Select Hierarchy')
    }
  }
  RejectSpareAssembly(event: any, i) {
    if (this.reqData.vesselId == '') {
      this.swal.error('Please select vessel');
      return;
    }
    if (this.selectedrejectShipComp[i] == undefined) {
      this.swal.error('Please select ship Component');
      this.selectedSpareAssembly = [];
      return;
    }
    let ShipComponentId = this.selectedrejectShipComp[i].shipComponentId;
    this.shipmasterService.loadShipSpareAssemblywithCompIds(event.query, this.reqData.vesselId, ShipComponentId).subscribe(
      (response) => {
        let data = response;
        this.selectedSpareAssembly = data
      }
    );
  }
  filterSpareMaster(event, i) {
    if (this.reqData.vesselId == '') {
      this.swal.error('Please select vessel');
      return;
    }
    if (this.selectedrejectShipComp[i] == undefined) {
      this.swal.error('Please select ship Component');
      this.filteredSpare = [];
      return;
    }
    let ShipComponentId = this.selectedrejectShipComp[i].shipComponentId;
    let ShipSpareAssemblyId = this.RejectShipSpareAssembly[i]?.shipSpareAssemblyId || 0;
    this.shipmasterService.loadShipSparewithIds(event.query, this.reqData.vesselId, ShipComponentId, ShipSpareAssemblyId).subscribe(
      (response) => {
        let data = response;
        this.filteredSpare = data
      }
    );
  }
  filterSpareMasterData(event: any) {

    if (this.reqData.vesselId == '') {
      this.swal.error('Please select vessel');
      return;
    }
    const query = event.query;
    if (query.length < 3) {
      this.selectedstore = [];
      return;
    }
    if (query.length > 3) {
      const payload = {
        pageNumber: 1,
        pageSize: 100,
        status: 0,
        keyword: query,
        vesselId: this.reqData.vesselId,
        ids: this.reqData.orderReference,
        excludedItemIds: '',
        reqId: this.reqData.requisitionId
      };


      this.requisitionService.getReqItemsInfo(payload).subscribe(
        (response: any) => {
          this.filteredShipSpares = response.items?.map(item => ({
            shipSpareId: item.spareId,
            shipSpareAssemblyId: item.spareAssemblyId,
            inventoryName: item.itemName + ' - ' + item.itemCode,
          })) || [];
        });
    }
  }
  onSpareSelected(event: any) {
    const selectedSpare = event.value;
    const shipSpareAssemblyId = selectedSpare.shipSpareAssemblyId;

    if (!this.reqData.vesselId) {
      this.swal.error('Please select vessel');
      return;
    }

    this.shipmasterService.getShipSpareData(shipSpareAssemblyId, this.reqData.vesselId).subscribe({
      next: (res: any) => {
        this.componentsList = []; this.childComponentsList = []
        this.spareAssemblyList = []; this.shipSpareList = []
        const comList = {
          componentId: res.componentId,
          componentName: res.componentName
        }
        this.componentsList.push(comList)
        this.childComponentsList = res.childComponents
        const assemblyList = {
          spareAssemblyId: res.spareAssemblyId,
          spareAssemblyName: res.spareAssemblyName
        }
        this.spareAssemblyList.push(assemblyList)
        this.shipSpareList = [selectedSpare]
        const childCom = this.childComponentsList.length === 1 ? this.childComponentsList[0].childComponentId : null
        this.SpareAddRejectForm.patchValue({
          componentId: res.componentId,
          spareAssemblyId: res.spareAssemblyId,
          shipSpareId: selectedSpare.shipSpareId,
          childComponentId: childCom,
          shipSpareName: selectedSpare?.inventoryName || ''
        })
      }
    })
  }
  //#endregion  
}
