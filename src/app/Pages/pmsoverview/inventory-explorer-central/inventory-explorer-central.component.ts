import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import {
  ExampleGroupFlatNode,
  ExampleGroupInvFlatNode,
  LocationTree,
  TemplateTree,
} from '../../Models/response-model';
import { ActivatedRoute, Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { TreeNode } from 'primeng/api';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import * as moment from 'moment';
import { RequisitionService } from 'src/app/services/requisition.service';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
declare var $, Swal: any;
import { finalize } from 'rxjs/operators';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { RouteService } from 'src/app/services/route.service';
import { PMSHierarchyCentralService } from 'src/app/services/pmshierarchy-central.service';
@Component({
  selector: 'app-inventory-explorer-central',
  templateUrl: './inventory-explorer-central.component.html',
  styleUrls: ['./inventory-explorer-central.component.css'],
})
export class InventoryExplorerCentralComponent implements OnInit {
  flag;
  pkey: number = 0;
  searchForm: FormGroup;
  SpareSearchForm: FormGroup;
  SpareSideSearchForm: FormGroup;
  ComponentSearchForm: FormGroup;
  LocationSearchForm: FormGroup;
  StockReconciliation: FormGroup;
  StoreSideSearchForm: FormGroup;
  StoreSearchForm: FormGroup;
  RequisitionForm: FormGroup;
  currentAassembPage: number = 0;
  currentAassembSearchPage: number = 0;
  currentStorePage = 0;
  pageSize = 200;
  pageSizeStore = 200;
  pageSizeStoreKey = 200;
  storeCurrentPage = 0;
  storePageTotal: number;
  ComponentPageTotal: number = 0;
  pageSizeComp: number = 200;
  pageSizeCompKey: number = 200;
  LocationPageTotal: number = 0;
  currentCompPage = 0;
  currentCompSearchPage = 0;
  pageNumberCompnentsLinkSpare: number = 0;
  pageSizeLocation: number = 200;
  pageSizeLocationKey: number = 200;
  currentLocationPage = 0;
  currentLocationPageKey = 0;
  rows: number = 200;
  rowsKey: number = 200;
  currentPage = 0;
  page: number = 1;
  pageTotal: number = 0;
  spareAssemblypageTotal: number;
  pageSasseTotal: number;
  pageStoreTotal: number = 0;
  pageStoreTotalSideSearch: number = 0;
  groups: any;
  spareCurrentPage: number = 0;
  searchString: any = '';
  searchString2: any = '';
  spareAssemblies: any[];
  storeLinkedDataSource: any[];
  dataStockReconciliation: any[];
  inventoryTypes: any;
  dataStoreReconciliation: any[];
  currentPageS = 0;
  pageSizeS = 200;
  currentPageStore = 0;
  pageSizeStores = 200;
  dataSourceStockReconciliation: any[];
  dataSource: any[];
  dataComponentSpareSource: any[];
  dataSourceStore: any[];
  vessels: any;
  checkvessels: boolean = false;
  ShipSpareAssemblyId: any;
  Id: any;
  VesselId: any;
  storeGroups: any;
  positions: any;
  SpareCritical: boolean = false;
  IsOwnerEssential: boolean = false;
  SpareHazardous: boolean = false;
  FilterToggle: string = '9';
  FilterToggleStore: string = '9';
  selection: any[] = [];
  total: any;
  StoreCritical: boolean = false;
  RobFilter: boolean = false;
  prevROB: any;
  shipComponents: any;
  selectedIndex: any;
  priorities: any;
  // testing datasocurce
  useDataSource1 = true;
  activeAssembly: any;
  vesselDepartments: any;
  EditClick: boolean = false;
  activeGroup: any;
  isStore: boolean;
  targetLoc: string;
  rights: RightsModel;
  authStatusService: any;
  userId: any;
  vesselName: string;
  location: any;
  locationId: any;
  GroupId: any;
  ComponentType: any;
  componentSpareTotal: number = 0;
  type: any;
  aaaNewROB: any;
  aaaAddTCart: any;
  cartDataSource: any[] = [];
  selectedCartItem: any[] = [];
  totaldiff: number = 0;
  ShipSpareId: any;
  rowsCompnentsLinkSpare: number = 200;
  dropType: any;
  spareAssembliesDrop: any;
  locationType: any;
  categories: any;
  SearchPagination: boolean = false;
  pageTotalSideSearch: any;
  SearchPaginationStore: boolean = false;
  seletedvesselidexcel: any;
  CriticalSparevesselname: any;
  shipId: any;
  purchaseUrl: string;
  Location: any;
  DepartmentId: any;
  roleId: any;
  AddToCartDatasource: any[] = [];
  isSearchFilter: boolean = false;
  isKeywordSearch: boolean = false;
  multiVesselError: any;
  keyword: any;
  sideSpareSearch: boolean = false;
  sideStoreSearch: boolean = false;
  toggleDataSource() {
    this.useDataSource1 = !this.useDataSource1;
  }
  displayedJobColumns: string[] = [
    'jobName',
    'jobCode',
    'jobType',
    'Category',
    'Category',
  ];
  public dataLocationTree: any;
  public dataSourceGroupTree: any;
  isChecked: boolean = false;
  public dataSourceTree: any;
  ShipId: any;
  ComponentId: any;
  componentForm: FormGroup;
  linkedJob: any;
  linkedSpare: any;
  footPrint: any;
  activeNode: any;
  requisitionCarts: any[];
  hasChild = (_: number, node: ExampleGroupFlatNode) => node.expandable;
  pageNumberSpare: number = 0;
  selectedShipIds: any[];
  rowsSpare: number = 200;
  pageNumberStore: number = 0;
  pageNumberStoreKey: number = 0;

  searchFormViewCart: FormGroup;
  currentPageVC: number = 0; // The current page for pagination
  pageSizeVC: number = 200; // Items per page
  totalRecords: number = 0;
  cartItemModal: boolean = false;
  addRequisitionModal: boolean = false;
  projectNameAndcode: any[];
  projectNameCodeId: string | null = null;
  workflow: number;
  orderTypeId: number;
  anyErrorMsg: string = '';
  private apiCalled = false;
  matchingAccountCodes: string[] = [];
  cartHeaderName: string = '';
  addToCartModalDialog: boolean = false;
  cartItemSelected: any;
  pageSizeOptions: number[] = [20, 50, 100];
  cartCurrentPage: number = 1;
  cartPageSize: number = 20;
  totalCartRecords: number = 0;
  cartPageTotal: number = 0;
  fullData: any[] = [];
  filteredCartData: any[] = [];

  selectionComponent: any[];
  loading: boolean;
  isAddReqButton: boolean = false;

  constructor(
    private fb: FormBuilder,
    private exportExcelService: ExportExcelService,
    private reqService: RequisitionService,
    private swal: SwalToastService,
    private route: ActivatedRoute,
    private router: Router,
    private cd: ChangeDetectorRef,
    private activeRoute: RouteService,
    private pmsHierarchy: PMSHierarchyCentralService,
    private userManagementService: UserManagementService,
    private unitmasterService: UnitmasterService,
    private typemasterService: TypemasterService,
    private purService: PurchaseMasterService,
    private vesselManagementService: VesselManagementService,
    private pmsGroupService: PmsgroupService,
    private loader: NgxUiLoaderService,
    private vesselLevelService: VesselLevelService,
  ) { }

  ngOnInit(): void {
    $('#maintenanceForecast').removeClass('active');
    this.targetLoc = environment.location;
    if (this.targetLoc === 'Office') {
      this.purchaseUrl = environment.purl;
    } else {
      this.purchaseUrl = environment.purl;
    }
    this.userId = localStorage.getItem(Keys.userId);
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp(
        'Your session has expired. please log in again to continue',
      );
      this.router.navigateByUrl('/login');
    }

    if (environment.location == 'Vessel')
      this.vesselName = environment.vesselname;

    this.workflow = environment.workflow;

    this.selectedIndex = -1;
    this.ShipSpareAssemblyId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);

    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.pageSize],
      status: ['0'],
      vesselId: ['0'],
      type: [''],
      keyword: [''],
      shipId: [''],
      spareId: [''],
      componentId: ['0'],
      locationId: [''],
      groupId: [''],
      excel: [''],
    });
    this.SpareSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.pageSize],
      status: ['0'],
      vesselId: ['0'],
      type: [''],
      keyword: [''],
      shipId: [''],
      spareId: ['0'],
      componentId: ['0'],
      locationId: ['0'],
      excel: [''],
    });
    this.ComponentSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.pageSize],
      status: ['0'],
      vesselId: ['0'],
      type: [''],
      keyword: [''],
      shipId: [''],
      componentId: ['0'],
      excel: [''],
    });
    this.LocationSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.pageSize],
      status: ['0'],
      vesselId: ['0'],
      type: [''],
      keyword: [''],
      shipId: [''],
      locationId: [''],
      excel: [''],
    });
    this.SpareSideSearchForm = this.fb.group({
      vesselId: [localStorage.getItem('searchVessel')],
      filterType: [''],
      inventoryCode: [''],
      inventoryName: [''],
      partNumber: [''],
      shipSpareAssemblyId: [''],
      priorityId: [''],
      categoryId: [''],
      positionId: [''],
      shipComponentId: [''],
      critical: [''],
      hazardous: [''],
      pageNumber: [''],
      excel: [''],
      pageSize: [this.pageSize],
      robFilter: [],
      isOwnerEssential: [],
    });
    this.StoreSideSearchForm = this.fb.group({
      vesselId: [localStorage.getItem('searchVessel')],
      filterType: [''],
      partNo: [''],
      inventoryName: [''],
      inventoryTypeId: [''],
      groupId: [''],
      critical: [''],
      pageNumber: [''],
      pageSize: [this.pageSize],
    });
    this.StoreSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.pageSize],
      status: ['0'],
      vesselId: ['0'],
      type: [''],
      keyword: [''],
      shipId: [''],
      groupId: [''],
      excel: [''],
    });
    this.RequisitionForm = this.fb.group({
      requisitionCartId: ['0'],
      vesselId: ['0'],
      requiredQuantity: [''],
    });
    this.EditClick = false;
    // this.StockReconciliation = this.fb.group({
    //   pageNumber: [''],
    //   pageSize: [this.pageSize],
    //   status: ['0'],
    //   vesselId: ['0'],
    //   componentId: ['0'],
    //   type: [''],
    //   keyword: [''],
    // });
    this.searchFormViewCart = this.fb.group({
      shipId: [''],
      roleId: [''],
      type: [''],
      pageNumber: [''],
      pageSize: [''],
      keyword: [''],
    });

    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
    }
    this.loadRights();
    this.checkvessel();
    this.loadVessels();
    this.loadDepartment();
    this.viewDivs('hierarchy');
    this.subscribeToVesselChange();
    this.loadPosition();
    this.loadShipComponent();
    this.loadInventoryType();
    this.loadGroupData();
    this.loadUserRoleMap();
    // this.loadRequisitionCarts();
  }
  get rfm() {
    return this.RequisitionForm.controls;
  }
  get sfm() {
    return this.searchForm.controls;
  }
  get ssfm() {
    return this.SpareSearchForm.controls;
  }
  get sssfm() {
    return this.SpareSideSearchForm.controls;
  }
  get storesfm() {
    return this.StoreSideSearchForm.controls;
  }
  get csfm() {
    return this.ComponentSearchForm.controls;
  }
  get lsfm() {
    return this.LocationSearchForm.controls;
  }
  get stfm() {
    return this.StoreSearchForm.controls;
  }
  get sfvc() {
    return this.searchFormViewCart.controls;
  }

  ngAfterViewInit() {
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(this.VesselId);
      this.searchForm.controls.vesselId.disable();
    } else if (localStorage.getItem('searchVessel')) {
      this.VesselId = localStorage.getItem('searchVessel');
      this.searchForm.controls.vesselId.setValue(this.VesselId);
    } else this.VesselId = null;
  }

  loadUserRoleMap() {
    this.roleId = '';
    const site = this.targetLoc === 'Office' ? 'Shore' : 'Ship';
    this.vesselLevelService.getUserRoleMap(site).subscribe({
      next: (res) => {
        const userIdNum = parseInt(this.userId);
        const user = res.find((i) => i.userId === userIdNum);
        if (user) {
          this.roleId = user.roleId;
          this.isAddReqButton = true;
        } else {
          this.isAddReqButton = false;
        }
      },
      error: (err) => {
        this.swal.error(err);
      },
    });
  }

  loadRights() {
    this.userManagementService
      .checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.InventoryExplorer)
      .subscribe(
        (response) => {
          if (response.status) {
            this.rights = response.data;
          } else {
            this.rights = new RightsModel();
            this.rights.addRight =
              this.rights.ammendRight =
              this.rights.deleteRight =
              this.rights.importRight =
              this.rights.viewRight =
              false;
          }
          if (!this.rights.viewRight) {
            alert('you have no view right');
            this.router.navigate(['welcome']);
          }
        },
        (error) => {
          console.log(error);
        },
      );
  }

  loadVessels() {
    this.vesselManagementService.getVessels(0).subscribe(
      (response) => {
        if (response.status) {
          this.vessels = response.data;
        } else {
          this.vessels = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }

  checkvessel() {
    if (this.sfm.vesselId.value == 0) {
      this.checkvessels = true;
    }

    if (this.sfm.vesselId.value != 0) {
      this.checkvessels = false;
    }
  }

  loadTemplateTree() {
    const vesselIds = this.VesselId;
    this.ComponentPageTotal = 0;
    this.loader.start();
    this.pmsHierarchy.getTemplateTreeBySPCentral(vesselIds).subscribe({
      next: (data: TemplateTree[]) => {
        // this.loadComponenthierarchy(data[0]["groupId"],'group');
        this.dataSourceTree = this.transformData(data);
        this.loader.stop();
      },
      error: (err) => {
        console.log(err);
        this.loader.stop();
      },
    });
  }

  nodeExpand(event: any) {
    if (!event.node.children) {
      setTimeout(() => {
        event.node.children = [];
        for (let i = 0; i < 3; i++) {
          event.node.children.push({
            key: event.node.key + '-' + i,
            label: 'Node ' + event.node.key + '-' + i,
            leaf: false,
          });
        }
        this.cd.markForCheck();
      }, 500);
    }
  }

  transformData(data: TemplateTree[]): TreeNode[] {
    // Your transformation logic here
    return data.map((node) => {
      const treeNode: TreeNode = {
        label: node.groupName,
        data: {
          groupId: node.groupId,
          type: node.type,
          groupName: node.groupName,
          impaCode: node.impaCode,
          subGroup: node.subGroup,
        },
      };
      if (node.subGroup) {
        // Handle both object and array cases for subGroup
        if (
          typeof node.subGroup === 'object' &&
          !Array.isArray(node.subGroup)
        ) {
          treeNode.children = this.transformData(Object.values(node.subGroup));
        } else {
          treeNode.children = this.transformData(node.subGroup);
        }
      }
      return treeNode;
    });
  }

  loadGroupTree() {
    this.ComponentPageTotal = 0;
    this.loader.start();
    this.pmsHierarchy.getGroupTreeBySP().subscribe({
      next: (data: TemplateTree[]) => {
        // this.loadComponenthierarchy(data[0]["groupId"],'group');
        this.dataSourceGroupTree = this.transformData(data);
        this.loader.stop();
      },
      error: (err) => {
        console.log(err);
        this.loader.stop();
      },
    });
  }

  filteredDataSpareAssembly(shipId) {
    this.VesselId = localStorage.getItem('searchVessel');
    this.page = 1;
    this.spareCurrentPage = 0;
    this.loadSpareAssemblies(this.VesselId);
  }

  filteredData() {
    this.VesselId = this.sfm.vesselId.value;
    this.page = 1;
    this.currentPage = 0;
    this.loadlistAssemblies(this.VesselId, this.activeAssembly);
    //   // this.loadComponenthierarchy(0, this.searchForm.controls.type.value);
  }

  pageChangedKeyword(event: any, type, shipId) {
    if (event == undefined) {
    } else {
      this.VesselId = shipId;
      if (type == 'Spare' && this.sfm.keyword.value != '') {
        this.rowsKey = event.rows;
        this.currentAassembSearchPage = event.page;
        this.loadlistAssembliesByKeyword(this.VesselId);
      }
      if (type == 'Component' && this.sfm.keyword.value != '') {
        this.pageSizeCompKey = event.rows;
        this.currentCompSearchPage = event.page;
        this.loadlistAssembliesByKeyword(this.VesselId);
      }
      if (type == 'Location' && this.sfm.keyword.value != '') {
        this.currentLocationPageKey = event.page;
        this.pageSizeLocationKey = event.rows;
        this.loadlistAssembliesByKeyword(this.VesselId);
      }
    }
  }

  //#region Search Filtration...
  clearSearchInput(type) {
    this.ssfm.keyword.setValue('');
    this.sfm.keyword.setValue('');
    this.pageTotal = 0;
    this.ComponentPageTotal = 0;
    this.LocationPageTotal = 0;
    this.dataSource = [];
    if (this.dropType === 'Spare') {
      this.loadlistAssemblies(this.VesselId, this.activeAssembly);
    } else if (this.dropType === 'Component') {
      this.loadComponenthierarchy(this.ComponentId, 'group');
    } else if (this.dropType === 'Location') {
      this.GetPositionLinking(
        this.location,
        this.VesselId,
        this.locationId,
        'Child',
      );
    } else if (this.dropType === 'Store') {
      if (this.GroupId > 0) {
        this.loadStores(this.VesselId, this.GroupId);
      } else {
        this.pageStoreTotal = 0;
        this.dataSourceStore = [];
      }
    }
  }

  applyFilter(query: string) {
    this.isKeywordSearch = true;
    if (this.SearchPagination) {
      this.SearchReset();
    }
    if (this.SearchPagination) {
      this.StoreSearchReset();
    }
    this.page = 1;
    this.currentPage = 0;
    this.ssfm.keyword.setValue(query);
    switch (this.dropType) {
      case 'Spare':
        if (this.dropType == 'Spare' && this.activeAssembly) {
          this.pageTotal = 0;
          this.dataSource = [];
          this.loadlistAssemblies(this.VesselId, this.activeAssembly);
        } else {
          if (query !== '') this.loadlistAssembliesByKeyword(this.VesselId);
          else {
            this.pageTotal = 0;
            this.dataSource = [];
          }
        }
        break;
      case 'Component':
        if (this.dropType == 'Component' && this.ComponentId) {
          this.pageTotal = 0;
          this.dataSource = [];
          this.loadComponenthierarchy(this.ComponentId, this.ComponentType);
        } else {
          if (query !== '') this.loadlistAssembliesByKeyword(this.VesselId);
          else {
            this.pageTotal = 0;
            this.dataSource = [];
          }
        }
        break;
      case 'Store':
        if (this.dropType == 'Store' && this.GroupId) {
          this.pageStoreTotal = 0;
          this.dataSourceStore = [];
          this.loadStores(this.VesselId, this.GroupId);
        } else {
          if (query !== '') this.loadStores(this.VesselId, 0);
          else {
            this.pageStoreTotal = 0;
            this.dataSourceStore = [];
          }
        }
        break;
      case 'Location':
        if (this.dropType == 'Location' && this.locationId) {
          this.pageTotal = 0;
          this.dataSource = [];
          this.GetPositionLinking(
            this.location,
            this.VesselId,
            this.locationId,
            '',
          );
        } else {
          if (query !== '') this.loadlistAssembliesByKeyword(this.VesselId);
          else {
            this.pageTotal = 0;
            this.dataSource = [];
          }
        }
        break;
      default:
        this.swal.error('Invalid type selected.');
        break;
    }
  }

  pageChanged(event: any, type, shipId) {
    if (!event) return;

    if (this.SearchPagination) {
      this.currentPageS = event.page;
      this.pageSizeS = event.rows;
      this.SearchSubmit();
    } else {
      this.type = type;
      this.VesselId = shipId;
      this.rows = event.rows;
      this.currentCompPage = event.page;
      const hasKeyword = this.ssfm.keyword.value?.trim() !== '';

      switch (type) {
        case 'Spare':
          hasKeyword
            ? this.loadlistAssembliesByKeyword(this.VesselId)
            : this.loadlistAssemblies(this.VesselId, this.activeAssembly);
          break;

        case 'Component':
          hasKeyword
            ? this.loadlistAssembliesByKeyword(this.VesselId)
            : this.loadComponenthierarchy(this.ComponentId, this.ComponentType);
          break;

        case 'Location':
          hasKeyword
            ? this.loadlistAssembliesByKeyword(this.VesselId)
            : this.GetPositionLinking(
              this.location,
              this.VesselId,
              this.locationId,
              '',
            );
          break;

        default:
          console.warn('Unknown page type:', type);
          break;
      }
    }
  }
  loadlistAssembliesByKeyword(shipId: any) {
    this.selection = [];

    // Common setup

    this.ssfm.pageNumber.setValue(this.currentCompPage);
    this.ssfm.pageSize.setValue(this.pageSize);
    this.ssfm.shipId.setValue(shipId);
    this.ssfm.excel.setValue('False');
    // Type-specific setup
    switch (this.dropType) {
      case 'Spare':
        this.viewDivs('hierarchy');
        this.pageTotal = 0;
        break;

      case 'Component':
        this.ComponentPageTotal = 0;
        this.isStore = false;
        break;

      case 'Location':
        this.viewDivs('hierarchy');
        break;

      default:
        console.warn('Unknown dropType:', this.dropType);
        return;
    }
    this.loader.start();
    // API call and response handling
    this.vesselLevelService
      .GetspareassemblylistByKeyword(this.SpareSearchForm.getRawValue())
      .subscribe({
        next: (response) => {
          this.loader.stop();
          if (response.status) {
            this.dataSource = response.data;
            this.pageTotal = response.total;
          } else {
            this.dataSource = [];
            this.pageTotal = 0;
            this.loader.stop();
          }
        },
        error: (error) => {
          console.error(error);
          this.loader.stop();
        },
      });
  }

  //Load Assembly related Spares
  loadlistAssemblies(shipId: any, spareId: any) {
    this.pageTotal = 0;
    this.pageTotalSideSearch = 0;
    if (this.SearchPagination) {
      this.SearchReset();
    }
    if (this.SearchPagination) {
      this.StoreSearchReset();
    }
    this.viewDivs('hierarchy');
    this.activeAssembly = spareId;
    this.ssfm.pageNumber.setValue(this.currentAassembPage);
    this.ssfm.pageSize.setValue(this.rows);
    // this.ssfm.shipId.setValue(shipId);
    this.ssfm.spareId.setValue(spareId);
    this.ssfm.excel.setValue('False');
    this.loader.start();
    this.vesselLevelService
      .Getspareassemblylist(this.SpareSearchForm.getRawValue())
      .subscribe({
        next: (response) => {
          this.loader.stop();
          if (response.status) {
            this.dataSource = response.data;
            this.pageTotal = response.total;
          } else {
            this.dataSource = [];
            this.pageTotal = 0;
            this.loader.stop();
          }
        },
        error: (error) => {
          console.log(error);
          this.loader.stop();
        },
      });
  }
  //#endregion

  //#region Load Component Hierarchy
  loadComponenthierarchy(id, type) {
    this.selection = [];
    this.isStore = false;
    if (this.SearchPagination) {
      this.SearchReset();
    }
    if (this.SearchPagination) {
      this.StoreSearchReset();
    }
    this.viewDivs('hierarchy');
    this.ssfm.componentId.setValue(id);
    this.ComponentId = id;
    this.ssfm.type.setValue(type);
    this.ComponentType = type;
    this.ssfm.pageNumber.setValue(this.currentCompPage);
    this.ssfm.pageSize.setValue(this.pageSizeComp);
    this.ssfm.vesselId.setValue(this.VesselId);

    // if (this.ssfm.vesselId.value == undefined) {
    //   this.ssfm.vesselId.setValue(0);
    // }
    this.ssfm.excel.setValue('False');
    this.loader.start();
    this.vesselLevelService
      .GetInventoryexploreHierarchy(this.SpareSearchForm.value)
      .subscribe({
        next: (response) => {
          if (response.status) {
            // Remove duplicates based on inventoryName
            this.dataSource = response.data;
            //  console.log(response.total)

            // const uniqueData: any[] = [];
            // (allData as any[]).forEach((item: any) => {
            //   const exists = uniqueData.some((x: any) =>
            //     x.inventoryName === item.inventoryName && x.partNo === item.partNo
            //   );

            //   if (!exists) {
            //     uniqueData.push(item);
            //   }
            // });
            // this.dataSource = uniqueData;

            //   this.dataSource = allData.filter((item, index, self) =>index === self.findIndex((t) =>
            // t.inventoryName === item.inventoryName && t.partNo === item.partNo));

            //  this.dataSource = response.data;

            this.pageTotal = response.total;
            // this.dataSource.paginator = this.mainDirect;
          } else {
            this.dataSource = [];
            this.pageTotal = 0;
          }
          this.loader.stop();
        },

        error: (error) => {
          console.log(error);
          this.loader.stop();
        },
      });
  }
  //#endregion

  //Load positions related Spares
  GetPositionLinking(location, shipId, id, type) {
    this.location = location;
    // this.VesselId = localStorage.getItem('searchVessel');
    this.locationId = id;
    this.locationType = type;

    if (location == 'Work') {
      this.isStore = false;
      this.lsfm.type.setValue(false);
    } else {
      this.isStore = true;
      this.lsfm.type.setValue(true);
    }

    if (this.SearchPagination) {
      this.SearchReset();
    }

    if (this.SearchPagination) {
      this.StoreSearchReset();
    }

    this.viewDivs('hierarchy');

    this.ssfm.pageNumber.setValue(this.currentCompPage);
    this.ssfm.pageSize.setValue(this.pageSize);
    this.ssfm.shipId.setValue(this.VesselId);
    this.ssfm.locationId.setValue(id);
    this.ssfm.excel.setValue('False');

    // 🔴 START LOADER
    this.loader.start();

    this.vesselLevelService
      .getItemsByLocation(this.SpareSearchForm.value)
      .pipe(finalize(() => this.loader.stop())) // ✅ BEST PRACTICE
      .subscribe({
        next: (response) => {
          if (response.status) {
            this.dataSource = response.data;
            this.pageTotal = response.total;
          } else {
            this.dataSource = [];
            this.pageTotal = 0;
          }
        },
        error: (error) => {
          console.log(error);
        },
      });
  }
  //#endregion

  //#region Load Store Items
  loadStores(shipId: any, groupId: any) {
    this.pageStoreTotal = 0;
    this.pageStoreTotalSideSearch = 0;

    if (this.SearchPagination) {
      this.SearchReset();
    }

    if (this.SearchPagination) {
      this.StoreSearchReset();
    }

    this.selection = [];
    this.isStore = true;
    this.viewDivs('hierarchy');

    // this.VesselId = shipId;
    this.activeGroup = groupId;
    this.GroupId = groupId;

    this.page = 1;
    this.currentPage = 0;

    this.stfm.pageNumber.setValue(this.pageNumberStore);
    this.stfm.pageSize.setValue(this.pageSizeStore);
    this.stfm.shipId.setValue(this.VesselId);
    this.stfm.groupId.setValue(groupId);
    this.stfm.keyword.setValue(this.ssfm.keyword.value);
    this.stfm.excel.setValue('False');

    // 🔴 START LOADER
    this.loader.start();

    this.vesselLevelService
      .getStoresByKeyword(this.StoreSearchForm.value)
      .subscribe({
        next: (response) => {
          // 🟢 STOP LOADER
          this.loader.stop();

          if (response.status) {
            this.dataSourceStore = response.data;
            this.pageStoreTotal = response.total;
          } else {
            this.dataSourceStore = [];
            this.pageStoreTotal = 0;
            this.loader.stop(); // (optional duplicate)
          }
        },
        error: (error) => {
          console.log(error);

          // 🟢 STOP LOADER ON ERROR
          this.loader.stop();
        },
      });
  }

  //#endregion

  loadSearchHierarchy(type: any) {
    if (type == 'Spare') {
      $('#viewByDrop').val('Spare').prop('selected', true);
      this.LoadHierarchy('Spare');
    }
    if (type == 'Store') {
      $('#viewByDrop').val('Store').prop('selected', true);
      this.LoadHierarchy('Store');
    }
  }

  LoadHierarchy(type: any) {
    this.dataSource = [];
    this.dataSourceStore = [];
    this.dropType = type;
    this.pageTotal = 0;
    if (this.SearchPagination) this.SearchReset();
    this.activeAssembly = this.ComponentId = this.locationId = this.GroupId = 0;
    this.ssfm.keyword.setValue('');

    //this.selection=[];
    // this.VesselId = shipId;
    // this.pageTotal = 0;
    if (this.VesselId <= 0) {
      this.swal.error('Please select vessel.');
    } else if (type <= 0) {
    } else {
      this.dataSourceTree = [];
      this.spareAssemblies = [];
      switch (type) {
        case 'Spare':
          this.activeRoute.getVessel().subscribe((vesselId) => {
            if (vesselId) {
              this.VesselId = vesselId;
              this.searchForm.controls.vesselId.setValue(vesselId);
              this.loadSpareAssemblies(this.VesselId);
              this.viewDivs('hierarchy');
            }
          });
          break;
        // if (this.VesselId > 0 ) {
        //   this.type = 'Spare';
        //   this.loadSpareAssemblies(this.VesselId);
        //   this.viewDivs('hierarchy');
        //   break;
        // }
        // else
        //   this.swal.error("Select Ship");
        // break;
        case 'Component':
          this.activeRoute.getVessel().subscribe((vesselId) => {
            if (vesselId) {
              this.VesselId = vesselId;
              this.searchForm.controls.vesselId.setValue(vesselId);
              this.viewDivs('hierarchy');
              this.loadTemplateTree();
            }
          });
          break;

        // if (this.VesselId > 0) {
        //   this.viewDivs('hierarchy');
        //   this.loadTemplateTree();
        //   break;
        // }
        // else
        //   this.swal.error("Select Ship");
        // break;
        case 'Store':
          // if (this.VesselId > 0) {
          //   this.type = 'Store';
          //   this.viewDivs('hierarchy');
          //   // this.loadStoreGroups(shipId);
          //   this.loadGroupTree();
          //   break;
          // }
          // else
          //   this.swal.error("Select Ship");
          this.activeRoute.getVessel().subscribe((vesselId) => {
            if (vesselId) {
              this.VesselId = vesselId;
              // this.searchForm.controls.vesselId.setValue(vesselId);
              this.type = 'Store';
              this.loadGroupTree();
              this.viewDivs('hierarchy');
            }
          });
          break;
        case 'Location':
          // if (this.VesselId > 0) {
          //   this.viewDivs('hierarchy');
          //   break;
          // }
          // else
          //   this.swal.error("Select Ship");
          this.activeRoute.getVessel().subscribe((vesselId) => {
            if (vesselId) {
              this.VesselId = vesselId;
              // this.searchForm.controls.vesselId.setValue(vesselId);
              this.viewDivs('hierarchy');
            }
          });
          break;

        default:
          // Handle other cases or do nothing
          break;
      }
    }
  }

  //Load Assemblies
  loadSpareAssemblies(shipId: number) {
    this.spareAssemblypageTotal = 0;
    if (this.SearchPaginationStore) this.StoreSearchReset();
    if (this.SpareSearchForm)
      if (localStorage.getItem('searchVessel')) {
        // this.ShipId = shipId;
        this.sfm.vesselId.setValue(localStorage.getItem('searchVessel'));
      }
    this.sfm.pageNumber.setValue(this.spareCurrentPage);
    this.sfm.pageSize.setValue(this.pageSize);
    this.selection = [];
    this.isStore = false;
    this.vesselLevelService
      .SpareAssemblyExplorer(this.searchForm.value)
      .subscribe((response) => {
        // console.log(response.data.result)
        this.spareAssemblies = response.data;
        this.spareAssemblypageTotal = response.total;
        // this.spareAssemblies.paginator = this.assemblyDirect;
      });
  }
  onPageChange(event: any) {
    if (event == undefined) {
    } else {
      this.spareCurrentPage = event.page;
      this.pageSize = event.rows;
      this.loadSpareAssemblies(this.VesselId);
    }
  }
  loadStoreGroups(shipId) {
    this.VesselId = shipId;
    this.pageStoreTotal = 0;
    this.sfm.pageNumber.setValue(this.storeCurrentPage);
    this.sfm.pageSize.setValue(this.pageSize);
    this.sfm.shipId.setValue(shipId);

    this.pmsGroupService
      .GetStoreLinkedGroups(this.searchForm.value)
      .subscribe((response) => {
        this.storeLinkedDataSource = response.data;
        this.storePageTotal = response.total;
      });
  }
  filteredDataStoreGroups(shipId) {
    this.VesselId = shipId;
    this.page = 1;
    this.storeCurrentPage = 0;
    this.loadStoreGroups(shipId);
  }

  RequisitionPage() {
    this.router.navigateByUrl('/pmsOverview/Requisition');
  }
  onPageChangeStore(event: any, shipId) {
    this.VesselId = shipId;
    if (this.SearchPaginationStore) {
      this.currentPageStore = event.page;
      this.pageSizeStores = event.rows;
      this.SearchStoreSubmit();
    } else {
      if (event == undefined) {
      } else {
        this.pageSizeStore = event.rows;
        this.pageNumberStore = event.page;
        this.loadStores(this.VesselId, this.GroupId);
      }
    }
  }
  //Load Assembly  related Spares
  applyFilterComp(shipId) {
    this.page = 1;
    this.currentPage = 0;
    this.VesselId = shipId;

    if (
      (this.dropType == 'Component' && this.sfm.keyword.value == null) ||
      this.sfm.keyword.value == ''
    ) {
      this.ComponentPageTotal = 0;
      this.dataSource = [];
    } else this.loadlistAssembliesByKeyword(this.VesselId);
  }

  applyFilterLocations(shipId) {
    this.page = 1;
    this.currentPage = 0;
    this.VesselId = shipId;

    if (
      (this.dropType == 'Location' && this.sfm.keyword.value == null) ||
      this.sfm.keyword.value == ''
    ) {
      this.LocationPageTotal = 0;
      this.dataSource = [];
    } else this.loadlistAssembliesByKeyword(this.VesselId);
    // this.GetPositionLinking(this.location,this.VesselId,this.locationId,this.locationType);
  }
  clearSearchInputStore() {
    this.ssfm.keyword.setValue('');
    this.sfm.keyword.setValue('');
    this.pageTotal = 0;
    this.pageStoreTotal = 0;
    this.dataSourceStore = [];
  }

  applyFilterLocation(shipId) {
    this.page = 1;
    this.currentPage = 0;
    this.VesselId = shipId;
    this.GetPositionLinking(this.location, this.VesselId, this.locationId, '');
  }
  applyFilterComponent(shipId) {
    // this.page = 1; this.currentPage = 0;
    //this.loadComponenthierarchy(this.ComponentId,this.ComponentType)
    this.loadlistAssembliesByKeyword(this.VesselId);
  }
  //Show Hide Divs On Click

  ViewDivsStock(type, shipSpareId) {
    this.selectedIndex = shipSpareId;
    this.vesselLevelService
      .getStockReconciliation(type, shipSpareId)
      .subscribe((response) => {
        this.dataSourceStockReconciliation = response.data;
      });

    $('#div3').removeClass('d-none');
  }
  closeModal() {
    $('#div3').removeClass('d-none');
    $('#div3').addClass('d-none');
  }
  viewDivs(type) {
    this.selectedIndex = -1;
    if (type == 'assembly') {
      $('#div3').removeClass('d-none');
      $('#div3').addClass('d-none');
    }
    if (type == 'hierarchy') {
      $('#div3').removeClass('d-none');
      $('#div3').addClass('d-none');
    }
    if (type == 'stock') {
      $('#div3').removeClass('d-none');
      $('#div3').addClass('col-lg-5');
    }
  }
  //#region Location Tree
  // define method
  loadLocationTree(shipId, location, departmentId) {
    this.ShipId = shipId;
    this.Location = location;
    this.DepartmentId = departmentId;
    this.selection = [];
    this.isStore = false;
    // this.locationGroupId = null;
    // this.dataSource.data = [];
    // this.dataSourceChild.data = [];
    // this.dataSourcePos.data = [];
    // this.dataSpareSource.data = [];
    // this.dataSourceTree = [];
    // if (shipId <= 0) this.swal.info('Select vessel.')
    // else {
    this.vesselLevelService
      .getLocationTree(this.VesselId, 'Vessel', location, departmentId)
      .subscribe((data: LocationTree[]) => {
        this.dataLocationTree = this.transformLocationData(data);
        this.loader.stop();
      });
    // }
  }
  transformLocationData(data: LocationTree[]): TreeNode[] {
    // Your transformation logic here
    return data.map((node) => {
      const treeNode: TreeNode = {
        label: node.group,
        data: {
          locationGroupId: node.locationGroupId,
          department: node.department,
          site: node.site,
          group: node.group,
          subGroup: node.subGroup,
        },
      };
      if (node.subGroup) {
        // Handle both object and array cases for subGroup
        if (
          typeof node.subGroup === 'object' &&
          !Array.isArray(node.subGroup)
        ) {
          treeNode.children = this.transformLocationData(
            Object.values(node.subGroup),
          );
        } else {
          treeNode.children = this.transformLocationData(node.subGroup);
        }
      }
      return treeNode;
    });
  }

  onPageChangeCompnentsLinkSpare(event: any) {
    if (event == undefined) {
    } else {
      this.rowsCompnentsLinkSpare = event.rows;
      this.pageNumberCompnentsLinkSpare = event.page;
      this.getCompnentsLinkSpare(this.ShipSpareId, '');
    }
  }

  loadComponentData(event: any, inventoryName: any) {
    this.loading = true;
    let pageNumber = event.first / event.rows + 1;
    let pageSize = event.rows;

    this.vesselLevelService
      .GetComponentBySpareId1(
        this.ShipSpareId,
        pageNumber,
        pageSize,
        inventoryName,
        this.VesselId,
      )
      .subscribe(
        (response: any) => {
          this.dataComponentSpareSource = response.data;

          this.componentSpareTotal = response.total;
          $('#openModalCompnentsLinkSpare').modal('show');
          this.loading = false;
        },
        (error) => {
          console.log(error);
          this.loading = false;
        },
      );
  }

  getCompnentsLinkSpare(shipSpareId, inventoryName) {
    this.ShipSpareId = shipSpareId;
    const defaultEvent = { first: 0, rows: 200 };
    this.loadComponentData(defaultEvent, inventoryName);
    $('#openModalCompnentsLinkSpare').modal('show');
  }

  //OLD Code 04.09.2025

  // getCompnentsLinkSpare(shipSpareId) {
  //   this.ShipSpareId = shipSpareId;
  //   this.selectionComponent = [];
  //   this.shipmasterService.GetComponentBySpareId(shipSpareId)
  //     .subscribe((response) => {
  //       this.dataComponentSpareSource = response.data;
  //       this.componentSpareTotal = response.total;
  //       $("#openModalCompnentsLinkSpare").modal('show');

  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }

  closeModalCompnentsLinkSpare() {
    $('#openModalCompnentsLinkSpare').modal('hide');
  }

  ClickOnStockReconciliation() {
    if (this.isStore == false) {
      if (this.selection.length == null || this.selection.length == 0) {
        this.swal.info('Select at least one row');

        $('#addStockReconciliationModal').modal('hide');
        return;
      } else {
        $('#addStockReconciliationModal').modal('show');
        this.dataStockReconciliation = this.selection;
      }
    } else {
      if (this.selection.length == null || this.selection.length == 0) {
        this.swal.info('Select at least one row');
        $('#addStoreReconciliation').modal('hide');
        return;
      } else {
        $('#addStoreReconciliation').modal('show');
        if (this.type == 'Store') {
          this.dataStoreReconciliation = this.selection;
        }
        // this.dataStoreReconciliation = this.selection;
      }
    }
  }

  loadRequisitionCarts() {
    this.vesselLevelService
      .getRequisitionCarts(0, localStorage.getItem('searchVessel'))
      .subscribe(
        (response) => {
          if (response.status) {
            this.requisitionCarts = response.data;
          } else {
            this.requisitionCarts = [];
          }
        },
        (error) => {
          console.log(error);
        },
      );
  }

  SubmitStockReconciliation(VesselId) {
    var flag;
    let stockJson: any[] = [];
    this.aaaNewROB = $('.aaaNewROB').val();
    if (this.isStore == false) {
      $('#tblStockReconciliation tr').each(function () {
        var shipSpareId = $(this).find('label:first').attr('id');
        if (shipSpareId > 0) {
          if ($('#NewROB' + shipSpareId).val() == '') {
            flag = 'NewROB Missing';
            return;
          } else {
            stockJson.push({
              shipSpareId: shipSpareId,
              vesselId: VesselId,
              newRob: $('#NewROB' + shipSpareId).val(),
              robReason: 'Reconciliation',
              createdBy: localStorage.getItem(Keys.userId),
            });
          }
        }
      });
    } else {
      $('#tblStoreReconciliation tr').each(function () {
        var shipSpareId = $(this).find('label:first').attr('id');
        if (shipSpareId > 0) {
          if ($('#NewROB' + shipSpareId).val() == '') {
            flag = 'NewROB Missing';
            return;
          } else {
            stockJson.push({
              shipSpareId: shipSpareId,
              vesselId: VesselId,
              newRob: $('#NewROB' + shipSpareId).val(),
              robReason: 'Reconciliation',
              createdBy: localStorage.getItem(Keys.userId),
            });
          }
        }
      });
    }

    if (flag == 'NewROB Missing') {
      this.swal.error('New ROB is missing. Please enter New ROB');
      flag = '';
    } else {
      if (this.aaaNewROB < 0) {
        this.swal.error('Please enter valid ROB.');
        return;
      }
      const formData = new FormData();
      formData.append('data', JSON.stringify(stockJson));
      this.vesselLevelService
        .StockReconciliation(this.isStore, formData)
        .subscribe((data) => {
          if (data.message) {
            this.swal.success('Stock Reconciliation update successfully.');
            this.selection = [];
            this.CloseStockReconciliationModal();
          }
        });
    }
  }

  CloseStockReconciliationModal() {
    this.selection = [];
    if (this.isStore) $('#addStoreReconciliation').modal('hide');
    else $('#addStockReconciliationModal').modal('hide');
  }
  loadDepartment() {
    this.userManagementService.getDepartment(0).subscribe(
      (response) => {
        if (response.status) {
          this.vesselDepartments = response.data.filter(
            (x) => x.siteDepartment == 'Vessel',
          );
        } else {
          this.vesselDepartments = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }

  //#region  AddToCard
  CloseAddToCartModal() {
    this.selection = [];
    $('#addToCartModal').modal('hide');
  }

  //Close Store Cart
  CloseStoreCart() {
    this.selection = [];
    $('#addStoreCart').modal('hide');
  }

  ClickOnAddToCart() {
    $('.test1').val('');
    if (this.isStore == false) {
      this.selectedShipIds = this.selectionComponent
        .filter((x) => x.shipSpareId)
        .map((x) => x.shipSpareId);

      if (
        this.selectionComponent.length == null ||
        this.selectionComponent.length == 0
      ) {
        this.swal.info('Select at least one row');
        $('#addToCartModal').modal('hide');
        return;
      } else {
        // Swal.fire({
        //   title: 'Are you sure?',
        //   text: 'you want to items add to cart',
        //   icon: 'warning',
        //   showCancelButton: true,
        //   confirmButtonText: 'Yes',
        //   cancelButtonText: 'No'
        // }).then((result) => {
        //   if (result.value) {
        let cartJson: any[] = [];
        this.selectionComponent?.forEach((item) => {
          cartJson.push({
            shipSpareId: item.shipSpareId,
            shipComponentSpareId: item.shipComponentSpareId,
            vesselId: localStorage.getItem('searchVessel'),
            requiredQuantity: item.requiredQuantity ?? 0,
            roleId: this.roleId,
            createdBy: localStorage.getItem(Keys.userId),
          });
        });
        const formData = new FormData();
        formData.append('data', JSON.stringify(cartJson));
        this.vesselLevelService.SubmitAddToCakt(formData).subscribe((data) => {
          if (data.message) {
            this.swal.success('Cart updated successfully.');
            this.selectionComponent = [];
            this.CloseAddToCartModal();
            this.CloseStoreCart();
          }
        });
      }
      // })
      //}
    } else {
      if (this.selection.length == null || this.selection.length == 0) {
        this.swal.info('Select at least one row');
        $('#addStoreCart').modal('hide');
        return;
      } else {
        // Swal.fire({
        //   title: 'Are you sure?',
        //   text: 'you want to items add to cart',
        //   icon: 'warning',
        //   showCancelButton: true,
        //   confirmButtonText: 'Yes',
        //   cancelButtonText: 'No'
        // }).then((result) => {
        //   if (result.value) {
        let cartJson: any[] = [];

        this.selection?.forEach((item) => {
          cartJson.push({
            shipStoreId: item.shipStoreId,
            shipComponentSpareId: item.shipComponentSpareId,
            vesselId: localStorage.getItem('searchVessel'),
            requiredQuantity: item.requiredQuantity ?? 0,
            roleId: this.roleId,
            createdBy: localStorage.getItem(Keys.userId),
          });
        });
        const formData = new FormData();
        formData.append('data', JSON.stringify(cartJson));
        this.vesselLevelService.SubmitAddToCakt(formData).subscribe((data) => {
          if (data.message) {
            this.swal.success('data Add to cart successfully.');
            this.selection = [];
            this.CloseAddToCartModal();
            this.CloseStoreCart();
          }
        });
      }
      //   })
      // }
    }
  }

  ClickOnViewCart(shipId, roleId) {
    if (this.dropType) {
      this.selectedCartItem = [];
      this.matchingAccountCodes = [];
      this.apiCalled = false;
      this.sfvc.keyword.setValue('');
      this.sfvc.roleId.setValue(roleId);
      this.loadCartData(shipId);
      this.LoadProjectnameAndcode();
      if (this.dropType === 'Store') {
        this.loadOrderType('Store');
      } else {
        this.loadOrderType('Spare');
      }
      this.cartItemModal = true;
    } else {
      this.swal.error('Please Select View By..');
    }
  }
  loadOrderType(type) {
    this.orderTypeId = 0;
    this.purService.getOrderTypeId(type).subscribe({
      next: (res) => {
        if (res.status === true) {
          this.orderTypeId = res.data;
        }
      },
    });
  }
  ViewCartModal() {
    this.cartItemModal = true;
  }

  LoadProjectnameAndcode() {
    this.purService.getProjectNCForReq(0).subscribe({
      next: (res) => {
        this.projectNameAndcode = res.data.filter(
          (i) => i.projectName !== 'Dispatch',
        );
      },
    });
  }

  SubmitAddToCart(VesselId, type) {
    var flag;
    let cartJson: any[] = [];
    this.aaaAddTCart = $('.aaaAddTCart').val();
    if (type == 'Store') {
      $('#tblStoreToCart tr').each(function () {
        var shipStoreId = $(this).find('span:first').attr('id');
        if (shipStoreId > 0) {
          if (
            $('#RequiredQuantity' + shipStoreId).val() == '' ||
            $('#RequiredQuantity' + shipStoreId).val() == 0 ||
            $('#RequiredQuantity' + shipStoreId).val() == null
          ) {
            flag = 'RequiredQuantity Missing';
            return;
          } else {
            cartJson.push({
              shipStoreId: shipStoreId,
              vesselId: localStorage.getItem('searchVessel'),
              requiredQuantity: $('#RequiredQuantity' + shipStoreId).val(),
              createdBy: localStorage.getItem(Keys.userId),
            });
          }
        }
      });
    } else {
      $('#tblAddToCart tr').each(function () {
        var shipComponentSpareId = $(this).find('label:first').attr('id');
        var ShipSpareId = $(this).find('span:first').attr('id');
        if (ShipSpareId > 0) {
          if ($('#RequiredQuantity' + ShipSpareId).val() == '') {
            flag = 'RequiredQuantity Missing';
            return;
          } else {
            cartJson.push({
              shipSpareId: ShipSpareId,
              shipComponentSpareId: shipComponentSpareId,
              vesselId: localStorage.getItem('searchVessel'),
              requiredQuantity: $('#RequiredQuantity' + ShipSpareId).val(),
              createdBy: localStorage.getItem(Keys.userId),
            });
          }
        }
      });
    }
    if (flag == 'RequiredQuantity Missing') {
      this.swal.error('Required Quantity is missing. Please enter New ROB');
      flag = '';
    } else {
      if (this.aaaAddTCart <= 0 && type != 'Store') {
        this.swal.error('Please enter Required Quantity greater then 0');
        return;
      }
      const formData = new FormData();
      formData.append('data', JSON.stringify(cartJson));
      this.vesselLevelService.SubmitAddToCakt(formData).subscribe((data) => {
        if (data.message) {
          this.swal.success('Cart updated successfully.');
          this.selection = [];
          this.CloseAddToCartModal();
          this.CloseStoreCart();
          // this.CloseStockReconciliationModal();
        }
      });
    }
    this.CloseStoreCart();
  }

  deleteRequisition() {
    var message = 'Data deleted successfully.';
    var title = 'you want to deleted data.';

    if (this.selectedCartItem.length > 0) {
      const cartIds = this.selectedCartItem
        .map((i) => i.requisitionCartId)
        .join(',');
      if (cartIds) {
        Swal.fire({
          title: 'Are you sure?',
          text: title,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes',
          cancelButtonText: 'No',
        }).then((result) => {
          if (result.value) {
            this.vesselLevelService
              .viewCardDelete(cartIds)
              .subscribe((result) => {
                this.selection = [];
                this.swal.success(message);
                this.loadCartData(this.VesselId);
              });
          }
        });
      }
    } else {
      this.swal.info('Select at least one row');
    }
  }
  // loadlistAssemblies
  loadCartData(shipId) {
    this.ShipId = shipId;
    this.sfvc.shipId.setValue(shipId);
    this.sfvc.pageNumber.setValue(this.currentPageVC);
    this.sfvc.pageSize.setValue(this.pageSizeVC);
    this.sfvc.type.setValue(this.dropType);
    this.vesselLevelService
      .ViewCartlistsPagination(this.searchFormViewCart.value)
      .subscribe((response) => {
        if (response.status) {
          this.cartDataSource = response.data;
          this.totalRecords = response.total;
          this.selectedCartItem = [];
        }
      });
  }
  onPageChangeVC(event: any) {
    this.currentPageVC = event.page;
    this.loadCartData(this.ShipId); // Load data for the selected page
  }

  clearSearchInputVC() {
    this.sfvc.keyword.setValue('');
    this.loadCartData(this.ShipId);
  }
  applyFilterVC(query: string) {
    this.currentPageVC = 0;
    this.sfvc.keyword.setValue(query);
    this.loadCartData(this.ShipId);
  }
  //#endregion
  CloseViewCartModal() {
    // $("#viewCardModal").modal('hide');
    this.cartItemModal = false;
    this.cartDataSource = [];
  }

  //#region Excel Generate
  generateExcel(type) {
    switch (type) {
      case 'Spare':
        this.generateExcelAssembly();
        break;
      case 'Component':
        this.generateExcelComponent();
        break;
      case 'Location':
        this.generateExcelLocation();
        break;
      case 'Store':
        this.generateExcelStore();
        break;
      default:
        console.warn('Unknown page type:', type);
        break;
    }
  }
  exportAsXLSXGeneric(
    data: any[],
    type: 'spare' | 'store' | 'component' | 'location',
    fileTitle: string,
  ): void {
    const mappedData = data.map((item) => {
      const formattedDate =
        item.lastDeliveredDate == null || item.lastDeliveredDate === ''
          ? '-'
          : moment(new Date(item.lastDeliveredDate)).format('DD-MM-YYYY');

      const baseFields = {
        ItemNumber: item.inventoryCode ?? '',
        ItemName: item.inventoryName ?? '',
      };

      const componentExtras =
        type === 'component'
          ? {
            ComponentName: item.componentName ?? '',
            ComponentCode: item.componentCode ?? '',
          }
          : {};
      const commonFields = {
        componentName: item.componentName ?? '',
        ComponentCode: item.componentCode ?? '',
        PartNumber: item.partNo ?? '',
        'Storage Position': item.position ?? '',
        Critical: item.critical === true ? 'Yes' : 'No',
        MinLevel:
          item.minimumLevel == null || item.minimumLevel === ''
            ? '-'
            : item.minimumLevel,
        QO:
          item.quantityOrder == null || item.quantityOrder === ''
            ? '-'
            : item.quantityOrder,
        LDD: formattedDate,
        LDQ:
          item.lastDeliveredQuantity == null ||
            item.lastDeliveredQuantity === ''
            ? '-'
            : item.lastDeliveredQuantity,
        ROB: item.rob ?? '',
      };

      if (type === 'store') {
        return {
          'Item Name': item.inventoryName ?? '',
          'Group Name': item.groupName ?? '',
          'Group Code': item.groupCode ?? '',
          'Impa Item Number': item.partNo ?? '',
          QO: commonFields.QO,
          LDD: commonFields.LDD,
          LDQ: commonFields.LDQ,
          ROB: commonFields.ROB,
        };
      }

      return {
        ...baseFields,
        ...componentExtras,
        ...commonFields,
      };
    });

    this.exportExcelService.exportAsExcelFile(mappedData, fileTitle, fileTitle);
  }
  generateExcelAssembly() {
    if (this.SearchPagination) {
      this.activeAssembly = 0;
      this.sssfm.pageNumber.setValue(this.currentAassembPage);
      this.sssfm.pageSize.setValue(this.rows);
      this.sssfm.excel.setValue('True');
      if (environment.location == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.sssfm.vesselId.setValue(this.VesselId);
      }
      this.sssfm.vesselId.setValue(localStorage.getItem('searchVessel'));
      this.loader.start();
      this.vesselLevelService
        .InventorySpareSearch(this.SpareSideSearchForm.value)
        .subscribe({
          next: (response) => {
            const allData = this.dataSource;
            response.data = allData.filter(
              (item, index, self) =>
                index ===
                self.findIndex((t) => t.inventoryName === item.inventoryName),
            );

            this.loader.stop();
            if (response.data.length == 0) this.swal.info('No data to Export');
            else
              this.exportAsXLSXGeneric(
                response.data,
                'spare',
                'Inventory Explorer Spares',
              );
          },
          error: (err) => {
            this.swal.error(err);
            this.loader.stop();
          },
        });
    } else {
      this.pageTotal = 0;
      this.pageTotalSideSearch = 0;
      this.selection = [];
      if (this.SearchPagination) {
        this.SearchReset();
      }
      if (this.SearchPagination) {
        this.StoreSearchReset();
      }
      this.viewDivs('hierarchy');
      this.ssfm.pageNumber.setValue(this.currentAassembPage);
      this.ssfm.pageSize.setValue(this.rows);
      this.ssfm.shipId.setValue(this.VesselId);
      this.ssfm.spareId.setValue(this.activeAssembly);
      this.ssfm.excel.setValue('True');
      this.loader.start();
      this.vesselLevelService
        .Getspareassemblylist(this.SpareSearchForm.getRawValue())
        .subscribe({
          next: (response) => {
            const allData = response.data;
            response.data = allData.filter(
              (item, index, self) =>
                index ===
                self.findIndex((t) => t.inventoryName === item.inventoryName),
            );

            this.loader.stop();
            if (response.data.length == 0) this.swal.info('No data to Export');
            else
              this.exportAsXLSXGeneric(
                response.data,
                'location',
                'Inventory Explorer Location',
              );
          },
          error: (err) => {
            this.loader.stop();
          },
        });
    }
  }
  generateExcelComponent() {
    if (this.SearchPagination) {
      this.activeAssembly = 0;
      this.sssfm.pageNumber.setValue(this.currentCompPage);
      this.sssfm.pageSize.setValue(this.pageSizeComp);
      this.sssfm.excel.setValue('True');
      if (environment.location == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.sssfm.vesselId.setValue(this.VesselId);
      }
      this.sssfm.vesselId.setValue(localStorage.getItem('searchVessel'));
      this.loader.start();
      this.vesselLevelService
        .InventorySpareSearch(this.SpareSideSearchForm.value)
        .subscribe({
          next: (response) => {
            response.data = this.dataSource;
            // response.data = allData.filter(
            //   (item, index, self) =>
            //     index === self.findIndex((t) => t.inventoryName === item.inventoryName)
            // );

            this.loader.stop();
            if (response.data.length == 0) this.swal.info('No data to Export');
            else {
              this.exportAsXLSXGeneric(
                response.data,
                'component',
                'Inventory Explorer Component Hierarchy',
              );
              this.loader.stop();
            }
          },
          error: (err) => {
            this.swal.error(err);
            this.loader.stop();
          },
        });
    } else {
      this.selection = [];
      this.isStore = false;
      // if (this.SearchPagination) {
      //   this.SearchReset()
      // }
      // if (this.SearchPagination) {
      //   this.StoreSearchReset()
      // }
      this.viewDivs('hierarchy');
      this.ssfm.componentId.setValue(this.ComponentId);
      this.ssfm.type.setValue('group');
      this.ssfm.pageNumber.setValue(this.currentCompPage);
      this.ssfm.pageSize.setValue(this.pageSizeComp);
      this.ssfm.vesselId.setValue(this.VesselId);
      if (this.ssfm.vesselId.value == undefined) {
        this.ssfm.vesselId.setValue(0);
      }
      this.ssfm.excel.setValue('True');
      this.loader.start();
      this.vesselLevelService
        .GetInventoryexploreHierarchy(this.SpareSearchForm.value)
        .subscribe({
          next: (response) => {
            this.loader.stop();
            // if(this.SearchPagination){
            //           this.exportAsXLSXGeneric(this.dataSource, 'component', 'Inventory Explorer Component Hierarchy');
            // }
            if (response.data.length == 0) this.swal.info('No data to Export');
            else
              this.exportAsXLSXGeneric(
                response.data,
                'component',
                'Inventory Explorer Component Hierarchy',
              );
          },
          error: (err) => {
            this.loader.stop();
          },
        });
    }
  }
  generateExcelLocation() {
    if (this.SearchPagination) {
      this.activeAssembly = 0;
      this.sssfm.pageNumber.setValue(this.currentCompPage);
      this.sssfm.pageSize.setValue(this.pageSize);
      this.sssfm.excel.setValue('True');
      if (environment.location == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.sssfm.vesselId.setValue(this.VesselId);
      }
      this.sssfm.vesselId.setValue(localStorage.getItem('searchVessel'));
      this.loader.start();
      this.vesselLevelService
        .InventorySpareSearch(this.SpareSideSearchForm.value)
        .subscribe({
          next: (response) => {
            const allData = this.dataSource;
            response.data = allData.filter(
              (item, index, self) =>
                index ===
                self.findIndex((t) => t.inventoryName === item.inventoryName),
            );

            this.loader.stop();
            if (response.data.length == 0) this.swal.info('No data to Export');
            else
              this.exportAsXLSXGeneric(
                response.data,
                'location',
                'Inventory Explorer Location',
              );
          },
          error: (err) => {
            this.swal.error(err);
            this.loader.stop();
          },
        });
    } else {
      this.VesselId = localStorage.getItem('searchVessel');
      this.page = 1;
      this.currentPage = 0;
      if (this.location == 'Work') {
        this.isStore = false;
        this.lsfm.type.setValue(false);
      } else {
        this.isStore = true;
        this.lsfm.type.setValue(true);
      }
      if (this.SearchPagination) {
        this.SearchReset();
      }
      if (this.SearchPagination) {
        this.StoreSearchReset();
      }
      this.viewDivs('hierarchy');
      this.ssfm.pageNumber.setValue(this.currentCompPage);
      this.ssfm.pageSize.setValue(this.pageSize);
      this.ssfm.shipId.setValue(this.VesselId);
      this.ssfm.locationId.setValue(this.locationId);
      this.ssfm.excel.setValue('True');
      this.loader.start();
      this.vesselLevelService
        .getItemsByLocation(this.SpareSearchForm.value)
        .subscribe({
          next: (response) => {
            this.loader.stop();
            if (response.data.length == 0) this.swal.info('No data to Export');
            else
              this.exportAsXLSXGeneric(
                response.data,
                'location',
                'Inventory Explorer Location',
              );
          },
          error: (err) => {
            this.loader.stop();
          },
        });
    }
  }
  generateExcelStore() {
    if (this.SearchPaginationStore) {
      this.activeAssembly = 0;
      this.storesfm.pageNumber.setValue(this.pageNumberStore);
      this.storesfm.pageSize.setValue(this.pageSizeStore);
      this.storesfm.vesselId.setValue(localStorage.getItem('searchVessel'));
      this.loader.start();
      this.vesselLevelService
        .InventoryStoreSearch(this.StoreSideSearchForm.value)
        .subscribe({
          next: (response) => {
            const allData = this.dataSource;
            response.data = allData.filter(
              (item, index, self) =>
                index ===
                self.findIndex((t) => t.inventoryName === item.inventoryName),
            );

            this.loader.stop();
            if (response.data.length == 0) this.swal.info('No data to Export');
            else
              this.exportAsXLSXGeneric(
                response.data,
                'store',
                'Inventory Explorer Store',
              );
          },
        });
    } else {
      this.pageStoreTotal = 0;
      this.pageStoreTotalSideSearch = 0;
      this.page = 1;
      this.currentPage = 0;
      if (this.SearchPagination) {
        this.SearchReset();
      }
      if (this.SearchPagination) {
        this.StoreSearchReset();
      }
      this.selection = [];
      this.isStore = true;
      this.viewDivs('hierarchy');
      this.stfm.pageNumber.setValue(this.pageNumberStore);
      this.stfm.pageSize.setValue(this.pageSizeStore);
      this.stfm.shipId.setValue(this.VesselId);
      this.stfm.groupId.setValue(this.activeGroup);
      this.stfm.keyword.setValue(this.ssfm.keyword.value);
      this.stfm.excel.setValue('True');
      this.loader.start();
      this.vesselLevelService
        .getStoresByKeyword(this.StoreSearchForm.value)
        .subscribe({
          next: (response) => {
            this.loader.stop();
            if (response.data.length == 0) this.swal.info('No data to Export');
            else
              this.exportAsXLSXGeneric(
                response.data,
                'store',
                'Inventory Explorer Store',
              );
          },
          error: (err) => {
            this.loader.stop();
          },
        });
    }
  }
  //#endregion

  filterLeafNode2(node: ExampleGroupFlatNode): boolean {
    if (!this.searchString2) {
      return false;
    }
    return (
      node.groupName
        .toLowerCase()
        .indexOf(this.searchString2?.toLowerCase()) === -1
    );
  }
  returnUnique(item: any) {
    if (item.length > 0)
      return item.split(',').filter((el, i, a) => i === a.indexOf(el));
  }

  //#region  Side Search
  SideNavLoad(type) {
    if (
      localStorage.getItem('searchVessel') == null ||
      localStorage.getItem('searchVessel') == ''
    ) {
      this.swal.info('Please select vessel');
      return;
    }
    if (type == 'Spare' || type == 'Component' || type == 'Location') {
      $('#selectTypes').val('Spare').prop('selected', true);
    }
    if (type == 'Store') {
      $('#selectTypes').val('Store').prop('selected', true);
    }
  }
  SearchSubmit() {
    this.activeAssembly = 0;
    this.sssfm.pageNumber.setValue(this.currentPageS);
    this.sssfm.pageSize.setValue(this.pageSizeS);
    this.sssfm.excel.setValue('False');
    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.sssfm.vesselId.setValue(this.VesselId);
    }
    this.sssfm.vesselId.setValue(localStorage.getItem('searchVessel'));
    this.loader.start();
    this.vesselLevelService
      .InventorySpareSearch(this.SpareSideSearchForm.value)
      .subscribe({
        next: (response) => {
          this.SearchPagination = true;

          const allData = response.data;

          // unique on following fields --shipSpareId
          this.dataSource = allData.filter(
            (item, index, self) =>
              index ===
              self.findIndex((t) => t.shipSpareId === item.shipSpareId),
          );

          //  this.dataSource = response.data;
          this.isStore = false;
          this.pageTotal = this.dataSource.length;
          //  this.pageTotal = this.dataSource.total;
          this.loader.stop();
        },
        error: (err) => {
          this.swal.error(err);
          this.loader.stop();
        },
      });
  }

  SearchStoreSubmit() {
    this.activeAssembly = 0;
    this.storesfm.pageNumber.setValue(this.currentPageStore);
    this.storesfm.pageSize.setValue(this.pageSizeStores);
    this.storesfm.vesselId.setValue(localStorage.getItem('searchVessel'));
    this.loader.start();
    this.vesselLevelService
      .InventoryStoreSearch(this.StoreSideSearchForm.value)
      .subscribe({
        next: (response) => {
          this.SearchPaginationStore = true;
          this.dataSourceStore = response.data;
          this.pageStoreTotal = response.total;
          this.loader.stop();
        },
        error: (err) => {
          this.swal.error(err);
          this.loader.stop();
        },
      });
  }

  StoreSearchReset() {
    this.SearchPaginationStore = true;
    this.storesfm.pageSize.setValue(this.pageSizeStores);
    this.storesfm.filterType.setValue('9');
    this.storesfm.partNo.setValue('');
    this.storesfm.inventoryName.setValue('');
    this.storesfm.inventoryTypeId.setValue('');
    this.storesfm.groupId.setValue('');
    this.storesfm.critical.setValue(false);
    this.dataSourceStore = [];
    this.pageNumberStore = 0;
    this.pageSizeStore = 200;
    this.pageStoreTotalSideSearch = 0;
    this.pageStoreTotal = 0;
  }

  SearchReset() {
    this.SearchPagination = false;
    this.sssfm.pageSize.setValue(this.pageSizeS);
    this.sssfm.filterType.setValue('9');
    this.sssfm.inventoryCode.setValue('');
    this.sssfm.inventoryName.setValue('');
    this.sssfm.partNumber.setValue('');
    this.sssfm.shipSpareAssemblyId.setValue('');
    this.sssfm.priorityId.setValue('');
    this.sssfm.categoryId.setValue('');
    this.sssfm.positionId.setValue('');
    this.sssfm.shipComponentId.setValue('');
    this.sssfm.critical.setValue(false);
    this.sssfm.hazardous.setValue(false);
    this.sssfm.isOwnerEssential.setValue(false);
    this.sssfm.robFilter.setValue(false);
    this.activeAssembly = 0;
    this.rows = 200;
    this.currentCompPage = 0;
    this.dataSource = [];
    this.pageTotalSideSearch = 0;
    this.pageTotal = 0;
  }
  onPageChangeStoreSearch(event: any) {
    if (event == undefined) {
    } else {
      this.pageSizeStores = event.rows;
      this.currentPageStore = event.page;
      this.SearchStoreSubmit();
    }
  }
  onPageChangeSearch(event: any) {
    if (event == undefined) {
    } else {
      this.pageSizeS = event.rows;
      this.currentPageS = event.page;
      this.SearchSubmit();
    }
  }
  loadSpareAssemblyByVessel() {
    debugger;
    const vesselIds = localStorage.getItem('searchVessel') ?? '';

    this.vesselLevelService.shipSpareAssemblyByVessel(vesselIds).subscribe({
      next: (response) => {
        if (response.status) {
          this.spareAssembliesDrop = response.data;
        } else {
          this.spareAssembliesDrop = [];
        }
      },
      error: (error) => {
        console.log(error);
      },
    });
  }
  loadPriority() {
    this.typemasterService.getPriorityList(0).subscribe(
      (response) => {
        if (response.status) {
          this.priorities = response.data.filter(
            (x) => x.priorityType == 'Inventory',
          );
        } else {
          this.priorities = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }
  loadCategory() {
    this.typemasterService.GetcategoryList(0).subscribe({
      next: (response) => {
        if (response.status) {
          this.categories = response.data.filter(
            (x) => x.categoryType == 'Inventory',
          );
        } else {
          this.categories = [];
        }
      },
      error: (error) => {
        console.log(error);
      },
    });
  }
  loadPosition() {
    const vesselIds = localStorage.getItem('searchVessel');

    this.vesselLevelService.getVesselPositions(vesselIds).subscribe(
      (response) => {
        if (response.status) {
          this.positions = response.data.filter((x) => x.type == 'Store');
        } else {
          this.positions = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }
  loadShipComponent() {
    const vesselIds = localStorage.getItem('searchVessel');

    this.vesselLevelService.GetComponentListByVessel(vesselIds).subscribe(
      (response) => {
        if (response.status) {
          this.shipComponents = response.data;
        } else {
          this.shipComponents = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }
  loadInventoryType() {
    this.unitmasterService.getinventorydata(0).subscribe(
      (response) => {
        if (response.status) {
          this.inventoryTypes = response.data.filter(
            (x) => x.isHierarchyComponent != '1',
          );
        } else {
          this.inventoryTypes = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }
  loadGroupData() {
    const vesselIds = localStorage.getItem('searchVessel') ?? '';

    this.pmsGroupService.GetPMSGroupdataInventory(0, vesselIds).subscribe(
      (response) => {
        if (response.status) {
          this.groups = response.data;
        } else {
          this.groups = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }
  //#endregion

  GenerateExceldata(seletedvesselidexcel: any, exceltype: any) {
    if (seletedvesselidexcel == null || seletedvesselidexcel == 0) {
      this.swal.error('Select Vessel');
    } else {
      this.loader.start();
      this.vesselLevelService
        .GetCrticalSpare(this.VesselId)
        .subscribe((response) => {
          let filename =
            'MaintenanceAndTechnicalManual_' +
            this.vesselName +
            '_' +
            moment(new Date()).format('DDMMYYhhmmss').toString();
          let a = document.createElement('a');
          document.body.appendChild(a);
          a.href = environment.url + response.data[0].filePath;
          a.target = '_blank';
          a.download = filename;
          a.click();
          document.body.removeChild(a);
          this.loader.stop();
        });
    }
  }

  exportAsXLSXData(data: any[], exceltype, seletedvesselidexcel): void {
    var vesselSelected = this.vessels.filter(
      (x) => x.vesselId == seletedvesselidexcel,
    )[0].vesselName;
    data = data.map((item) => ({
      Equipment: item.shipComponentName,
      Spare: item.inventoryName,
      Unit: 'pcs',
      Priority: item.priorityName,
      MinReorderlevel: item.minimumLevel,
      ROB: item.rob,
      remarks: item.remarks,
    }));

    this.exportExcelService.exportAsExcelFile(
      data,

      exceltype == 'CriticalSpare'
        ? 'Critical Spare Report '
        : 'OwnerEssential Report',

      exceltype == 'CriticalSpare'
        ? 'ASM - Critical Spare list'
        : 'Owner Essential Report ' + vesselSelected,
    );
  }

  CrearHierarchy() {
    this.activeNode = null;
    $('.treeDataClear').val('');
    //  this.loadLocationTree(this.ShipId,this.Location,this.DepartmentId);
    this.viewDivs('hierarchy');
    this.loadTemplateTree();
    this.dataSource = [];
  }
  CrearHierarchyStore() {
    this.activeNode = null;
    $('.treeDataClear').val('');
    this.loadGroupTree();
    this.dataSourceStore = [];
  }

  //#region  Create Requisition from Cart
  searchAndShowPopup(keyword: string) {
    if (!keyword.trim()) return;
    this.sfm.keyword.setValue(keyword);
    this.applyFilterAddToCart(this.VesselId, this.dropType);
  }
  applyFilterAddToCart(shipId, type) {
    this.cartPageSize = 20;
    this.cartCurrentPage = 0;
    this.VesselId = shipId;
    this.AddToCartDatasource = [];
    if (type === 'Store') {
      this.cartHeaderName = 'Store Items';
      if (this.sfm.keyword.value == null || this.sfm.keyword.value == '') {
        this.pageTotal = 0;
      } else this.loadStoresForAddCart(this.VesselId, 0);
    } else {
      this.cartHeaderName = 'Spare Items';
      if (this.sfm.keyword.value == null || this.sfm.keyword.value == '') {
        this.pageTotal = 0;
      } else this.loadSpareForAddCart(this.VesselId, 0);
    }
    this.addToCartModalDialog = true;
  }
  firstPage() {
    this.cartCurrentPage = 1; // Set current page to 1
    if (this.dropType === 'Store') this.loadStoresForAddCart(this.VesselId, 0);
    else this.loadSpareForAddCart(this.VesselId, 0);
  }
  prevPage() {
    if (this.cartCurrentPage > 1) {
      this.cartCurrentPage--;
      if (this.dropType === 'Store')
        this.loadStoresForAddCart(this.VesselId, 0);
      else this.loadSpareForAddCart(this.VesselId, 0);
    }
  }
  nextPage() {
    if (this.cartCurrentPage < this.cartPageTotal) {
      this.cartCurrentPage++;
      if (this.dropType === 'Store')
        this.loadStoresForAddCart(this.VesselId, 0);
      else this.loadSpareForAddCart(this.VesselId, 0);
    }
  }
  lastPage() {
    this.cartCurrentPage = this.cartPageTotal;
    if (this.dropType === 'Store') this.loadStoresForAddCart(this.VesselId, 0);
    else this.loadSpareForAddCart(this.VesselId, 0);
  }
  formatPageNumber(cartCurrentPage: number, cartPageTotal: number): number {
    return cartPageTotal === 0 ? 0 : cartCurrentPage;
  }
  onPageSizeChange() {
    this.cartCurrentPage = 1;
    this.cartPageTotal = Math.ceil(this.totalCartRecords / this.cartPageSize);
    if (this.dropType === 'Store') this.loadStoresForAddCart(this.VesselId, 0);
    else this.loadSpareForAddCart(this.VesselId, 0);
  }
  get showingFrom(): number {
    return (this.cartCurrentPage - 1) * this.cartPageSize + 1;
  }
  get showingTo(): number {
    const to = this.cartCurrentPage * this.cartPageSize;
    return to > this.totalCartRecords ? this.totalCartRecords : to;
  }
  addToCartItem() {
    if (
      this.cartItemSelected.length == null ||
      this.cartItemSelected.length == 0
    ) {
      this.swal.info('Select at least one row');
      return;
    } else {
      let cartJson: any[] = [];
      this.cartItemSelected?.forEach((item) => {
        cartJson.push({
          shipStoreId: item.shipStoreId,
          shipSpareId: item.shipSpareId,
          shipComponentSpareId: item.shipComponentSpareId,
          vesselId: localStorage.getItem('searchVessel'),
          requiredQuantity: item.requiredQuantity ?? 0,
          roleId: this.roleId,
          createdBy: localStorage.getItem(Keys.userId),
        });
      });
      this.loader.start();
      const formData = new FormData();
      formData.append('data', JSON.stringify(cartJson));
      this.vesselLevelService.SubmitAddToCakt(formData).subscribe((data) => {
        if (data.message) {
          this.swal.success('data Add to cart successfully.');
          this.loader.stop();
          this.cartItemSelected = [];
          this.addToCartModalDialog = false;
          this.ClickOnViewCart(this.VesselId, this.roleId);
        }
      });
      this.loader.stop();
    }
  }
  loadStoresForAddCart(shipId, groupId) {
    this.pageStoreTotal = 0;
    this.selection = [];
    this.isStore = true;
    this.viewDivs('hierarchy');
    this.page = 1;
    this.currentPage = 0;
    this.stfm.pageNumber.setValue(this.cartCurrentPage);
    this.stfm.pageSize.setValue(this.cartPageSize);
    this.stfm.shipId.setValue(shipId);
    this.stfm.groupId.setValue(groupId);
    this.stfm.keyword.setValue(this.sfm.keyword.value);
    this.stfm.excel.setValue('False');
    this.vesselLevelService
      .getStoresByKeyword(this.StoreSearchForm.value)
      .subscribe({
        next: (response) => {
          this.AddToCartDatasource = response.data;
          this.totalCartRecords = response.total;
          this.cartPageTotal = Math.ceil(
            this.totalCartRecords / this.cartPageSize,
          );
        },
        error: (error) => {
          console.log(error);
        },
      });
  }
  loadSpareForAddCart(shipId, groupId) {
    this.pageStoreTotal = 0;
    this.isStore = false;

    this.page = 1;
    this.currentPage = 0;
    this.stfm.pageNumber.setValue(this.cartCurrentPage);
    this.stfm.pageSize.setValue(this.cartPageSize);
    this.stfm.shipId.setValue(shipId);
    this.stfm.groupId.setValue(groupId);
    this.stfm.keyword.setValue(this.sfm.keyword.value);
    this.stfm.excel.setValue('False');
    this.loader.start();
    // API call and response handling
    this.vesselLevelService
      .GetspareassemblylistByKeyword(this.StoreSearchForm.value)
      .subscribe({
        next: (response) => {
          this.loader.stop();
          if (response.status) {
            this.AddToCartDatasource = response.data;
            this.totalCartRecords = response.total;
            this.cartPageTotal = Math.ceil(
              this.totalCartRecords / this.cartPageSize,
            );
          } else {
            this.dataSource = [];
            this.totalCartRecords = 0;
            this.cartPageTotal = Math.ceil(
              this.totalCartRecords / this.cartPageSize,
            );
          }
        },
        error: (error) => {
          console.error(error);
          this.loader.stop();
        },
      });
  }

  isAllSelected(): boolean {
    return (
      this.cartDataSource?.length > 0 &&
      this.selectedCartItem?.length === this.cartDataSource.length
    );
  }
  toggleSelectAll(event: any): void {
    const checked = event.target.checked;
    if (checked) {
      this.selectedCartItem = [...this.cartDataSource];
    } else {
      this.selectedCartItem = [];
    }
  }
  isSelected(row: any): boolean {
    return this.selectedCartItem?.some(
      (item) => item.requisitionCartId === row.requisitionCartId,
    );
  }
  formatQuantity(value: string) {
    if (value === '') return 0;
    value = value.replace(/[^0-9.]/g, '');
    if (value.indexOf('.') !== -1) {
      const parts = value.split('.');
      value = parts[0].substring(0, 6);
      value += '.' + (parts[1] ? parts[1].substring(0, 2) : '');
    }
    const integerPart = value.split('.')[0];
    if (integerPart.length > 6) {
      return;
    }
    return value;
  }
  autoSave(updatedData?: any): void {
    const data = {
      requisitionCartId: updatedData.requisitionCartId,
      requiredQuantity: updatedData.requiredQuantity,
    };
    this.vesselLevelService.RequiredQuantitySubmit(data).subscribe((data) => {
      if (data.message) {
        this.swal.success('Required Quantity Added Successfully.');
        $('#requiredQuantity').prop('disabled', true);
        const index = this.cartDataSource.findIndex(
          (item) => item.requisitionCartId === updatedData.requisitionCartId,
        );
        if (index !== -1) {
          Object.assign(this.cartDataSource[index], updatedData);
        }
        // this.loadCartData(this.VesselId);
      }
    });
  }
  AddRequisition() {
    if (this.selectedCartItem.length > 0) {
      this.addRequisitionModal = true;
    } else {
      this.swal.error('Please select cart item first...');
    }
  }
  onCheckboxChange(event: any, data: any): void {
    if (
      this.selectedCartItem.length === 0 &&
      this.matchingAccountCodes.length === 0
    ) {
      this.matchingAccountCodes = [];
      this.apiCalled = false;
    }
    const checkbox = event.target as HTMLInputElement;
    const accountCode = data.accountCode;
    if (
      accountCode === null ||
      accountCode === undefined ||
      accountCode === ''
    ) {
      if (checkbox.checked) {
        this.selectedCartItem.push(data);
      } else {
        const index = this.selectedCartItem.findIndex(
          (item) => item.shipSpareId === data.shipSpareId,
        );
        if (index !== -1) {
          this.selectedCartItem.splice(index, 1);
        }
      }
      return; // Exit the function
    } else {
      if (
        checkbox.checked &&
        !this.apiCalled &&
        this.matchingAccountCodes.length <= 0
      ) {
        this.reqService
          .checkAccountCode(accountCode, this.orderTypeId)
          .subscribe(async (res) => {
            if (res.status === true) {
              if (res.accounts.length > 0) {
                await this.matchingAccountCodes.push(res.accounts);
                if (this.matchingAccountCodes.length > 0) {
                  this.apiCalled = true;
                  if (checkbox.checked) {
                    this.selectedCartItem.push(data);
                  } else {
                    const index = this.selectedCartItem.findIndex(
                      (item) => item.shipSpareId === data.shipSpareId,
                    );
                    if (index !== -1) {
                      this.selectedCartItem.splice(index, 1);
                    }
                  }
                }
              } else {
                this.matchingAccountCodes.push(accountCode);
                this.apiCalled = true;
                if (checkbox.checked) {
                  this.selectedCartItem.push(data);
                } else {
                  const index = this.selectedCartItem.findIndex(
                    (item) => item.shipSpareId === data.shipSpareId,
                  );
                  if (index !== -1) {
                    this.selectedCartItem.splice(index, 1);
                  }
                }
              }
            }
          });
      } else {
        const isInMatchingList = this.matchingAccountCodes
          .filter((i) => i !== null)
          .every((i) => i.includes(accountCode?.toString()));
        if (isInMatchingList) {
          if (checkbox.checked) {
            this.selectedCartItem.push(data);
          } else {
            const index = this.selectedCartItem.findIndex(
              (item) => item.shipSpareId === data.shipSpareId,
            );
            if (index !== -1) {
              this.selectedCartItem.splice(index, 1);
            }
          }
        } else {
          checkbox.checked = false;
          this.showErrorMsg();
        }
      }
    }
  }
  showErrorMsg() {
    this.anyErrorMsg =
      'Item in this group cannot club with the previously selected item....';
    setTimeout(() => {
      this.anyErrorMsg = '';
    }, 3000);
  }
  formatAccountCodeList(value: string | string[]): string {
    if (Array.isArray(value)) {
      return value.map(String).join(',');
    }
    return value;
  }
  selectProjectCode() {
    this.addRequisitionModal = false;
    this.cartItemModal = false;
    if (this.selectedCartItem.length > 0) {
      const data = {
        originSite: this.targetLoc === 'Office' ? 'Office' : 'Vessel',
        vesselId: this.VesselId,
        projectNameCodeId: this.projectNameCodeId,
        type: this.dropType === 'Store' ? 'Store' : 'Spare',
        accountCodeList:
          this.formatAccountCodeList(this.matchingAccountCodes) || '',
        roleId: this.roleId,
        userId: this.userId,
        workFlow: this.workflow,
        cartItems: this.selectedCartItem,
      };
      this.reqService.addRequisitionByCartItems(data).subscribe({
        next: (res) => {
          if (res.status === true) {
            if (this.targetLoc === 'Office') {
              const requisitionId = btoa(res.data);
              const baseUrl = environment.purl;
              const url =
                `${baseUrl}Requisition/RequisitionsNew/` + requisitionId;
              window.open(url, '_blank');
            } else {
              this.router.navigate(['/pmsOverview/RequisitionsNew', res.data]);
            }
            this.selectedCartItem = [];
          }
        },
      });
    }
  }

  redirectAddReqPage() {
    if (this.targetLoc === 'Office') {
      const baseUrl = environment.purl;
      const url = `${baseUrl}Requisition/RequisitionsNew/`;
      window.open(url, '_blank');
    } else {
      this.router.navigate(['/pmsOverview/RequisitionsNew']);
    }
  }

  private subscribeToVesselChange(): void {
    debugger;
    this.multiVesselError = '';

    this.activeRoute.getVessel().subscribe((vesselId) => {
      if (this.targetLoc === 'Vessel' || !vesselId) {
        return;
      }

      this.multiVesselError = '';
      const selectedVessels = vesselId
        .toString()
        .split(',')
        .filter((id) => id.trim() !== '' && id.trim() !== '0');

      // Allow only one vessel
      if (selectedVessels.length > 1) {
        this.multiVesselError = 'Please select only one vessel to proceed.';
        this.spareAssembliesDrop = [];
        this.positions = [];
        this.shipComponents = [];
        this.groups = [];
        return;
      }

      this.VesselId = Number(selectedVessels[0]);

      if (!this.VesselId) {
        return;
      }

      // this.VesselId = Number(vesselId);

      // Update vessel in forms
      this.searchForm.controls.vesselId.setValue(this.VesselId);
      this.SpareSearchForm.controls.vesselId.setValue(this.VesselId);
      this.SpareSideSearchForm.controls.vesselId.setValue(this.VesselId);
      this.StoreSideSearchForm.controls.vesselId.setValue(this.VesselId);

      localStorage.setItem('searchVessel', this.VesselId.toString());

      this.loadSpareAssemblyByVessel();
      this.loadPosition();
      this.loadShipComponent();
      this.loadGroupData();

      // IMPORTANT:
      // Do NOT call resetInventoryExplorerOnVesselChange()
      // Do NOT reload the left hierarchy.
      if (this.isKeywordSearch == true) {
        this.applyFilter(this.keyword);
      } else if (this.sideSpareSearch === true) {
        this.SearchSubmit();
      } else if (this.sideStoreSearch === true) {
        this.SearchStoreSubmit();
      } else {
        switch (this.dropType) {
          case 'Component':
            // Reload right side for currently selected component/group
            if (this.activeNode && this.activeNode.node?.data?.groupId) {
              const groupId = this.activeNode.node.data.groupId;

              this.loadComponenthierarchy(groupId, 'group');
            }

            break;

          case 'Spare':
            // Reload right side for currently selected Spare Assembly
            if (this.activeAssembly) {
              this.loadlistAssemblies(this.VesselId, this.activeAssembly);
            }

            break;

          case 'Location':
            // Location selection is maintained in the existing tree.
            // If you already store the selected location group,
            // use that value here.

            if (this.locationId) {
              // Use your existing location-loading logic here
              // if locationId represents locationGroupId.
              // Example:
              // this.GetPositionLinking(
              //   this.selectedLocationType,
              //   this.VesselId,
              //   this.locationId,
              //   'Child'
              // );
            }

            break;

          case 'Store':
            // Reload right side for currently selected Store group
            if (this.GroupId) {
              this.loadStores(this.VesselId, this.GroupId);
            }

            break;

          default:
            break;
        }
      }
    });
  }
}
