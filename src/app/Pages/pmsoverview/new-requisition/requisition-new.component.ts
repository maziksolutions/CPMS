import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Table } from 'primeng/table';
import { BehaviorSubject, forkJoin, from, map, Observable, of, throwError } from 'rxjs';
import { AutoSaveService } from 'src/app/services/auto-save.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { RequisitionService } from 'src/app/services/requisition.service';
import { RouteService } from 'src/app/services/route.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SideNavService } from 'src/app/services/sidenavi-service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { ReqItemsModel, TemplateItemsModel } from '../../Models/reqItems-model';
import { saveAs } from 'file-saver';
import { DropdownFilterOptions } from 'primeng/dropdown';
import { RightsModel } from '../../Models/page-rights';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { WorkflowService } from 'src/app/services/workflow.service';
import { Keys } from '../../Shared/localKeys';
import { LoaderService } from 'src/app/services/Loader.service';
import { OrderRefDirectPopUpComponent } from './Common/order-ref-direct-pop-up/order-ref-direct-pop-up.component';
import { OrderRefPopUpComponent } from './Common/order-ref-pop-up/order-ref-pop-up.component';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { DocViewerComponent } from './Common/doc-viewer/doc-viewer.component';

declare var $: any;
declare let Swal, PerfectScrollbar: any;
declare var SideNavi: any;
let dialogRef: DynamicDialogRef;


export interface RightTableItem {
  userInput?: string;
  inventoryCode: string;
  inventoryName: string;
  partNo: string;
  quantity: number;
  availableQty: number;
}

export interface componentTableItems {
  userInput?: string;
  accountCode: string;
  componentId: number;
  componentName: string;
  checkboxState: boolean;
  checkboxDisabled: boolean;
}

export interface Group {
  GroupId: number;
  GroupName: string;
  GroupNameAndCode: string;
}

export interface Port {
  locationId: number;
  locationName: string;
  countryName: string;
  locationAndCountryName: string;
}
@Component({
  selector: 'app-requisition-new',
  templateUrl: './requisition-new.component.html',
  styleUrls: ['./requisition-new.component.css'],
  providers: [DialogService]
})
export class RequisitionNewComponent implements OnInit, OnDestroy {
  @ViewChild('ActionEventLogTable') ActionEventLogTable !: Table; makers: any;
  flag; pkey: number = 0; deletetooltip: any; reqData: FormGroup; orderReferenceType: any;
  @ViewChild('fileInputs') fileInput: ElementRef;
  @ViewChild('tableWrapper', { static: false }) tableWrapper!: ElementRef;
  RequisitionForm: FormGroup; serviceTypeForm: FormGroup; jobListForm: FormGroup; isRequisitionApproved: boolean = false;
  temporaryNumber: any; AddTempItemSpare: FormGroup; AddTempItemStore: FormGroup; TempItemRejectForm: FormGroup;
  TempStoreItemRejectForm: FormGroup; SpareAddRejectForm: FormGroup; StoreAddRejectForm: FormGroup; GroupAddForm: FormGroup;

  serviceObject: any = {}; isEditMode = false; leftTableDataSource: any[] = []; selectedLeftTableItems: any[] = [];
  rightTableDataSource: any[] = []; selectedRightTableItems: any[] = []; dt2: Table; itemDataSource: any[];
  selectedItems: any[]; AttachlistwithID: any; dt3: Table; selectedItemIndex: number = -1; listViewItems: any;
  spareItemDataSource: any[]; storeItemDataSource: any[]; attachmentdataSource: any[]; selectionattachment: any[];
  dt4: Table; dialogDisplay: boolean = false; isUserChange: boolean = false; codeAccount: any; ReqData: any;
  fileToUpload: File; fileUrl; myFiles: string[] = []; listOfFiles: any[] = []; FileName: string = "Choose file";
  fileList: File[] = []; requisitionWithIDAutoSave: any; attachmenttypelist: any; myPlaceholder: string = 'Select Port/Country';
  tempGroupItemPlaceHolder = 'Select Group Name'; PlaceholderSpare: string = 'Search Spare Item';
  PlaceholderSpareHierarchy: string = 'Search Hierarchy'; PlaceholderComponent: string = 'Search Ship Component';
  PlaceholderStore: string = 'Search Store Item';

  portList: Port[] | undefined; filteredPorts: string | undefined = ''; selectedPort: any | undefined;
  targetLoc: any; displayValue: string = ''; saveValue: string = ''; deliveryForm: FormGroup; attachmentfrm: FormGroup; Priority: any;
  userId: string; requisitiondata: any; headsite: string; Vessels: any; selectedVesselId: any = '0'; projectnameAndcode: any;
  reqId: number; Departments: any; unitMasterlist: any; userDetail: any; userSite: any; currentyear = new Date().getFullYear();
  currentRoute: string; orderTypes: any; defaultOrderType = ''; selectedOrderTypeId: any = '0'; componentTreeData: any; groupTreeData: any
  myControl = new FormControl(); showSearchInput: boolean = true; approvestatus: any;
  finalHeader: string; finallyHeader: any; requisitionFullData: any; documentHeader: string; filteredOrderTypes: any
  itemData: any[] = []; pageNumber = 1; cartItemId: string = ''; itemdata: any; serviceTypeDataSource: any[];
  location = environment.location; items: ReqItemsModel[] = []; headabb: string; headCode: string; GetItemId: any; userData: any;
  myItemFiles: any[] = []; fileItemToUpload: File; fileItemUrl; listItemOfFiles: any[] = []; fileItemList: File[] = [];
  modalTarget: string = ''; modal: string = ''; displayDialog: boolean = false; showRobPopUp: boolean = false;
  dataStockReconciliation: any[] = []; type: any; updateAttachment: boolean = false; updateAttachmentName: any;
  updateAttachmentDescription: any; updateAttachmentTypeId: any; selectedGroup: any | undefined; filteredGroups: string | undefined = '';
  GroupList: Group[] | undefined; selectGroup: any; savedIds: string = ''; unitmasterlist: any; descriptionData: any[] = [];
  isDescription: boolean = false; itemrows: number = 20; rights: any; AutoSaveEditDisabled: boolean = false; fileDes: string;
  AccountCodeList: any; selectedIds: any; selectedGroups: any; selectedComIds: any; selectedComponentIds: any; vesselId: any;
  Itemflag: number = 0; serviceflag: number = 0; selectedservice: any[] = []; isDeletedvalue: boolean = false; selectedAccountCode: any;
  scrollHeight: string = ''; rowsPerPageOptions: number[] = [200, 400, 600, 1000]; itemPageNumber: number = 0; itemRow: number = 200;
  ItemPaginationForm: FormGroup; departmentlist: any[]; FitlerDetailLineData: string = 'all'; MaxDetailstatus: any;
  showTimeline: boolean = false;

  HeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'Attachments', tooltip: 'Attachments', index: 1 },
    { name: 'LN', tooltip: 'Line Number', index: 2 },
    { name: 'Item Name', tooltip: 'Item Name', index: 3 },
    { name: 'SCN/Group Name', tooltip: 'Ship Component Name / Group Name', index: 4 },
    { name: 'Item Code', tooltip: 'Item Code', index: 5 },
    { name: 'Part Number / IMPA Code', tooltip: 'Part Number / IMPA Code', index: 6 },
    { name: 'Position Number', tooltip: 'Position Number', index: 7 },
    { name: 'DWG', tooltip: 'Drawing Number', index: 8 },
    { name: 'Make', tooltip: 'Maker', index: 9 },
    { name: 'Maker Reference', tooltip: 'Maker Reference', index: 10 },
    { name: 'Model', tooltip: 'Model Number', index: 11 },
    { name: 'LDD', tooltip: 'Last Delivery Date', index: 12 },
    { name: 'LDQ', tooltip: 'Last Delivered Quantity', index: 13 },
    { name: 'QOO', tooltip: 'Quantity On Order', index: 14 },
    { name: 'ROB', tooltip: 'Remainig On Board', index: 15 },
    { name: 'Req Qty', tooltip: 'Required Quantity', index: 16 },
    { name: 'Unit', tooltip: 'Unit', index: 17 },
    { name: 'OtherSpecs', tooltip: 'Other Specifications', index: 18 },
    { name: 'Remarks', tooltip: 'Remarks', index: 19 },
  ];

  modifiycolumnList: any; WorkQueueTransition: any; WorkQueueTransitionRole: any; WorkFlowForm: FormGroup; selected: any; userName: string;
  userFulldata: any; RequisitionLog: any; ApproveRight: boolean = false; RejectRight: boolean = false; CancelRight: boolean = false;
  WorkQueueTransManual: any[] = []; HideTransationAfterManual: boolean = false; transationRight: boolean = false; workflow: number;
  ViewRFQButton: boolean = false; DraftIconView: boolean = false; ReviewIcon: boolean = false; ApproveIcon: boolean = false;
  RejectIcon: boolean = false; DocHeader: number; TempHeaderView: boolean = false; FinalHeaderView: boolean = false;
  WorkQueueTransApprove: any[] = []; WorkQueueTransReject: any[] = []; ShowTransationAction: boolean = false; WorkQueueTransAction: any[];
  HideTransationBeforeManual: boolean = true; WorkQueueTransCancel: any[] = []; AssigneeDateHide: boolean = true; ActionStatus: any;
  WQTransitiondata: any; GetTranstion: any[]; ShowUserName: boolean = false; DescriptionName: any; WorkQueueTransCreate: any[] = [];
  RTOFileshow: boolean = false; ViewRFQPage: boolean = false; vesselName: string; TempItemsForm: FormGroup; TempStoreItemsForm: FormGroup;
  tempItemsStore: any[] = []; officeItemApprovel: any[]; ReqItems: number; WQTTargetData: any; CreateRFQTargetDate: string;

  ItemspageNumber: number = 0; Itemspage: number = 1; Itemsrows: number = 20; ItemsearchForm: FormGroup; MaxAssigneedate: string;
  undisabled: boolean = false; selectedComp: { componentId: number, componentCode: string }[] = [];
  selectedShipComp: { shipComponentId: number, shipComponentName: string }[] = [];
  selectedShipSpareAssembly: { shipSpareAssemblyId: number, spareAssembly: string }[] = [];
  selectedHierarchy: { componentId: number, componentCode: string }[] = [];
  selectedrejectShipComp: { shipComponentId: number, shipComponentName: string }[] = [];
  RejectShipSpareAssembly: { shipSpareAssemblyId: number, spareAssembly: string }[] = [];
  filteredComponent: any; filteredSpare: any[] = []; selectedSpareItem: { shipSpareId: number, inventoryName: string }[] = [];
  SelectedGroupData: { groupId: number; groupName: string; }[] = []; ShipStoreMasterList: any; filteredStore: any[];
  ShipComponentData: any; filteredShipComponent: any[]; addModalOfficeItem: boolean = false;
  rejectModalOfficeItem: boolean = false; rejectSpareAdd: boolean = false; formattedComponentNames: string; filteredHierarchy: any[];
  selectedSpareAssembly: any[]; RejectShipComponent: any; TempItemIcon: boolean = false; tempItemGroupTree: any[];
  groupTreeVisible: boolean = false; selectedNode: any = null; addModalOfficeStoreItem: boolean = false;
  rejectModalOfficeStoreItem: boolean = false; rejectStoreAdd: boolean = false; selectedstore: any[]; selectedIndexRejectSpareAdd: any;
  selectedStoreVal: any; VesselId: string | null; private attachmentAvailableSubject = new BehaviorSubject<boolean>(false);
  attachmentAvailable$ = this.attachmentAvailableSubject.asObservable(); attachment: boolean = false;
  displayRemarks: boolean = false; remarkList: any[] = []; currentUser: any; FullNameUser: string = '';
  ShowIcon: boolean = false; rfqId: number = 0; attachmentModalVisible: boolean = false;
  isAttachmentButtonVisible: boolean = false; addItemsPopUp: boolean = false; isOfficeUser: boolean = false; freezReq: boolean = false;
  isAssigneeUser: boolean = false; lockAll: boolean = false; modifiyServiceColumnList: any; expandedRows = {};

  ServiceHeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'SN', tooltip: 'Service Name', index: 1 },
    { name: 'CN', tooltip: 'Component Name', index: 2 },
    { name: 'SD', tooltip: 'Service Description', index: 3 },
    { name: 'Remarks', tooltip: 'Remarks', index: 4 },
    { name: 'LN', tooltip: 'Line Number', index: 5 },
    { name: 'JD', tooltip: 'Job Description', index: 6 },
    { name: 'Qty', tooltip: 'Quantity', index: 7 },
    { name: 'Unit', tooltip: 'Unit', index: 8 },
    { name: 'Job Remarks', tooltip: 'Job Remarks', index: 9 },
  ];

  displayServiceDialog: boolean = false; selectedJobs: any[]; Action: any; tempItems: number = 0; HitInput: string = "";
  componentItems: any[] = []; pmRequisitionData: any; componentDropdownList: any[] = []; selectedComponentName: any[] = [];
  currentPage: number = 1; pageTotal: number = 0; totalRecords: number = 0; filteredData: any[] = [];
  pageSizeOptions: number[] = [20, 50, 100]; fullData: any; selectedComponentItems: any[] = []; currentIds: string = '';
  pageSize: number = 20; totalItems: number = 0; purchaseUrl: string; fullItemsDatasource: any[] = []; filterItemsData: any[] = [];
  filterPageTotal: number = 0; tableVisible: boolean = true; isTemplateSelected: boolean = false;

  ExistTempItem: boolean = false; TempFilterData: any; selectedExistItem: any[]; TempExist: boolean = false; ExistItemValue: any[] = [];
  MaxDetaildisplay: any = false; TempAddRight: any; CategoryType: any; fullTransitionRole: any; Actionshow: boolean = false;
  ReqActionData: any[] = []; selectedReqLog: any; selectedAction: string = "Create"; purchaseTemplates: any[] = [];
  templateItems: TemplateItemsModel[] = []; templateList: any[] = []; templateId: any; defects: any[] = [];
  hoveredPanel: 'left' | 'right' | '' = ''; defectDialog: boolean = false; selectedDefect: any[] = []; defectIds: string = '';
  linkedDefects: any[] = []; linkedDefectDialog: boolean = false; attchmentTableName: string = '';

  constructor(private route: ActivatedRoute, private fb: FormBuilder, private sideNavService: SideNavService, private cdr: ChangeDetectorRef,
    private router: Router, private purchaseService: PurchaseMasterService, private swal: SwalToastService, private zone: NgZone,
    private pmsService: PmsgroupService, private authStatusService: AuthStatusService, private userService: UserManagementService,
    private autoSaveService: AutoSaveService, public dialog: DialogService, private vesselService: VesselManagementService,
    private shipmasterService: ShipmasterService, private requisitionService: RequisitionService,
    private datePipe: DatePipe, private typemasterService: TypemasterService, private sanitizer: DomSanitizer, private http: HttpClient,
    private unitmasterservice: UnitmasterService, private routeService: RouteService, private workflowservice: WorkflowService,
    private loaderService: LoaderService, private exportExcelService: ExportExcelService,
  ) { }
  ngOnDestroy(): void {
    this.displayValue = ''
    this.saveValue = ''
    $('#requisitionList').removeClass('active');
  }
  ngOnInit(): void {
    this.userId = this.authStatusService.userId();
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined || this.userId === 'userId') {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    this.workflow = environment.workflow;
    this.DocHeader = environment.DocHeader;
    this.ReqItems = environment.ReqItems;
    this.targetLoc = environment.location;
    this.sideNavService.setActiveComponent(false);
    this.sideNavService.initSidenav();
    this.initForm();
    this.userName = this.authStatusService.FullName();
    this.purchaseUrl = environment.purl;

    const reqGetId = this.route.snapshot.paramMap.get('requisitionId')
    if (reqGetId !== null) {
      this.reqId = parseInt(reqGetId, 10);
    }

    this.loadRights();
    this.loadMaker();
    this.loadReqItemModifyColumn();
    this.loadData(0);

    this.fillattachmenttype();
    this.sideNavService.setActiveComponent(true);

    this.WorkFlowForm = this.fb.group({
      workFlowId: [0],
      workQueueTransitionId: ['', Validators.required],
      assignee: ['', Validators.required],
      assigneeTransitionDate: ['', Validators.required],
      comment: ['', Validators.required],
      requisitionId: [''],
      departmentId: [{ value: 0, disabled: true }],
      action: ['']
    })

    this.serviceTypeForm = this.fb.group({
      serviceReqId: [0],
      componentId: ['', Validators.required],
      componentName: [''],
      serviceName: ['', Validators.required],
      serviceDesc: ['', Validators.required],
      remarks: ['', Validators.required],
      jobList: this.fb.array([]),
      pmReqId: [],
      vesselId: [],
    })

    this.deliveryForm = this.fb.group({
      delInfoId: [0],
      expectedDeliveryPort: [''],
      expectedDeliveryDate: [''],
      vesselETA: [''],
      vesselETB: [''],
      deliveryAddress: ['vessel'],
      reqIds: []
    });

    this.attachmentfrm = this.fb.group({
      purchaseAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: [''],
      tablePkeyId: [],
      pageName: [''],
      attachment: [''],
      description: [''],
      vesselId: [],
      requisitionId: [],
      workflowStatus: [],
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
      tempItemReject: this.fb.array([])
    });

    this.TempStoreItemRejectForm = this.fb.group({
      tempStoreItemReject: this.fb.array([])
    });


    this.SpareAddRejectForm = this.fb.group({
      addSpareItemReject: this.fb.array([])
    });

    this.StoreAddRejectForm = this.fb.group({
      addStoreItemReject: this.fb.array([])
    });


    this.GroupAddForm = this.fb.group({
      addGroupItem: this.fb.array([])
    });

    this.ItemPaginationForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.Itemsrows],
      status: ['0'],
      keyword: [''],
      reqId: [''],
      excel: ['']
    });

    this.ItemsearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.Itemsrows],
      status: ['0'],
      keyword: [''],
      orderReferenceType: [''],
      vesselId: [''],
      reqId: [''],
      componentId: [''],
      templateId: ['0'],
      ids: ['']
    });

    this.sideNavService.setActiveComponent(true);
    this.loadScript('assets/js/SideNavi.js');

    this.WorkFlowForm.get('assignee')?.valueChanges.subscribe(selectedOption => {
      this.updateCommentValidator(selectedOption);
    });

  }

  get wf() { return this.WorkFlowForm.controls }
  get fm() { return this.RequisitionForm.controls };
  get fmd() { return this.deliveryForm.controls };
  get atfm() { return this.attachmentfrm.controls };
  get serviceType() { return this.serviceTypeForm.controls }
  get Isfm() { return this.ItemsearchForm.controls };
  get Ipfm() { return this.ItemPaginationForm.controls };

  loadTemplates(vesselId) {
    this.requisitionService.GetPurchaseTemplates(vesselId).subscribe({
      next: (res) => {
        if (res.status === true) {
          this.purchaseTemplates = res.data
        } else {
          this.purchaseTemplates = []
        }
      }
    })
  }

  ngAfterViewInit() {
    if (this.targetLoc == 'Vessel') {
      this.vesselId = environment.vesselId;
      this.loadData(0);
      this.loadTemplates(this.vesselId)
    }
    else {
      this.vesselId = localStorage.getItem('searchVessel');
      if (this.vesselId && this.vesselId != '') {
        this.selectedVesselId = this.vesselId
        const formPart = this.RequisitionForm.get('header');
        formPart?.patchValue({ vesselId: this.vesselId })
        this.loadTemplates(this.vesselId)
      } else {
        this.selectedVesselId = '0'
      }
    }
    $('#requisitionList').addClass('active');
  }
  filteredVessels(arg0: string | null) {
    throw new Error('Method not implemented.');
  }

  ViewRemarks() {
    if (this.reqId) {
      this.loadRemarks(this.reqId)
      this.displayRemarks = true
    }
  }

  updateCommentValidator(selectedOption: any) {
    const commentControl = this.WorkFlowForm.get('comment');

    if (this.requisitionFullData.roleId === selectedOption?.userRole?.roleId) {
      commentControl?.clearValidators();
    } else {
      commentControl?.setValidators([Validators.required]);
    }

    commentControl?.updateValueAndValidity();
  }



  openAction(data) {
    this.selectedReqLog = data;
    this.requisitionService.GetReqActionData(data, this.selectedAction).subscribe(response => {
      if (response.status == true) {
        this.ReqActionData = response.data.map(item => ({
          ...item, addedDate: item.addedDate ? new Date(item.addedDate) : null
        }));
        this.Actionshow = true;
        this.showTimeline = false;
      }
      else {
        this.ReqActionData = [];
        this.Actionshow = true;
        this.showTimeline = false;
        // this.selectedAction = "Create";
        this.swal.error("No records have been created yet for this action and transition.");
      }
    })
  }

  Actionclose() {
    this.Actionshow = false;
    this.showTimeline = true;
    this.selectedReqLog = [];
    this.selectedAction = "Create";
  }

  onActionChange(event: any) {
    this.selectedAction = event.target.value;
    this.openAction(this.selectedReqLog);
  }

  generateActionExcel() {

    if (!this.ReqActionData || this.ReqActionData.length === 0) {
      this.swal.info('No data to Export');
      return;
    }

    // paginator se current page ka data nikaalna
    const start = this.ActionEventLogTable.first ?? 0;             // current page start index
    const end = start + (this.ActionEventLogTable.rows ?? 20);     // current page size
    const currentPageData = this.ReqActionData.slice(start, end);

    if (currentPageData.length === 0) {
      this.swal.info('No data on current page to Export');
      return;
    }
    this.exportActionAsXLSX(currentPageData);
  }

  exportActionAsXLSX(data: any[]): void {

    function formatDate(dateString: string): string {
      const date = new Date(dateString);
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }

    let Showdata = data.map(item => ({
      'Page / Table Name': item.pageName + " (" + (item.tableName) + ") ",
      'Actions': item.actions,
      'Column Name': item.columnName,
      'Old Value': item.oldValue == "Empty" ? '-' : item.oldValue,
      'New Value': item.newValue ?? '-',
      'Log Date Time (UTC)': item.addedDate !== null ? formatDate(item.addedDate) : '',
      'Added By/ Modified By': item.userName,
    }))

    this.exportExcelService.exportAsExcelFile(Showdata, 'Action Event Log', 'Action Event Log');
  }


  loadRemarks(id) {
    this.remarkList = []
    this.requisitionService.getAllRemarks(id, 'Requisition').subscribe(res => {
      if (res.status === true) {
        this.remarkList = res.data
      }
    })
  }
  checkAttachment() {
    this.purchaseService.getmattachment(0, 'Purchase Requisition', this.reqId, 'tblPMRequisitions').subscribe(res => {

      const hasData = res.status === true && res.data.length > 0
      this.attachment = hasData;
      // this.attachmentAvailableSubject.next(hasData);

      // this.attachmentAvailable$
    })
  }
  loadMaker() {
    this.typemasterService.getMakers(0).subscribe({
      next: (response) => {
        if (response.status) {
          this.makers = response.data;
        } else {
          this.makers = [];
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  loadRights() {
    debugger
    if (this.targetLoc == 'Vessel') {
      this.vesselName = environment.vesselname;
      this.rights = new RightsModel();
      this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = true;

    }
    else {
      this.userService.checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.RequisitionsNew).subscribe({
        next: (response) => {
          debugger
          if (response.status) {
            this.rights = response.data;

            if (this.rights.ammendRight == false) {
              this.AutoSaveEditDisabled = true
            }
          } else {
            this.rights = new RightsModel();
            this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = false;
          }
          if (!this.rights.viewRight) {
            alert('you have no view right')
            this.router.navigate(['welcome']);
          }
        },
        error: (error) => {
          console.log(error);
        }
      })
    }
  }

  get jobListControls() {
    return (this.serviceTypeForm.get('jobList') as FormArray).controls;
  }

  private loadScript(scriptUrl: string): void {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = scriptUrl;
    script.async = true;
    document.body.appendChild(script);
  }

  setUserChangeFlag(): void {
    this.isUserChange = true;
  }
  resetUserChangeFlag(): void {
    this.isUserChange = false;
  }

  initForm(): void {
    this.RequisitionForm = this.fb.group({
      header: this.fb.group({
        requisitionId: [0],
        originSite: ['', [Validators.required]],
        documentHeader: ['', [Validators.required]],
        vesselId: ['0', [Validators.required]],
        orderTypeId: ['0', [Validators.required]],
        orderReference: ['', [Validators.required]],
        orderReferenceType: ['', [Validators.required]],
        departmentId: ['', [Validators.required]],
        priorityId: ['', [Validators.required]],
        projectNameCodeId: ['', [Validators.required]],
        descriptionData: [''],
        accountCodeList: [''],
        remarks: ['']
      }),

      account: this.fb.group({

      }),

      delivery: this.fb.group({
        delInfoId: [0],
        expectedDeliveryPort: [''],
        expectedDeliveryDate: [''],
        vesselETA: [''],
        vesselETB: [''],
        deliveryAddress: ['vessel'],
        reqIds: [],
        vesselId: []
      }),

      items: this.fb.group({
        itemsId: [0],
        itemCode: ['', [Validators.required]],
        itemName: ['', [Validators.required]],
        partNo: ['', [Validators.required]],
        dwg: ['', [Validators.required]],
        make: ['', [Validators.required]],
        makerReference: ['', [Validators.required]],
        model: ['', [Validators.required]],
        minRequired: [0, [Validators.required]],
        orderQty: [0, [Validators.required]],
        rob: [0, [Validators.required]],
        lpp: [0],
        lpd: [0],
        aq: [0],
        unit: [0],
        uc: [0],
        qu: [0],
        dt: [Date],
        id: [0],
        cost: [0],
        cbc: [0],
        lowest: [0],
        remarks: ['', [Validators.required]],
        line: [''],
        componentName: [''],
        componentCode: [''],
        EquipmentName: [''],
        prevReqdQty: [''],
        approvedQty: [''],
        qtyInUse: [''],
        qtyRoB: [''],
        reorderQty: [''],
        reorderLevel: [''],
        maxQuantity: [''],
        split: [''],
        asset: [''],
        additionalRemarks: [''],
        storageLocation: [''],
        spareId: [],
        storeId: [],
        pmReqId: [0, [Validators.required]],
        vesselId: []
      }),
    });
  }

  loadData(status: number) {
    if (this.reqId) {
      this.isAttachmentButtonVisible = true;
      this.LoadDepartment();
      this.getReqData(this.reqId);
      this.LoadVesselInEditMode();
      this.LoadPriority();
      this.GetunitList();
      this.userService.getUserById(this.userId).subscribe(response => {
        this.userDetail = response.data;
        this.userSite = response.data.site;
        this.currentyear = new Date().getFullYear();
      })
      this.resetUserChangeFlag();
      this.GetRequisitionLog();
      this.loadGetWQTTargetFull();
    }
    else {
      this.approvestatus = 'NotCreate';
      this.saveValue = ''
      this.displayValue = ''
      this.LoadOrdertype();
      this.LoadPriority();
      this.LoadVessel();
      // this.LoadDepartment();
      this.LoadDepartmentWithoutReqId();
      this.GetunitList();
      this.UserByRole()
    }
  }

  LoadVessel() {
    this.vesselService.vesselShort()
      .subscribe(response => {
        if (this.targetLoc == 'Vessel') {
          this.headsite = 'V'
          const filteredVessels = response.data.filter(x => x.vesselId == environment.vesselId);
          if (filteredVessels.length > 0) {
            this.Vessels = filteredVessels;
            this.selectedVesselId = filteredVessels[0].vesselId;

            if (this.reqId == null) {
              const formPart = this.RequisitionForm.get('header');
              formPart?.patchValue({
                originSite: 'Vessel',
              });
            }
            this.LoadProjectnameAndcode()
          }
        }
        else {

          if (localStorage.getItem('searchVessel') != null) {
            this.selectedVesselId = localStorage.getItem('searchVessel');
          }

          this.headsite = 'O'
          if (this.reqId == null) {
            const formPart = this.RequisitionForm.get('header');

            formPart?.patchValue({
              originSite: 'Office',
            });
          }
          this.Vessels = response.data;
          this.LoadProjectnameAndcode();
        }
      })
  }

  LoadVesselInEditMode() {
    this.vesselService.vesselShort()
      .subscribe(response => {
        if (this.targetLoc == 'Vessel') {
          this.headsite = 'V'
          const filteredVessels = response.data.filter(x => x.vesselId == environment.vesselId);
          if (filteredVessels.length > 0) {
            this.Vessels = filteredVessels;
            this.selectedVesselId = filteredVessels[0].vesselId;

            if (this.reqId == null) {
              const formPart = this.RequisitionForm.get('header');

              formPart?.patchValue({
                originSite: 'Vessel',
              });
            }

            this.LoadProjectnameAndcodeInEditMode()
          }
        }
        else {
          this.headsite = 'O'
          if (this.reqId == null) {
            const formPart = this.RequisitionForm.get('header');

            formPart?.patchValue({
              originSite: 'Office',
            });
          }
          this.Vessels = response.data;
          this.LoadProjectnameAndcodeInEditMode();
        }
      })
  }
  LoadProjectnameAndcodeInEditMode() {
    this.purchaseService.getProjectNCForReq(0)
      .subscribe(response => {
        if (this.selectedVesselId != "0") {
          const Vesselset = this.RequisitionForm.get('header')
          if (Vesselset) {
            Vesselset.value.vesselId = this.selectedVesselId
          }
          this.projectnameAndcode = response.data.filter(i => i.projectName !== 'Dispatch');
        }
        else {
          this.projectnameAndcode = response.data.filter(i => i.projectName !== 'Dispatch');
        }
      })
  }
  LoadProjectnameAndcode() {
    if (!this.reqId) {
      this.purchaseService.getProjectNCForReq(0)
        .subscribe(response => {
          if (this.selectedVesselId !== "0") {
            const Vesselset = this.RequisitionForm.get('header')
            if (Vesselset) {
              Vesselset.value.vesselId = this.selectedVesselId
            }
            this.projectnameAndcode = response.data.filter(i => i.projectName !== 'Dispatch');
            if (this.defaultOrderType.length > 0) {
              this.getCartItems(this.defaultOrderType)
              this.loadTemplates(this.selectedVesselId)
            }
            // this.loadTemplates(this.selectedVesselId)
          }
          else {
            this.projectnameAndcode = response.data.filter(i => i.projectName !== 'Dispatch');
            if (this.defaultOrderType.length > 0) {
              this.getCartItems(this.defaultOrderType)
              this.loadTemplates(this.vesselId)
            }
          }
        })
    }
  }
  selectProjectCode(event: any) {
    if (!this.reqId) {
      const selectedId = event.target.value;
      const selectedProjectCode = this.projectnameAndcode.find(item => item.projectNameId == selectedId);
      if (selectedProjectCode != null) {
        const serviceTypeIds: string[] = selectedProjectCode.serviceTypeId.split(',');

        // Filter order types based on service type IDs
        this.filteredOrderTypes = this.orderTypes.filter(orderType => {
          const orderTypeServiceTypeIds: string[] = orderType.serviceTypeId.split(',');
          return serviceTypeIds.some(id => orderTypeServiceTypeIds.includes(id));
        });
        this.autoSave('header')
      }
    }
  }
  LoadheadorderType() {
    this.zone.run(() => {
      this.headabb = this.orderTypes.filter(x => x.orderTypeId === parseInt(this.selectedOrderTypeId)).map(x => x.abbreviation);
      this.defaultOrderType = this.orderTypes.filter(x => x.orderTypeId === parseInt(this.selectedOrderTypeId)).map(x => x.defaultOrderType);
      if (this.defaultOrderType[0] === 'Service' || this.defaultOrderType[0] === 'Spare') {
        // this.LoadShipCompnent()
        let Type = 'Spare';
        this.getCartItems(Type)
      } else if (this.defaultOrderType[0] === 'Store') {
        // this.loadGroupsComponent()
        let Type = 'Store';
        this.getCartItems(Type)
        if (this.selectedVesselId) {
          this.loadTemplates(this.selectedVesselId)
        }
      }
      this.RequisitionForm.get('header')?.patchValue({ orderReference: '' });
      this.cdr.markForCheck();
      if (this.headsite === 'V') {
        this.headCode = this.Vessels.filter(x => x.vesselId === parseInt(this.selectedVesselId)).map(x => x.vesselCode);
      }
      this.autoSave('header')
    })
  }
  LoadShipCompnent() {
    if (this.vesselId) {
      this.requisitionService.getTemplateTreeBySP(this.vesselId).subscribe(res => {
        this.componentTreeData = res;
      })
    }
  }
  LoadOrdertype() {
    this.purchaseService.getOrderTypes(0)
      .subscribe({
        next: response => {
          this.orderTypes = response.data.filter(i => i.defaultOrderType !== 'Dispatch');
          this.defaultOrderType = this.orderTypes.filter(x => x.orderTypeId === parseInt(this.selectedOrderTypeId)).map(x => x.defaultOrderType);
          if (this.defaultOrderType[0] === 'Spare' || this.defaultOrderType[0] === 'Service')
            this.LoadShipCompnent();
          else if (this.defaultOrderType[0] === 'Store') {
            // this.loadGroupsComponent()
          }
        },
        error: error => {
          console.error('Error loading order types:', error);
        }
      })
  }
  LoadPriority() {
    this.purchaseService.GetPreferenceType(0)
      .subscribe(response => {
        this.Priority = response.data;
      })
  }

  LoadDepartment() {
    this.userService.getfilterDepartments(this.reqId)
      .subscribe(response => {
        this.Departments = response.data;
      })
  }

  LoadDepartmentWithoutReqId() {
    this.userService.getfilterDepartmentsWithoutReqId(this.targetLoc)
      .subscribe(response => {
        this.Departments = response.data;
      })
  }

  // loadPortList() {
  //   this.requisitionService.GetPortList(0).subscribe(res => {
  //     this.portList = res.data
  //   })
  // }
  resetFunction(options: DropdownFilterOptions) {

    if (options && typeof options.reset === 'function')
      options.reset();
    this.filteredPorts = '';
  }
  customFilterFunction(event: KeyboardEvent, options: DropdownFilterOptions) {

    if (options && typeof options.filter === 'function') {
      const value = (event.target as HTMLInputElement).value.toLowerCase();
      options.filter(port => (port.locationName.toLowerCase() + ' ' + port.countryName.toLowerCase()).includes(value));
    }
  }
  customOptionLabel(port: any): string {
    return `${port.locationName} - ${port.countryName}`;
  }
  // filterCountry(event: AutoCompleteCompleteEvent) {
  //   let filtered: Port[] = [];
  //   let query = event.query;

  //   for (let i = 0; i < (this.portList as Port[]).length; i++) {
  //     let country = (this.portList as Port[])[i];
  //     if (country.locationName.toLowerCase().indexOf(query.toLowerCase()) == 0) {
  //       filtered.push(country);
  //     }
  //   }
  //   this.filteredPorts = filtered;
  // }

  search($event: any) {
    this.typemasterService.loadautodata($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }


  onPortSelect(selectedItem: any) {
    let locationName = selectedItem.value.locationName;
    let CountryName = selectedItem.value.countryMaster?.countryName;
    this.selectedPort = locationName + ' , ' + CountryName;
    this.autoSave('delivery')
  }

  onGroupSelect(selectedItem: any, index: number) {

    const tempItemStoreArray = this.AddTempItemStore.get('tempItemStore') as FormArray;
    const selectedRow = tempItemStoreArray.at(index) as FormGroup;
    selectedRow.get('groupId')?.setValue(selectedItem.value.groupId);
    this.selectedGroup = selectedItem.value.groupNameAndCode;
    // let groupCode = selectedItem.value.groupCode;
    // this.selectedGroup = groupName + ' , ' + groupCode;   
  }

  getCartItems(Type) {
    if (Type) {
      this.shipmasterService.GetCartItemsInfo(Type, this.selectedVesselId).subscribe(res => {
        if (this.defaultOrderType[0] === 'Service' || this.defaultOrderType[0] === 'Spare') {
          this.spareItemDataSource = res.data.map(item => {
            this.cartItemId = 'shipSpareId';
            const spareMaster = item.shipSpareMaster;
            if (spareMaster) {
              spareMaster.requiredQuantity = item.requiredQuantity;
              spareMaster.spareAssembly = item.shipComponentSparesLink;
              spareMaster.shipComponentName = item.shipComponentName;
            }
            return spareMaster
          }).filter(spareMaster => spareMaster)
        }
        else if (this.defaultOrderType[0] === 'Store') {

          this.storeItemDataSource = res.data.map(item => {

            this.cartItemId = 'shipStoreId';
            const storeMaster = item.shipStore;
            if (storeMaster)
              storeMaster.requiredQuantity = item.requiredQuantity
            return storeMaster
          }).filter(store => store)
        }
      })
    }
  }

  //#region Order Description Pop Up 
  openModal() {
    debugger
    if (this.reqId > 0) {
      if (this.requisitionFullData.isTemplateSelected) {
        this.swal.error('You have already selected templates. Modifications are not allowed once templates are added.')
        return
      }
    }
    const orderType = this.defaultOrderType[0]
    if (orderType != undefined) {
      if (!this.isDescription) {
        if (orderType === 'Spare' || orderType === 'Service') {
          dialogRef = this.dialog.open(OrderRefDirectPopUpComponent, {
            width: '800px',
            header: "Component Description",
            contentStyle: { "overflow": "auto" },
            baseZIndex: 10000,
            styleClass: 'dynamicDialog',
            data: {
              componentType: 'Component', orderType: orderType, selectedComponentIds: this.selectedIds, selectedItems: this.itemdata,
              dataSourceTree: this.componentTreeData, orderTypeId: this.selectedOrderTypeId, selectedComIds: this.selectedComponentIds,
              savedIds: this.savedIds, vesselId: this.selectedVesselId
            }
          });
        } else {
          const isTemplateEmpty = this.reqId > 0 ? true : this.purchaseTemplates.length === 0;
          if (isTemplateEmpty) {
            dialogRef = this.dialog.open(OrderRefDirectPopUpComponent, {
              width: '100vh',
              modal: true,
              header: "Group Description",
              styleClass: 'dynamicDialog',
              baseZIndex: 1,
              data: {
                componentType: 'Group', orderType: orderType, vesselId: this.selectedVesselId, selectedGroups: this.selectedGroups,
                groupTableData: this.groupTreeData, orderTypeId: this.selectedOrderTypeId, selectedGrpId: this.saveValue,
                savedIds: this.savedIds
              }
            });
          } else {
            debugger
            dialogRef = this.dialog.open(OrderRefPopUpComponent, {
              width: '28vw',
              header: "Order Description",
              contentStyle: { "max-height": "80vh", "overflow": "auto" },
              styleClass: 'customDialog',
              baseZIndex: 10000,
              data: {
                orderType: orderType, groupTableData: this.groupTreeData, vesselId: this.selectedVesselId,
                orderTypeId: this.selectedOrderTypeId, selectedAccountCode: this.selectedAccountCode,
                templates: this.purchaseTemplates, selectedGrpId: this.saveValue, selectedGroups: this.selectedGroups,
                savedIds: this.savedIds
              }
            });
          }
        }
      }
    }
    dialogRef.onClose.subscribe(result => {
      debugger
      if (result.result === 'success') {
        const data = result.dataToSend
        console.log(data)
        if (data.savedIds !== '') {
          this.savedIds = data.savedIds
        }
        if (data != null && data.displayValue !== '' && data.saveValue !== '') {
          if (data.orderReferenceType === 'Spare') {
            if (this.saveValue != null && this.saveValue != '')
              data.saveValue = this.saveValue.concat(',' + data.saveValue)
          }
          // this.displayValue = ''
          //this.saveValue = ''
          if (data.orderReferenceType === 'Template') {
            this.orderReferenceType = data.orderReferenceType;
          } else {
            this.orderReferenceType = data.orderReferenceType;
            this.AccountCodeList = data.accountCodeList
          }
          if (data.orderReferenceType === 'Component' || data.orderReferenceType === 'Spare') {
            this.requisitionService.getComponentDisplayIds(data.saveValue).pipe(
              switchMap(res1 => {
                if (res1.status === true) {
                  this.selectedComponentIds = res1.data;
                  if (this.reqId) {
                    return this.requisitionService.getDisplayComponent(data.saveValue, this.vesselId);
                  } else {
                    return this.requisitionService.getDisplayComponent(data.saveValue, this.selectedVesselId);
                  }
                } if (this.reqId) {
                  return this.requisitionService.getDisplayComponent(data.saveValue, this.vesselId);
                } else {
                  return this.requisitionService.getDisplayComponent(data.saveValue, this.selectedVesselId);
                }
              }),
              catchError(error => {
                return of(null);
              })).subscribe(res2 => {
                if (res2 && res2.status === true) {
                  this.descriptionData = res2.data;
                  this.saveValue = data.saveValue;
                  this.selectedIds = data.saveValue;
                } else {
                  this.saveValue = data.saveValue;
                  this.selectedIds = data.saveValue;
                }
                if (data.orderReferenceType === 'Component') {
                  this.autoSave('header')
                }
                else {
                  this.leftTableDataSource = []
                  // this.itemDataSource = [];
                  const cartItemIds = this.itemDataSource?.map((item: any) => item.spareId) || [];
                  data.cartItems = data.cartItems?.filter((item: any) => !cartItemIds.includes(item.shipSpareId))
                  const newItemsData = data.cartItems?.map((item: any) => this.transformSpare(item)) || [];
                  if (this.itemDataSource == null) {
                    this.itemDataSource = [];
                  }
                  this.itemDataSource = [...this.itemDataSource, ...newItemsData];
                  this.orderReferenceType = data.orderReferenceType
                  // this.saveValue = data.saveValue                 
                  this.autoSave('header')
                }
              })
          }
          else if (data.orderReferenceType === 'Store') {
            if (this.displayValue != null && this.displayValue != '') {
              const displayData = this.displayValue.concat('/ ' + data.displayValue)
              const uniqueValues = new Set(displayData.split('/ '));
              this.displayValue = Array.from(uniqueValues).join('/ ');
            } else {
              this.displayValue = data.displayValue
            }
          }
          else {
            this.displayValue = data.displayValue;
          }
          debugger
          // this.saveValue = data.saveValue;          
          const orderType = data.defaultOrderType
          if (orderType !== 'Service') {
            if (data.orderReferenceType === 'Store') {
              if (this.saveValue != null && this.saveValue != '')
                this.saveValue = this.saveValue.concat(',' + data.saveValue)
              else
                this.saveValue = data.saveValue
              this.leftTableDataSource = []
              this.itemDataSource = [];
              this.itemDataSource = data.cartItems?.map((item: any) => this.transformStore(item)) || [];
              this.autoSave('header')
            }
            else if (data.orderReferenceType === 'Group') {
              this.saveValue = data.saveValue
              this.requisitionService.getGroupsIds(this.saveValue).subscribe(res => {
                this.selectedGroups = res.data
              })
              this.autoSave('header')
            } else if (data.orderReferenceType === 'Template') {
              this.saveValue = data.saveValue
              this.isTemplateSelected = true
              this.templateItems = [];
              this.templateItems = data.cartItems
              this.autoSave('header')
            }
          }
        }
      }
    })
  }
  //#endregion

  backButton() {
    this.router.navigate(['/pmsOverview/Requisitionslist']);
  }

  listDetails(id, indexNo) {
    this.selectedItemIndex = indexNo + 1
    const uniqueIds = new Set<number>();
    this.listViewItems = this.itemDataSource.filter(item => {
      if (item.itemsId == id && !uniqueIds.has(item.itemsId)) {

        uniqueIds.add(item.itemsId);
        return true;
      }
      return false;
    });
  }
  showAttachinDetails(id) {
    var status = 0;
    this.pmsService.getmattachment(status, 'Purchase Requisition Item', id)
      .subscribe(response => {
        this.AttachlistwithID = response.data;
      });
  }

  getReqData(id) {
    this.requisitionService.getRequisitionById(id)
      .subscribe(response => {
        debugger
        this.saveValue = ''; this.savedIds = ''
        const requisitionData = response.data;
        const formPart = this.RequisitionForm.get('header');
        this.TempAddRight = response.data.vessel.moduleAccess;
        this.CategoryType = response.data.pmOrderType.defaultOrderType;
        this.approvestatus = requisitionData.approvedReq;
        this.finallyHeader = requisitionData.documentHeader;
        this.vesselId = requisitionData.vesselId;
        this.loadTemplates(this.vesselId)
        this.requisitionFullData = response.data;
        this.orderReferenceType = requisitionData.orderReferenceType
        this.saveValue = requisitionData.orderReference
        this.savedIds = requisitionData.savedIds
        this.selectedAccountCode = requisitionData.accountCodeList
        this.defectIds = requisitionData.defectIds

        this.UserByRole()
        this.checkAttachment()

        // Set approval statuses without workflow
        this.setApprovalStatus(requisitionData.approvedReq);

        // Handle temporary number
        this.setTemporaryNumber(requisitionData);

        // Parallel API calls for data fetching
        const apiCalls: Observable<any>[] = [];

        if (requisitionData.originSite == 'Office') {
          this.headsite = 'O'
        }
        else {
          this.headsite = 'V'
        }

        if (['Component', 'Spare', 'Service'].includes(requisitionData.orderReferenceType)) {
          apiCalls.push(
            this.requisitionService.getDisplayComponent(this.saveValue, this.vesselId),
            this.requisitionService.getComponentDisplayIds(this.saveValue)
          );
        } else if (requisitionData.orderReferenceType === 'Group' || requisitionData.orderReferenceType === 'Store') {
          apiCalls.push(this.requisitionService.getGroupsIds(this.saveValue));
        } else if (requisitionData.orderReferenceType === 'Template') {
          // No API call — handled locally
          this.handleTemplateProcess(requisitionData);
        }

        if (apiCalls.length > 0) {
          forkJoin(apiCalls).subscribe({
            next: result => {
              debugger
              if (['Component', 'Spare', 'Service'].includes(requisitionData.orderReferenceType)) {
                const [displayComponentRes, componentDisplayIdsRes] = result;
                this.handleComponentData(displayComponentRes, componentDisplayIdsRes, requisitionData);
              } else if (requisitionData.orderReferenceType === 'Group' || requisitionData.orderReferenceType === 'Store') {
                this.handleGroupData(result[0]);
              }
              if (!['Component', 'Spare'].includes(requisitionData.orderReferenceType)) {
                this.displayValue = requisitionData.descriptionData
              }

              // Load delivery info and order type data
              this.loadDeliveryInfo();
              this.loadOrderTypeByEditReq().subscribe({
                next: res => {
                  this.filteredOrderTypes = res;
                  setTimeout(() => {
                    this.selectedOrderTypeId = requisitionData.orderTypeId;
                    this.defaultOrderType = this.filteredOrderTypes
                      .filter(x => x.orderTypeId === parseInt(this.selectedOrderTypeId))
                      .map(x => x.defaultOrderType);

                    if (['Spare', 'Service'].includes(this.defaultOrderType[0])) {
                      this.LoadShipCompnent();
                      this.getCartItems(this.defaultOrderType);
                      this.loadServiceModifyColumn();
                    } else if (this.defaultOrderType[0] === 'Store') {
                      this.getCartItems(this.defaultOrderType);
                    }
                    formPart?.patchValue(this.mapFormData(requisitionData));
                  }, 100);
                },
                error: (err) => {
                  console.error(err);
                }
              });
            },
            error: (error) => {
              console.error(error);
            }
          })
        } else {
          this.loadDeliveryInfo();
          this.loadOrderTypeByEditReq().subscribe({
            next: res => {
              this.filteredOrderTypes = res;
              setTimeout(() => {
                this.selectedOrderTypeId = requisitionData.orderTypeId;
                this.defaultOrderType = this.filteredOrderTypes
                  .filter(x => x.orderTypeId === parseInt(this.selectedOrderTypeId))
                  .map(x => x.defaultOrderType);
                formPart?.patchValue(this.mapFormData(requisitionData));
              }, 100);
            },
            error: (err) => console.error(err)
          });
        }

        this.reqId = requisitionData.requisitionId;
        this.selectedVesselId = requisitionData.vesselId;

        if (requisitionData.pmOrderType.defaultOrderType !== 'Service') {
          this.loadItemsData(0)
        } else {
          this.loadServiceType(0);
        }
      });
  }
  handleTemplateProcess(requisitionData: any) {
    debugger;
    this.displayValue = requisitionData.descriptionData || [];
    // this.template = requisitionData.templateName || 'Default Template';
    this.isTemplateSelected = requisitionData.isTemplateSelected;
  }
  setApprovalStatus(approvestatus: string) {
    if (this.workflow == 0) {
      this.DraftIconView = approvestatus === "Draft";
      this.ApproveIcon = approvestatus === "Approved";
      this.RejectIcon = false;
      this.RejectRight = approvestatus === "Waiting For Approval";
      this.CancelRight = false;
      this.ReviewIcon = approvestatus === "Waiting For Approval";
    }
  }
  setTemporaryNumber(data: any) {
    if (data.approvedReq === 'Approved') {
      const headerParts = data.documentHeader.split(' – ');
      this.temporaryNumber = headerParts.length === 6 ? headerParts[5] : data.documentHeader;
      this.isDescription = true;
    } else {
      this.temporaryNumber = data.documentHeader;
      this.isDescription = false;
    }
  }
  handleComponentData(displayComponentRes: any, componentDisplayIdsRes: any, data: any) {

    if (displayComponentRes.status) {
      this.descriptionData = displayComponentRes.data;
      this.selectedIds = data.orderReference;
    } else {
      this.descriptionData = [];
      this.selectedIds = this.saveValue;
      this.displayValue = '';
    }

    if (componentDisplayIdsRes.status) {
      this.selectedComponentIds = componentDisplayIdsRes.data;
    }
  }
  handleGroupData(groupDataRes: any) {
    if (groupDataRes.status) {
      this.selectedGroups = groupDataRes.data;
    }
  }

  mapFormData(data: any) {
    return {
      requisitionId: data.requisitionId,
      originSite: data.originSite,
      vesselId: data.vesselId,
      orderTypeId: data.orderTypeId,
      departmentId: data.departmentId,
      priorityId: data.priorityId,
      projectNameCodeId: data.projectNameCodeId,
      remarks: data.remarks,
      orderReference: data.descriptionData,
      documentHeader: data.documentHeader,
      orderReferenceType: data.orderReferenceType
    };
  }

  getPortList() {
    return this.requisitionService.GetPortList(0).pipe(map(res => {
      return res.data;
    }))
  }
  loadDeliveryInfo() {
    this.requisitionService.getDeliveryInfoByReqId(this.reqId).subscribe(res => {
      if (this.isDescription) {
        const addDescIcon = document.querySelector('.addDesc') as HTMLElement;
        if (addDescIcon) {
          addDescIcon.style.opacity = '0.5';
          addDescIcon.style.pointerEvents = 'none';
          // Add other styles as needed
        }
      }
      const deliveryInfoData = res.data;
      if (deliveryInfoData) {
        const delivery = this.RequisitionForm.get('delivery');
        delivery?.patchValue({
          delInfoId: deliveryInfoData.delInfoId,
          expectedDeliveryPort: deliveryInfoData.expectedDeliveryPort,
          expectedDeliveryDate: this.formatDate(deliveryInfoData.expectedDeliveryDate),
          vesselETA: this.formatDate(deliveryInfoData.vesselETA),
          vesselETB: this.formatDate(deliveryInfoData.vesselETB),
          deliveryAddress: deliveryInfoData.deliveryAddress,
        })
      }
    })
  }


  private formatDate(dateString: string): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().split('T')[0];
  }

  loadOrderTypeByEditReq() {
    return this.purchaseService.getOrderTypes(0).pipe(map(res => {
      return res.data.filter(i => i.defaultOrderType !== 'Dispatch');
    }))
  }

  //#region  PM Items
  getScrollHeight(): string {
    const headerHeight = 36.188;
    const rowHeight = 35;
    const itemCount = this.itemDataSource?.length || 0;
    const maxHeight = 282;
    const bodyHeight = Math.min(itemCount * rowHeight, maxHeight);

    return (headerHeight + bodyHeight) + 'px';
  }
  getUniqueComponentNames(components) {

    const data = components.split(',');
    const uniqueNames = new Set(data);
    return Array.from(uniqueNames);
  }
  getUniqueMakerName(makerName) {

    const data = makerName.split(',');
    const uniqueNames = new Set(data);
    return Array.from(uniqueNames);
  }
  getUniqueModelNo(modelNo) {

    const data = modelNo.split(',');
    const uniqueNames = new Set(data);
    return Array.from(uniqueNames);
  }
  getUniqueDrawingNo(drawingNo) {

    const data = drawingNo.split(',');
    const uniqueNames = new Set(data);
    return Array.from(uniqueNames);
  }
  getUniqueSerialNo(serialNo) {
    const data = serialNo.split(',');
    const uniqueNames = new Set(data);
    return Array.from(uniqueNames);
  }
  updatePagination(data: any[]) {
    this.filteredData = data;
    this.totalRecords = data.length;
    this.pageTotal = Math.ceil(this.totalRecords / this.pageSize);
    this.currentPage = 1;
    this.paginateData();
  }
  getSpareItems(itemType: string, ids: any, reqId: number) {
    debugger
    this.Isfm.pageNumber.setValue(this.currentPage);
    this.Isfm.pageSize.setValue(this.pageSize);
    this.Isfm.vesselId.setValue(this.selectedVesselId)
    this.Isfm.ids.setValue(ids)
    this.Isfm.reqId.setValue(reqId)
    this.Isfm.orderReferenceType.setValue(this.orderReferenceType)
    let excludedItemIds;
    if (this.rightTableDataSource.length > 0) {
      excludedItemIds = this.rightTableDataSource.map(item => item.itemsId).join(',');
    }
    this.loaderService.setLoadingStatus(true);
    if (itemType === undefined || itemType === null) {
      this.loaderService.setLoadingStatus(false);
    }
    if (['Component', 'Spare'].includes(itemType)) {
      this.requisitionService.getReqItemsInfo(this.ItemsearchForm.value, excludedItemIds).subscribe({
        next: res => {
          this.totalItems = res.total;
          this.pageTotal = Math.ceil(res.total / this.pageSize);
          this.fullData = res.items;
          this.leftTableDataSource = res.items;
          this.loaderService.setLoadingStatus(false);
        },
        error: err => {
          console.log(err)
          this.loaderService.setLoadingStatus(false);
        }
      });
    } else if (['Store', 'Group', 'Template'].includes(itemType)) {
      this.requisitionService.getGroupsInfo(this.ItemsearchForm.value, excludedItemIds).subscribe({
        next: res => {
          this.loaderService.setLoadingStatus(false);
          this.totalItems = res.total;
          this.pageTotal = Math.ceil(res.total / this.pageSize);
          this.fullData = res.items;
          this.leftTableDataSource = res.items;
        },
        error: err => {
          console.log(err)
          this.loaderService.setLoadingStatus(false);
        }
      })
    }
  }
  //#endregion

  normalizeUnit(item: any) {
    if (item.unit === "" || item.unit === "0" || item.unit === null || item.unit === undefined) {
      item.unit = "";
    }
  }
  ItemPageChange(event: any) {
    this.ItemspageNumber = event.page;
    this.Itemsrows = event.rows;
  }

  ItemclearSearchInput() {
    this.Isfm.keyword.setValue('');
    const temId = this.Isfm.templateId.value
    if (this.orderReferenceType === 'Template' && temId === '0') {
      this.leftTableDataSource = this.fullData = []
      this.totalItems = this.pageTotal = 0;
    } else {
      this.ItemApplyFilter()
    }
  }

  ItemApplyFilter() {
    debugger
    if (this.reqId) {
      this.Itemspage = 1; this.ItemspageNumber = 0;
      this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
    }
  }
  getSpareItemsList() {
    this.leftTableDataSource = this.itemData
    this.pageSize = this.totalItems
    this.updateTableData();
  }
  updateTableData() {
    const startIndex = (this.pageNumber - 1) * this.totalItems;
    const endIndex = Math.min(startIndex + this.totalItems, this.totalItems);
    this.leftTableDataSource = this.itemData.slice(startIndex, endIndex);
  }
  getCartItemsInEditReq(Type) {
    return this.shipmasterService.GetCartItemsInfo(Type, this.selectedVesselId).pipe(map(res => {
      if (this.defaultOrderType[0] === 'Service' || this.defaultOrderType[0] === 'Spare') {
        return this.spareItemDataSource = res.data.map(item => {
          this.cartItemId = 'shipSpareId';
          const spareMaster = item.shipSpareMaster;
          if (spareMaster) {
            spareMaster.requiredQuantity = item.requiredQuantity,
              spareMaster.spareAssembly = item.shipComponentSparesLink,
              spareMaster.shipComponentName = item.shipComponentName
          }
          return spareMaster
        }).filter(spareMaster => spareMaster)
      }
      else if (this.defaultOrderType[0] === 'Store') {
        return this.storeItemDataSource = res.data.map(item => {
          this.cartItemId = 'shipStoreId';
          const storeMaster = item.shipStore;
          if (storeMaster)
            storeMaster.requiredQuantity = item.requiredQuantity
          return storeMaster
        }).filter(store => store)
      }
    }))
  }

  transformSpare(item: any): any {
    return {
      itemsId: item.itemsId || 0,
      itemCode: item.inventoryCode || '',
      itemName: item.inventoryName || '',
      partNo: item.partNo || '',
      dwg: item.drawingNo || '',
      maker: item.makerName || '',
      makerReference: item.makerReference || '',
      model: item.modelNo || '',
      minRequired: item.minRequired || 0,
      reqQty: item.requiredQuantity || 0,
      rob: item.rob || 0,
      lpp: item.lpp || 0,
      lpd: item.lpd || 0,
      aq: item.aq || 0,
      unit: item.unit || 0,
      uc: item.uc || 0,
      qu: item.qu || 0,
      dt: item.dt || '',
      id: item.id || 0,
      cost: item.assetCost || 0,
      cbc: item.cbc || 0,
      lowest: item.lowest || 0,
      itemRemarks: '',
      line: item.remarks || '',
      accountCode: item.accountCode || null,
      componentName: item.shipComponentName || '',
      componentCode: item.shipComponentCode || '',
      EquipmentName: item.EquipmentName || '',
      prevReqdQty: item.prevReqdQty || '',
      approvedQty: item.approvedQty || '',
      qtyInUse: item.qtyInUse || '',
      qtyRob: item.qtyRob || '',
      reorderQty: item.reorderQty || '',
      reorderLevel: item.reorderLevel || '',
      maxQuantity: item.maxQuantity || '',
      split: item.split || false,
      asset: item.asset || false,
      additionalRemarks: item.additionalRemarks || '',
      storageLocation: item.storageLocation || '',
      attachments: item.attachments || '',
      spareId: item.shipSpareId || null,
      storeId: item.shipStoreId || null,
      pmReqId: this.reqId,
    }
  }
  transformStore(item: any): any {
    return {
      itemsId: item.itemsId || 0,
      itemCode: item.inventoryCode || '',
      itemName: item.inventoryName || '',
      partNo: item.partNo || '',
      dwg: item.dwg || '',
      makerReference: item.makerReference || '',
      model: item.model || '',
      minRequired: item.minRequired || 0,
      reqQty: item.requiredQuantity || 0,
      rob: item.rob || 0,
      lpp: item.lpp || 0,
      lpd: item.lpd || 0,
      aq: item.aq || 0,
      unit: item.unit || 0,
      uc: item.uc || 0,
      qu: item.qu || 0,
      dt: item.dt || '',
      id: item.id || 0,
      cost: item.assetCost || 0,
      cbc: item.cbc || 0,
      lowest: item.lowest || 0,
      itemRemarks: '',
      remarks: item.remarks || '',
      material: item.material || '',
      description: item.description || '',
      line: item.remarks || '',
      accountCode: item.accountCode || null,
      componentName: item.group.groupName || '',
      componentCode: item.group.groupCode || '',
      EquipmentName: item.EquipmentName || '',
      prevReqdQty: item.prevReqdQty || '',
      approvedQty: item.approvedQty || '',
      qtyInUse: item.qtyInUse || '',
      qtyRob: item.qtyRob || '',
      reorderQty: item.reorderQty || '',
      reorderLevel: item.reorderLevel || '',
      maxQuantity: item.maxQuantity || '',
      split: item.split || false,
      asset: item.asset || false,
      additionalRemarks: item.additionalRemarks || '',
      storageLocation: item.storageLocation || '',
      attachments: item.attachments || '',
      spareId: item.shipSpareId || null,
      storeId: item.shipStoreId || null,
      pmReqId: this.reqId,
    }
  }

  //#region Items List View
  onFilter(event: any) {
    const filters = event.filters;
    const isFilterEmpty = !filters || Object.keys(filters).length === 0 || Object.values(filters).every(arr =>
      Array.isArray(arr) && arr.every(f => !f?.value)
    );
    if (isFilterEmpty) {
      this.tableVisible = false;
      this.cdr.detectChanges();
      this.itemDataSource = this.fullItemsDatasource;
      this.totalRecords = this.filterPageTotal;

      this.zone.onStable.pipe(take(1)).subscribe(() => {
        this.scrollHeight = this.getScrollHeight();
        window.dispatchEvent(new Event('resize'));
        this.tableVisible = true;
      });
      this.cdr.detectChanges();
    } else {
      this.filterItemsData = this.sideNavService.filterData(this.fullItemsDatasource, filters);
      this.itemDataSource = this.filterItemsData;
      this.totalRecords = this.filterItemsData.length;
    }
  }

  getItemIndex(data: any): number {
    return this.itemDataSource.indexOf(data) + 1;
  }
  onSearchItem(query: string) {
    this.Ipfm.keyword.setValue(query);
    this.loadItemsData(this.Itemflag);
  }
  ClearItemSearch(searchInput: HTMLInputElement) {
    searchInput.value = '';
    this.Ipfm.keyword.setValue('');
    this.loadItemsData(this.Itemflag);
  }
  loadItemsData(status: number) {
    debugger
    this.loaderService.setLoadingStatus(true)
    this.selectedItems = []
    if (status == 1) {
      this.deletetooltip = 'UnArchive';
      if ((document.querySelector('.IteamIcon') as HTMLElement) != null) {
        (document.querySelector('.IteamIcon') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
        (document.querySelector('.IteamIcon') as HTMLElement).classList.remove("fa-trash", "text-danger");
      }
      this.isDeletedvalue = true
    }
    else {
      this.deletetooltip = 'Archive';
      if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
        (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
        (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
      }
      this.isDeletedvalue = false
    }
    this.Ipfm.pageSize.setValue(this.itemRow);
    this.Ipfm.pageNumber.setValue(this.itemPageNumber);
    this.Ipfm.status.setValue(status);
    this.Ipfm.reqId.setValue(this.reqId);
    if (this.reqId)
      this.requisitionService.getItemsInfoByPaginator(this.ItemPaginationForm.value).subscribe({
        next: response => {
          debugger
          this.itemDataSource = [];
          this.fullItemsDatasource = [];
          this.cdr.detectChanges();
          this.Itemflag = status;
          this.fullItemsDatasource = response.data.items.map(item => ({
            editMode: false,
            ...item
          }));

          if (this.FitlerDetailLineData === 'temporary') {
            this.itemDataSource = this.fullItemsDatasource.filter(item => item.tempData === true);
          } else if (this.FitlerDetailLineData === 'all') {
            this.itemDataSource = this.fullItemsDatasource;
          }


          this.totalRecords = this.filterPageTotal = this.itemDataSource.length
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

          this.zone.onStable.pipe(take(1)).subscribe(() => {
            this.scrollHeight = this.getScrollHeight();
            window.dispatchEvent(new Event('resize'));
          });

          this.loaderService.setLoadingStatus(false);

        },
        error: err => {
          console.log(err)
          this.loaderService.setLoadingStatus(false)
        }
      });
  }
  //#endregion

  //#region Items Pop Up view 
  ResetTemplate() {
    debugger
    this.Isfm.templateId.setValue('0')
    this.currentIds = '0'
    this.currentPage = 1;
    this.pageSize = this.pageSizeOptions[0];
    this.totalItems = this.pageTotal = 0;
    this.leftTableDataSource = this.fullData = this.selectedLeftTableItems = []
    this.paginateData()
  }
  onTemplateChange(event: any) {
    debugger
    const id = event.target.value;
    if (this.reqId) {
      this.currentPage = 1;
      let selectedItemsData: any[] = []
      this.selectedComponentItems = selectedItemsData;
      this.currentIds = id
      this.Isfm.keyword.setValue('')
      this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
    }
  }
  clearItemsDialogBox() {
    this.selectedComponentName = [];
    this.Isfm.keyword.setValue('')
  }
  onPageSizeChange() {
    this.currentPage = 1;
    this.pageTotal = Math.ceil(this.totalItems / this.pageSize);
    if (this.currentIds !== '0')
      this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
  }
  firstPage() {
    this.currentPage = 1; // Set current page to 1
    if (this.currentIds !== '0')
      this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
  }
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
    }
  }
  nextPage() {
    if (this.currentPage < this.pageTotal) {
      this.currentPage++;
      this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
    }
  }
  lastPage() {
    this.currentPage = this.pageTotal;
    if (this.currentIds !== '0')
      this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
  }
  formatPageNumber(currentPage: number, pageTotal: number): number {
    return pageTotal === 0 ? 0 : currentPage;
  }
  paginateData() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    const pagedData = this.fullData.slice(start, end);
    if (['Spare', 'Component'].includes(this.orderReferenceType)) {
      this.leftTableDataSource = pagedData;
    } else if (['Store', 'Group', 'Template'].includes(this.orderReferenceType)) {
      this.leftTableDataSource = pagedData;
    }
  }
  get showingFrom(): number {
    if (this.totalItems === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }
  get showingTo(): number {
    if (this.totalItems === 0) return 0;
    const to = this.currentPage * this.pageSize;
    return to > this.totalItems ? this.totalItems : to;
  }
  getComponentDropdown(type: string, ids: any) {
    this.requisitionService.GetComponentDropdown(ids, type).subscribe({
      next: (res) => {
        if (res.status === true) {
          if (type !== 'Template') {
            this.componentDropdownList = res.data;
            if (this.componentDropdownList.length == 1) {
              this.selectedComponentName = [this.componentDropdownList[0]]
              this.getComponentItems()
            }
          } else {
            this.templateList = res.data
            this.Isfm.templateId.setValue('0')

            this.fullData = this.leftTableDataSource = [];
            this.totalItems = 0;
            this.currentPage = 1;
            this.pageSize = this.pageSizeOptions[0]; // optional reset to first option
            this.pageTotal = 0;
          }
        }
      }
    })
  }
  getComponentItems() {
    if (this.reqId) {
      this.currentPage = 1;
      let selectedItemsData: any[] = []
      this.selectedComponentItems = selectedItemsData;
      this.currentIds = this.selectedComponentName.length > 0 ? this.selectedComponentName.map(i => i.componentId).join(',') : '0'
      this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
    }
  }

  addItems() {
    this.checkAddItems()
    this.addItemsPopUp = true
  }
  checkAddItems() {
    const hasSavedIds = this.savedIds !== undefined && this.savedIds !== null && this.savedIds !== '';
    const referenceValue = hasSavedIds ? this.savedIds : this.saveValue;
    this.getComponentDropdown(this.orderReferenceType, referenceValue);
  }

  moveItemToRight(): void {
    const selectedItems = this.selectedLeftTableItems.length > 0
      ? this.selectedLeftTableItems
      : [this.leftTableDataSource[0]];
    if (selectedItems[0] != undefined) {
      this.selectedLeftTableItems = []
      this.rightTableDataSource = this.rightTableDataSource.concat(selectedItems);
      this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
    }
  }
  moveAllItemToRight(): void {
    const newData = this.rightTableDataSource.concat(this.leftTableDataSource);
    this.rightTableDataSource = newData;
    this.leftTableDataSource = [];
    this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
  }
  moveItemToLeft(): void {
    const selectedItems = this.selectedRightTableItems.length > 0
      ? this.selectedRightTableItems
      : [this.rightTableDataSource[0]];

    if (selectedItems[0] != undefined) {
      this.rightTableDataSource = this.rightTableDataSource.filter(item => !selectedItems.includes(item));
      this.selectedRightTableItems = []
      this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
    }
  }
  moveAllItemToLeft(): void {
    this.rightTableDataSource = [];
    this.getSpareItems(this.orderReferenceType, this.currentIds, this.reqId);
  }
  storeTableData() {
    this.items = [];
    this.loaderService.setLoadingStatus(true)
    this.rightTableDataSource.forEach((item, index) => {
      const newItem = {
        itemsId: 0,
        accountCode: item.accountCode || null,
        spareId: item.spareId || null,
        storeId: item.storeId || null,
        pmReqId: this.reqId,
        itemCode: item.itemCode || '',
        itemName: item.itemName || '',
        partNo: item.partNo || '',
        dwg: (item.dwg == null || item.dwg == undefined) ? '' : item.dwg.toString() || '',
        maker: (item.maker == null || item.maker == undefined) ? '' : item.maker.toString() || '',
        model: (item.model == null || item.model == undefined) ? '' : item.model.toString() || '',
        serialNo: (item.serialNo == null || item.serialNo == undefined) ? '' : item.serialNo.toString() || '',
        componentType: item.componentType || '',
        makerReference: item.makerReference || '',
        minRequired: item.minRequired || 0,
        reqQty: item.reqQty || 0.00,
        rob: item.rob || 0,
        lpp: item.lpp || 0,
        lpd: item.lpd || 0,
        aq: item.aq || 0,
        unit: item.unit || 0,
        uc: item.uc || 0,
        qu: item.qu || 0,
        dt: item.dt || '',
        id: item.id || 0,
        cost: item.cost || 0,
        cbc: item.cbc || 0,
        lowest: item.lowest || 0,
        itemRemarks: item.itemRemarks || '',
        line: item.line || '',
        componentName: (item.componentName == null || item.componentName == undefined) ? '' : item.componentName.toString() || '',
        componentCode: item.componentCode || '',
        equipmentName: item.equipmentName || '',
        prevReqdQty: item.prevReqdQty || '',
        approvedQty: item.approvedQty || '',
        qtyInUse: item.qtyInUse || '',
        qtyRoB: item.qtyRoB || '',
        reorderQty: item.reorderQty || '',
        reorderLevel: item.reorderLevel || '',
        maxQuantity: item.maxQuantity || '',
        split: item.split || false,
        asset: item.asset || false,
        additionalRemarks: item.additionalRemarks || '',
        storageLocation: item.storageLocation || '',
        remarks: item.remarks || '',
        description: item.description || '',
        material: item.material || '',
        attachments: item.attachments || '',
        vesselId: this.selectedVesselId
      };
      this.items.push(newItem);
    });

    this.requisitionService.addItemsDataList(this.items, this.orderReferenceType).subscribe({
      next: res => {

        if (res.status === true) {
          this.swal.success('Items have been added successfully.');
          this.itemDataSource = [];
          this.rightTableDataSource = [];
          this.loadItemsData(this.Itemflag);

          if (this.MaxDetaildisplay == true) {
            this.MAXLoadItemsData(0);
          }

        }
        this.addItemsPopUp = false;
        this.loaderService.setLoadingStatus(false)
      },
      error: err => {
        console.log(err)
        this.loaderService.setLoadingStatus(false)
      }
    })
  }
  //#endregion

  // method to open the modal in add mode
  loadComponentItems(ids, vesselId, services?) {
    this.requisitionService.getComponentItems(ids, vesselId).subscribe({
      next: (res) => {
        if (res.status === true) {

          this.componentItems = res.data
          if (services) {
            this.serviceObject = { ...services }; // copy data from the selected service
            this.populateForm();
            this.populateJobListForm();
            this.openServiceTypeModal();
          }
        }
      }
    })
  }
  openAddServiceModal() {
    this.isEditMode = false;
    this.modal = 'modal'
    this.modalTarget = 'add-service'
    this.resetForm();
    this.openServiceTypeModal();
    if (this.savedIds !== null && this.savedIds !== '') {
      this.loadComponentItems(this.savedIds, this.vesselId)
    } else {
      this.loadComponentItems(this.saveValue, this.vesselId)
    }
  }
  setDataBsToggle(value: string): void {
    // Dynamically set data-bs-toggle
    const addButton = document.getElementById('add-service-button');
    if (addButton) {
      addButton.setAttribute('data-bs-toggle', value);
    }
  }
  setDataBsTarget(value: string): void {
    // Dynamically set data-bs-target
    const addButton = document.getElementById('add-service-button');
    if (addButton) {
      addButton.setAttribute('data-bs-target', value);
    }
  }
  // method to open the modal in edit mode
  openEditServiceModal(service: any) {
    if (!this.isDeletedvalue && !this.requisitionFullData?.requisitionReview && this.rights.ammendRight && !this.isAssigneeUser && !this.lockAll) {
      this.isEditMode = true;
      if (this.savedIds !== null && this.savedIds !== '') {
        this.loadComponentItems(this.savedIds, this.vesselId, service)
      } else {
        this.loadComponentItems(this.saveValue, this.vesselId, service)
      }
    }
  }
  populateJobListForm() {
    const jobListFormArray = this.serviceTypeForm.get('jobList') as FormArray;
    jobListFormArray.clear(); // Clear existing form array

    // Iterate through jobList and add form group for each job
    for (const job of this.serviceObject.jobList) {
      jobListFormArray.push(this.createJobFormGroup(job));
    }
  }
  createJobFormGroup(job: any): FormGroup {
    return this.fb.group({
      jobId: [job.jobId],
      jobDescription: [job.jobDescription],
      qty: [job.qty],
      unit: [job.unit],
      remarks: [job.remarks],
      attachment: [job.attachment],
      vesselId: [this.selectedVesselId]
    });
  }
  // method to reset the form
  resetForm() {

    this.serviceTypeForm.reset({
      serviceReqId: 0,
      componentId: '',
      serviceName: '',
      serviceDesc: '',
      remarks: '',
      jobList: this.fb.array([]),
      pmReqId: 0,
    })
  }
  // method to populate the form with data from the service object
  populateForm() {
    this.resetForm()
    this.serviceTypeForm.patchValue({ ...this.serviceObject, componentId: this.serviceObject.componentId });
  }
  // method to open the modal
  openServiceTypeModal() {
    $("#add-service").modal('show');
  }
  displayJobListsColumn(): boolean {
    // Check if any row is expanded
    return this.serviceTypeDataSource.some(row => row.isExpanded);
  }
  onSubmit() {
    if (this.reqId) {
      const formData = new FormData();
      const componentId = this.serviceTypeForm.value.componentId
      const componentName = componentId !== null ? this.componentItems.find(i => i.componentId === componentId).componentName : '';
      this.serviceTypeForm.patchValue({ pmReqId: this.reqId, vesselId: this.selectedVesselId, componentName: componentName })
      const data = this.serviceTypeForm.value

      formData.append('data', JSON.stringify(data))
      if (this.serviceTypeForm.valid) {
        this.requisitionService.addServiceType(formData).subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            if (this.reqId) {
              this.clearServiceForm();
              this.loadServiceType(0);
            }
          } else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.clearServiceForm();
            this.loadServiceType(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            if (this.reqId)
              this.loadServiceType(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
          }

          $("#add-service").modal('hide');
        });
      }
    }
  }
  clearServiceForm() {
    this.serviceTypeForm.controls.componentId.setValue('')
    this.serviceTypeForm.controls.serviceName.setValue('')
    this.serviceTypeForm.controls.serviceDesc.setValue('')
    this.serviceTypeForm.controls.remarks.setValue('')
    const jobListArray = this.serviceTypeForm.get('jobList') as FormArray;
    while (jobListArray.length) {
      jobListArray.removeAt(0);
    }
    this.serviceTypeForm.reset();
  }
  loadServiceType(status: number) {
    this.selectedservice = []
    if (status == 1) {
      this.deletetooltip = 'UnArchive';
      if ((document.querySelector('.ServiceDeleteIcon') as HTMLElement) != null) {
        (document.querySelector('.ServiceDeleteIcon') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
        (document.querySelector('.ServiceDeleteIcon') as HTMLElement).classList.remove("fa-trash", "text-danger");
      }
      this.isDeletedvalue = true
    }
    else {
      this.deletetooltip = 'Archive';
      if ((document.querySelector('.ServiceDeleteIcon') as HTMLElement) != null) {
        (document.querySelector('.ServiceDeleteIcon') as HTMLElement).classList.add("fa-trash", "text-danger");
        (document.querySelector('.ServiceDeleteIcon') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
      }
      this.isDeletedvalue = false
    }

    this.requisitionService.getServiceType(status, this.reqId).subscribe(res => {
      if (res.status === true) {
        const dataWithExpansion = res.data.map((item) => {
          // Ensure each item in jobList has the isExpanded property
          item.jobList = item.jobList.map(job => ({ ...job, isExpanded: false }));
          return { ...item, isExpanded: false };
        });

        this.serviceflag = status
        this.serviceTypeDataSource = dataWithExpansion
        this.displayJobListsColumn();

        if (this.workflow == 1 && this.serviceTypeDataSource.length > 0) {
          // this.AssigeenRight();
          this.ShowUserName = true;
        }
        // this.UserByRole();
      }
      else {
        this.serviceTypeDataSource = []
      }
    })
  }

  isCheckboxSelected(id) {
    let index = this.selectedservice.indexOf(id);
    if (index === -1) {
      this.selectedservice.push(id);
    } else {
      this.selectedservice.splice(index, 1);
    }
  }

  deleteService() {
    var message = ""
    var title = "";

    if (this.serviceflag == 1) {
      message = "Un-archived successfully.";
      title = "you want to un-archive data."
    }
    else {
      message = "Archived successfully.";
      title = "you want to archive data."
    }

    const numSelected = this.serviceTypeDataSource.map(service => ({
      ...service,
      jobList: service.jobList.filter(job =>
        this.selectedJobs?.some(selectedJob => selectedJob.jobId === job.jobId))
    })).filter(service => service.jobList.length > 0);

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
          if (this.serviceflag == 0) {
            this.requisitionService.deleteService(numSelected).subscribe(result => {
              this.selectedservice = [];
              this.swal.success(message);
              this.loadServiceType(this.serviceflag);
            })
          } else {
            this.requisitionService.unArchiveService(numSelected).subscribe(result => {
              this.selectedservice = [];
              this.swal.success(message);
              this.loadServiceType(this.serviceflag);
            })
          }
        }
      })
    } else {
      this.swal.info('Select at least one row')
    }
  }

  CloseServiceModal() {
    this.serviceTypeForm.reset();
    this.serviceTypeForm.controls.serviceReqId.setValue('0');
    this.serviceTypeForm.controls.componentId.setValue('');
    (this.serviceTypeForm.controls.jobList as FormArray).clear();
    $('#add-service').modal('hide')
  }

  addJob() {
    const job = this.fb.group({
      jobId: [0],
      jobDescription: ['', Validators.required],
      qty: ['', Validators.required],
      unit: [0, Validators.required],
      remarks: ['', Validators.required],
      attachment: [''],
      vesselId: [],
    });

    const jobListFormArray = this.serviceTypeForm.get('jobList') as FormArray;
    jobListFormArray.push(job);
  }

  removeJob(index: number): void {
    const jobList = this.serviceTypeForm.get('jobList') as FormArray;
    const currentJob = jobList.at(index).value;
    const jobIdToDelete = currentJob.jobId;

    const existingJob = this.serviceTypeDataSource[0]?.jobList.find(
      (job: any) => job.jobId === jobIdToDelete
    );

    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to delete this job?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result: any) => {
      if (result.isConfirmed) {
        if (existingJob) {
          this.requisitionService.deleteJobByData(existingJob).subscribe({
            next: (res: any) => {
              if (res?.status) {
                jobList.removeAt(index);
                this.swal.success(res.message || 'Job successfully deleted.');
              } else {
                this.swal.error(res.message || 'Could not delete job.');
              }
              this.loadServiceType(this.serviceflag);
            },
            error: () => {
              this.swal.error('Failed to communicate with server.');
            }
          });
        } else {
          if (jobList.length >= 1) {
            jobList.removeAt(index);
            this.swal.success('Job successfully removed.');
          }
        }
      }
    });
  }

  formatAccountCodeList(value: string | string[]): string {
    if (Array.isArray(value)) {
      return value.map(String).join(',');
    }
    return value;
  }

  autoSave(partName: string, updatedData?: any): void {
    if (partName == 'header') {
      debugger
      const formPart = this.RequisitionForm.get(partName);
      if (this.isRequisitionApproved) {
        const documentHeaderElement = document.getElementById('documentHeader') as HTMLHeadingElement;
        this.temporaryNumber = documentHeaderElement.textContent;
      }
      let data;
      if (this.descriptionData.length > 0) {
        data = this.descriptionData.map(i => `${i.componentId}/${i.componentName}/${i.componentCode}/${i.makerName}/${i.modelNo}/${i.serialNo}`).join(', ');
      } else {
        data = this.displayValue
      }
      // formPart?.get('orderReference')?.setValue(displayValue);      
      this.resetUserChangeFlag()
      const obj = this.saveValue.split(',');
      this.saveValue = [...new Set(obj)].join(',');
      const headerValue = formPart?.value.documentHeader || '0';
      this.reqData = this.fb.group({
        requisitionId: [formPart?.value.requisitionId || 0],
        descriptionData: [data, Validators.required],
        originSite: [formPart?.value.originSite, Validators.required],
        vesselId: [formPart?.value.vesselId, Validators.required],
        orderTypeId: [formPart?.value.orderTypeId, Validators.required],
        orderReference: [this.saveValue, Validators.required],
        savedIds: [(this.savedIds != null && this.savedIds !== '') ? this.savedIds : this.saveValue, Validators.required],
        departmentId: [formPart?.value.departmentId, Validators.required],
        priorityId: [formPart?.value.priorityId, Validators.required],
        projectNameCodeId: [formPart?.value.projectNameCodeId, Validators.required],
        remarks: formPart?.value.remarks,
        accountCodeList: [this.formatAccountCodeList(this.AccountCodeList) || ''],
        orderReferenceType: [this.orderReferenceType, Validators.required],
        isTemplateSelected: this.isTemplateSelected,
        defectIds: this.defectIds,
      })
      if (this.reqId === 0 || this.reqId === undefined) {
        this.reqData.patchValue({ documentHeader: headerValue })
      }
      this.items = []
      if (this.defaultOrderType[0] !== 'Service') {
        if (this.orderReferenceType === 'Spare' || this.orderReferenceType === 'Store') {
          this.itemDataSource.map(item => {
            const newItem = {
              itemsId: item.itemsId || 0,
              spareId: item.spareId || null,
              storeId: item.storeId || null,
              itemCode: item.itemCode || '',
              itemName: item.itemName || '',
              partNo: item.partNo || '',
              availableQty: item.minimumLevel || '',
              dwg: item.dwg || '',
              maker: item.maker || '',
              makerReference: item.makerReference || '',
              model: item.model || '',
              material: item.material || '',
              description: item.description || '',
              remarks: item.remarks || '',
              minRequired: item.minRequired || 0,
              reqQty: item.reqQty || 0.00,
              rob: item.rob || 0,
              lpp: item.lpp || 0,
              lpd: item.lpd || 0,
              aq: item.aq || 0,
              unit: item.unit || 0,
              uc: item.uc || 0,
              qu: item.qu || 0,
              dt: item.dt || '',
              id: item.id || 0,
              cost: item.cost || 0,
              cbc: item.cbc || 0,
              lowest: item.lowest || 0,
              itemRemarks: item.itemRemarks || '',
              line: item.line || '',
              accountCode: item.accountCode || null,
              componentName: item.componentName || '',
              componentCode: item.componentCode || '',
              equipmentName: item.equipmentName || '',
              prevReqdQty: item.prevReqdQty || '',
              approvedQty: item.approvedQty || '',
              qtyInUse: item.qtyInUse || '',
              qtyRoB: item.qtyRoB || '',
              reorderQty: item.reorderQty || '',
              reorderLevel: item.reorderLevel || '',
              maxQuantity: item.maxQuantity || '',
              split: item.split || false,
              asset: item.asset || false,
              additionalRemarks: item.additionalRemarks || '',
              storageLocation: item.storageLocation || '',
              attachments: item.attachments || '',
              pmReqId: this.reqId,
              vesselId: this.selectedVesselId,
              tempData: item.tempData
            };
            this.items.push(newItem);
          });
        }
      }
      this.setUserChangeFlag()
      if (partName == 'header' && this.reqData.value != null && this.reqData.valid) {
        this.loaderService.setLoadingStatus(true)
        var payload = {
          Requisition: this.reqData.value,
          items: this.items,
          templateItems: this.templateItems,
          workflow: this.workflow.toString()
        }
        if (payload) {
          this.requisitionService.addRequisitionMaster(payload).subscribe({
            next: (data: any) => {
              this.saveValue = ''
              this.reqId = data.data;
              if (this.reqId !== null && this.reqId !== 0 && this.reqId !== undefined) {
                this.isAttachmentButtonVisible = true;
              }
              // this.vesselId = data.vesselId;
              this.saveValue = data.saveValue

              this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
                this.router.navigate(['/pmsOverview/RequisitionsNew', this.reqId]);
              });

              this.temporaryNumber = data.documentHeader
              this.approvestatus = data.approvedReq
              formPart?.patchValue({ requisitionId: data.data })
              if (data.message == "data added") {
                this.swal.success('Added successfully.');
              }
              else if (data.message == "Update") {
                this.swal.success('Data has been updated successfully.');
              }
              else if (data.message == "duplicate") {
                this.swal.info('Data already exist. Please enter new data');
              }
              else if (data.message == "not found") {
                this.swal.info('Data exist not exist');
              }
              else {
                this.swal.info(data.message);
              }
              this.loadData(0)
              this.loaderService.setLoadingStatus(false)
            },
            error: (error: any) => {
              this.loaderService.setLoadingStatus(false)
              console.log(error)
            }
          })
        }
      }
    } else if (partName == 'delivery') {
      if (this.reqId) {
        const formPart = this.RequisitionForm.get(partName);
        var Error = this.InputDateCheck();
        if (Error != 'NULL') {
          this.swal.error(Error);
          this.HitInput = ""
          return this.loadDeliveryInfo();
        }
        var locationName: ''
        var portData: any[] = []
        if (this.selectedPort) {
          locationName = this.selectedPort
          portData = this.selectedPort
          formPart?.patchValue({
            reqIds: this.reqId,
            expectedDeliveryPort: locationName,
            vesselId: this.selectedVesselId
          })
        }
        if (partName == 'delivery' && formPart != null && formPart.valid) {
          var data = {
            delInfoId: formPart.value.delInfoId,
            expectedDeliveryPort: formPart.value.expectedDeliveryPort,
            expectedDeliveryDate: formPart.value.expectedDeliveryDate == '' ? null : formPart.value.expectedDeliveryDate,
            vesselETA: formPart.value.vesselETA == '' ? null : formPart.value.vesselETA,
            vesselETB: formPart.value.vesselETB == '' ? null : formPart.value.vesselETB,
            deliveryAddress: formPart.value.deliveryAddress,
            reqIds: formPart.value.reqIds,
            vesselId: formPart.value.vesselId,
          }
          this.loaderService.setLoadingStatus(true)
          this.requisitionService.addDeliveryAddress(data).subscribe({
            next: data => {
              if (data.message == "data added") {
                this.swal.success('Added successfully.');
              }
              else if (data.message == "updated") {
                this.swal.success('Data has been updated successfully.');
              }
              else if (data.message == "duplicate") {
                this.swal.info('Data already exist. Please enter new data');
              }
              else if (data.message == "not found") {
                this.swal.info('Data exist not exist');
              }
              else {
              }
              this.loaderService.setLoadingStatus(false)
            },
            error: error => {
              console.error('Service error:', error);
              this.loaderService.setLoadingStatus(false)
            }
          });
        }
      }
    }
    else if (partName == 'items' && updatedData) {

      if (this.reqId) {
        const itemToSend = {
          ...updatedData,
          vesselId: this.selectedVesselId
        };

        this.requisitionService.addItemsDataList([itemToSend], this.orderReferenceType).subscribe({
          next: res => {
            if (res.message == "All items added")
              this.swal.success('Added successfully.');
            else if (res.message == "All items updated")
              this.swal.success('Updated successfully.');
          },
          error: err => {
            console.error('Service error:', err);
          }
        });
      }
    }
  }

  GetunitList() {
    this.unitmasterservice.GetunitList(0)
      .subscribe(response => {
        this.unitmasterlist = response.data;
      });
  }

  //#region  Approvel Requisition Start
  sendApprove() {
    this.requisitionService.sendApprove(this.reqId)
      .subscribe(response => {
        if (response.message != undefined) {
          this.swal.error('After saving the data, proceed with the approval.')
        }
        if (response.message == undefined) {

          this.approvestatus = response.data.approvedReq;
          this.swal.success('Successfully sent for approval.')
          this.router.navigate(['/Requisition/Requisitionslist']);
        }
      });
  }


  FinalApprove(form: any, Action) {
    if (this.workflow == 1) {
      if (form.value.assignee == "" || form.value.assignee == null && form.value.workQueueTransitionId == "" || form.value.workQueueTransitionId == null) {
        this.ActionStatus = Action;
        this.wf.workQueueTransitionId.setValue('');
        this.wf.assignee.setValue('');
        this.wf.departmentId.setValue('0');
        this.wf.assigneeTransitionDate.setValue(this.formatDate(new Date().toString()));
        this.wf.comment.setValue('');
        this.WorkQueueTransitionRole = [];
        this.HideTransationAfterManual = false;
        this.HideTransationBeforeManual = false;
        this.ShowTransationAction = true;
        this.AssigneeDateHide = false;
        this.undisabled = false
      }

      if (Action === 'Approved') {
        if (this.requisitionFullData != null) {
          this.requisitionService.getItemsCheckUnitAndQty(this.reqId, this.requisitionFullData.pmOrderType.defaultOrderType)
            .subscribe(response => {
              if (response.data == 1) {
                if (this.requisitionFullData.pmOrderType.defaultOrderType !== 'Service') {
                  this.swal.error("Please Check the item's unit or required quantity.");
                } else {
                  this.swal.error("Please Check the service job's unit or required quantity.");
                }
                this.ReviewCloseModal()
                return;
              }
              else if (response.data === -1) {
                if (this.requisitionFullData.pmOrderType.defaultOrderType !== 'Service') {
                  this.swal.error("No item lines have been added. Please add items.")
                } else {
                  this.swal.error("No Services have been added. Please add Services.")
                }
                this.ReviewCloseModal()
                return;
              } else {
                const uniqueData = Array.from(new Map(this.WorkQueueTransApprove.map(item => [item.workQueueTransitionId, item])).values());
                this.WorkQueueTransAction = uniqueData;
                $('#transit').modal('show');
              }
            })
        }
      }
      if (Action === 'Rejected') {
        const uniqueData = Array.from(new Map(this.WorkQueueTransReject.map(item => [item.workQueueTransitionId, item])).values());
        this.WorkQueueTransAction = uniqueData;
      }
      if (Action === 'Cancel') {
        const uniqueData = Array.from(new Map(this.WorkQueueTransCancel.map(item => [item.workQueueTransitionId, item])).values());
        this.WorkQueueTransAction = uniqueData;
      }
      if (Action !== 'Approved')
        $('#transit').modal('show');

      const commentControl = this.WorkFlowForm.get('comment');

      if (form.value.assignee != "" && form.value.workQueueTransitionId != "" && commentControl?.invalid) {
        return this.swal.error('Please fill in the comment field.')
      }

      if (form.value.assignee != "" && form.value.workQueueTransitionId != "" && commentControl?.valid) {
        var jsonObj = {
          roleId: form.value.assignee.roleId,
          userId: form.value.assignee.userId,
          workQueueTransitionId: form.value.workQueueTransitionId,
          comment: form.value.comment,
          Action: Action,
          approvestatus: this.approvestatus,
          vesselId: this.vesselId,
          RequisitionId: this.reqId,
          workflow: this.workflow,
          DocHeader: this.DocHeader,
          TargetDate: form.value.assigneeTransitionDate,
          NewStatus: this.WorkQueueTransAction.filter(x => x.workQueueTransitionId == form.value.workQueueTransitionId).map(x => x.workQueueStateName).toString()
        };
        const fmdata = new FormData();
        fmdata.append('data', JSON.stringify(jsonObj));

        this.requisitionService.NewFinalapprove(fmdata)
          .subscribe(result => {
            if (result.status === true) {
              // this.loadData(0);       
              this.swal.success('Action performed successfully.');
              $('#transit').modal('hide');
              window.location.reload();
            } else {
              if (result.message === 'Requisition number not generated.') {
                this.swal.success('Requisition number could not be generated successfully. Please try again later.');
              } else {
                this.swal.error('An unexpected error occurred. Please contact support if the issue persists.');
              }
              $('#transit').modal('hide');
              this.loadData(0);
            }
          })
      }
    }
    else {
      this.FinalApproveZero(Action)
    }
  }

  FinalApproveZero(Action) {

    var message = "";
    if (Action == 'Approved')
      message = 'Are you certain you want to proceed with the approval? ';

    if (Action == 'Rejected')
      message = 'Are you certain you want to proceed with the reject?'
    if (Action == 'Cancel')
      message = 'Are you certain you want to proceed with the cancel? ';

    var title = "";
    Swal.fire({
      title: message,
      text: title,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        var jsonObj = {
          Action: Action,
          approvestatus: this.approvestatus,
          vesselId: this.vesselId,
          RequisitionId: this.reqId,
          workflow: this.workflow,
          DocHeader: this.DocHeader,
        };
        const fmdata = new FormData();
        fmdata.append('data', JSON.stringify(jsonObj));
        this.requisitionService.NewFinalapprove(fmdata)
          .subscribe(result => {
            this.swal.success('Action performed successfully.');
            this.router.navigate(['/Requisition/Requisitionslist']);
          })
      }
    })



  }

  downloadNotepad() {
    var CompDetail = "";
    if (this.descriptionData.length > 0)
      // CompDetail = this.descriptionData[0].componentName + '/' + this.descriptionData[0].componentCode + '/' +
      // this.descriptionData[0].makerName + '/' + this.descriptionData[0].modelNo + '/' + this.descriptionData[0].serialNo;

      CompDetail = this.descriptionData[0].componentName;

    this.ReqData = this.requisitionFullData;

    if (this.ReqData == undefined) {
      this.swal.error('Please save your data before downloading the RTO file.')
    }

    if (this.ReqData.orderReferenceType == "Group") {
      this.codeAccount = this.ReqData.accountCodeList
      this.fileDes = "StarIPS"
      this.DescriptionName = this.ReqData?.descriptionData?.toString() == null ? '' : this.ReqData?.descriptionData?.toString();
    }
    if (this.ReqData.orderReferenceType == "Component") {
      this.codeAccount = this.ReqData.accountCodeList
      this.fileDes = "TmMASTER"
      this.DescriptionName = CompDetail.toString();
    }
    if (this.ReqData.orderReferenceType == "Store") {
      this.codeAccount = this.ReqData.accountCodeList
      this.fileDes = "StarIPS"
      this.DescriptionName = this.ReqData?.descriptionData?.toString() == null ? '' : this.ReqData?.descriptionData?.toString();
    }
    if (this.ReqData.orderReferenceType == "Spare") {
      this.codeAccount = this.ReqData.accountCodeList
      this.fileDes = "TmMASTER"
      this.DescriptionName = CompDetail.toString();
    }
    let Dates = this.datePipe.transform(this.ReqData.recDate, 'yyyyMMdd');
    // let year = this.datePipe.transform(this.ReqData.recDate, 'yy');
    let year = this.datePipe.transform(new Date(), 'yy');


    let documentHeader = this.ReqData.documentHeader.slice(-3).trim()

    let PriorityNumber = 0;

    if (this.ReqData.pmPreference.description != null) {

      let value = this.ReqData.pmPreference.description.toLowerCase()

      if (value == "normal")
        PriorityNumber = 1
      if (value == "critical" || value == "urgent")
        PriorityNumber = 2
    }

    let stepData = `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('Requisition data transfer in ${this.fileDes}');
FILENAME('C:\\inetpub\\PmsAship\\ExportedFile\\Rto\\'${this.ReqData.vessel.vesselCode}${year + '' + documentHeader}.RTO','${Dates}');
ENDSEC;
DATA;`;

    stepData += `
   
#1=Requisition_ship_to_PO_step_1('${this.ReqData.vessel.vesselCode}','${year + '/' + documentHeader}','${this.DescriptionName}',${PriorityNumber},'${Dates}','','','${this.ReqData.departments.departmentName}','','${this.codeAccount == null ? '' : this.codeAccount}','','','','',${this.ReqData.remarks})`;


    this.requisitionService.RTOGetItems(this.ReqData.requisitionId, 0).subscribe(response => {

      const uniqueItems = response.data;

      uniqueItems.forEach((item, index) => {
        stepData += `
#${index + 2}=Items_for_ordering_mr('${this.ReqData.vessel.vesselCode}','${year + '/' + documentHeader}','${index + 1}','${item.partNo}','${item.itemName}','${item.drawingNo}','','','${item.makerName}','','${item.partNo}','0','${item.unit == "0" ? '' : item.unit}','${item.reqQty}','','','${item.modelNo}','${item.shipComponentName}','','${item.componentType == null ? '' : item.componentType}','${item.serialNo == null ? '' : item.serialNo}','','','','','','','');`;
      });


      if (this.serviceTypeDataSource !== undefined) {


        const jobToAdd = this.serviceTypeDataSource.map(item => ({
          serviceName: item.serviceName,
          jobList: item.jobList
        })
        );
        let jobNumber = 1;
        jobToAdd.forEach((item, index) => {

          // Add jobList details to the stepData
          item.jobList.forEach((job, jobIndex) => {
            stepData += `,
#${jobNumber + 1}=Service_for_ordering_mr('${job.jobDescription}','${job.qty}','','','${job.unit}','','','${job.remarks}','','','','','','','')`;
            jobNumber++;
          });
        });
      }
      stepData += `
ENDSEC;`;

      // Convert the content to a Blob
      const blob = new Blob([stepData], { type: 'text/plain;charset=utf-8' });

      let filesaveName = this.ReqData.vessel.vesselCode + year + documentHeader + '.RTO';
      // Use FileSaver.js to save the file
      saveAs(blob, filesaveName);
    });
  }
  //#endregion Approvel Requisition End

  //#region AttachmentItem 
  fillattachmenttype() {
    this.typemasterService.getAttachmentTypes(0).subscribe({
      next: response => {
        if (response.status) {
          this.attachmenttypelist = response.data.filter(x => x.module == 'Purchase');
        } else {
          this.attachmenttypelist = [];
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  openAttachmentItem(id, pageName, tableName, isDeleted = false) {
    debugger
    if (isDeleted) return;
    this.GetItemId = id;
    this.attchmentTableName = tableName;
    if (this.GetItemId !== 0 || this.GetItemId !== undefined) {
      this.loadItemAttachment(0, id, pageName, tableName);
      this.attachmentModalVisible = true;
      this.clearItemAttachmentfrm();
    }
  }

  CloseAttachmentItem() {
    this.myItemFiles = [];
    this.listItemOfFiles = [];
    this.atfm.attachmentTypeId.setValue('');
    this.atfm.description.setValue('');
    this.atfm.attachment.setValue('');   
    if (this.attchmentTableName === 'tblPMRequisitions')
      this.loadData(0)
    else if (this.attchmentTableName === 'tblPmReqItems')
      this.loadItemsData(0)
    else if (this.attchmentTableName === 'tblPMReqServiceJobList')
      this.loadServiceType(0)
  }

  loadAttachment(status: number) {
    const pageName = this.atfm.pageName.value
    const id = this.atfm.tablePkeyId.value
    const tableName = this.atfm.tableName.value
    this.loadItemAttachment(status, id, pageName, tableName)
  }

  loadItemAttachment(status: number, id: number, pageName: string, tableName: string) {
    this.selectionattachment = []
    if (status == 1) {
      this.deletetooltip = 'UnArchive';
      if ((document.querySelector('.attach') as HTMLElement) != null) {
        (document.querySelector('.attach') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
        (document.querySelector('.attach') as HTMLElement).classList.remove("fa-trash", "text-danger");
      }
    }
    else {
      this.deletetooltip = 'Archive';
      if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
        (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
        (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
      }
    }
    this.atfm.tablePkeyId.setValue(id);
    this.atfm.tableName.setValue(tableName);
    this.atfm.pageName.setValue(pageName);
    this.atfm.vesselId.setValue(this.selectedVesselId);
    this.purchaseService.getmattachment(status, pageName, id, tableName)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
        $("#collapse10").collapse('hide')
        this.loadUser();
      });
  }

  loadUser() {
    this.userService.getLineManagers(0)
      .subscribe(response => {
        this.userData = response.data;
      });
  }
  getUserName(userId) {
    if (userId != null && userId != undefined) {

      var UserName = this.userData?.filter(x => x.userId == userId);
      return UserName[0]?.firstName + ' ' + UserName[0]?.lastName;
    }
    else
      return '';
  }

  DeleteItemAttachment() {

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
    const numSelected = this.attachmentdataSource.filter((val) => this.selectionattachment?.includes(val))
      .map(item => ({ ...item, ReqId: this.reqId, workflowStatus: this.approvestatus }));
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
          this.requisitionService.archiveAttachments(numSelected).subscribe((res: any) => {

            if (res.status === true) {

              // this.selectionattachment.clear();
              this.swal.success(message);
              this.loadItemAttachment(this.flag, res.tablePkId, res.pageName, res.tableName);
            }
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }


  submitItemAttachmentfrm(form: any) {
    this.GetItemId
    if (this.GetItemId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }
    if (this.myItemFiles.length === 0) {
      this.swal.error('Firstly please add attachment ');
      return;
    }

    if (this.updateAttachment == true) {
      if (this.listItemOfFiles.length !== 1) {
        this.swal.error("Please select only one attachment while updating..");
        return;
      }

      if (!(this.listItemOfFiles[0] instanceof File)) {

        if (this.updateAttachmentName === this.listItemOfFiles[0].name &&
          this.updateAttachmentDescription === this.attachmentfrm.value.description &&
          this.updateAttachmentTypeId === this.attachmentfrm.value.attachmentTypeId) {
          this.swal.error("Please select the new attachment");
          return;
        }
      }
    }

    this.getDataReqwithId(this.reqId);

    this.atfm.requisitionId.setValue(this.reqId);
    this.atfm.workflowStatus.setValue(this.approvestatus);

    this.atfm.tablePkeyId.setValue(this.GetItemId);

    let formValues = form.value;

    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));

    if (this.fileItemToUpload != null) {

      this.myItemFiles.forEach((f) => fmdata.append('attachment', f));
    }

    this.purchaseService.addattachment(fmdata)
      .subscribe(res => {

        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.clearItemAttachmentfrm();
          (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
          this.loadItemAttachment(0, res.id, res.pageName, res.tableName);
          this.myItemFiles.length === 0;
          this.fileInput.nativeElement.value = '';
        }
        else if (res.message == "updated") {

          this.swal.success('Data has been updated successfully.');
          this.clearItemAttachmentfrm();
          (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
          this.loadItemAttachment(0, res.id, res.pageName, res.tableName);
          this.myItemFiles.length === 0;
          this.fileInput.nativeElement.value = '';

        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {

        }
      });
  }

  getDataReqwithId(reqId) {
    this.requisitionService.getRequisitionById(reqId)
      .subscribe(response => {
        this.requisitionWithIDAutoSave = response.data;
      });
  }

  FileItemSelect(event) {

    if (event.target.files.length > 0) {

      const file = event.target.files[0];
      this.fileItemToUpload = file;
      this.FileName = file.name;

      for (var i = 0; i <= event.target.files.length - 1; i++) {

        this.myItemFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.listItemOfFiles.indexOf(selectedFile.name) === -1) {
          this.fileItemList.push(selectedFile);
          this.listItemOfFiles.push(selectedFile);
        }
      }
    } else {
      this.FileName = "Choose file";
    }
  }

  clearItemAttachmentfrm() {
    this.myItemFiles = [];
    this.listItemOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    // this.atfm.attachment.setValue('');
    (document.getElementById('collapse10') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
  }






  // CloseAttachmentForm() {

  //   this.myItemFiles = [];
  //   this.listItemOfFiles = [];

  //   this.atfm.attachmentTypeId.setValue('');
  //   this.atfm.description.setValue('');
  //   this.atfm.attachment.setValue('');
  //   (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
  // }

  removeItemSelectedFile(index) {
    // Delete the item from fileNames list
    this.listItemOfFiles.splice(index, 1);
    // delete file from FileList
    this.fileItemList.splice(index, 1);
    this.myItemFiles.splice(index, 1);
  }

  UpdateItemAttach(id) {

    this.purchaseService.GetattachmentById(id)
      .subscribe((response) => {
        this.listItemOfFiles = [];
        this.myItemFiles = [];
        this.updateAttachment = true;
        $("#collapse10").collapse('show')
        if (response.status) {

          this.attachmentfrm = this.fb.group({
            purchaseAttachmentId: [0],
            attachmentTypeId: ['', [Validators.required]],
            tableName: [''],
            tablePkeyId: [],
            pageName: [''],
            attachment: [''],
            description: [''],
            vesselId: [],
            requisitionId: [],
            workflowStatus: [],

          });

          this.updateAttachmentName = response.data.filename;
          this.updateAttachmentDescription = response.data.description;
          this.updateAttachmentTypeId = response.data.attachmentTypeId;

          this.attachmentfrm.patchValue(response.data);
          this.fileItemUrl = response.data.filePath;
          this.pkey = response.data.purchaseAttachmentId;
          const obj =
          {
            name: response.data.filename,
            size: parseInt(response.data.fileSize) * 1024
          }
          this.listItemOfFiles.push(obj);

          this.myItemFiles.push(obj);
        }
      });
  }

  // showItemAttachment(filePath) {
  //   if (filePath.indexOf(".") !== -1) {
  //     window.open(environment.url + filePath);
  //   }
  //   else {
  //     this.swal.info('No attachment found');
  //   }
  //   $('.tooltip').remove();

  // }

  showItemAttachment(filePath: string) {
    const baseUrl = environment.url.endsWith('/') ? environment.url : environment.url + '/';
    this.dialog.open(DocViewerComponent, {
      width: '80%',
      contentStyle: { 'max-height': '90vh', overflow: 'auto', padding: '0' },
      styleClass: 'custom-dialog-container',  // ✅ this replaces panelClass
      data: { filepath: baseUrl + filePath, filename: null },
      closable: true,
      showHeader: false
    });
  }

  //#endregion

  //#region Edit ROB Pop Up Modal
  openEditRob(data) {
    console.log(data)
    this.showRobPopUp = true
    this.type = data.spareId != null ? 'Spare' : data.storeId != null ? 'Store' : '';
    this.dataStockReconciliation = [data]
  }
  SubmitStockReconciliation() {

    if (this.dataStockReconciliation[0].tempData == true) {

      this.autoSave('items', this.dataStockReconciliation[0])
    }

    this.dataStockReconciliation.forEach(data => {
      let idToSend = '';
      if (data.spareId != null) {
        idToSend = data.spareId;
      } else if (data.storeId != null) {
        idToSend = data.storeId;
      }

      const dataToSend = {
        spareId: idToSend,
        newRob: data.rob,
        type: this.type
      }
      this.requisitionService.editRobData(dataToSend).subscribe(res => {
        if (res.status == true) {
          this.showRobPopUp = false;
          this.autoSave('items', data)
        }
      })
    });
  }

  //#region Items Delete Function
  deleteItems() {
    var message = ""
    var title = "";

    if (this.Itemflag == 1) {
      message = "Un-archived successfully.";
      title = "you want to un-archive data."
    }
    else {
      message = "Archived successfully.";
      title = "you want to archive data."

    }
    const numSelected = this.selectedItems;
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
          this.requisitionService.deleteItemsInfo(numSelected).subscribe(result => {
            this.selectedItems = [];

            this.swal.success(message);
            this.loadItemsData(this.Itemflag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }
    // const selectedIds = this.displayFinalSpareItems
    //   .filter(item => item.selected);
    // this.requisitionService.deleteItemsInfo(selectedIds).subscribe(res => {
    //   if (res) {
    //     this.loadDisplayItems();
    //   }
    //  
    // })
  }

  itempaginate(event) {
    const selectedValue = (event.target as HTMLSelectElement).value;
    this.itemrows = parseInt(selectedValue)
  }
  onPageChange(event: any) {

    this.itemPageNumber = event.page;
    this.itemRow = event.rows;

    this.loadItemsData(this.Itemflag);
  }


  getDeliveryDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  onChangeInput(value) {
    this.HitInput = value;
  }

  InputDateCheck(): string {

    const today = new Date().toISOString().split('T')[0];
    const ExpectedDeliveryDate = document.querySelector('[name="expectedDeliveryDate"]') as HTMLInputElement;
    const ExpectedDeliveryDateValue = ExpectedDeliveryDate?.value;
    const VesselETA = document.querySelector('[name="vesselETA"]') as HTMLInputElement;
    const VesselETAValue = VesselETA?.value;
    const VesselETD = document.querySelector('[name="vesselETB"]') as HTMLInputElement;
    const VesselETDValue = VesselETD?.value;
    const TargetDate = document.querySelector('[name="targetDate"]') as HTMLInputElement;
    const TargetDateValue = TargetDate?.value;

    const formPart = this.RequisitionForm.get('delivery');


    if (this.HitInput == 'expectedDeliveryDate' && ExpectedDeliveryDateValue != ""
      && new Date(ExpectedDeliveryDateValue) < new Date(today)) {

      formPart?.get('expectedDeliveryDate')?.setValue("");
      return 'Expected Delivery Date cannot be in the past.';

    }
    else if (this.HitInput == 'vesselETA' && VesselETAValue != "" && VesselETDValue != ""
      && new Date(VesselETAValue) > new Date(VesselETDValue)) {

      formPart?.get('vesselETB')?.setValue("");
      this.HitInput = ""
    }
    else if (VesselETAValue == "" && VesselETDValue != "") {
      return 'Firstly, select Vessel ETA Date.';
    }

    else if (this.HitInput == 'vesselETB' && VesselETDValue != ""
      && new Date(VesselETDValue) < new Date(VesselETAValue)) {

      formPart?.get('vesselETB')?.setValue("");
      return 'Vessel ETD cannot be earlier than Vessel ETA.';

    }
    else if (this.HitInput == 'TargetDate' && TargetDateValue != ""
      && new Date(TargetDateValue) < new Date(today)) {
      this.wf.assigneeTransitionDate.setValue(this.formatDate(new Date().toString()));
      this.swal.error('Target date cannot be earlier than the current date.');
    }
    else if (this.HitInput == 'TargetDate' && this.MaxAssigneedate != "" && TargetDateValue != ""
      && new Date(TargetDateValue) > new Date(this.MaxAssigneedate)) {
      this.wf.assigneeTransitionDate.setValue(this.formatDate(new Date().toString()));
      this.swal.error('Target date cannot be later than the maximum allowed date.');
    }
    else if (this.HitInput == 'TargetDate' && this.MaxAssigneedate == "" && TargetDateValue != "") {
      this.wf.assigneeTransitionDate.setValue(this.formatDate(new Date().toString()));
    }
    return 'NULL';
  }

  onDateChanged(event: Event) {

    const value = (event.target as HTMLInputElement).value;
    if (!value || value.length !== 10) return;

    const parsedDate = new Date(value);
    const year = parsedDate.getFullYear();

    if (isNaN(parsedDate.getTime()) || year < 1900) {
      return;
    }
    this.autoSave('delivery');
  }

  // getMinVesselETADate(DeliveryDate) {

  //   if (DeliveryDate != '') {

  //     const expectedDeliveryDate = new Date(DeliveryDate);
  //     expectedDeliveryDate.setDate(expectedDeliveryDate.getDate());
  //     return expectedDeliveryDate.toISOString().split('T')[0];
  //   } else {

  //     return '';
  //   }
  // }

  getMinVesselETBDate(vesselETADate) {
    if (vesselETADate != '') {
      const vesselETA = new Date(vesselETADate);
      // vesselETA.setDate(vesselETA.getDate());
      return vesselETA.toISOString().split('T')[0];
    }
    else {
      return '';
    }
  }

  createRFQ() {
    if (this.reqId) {
      this.WorkQueueTransCreate
      if (this.WorkQueueTransCreate[0].action == "Create") {
        let data = this.WQTTargetData.filter(x => x.nextStage == this.WorkQueueTransCreate[0].workQueueStateName)

        if (data.length > 0) {
          let days = data[0].days;
          let currentDateString = this.formatDate(this.requisitionFullData.targetDate);
          if (currentDateString) {
            let currentDate = new Date(currentDateString);
            currentDate.setDate(currentDate.getDate() + days);
            // Format the new date to 'dd/MMM/yyyy' format
            let formattedDate = this.formatDate(currentDate.toISOString());
            // Update the value in the form control
            this.CreateRFQTargetDate = formattedDate;
          }
        }
        else {
          this.CreateRFQTargetDate = (this.formatDate(new Date().toString()));
        }
        var jsonObj = {
          workQueueTransitionId: this.WorkQueueTransCreate[0].workQueueTransitionId,
          Action: this.WorkQueueTransCreate[0].action,
          roleId: this.WorkQueueTransCreate[0].roleId,
          approvestatus: this.approvestatus,
          vesselId: this.vesselId,
          RequisitionId: this.reqId,
          TargetDate: this.CreateRFQTargetDate,
          NewStatus: this.WorkQueueTransCreate[0].workQueueStateName
        };
        const fmdata = new FormData();
        fmdata.append('data', JSON.stringify(jsonObj));

        Swal.fire({
          title: 'Are you sure?',
          text: "Do you want to create an RFQ?",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes',
          cancelButtonText: 'No'
        }).then((result) => {
          if (result.value) {
            this.loaderService.setLoadingStatus(true)
            const token = localStorage.getItem('jwtToken');
            const userId = localStorage.getItem('userId');
            const userName = localStorage.getItem('userName');
            const refreshToken = localStorage.getItem('refreshToken');
            this.ViewRFQButton = false; this.TempItemIcon = false; this.requisitionFullData?.requisitionReview == false;
            this.ApproveRight = false; this.RejectRight = false; this.CancelRight = false;
            this.requisitionService.addRfqById(fmdata).subscribe({
              next: res => {
                if (res.status === true) {
                  if (res.message == "Add RFQ") {
                    this.swal.success('RFQ Created successfully.');
                    if (token && refreshToken) {
                      const baseUrl = this.purchaseUrl + 'Requisition/RfqCreate/' + res.data;
                      const url = `${baseUrl}?jwtToken=${encodeURIComponent(token || '')}&userId=${userId}
                      &userName=${encodeURIComponent(userName || '')}&refreshToken=${encodeURIComponent(refreshToken || '')}`;
                      window.open(url, '_blank');
                    }
                  }
                  else if (res.message == "updated") {
                    this.swal.success('Data has been updated successfully.');
                  }
                  else if (res.message == "Duplicate RFQ") {
                    this.swal.info('RFQ already exist. Please Create new data');
                  }
                  else if (res.message == "not found") {
                    this.swal.info('Data exist not exist');
                  }
                  else {
                  }
                }
                this.loadData(0)
                this.cdr.detectChanges()
                this.loaderService.setLoadingStatus(false)
              },
              error: err => {
                this.loaderService.setLoadingStatus(false)
              }
            })
          }
        })
      }
    }
  }

  OpenRFQ() {
    if (this.rfqId > 0) {
      const token = localStorage.getItem('jwtToken');
      const userId = localStorage.getItem('userId');
      const userName = localStorage.getItem('userName');
      const refreshToken = localStorage.getItem('refreshToken');
      if (token && refreshToken) {

        const baseUrl = this.purchaseUrl + 'Requisition/RfqCreate/' + this.rfqId;
        const url = `${baseUrl}?jwtToken=${encodeURIComponent(token || '')}&userId=${userId}&userName=${encodeURIComponent(userName || '')}
            &refreshToken=${encodeURIComponent(refreshToken || '')}`;
        window.open(url, '_blank');
      }
    }





    //   this.router.navigate(['/Requisition', 'RfqCreate', response.data]);

  }

  clearItemtb(table: Table) {
    this.selectedLeftTableItems = []
    table.clear();
  }

  loadReqItemModifyColumn() {
    let tableName = 'ReqItem';
    let HeaderName = this.HeaderName;
    this.purchaseService.ReqItemModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });

  }

  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }

  showDialog() {

    let tableName = 'ReqItem';
    let HeaderName = this.HeaderName;
    this.purchaseService.ReqItemModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
        this.displayDialog = true
      });

  }

  updateSave() {
    this.purchaseService.updateReqItemModifyColumn(this.modifiycolumnList).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false
      this.router.navigate(['/pmsOverview', 'RequisitionsNew', this.reqId]);
      this.loadData(0);

      if (this.MaxDetaildisplay == true) {
        this.MAXLoadItemsData(0);
      }

    })
  }

  clearFrontItemtb(table: Table) {
    this.selectedItems = []
    table.clear();
  }


  //#region Work Flow Implementation

  ReviewModal() {
    this.requisitionService.ReviewTransition(this.reqId, this.approvestatus).subscribe(response => {

      // this.requisitionFullData
      const formattedDate = this.formatDate(this.requisitionFullData.targetDate);
      this.ActionStatus = null;
      this.wf.workQueueTransitionId.setValue('');
      this.wf.assignee.setValue('');
      this.wf.assigneeTransitionDate.setValue(formattedDate);
      this.wf.comment.setValue('');
      this.WorkQueueTransition = response.data.filter(i => i.action === 'Manual');
      this.undisabled = false

      if (this.HideTransationBeforeManual == false) {
        this.WorkQueueTransAction = []
        this.HideTransationAfterManual = true;
        this.ShowTransationAction = false;
        this.WorkQueueTransManual
      }
      this.AssigneeDateHide = true;
      this.WorkQueueTransitionRole = [];
      $('#transit').modal('show');
    })
  }

  loadGetWQTTargetFull() {
    this.workflowservice.GetWQTTargetFull(0).subscribe(response => {
      this.WQTTargetData = response.data;
    })
  }

  selectDep(event: Event) {
    this.wf.assignee.setValue('');
    const id = +(event.target as HTMLSelectElement).value;
    if (id === 0) {
      this.WorkQueueTransitionRole = this.fullTransitionRole;
    } else {

      this.WorkQueueTransitionRole = this.fullTransitionRole.filter(
        role => role.departmentId === id
      );
    }
  }

  loadWorkQTR(event) {

    const id = (event.target as HTMLSelectElement).value;

    if (id != null)
      this.undisabled = true

    let StageId = 0;
    let reqId = this.reqId;
    let value: any;
    if (this.ActionStatus == null) {
      value = this.WorkQueueTransition.find(x => x.workQueueTransitionId == id);
    }
    else if (this.ActionStatus == 'Approved') {
      value = this.WorkQueueTransApprove.find(x => x.workQueueTransitionId == id);
    }
    else if (this.ActionStatus == 'Rejected') {
      value = this.WorkQueueTransReject.find(x => x.workQueueTransitionId == id);
    }
    else if (this.ActionStatus == 'Cancel') {
      value = this.WorkQueueTransCancel.find(x => x.workQueueTransitionId == id);
    }
    if (value) {
      this.wf.action.setValue(value.action);
      StageId = value.workQueueStateId
    }

    this.workflowservice.getWQTransitionUserRole(StageId, reqId)
      .subscribe(response => {

        this.WorkQueueTransitionRole = this.fullTransitionRole = response.data;
        this.departmentlist = Array.from(
          new Map(
            this.WorkQueueTransitionRole
              ?.filter(x => x?.departmentLists)
              .map(x => [x.departmentLists.departmentId, x.departmentLists])
          ).values()
        );

        this.wf.departmentId.enable();
        let value: any[] = [];
        this.MaxAssigneedate = "";

        if (this.ActionStatus == null) {
          value = this.WorkQueueTransition.filter(x => x.workQueueTransitionId == id);
        }
        else if (this.ActionStatus == 'Approved') {
          value = this.WorkQueueTransApprove.filter(x => x.workQueueTransitionId == id);
        }
        else if (this.ActionStatus == 'Rejected') {
          value = this.WorkQueueTransReject.filter(x => x.workQueueTransitionId == id);
        }
        else if (this.ActionStatus == 'Cancel') {
          value = this.WorkQueueTransCancel.filter(x => x.workQueueTransitionId == id);
        }

        let data = this.WQTTargetData.filter(x => x.nextStage == value[0].workQueueStateName && x.currentStage == value[0].workQueueCurrentStateName)

        if (data.length > 0) {

          let days = data[0].days;
          let currentDateString = this.formatDate(this.requisitionFullData.targetDate);

          if (currentDateString) {
            let currentDate = new Date(currentDateString);
            currentDate.setDate(currentDate.getDate() + days);

            // Format the new date to 'dd/MMM/yyyy' format
            let formattedDate = this.formatDate(currentDate.toISOString());

            this.MaxAssigneedate = formattedDate;
            // Update the value in the form control
            this.wf.assigneeTransitionDate.setValue(formattedDate);
          }
        }
        else {
          // this.wf.assigneeTransitionDate.setValue(this.formatDate(this.requisitionFullData.targetDate));
          this.wf.assigneeTransitionDate.setValue(this.formatDate(new Date().toString()));
        }
      });
  }
  ReviewCloseModal() {
    this.WorkQueueTransition = [];
    this.WorkQueueTransitionRole = [];
    this.WorkFlowForm.reset()
    $('#transit').modal('hide');
  }

  MinAssigneeDate() {
    if (this.requisitionFullData != null) {

      // let AssigneeDate = this.formatDate(this.requisitionFullData.targetDate);
      let AssigneeDate = this.formatDate(new Date().toString());

      if (AssigneeDate != '') {
        const assigneeTransitionDate = new Date(AssigneeDate);
        assigneeTransitionDate.setDate(assigneeTransitionDate.getDate());
        return assigneeTransitionDate.toISOString().split('T')[0];
      }
      else {

        return '';
      }
    }
  }

  MaxAssigneeDate() {
    if (this.requisitionFullData != null) {

      let AssigneeDate = this.formatDate(this.MaxAssigneedate);
      if (AssigneeDate != '') {
        const assigneeTransitionDate = new Date(AssigneeDate);
        assigneeTransitionDate.setDate(assigneeTransitionDate.getDate());
        return assigneeTransitionDate.toISOString().split('T')[0];
      }
      else {

        return '';
      }
    }
  }

  getUserId() {
    const userId = this.WorkQueueTransitionRole.find(i => i.roleId === parseInt(this.WorkFlowForm.value.roleId))
  }

  onTransitionSubmit(form: any) {

    const workQueueState = this.WorkQueueTransition.find(i => i.workQueueTransitionId === parseInt(form.value.workQueueTransitionId))
    if (workQueueState.workQueueCurrentStateName === workQueueState.workQueueStateName) {
      this.TransitionAction(form);
    } else {
      if (this.requisitionFullData != null) {
        this.requisitionService.getItemsCheckUnitAndQty(this.reqId, this.requisitionFullData.pmOrderType.defaultOrderType)
          .subscribe(response => {

            if (response.data == 1) {
              if (this.requisitionFullData.pmOrderType.defaultOrderType !== 'Service') {
                this.swal.error("Please Check the item's unit or required quantity.");
              } else {
                this.swal.error("Please Check the service job's unit or required quantity.");
              }
              this.ReviewCloseModal()
              return;
            }
            else if (response.data === -1) {
              if (this.requisitionFullData.pmOrderType.defaultOrderType !== 'Service') {
                this.swal.error("No item lines have been added. Please add items.")
              } else {
                this.swal.error("No Services have been added. Please add Services.")
              }
              this.ReviewCloseModal()
              return;
            } else {
              this.TransitionAction(form);
            }
          })
      }
    }
  }
  TransitionAction(form: any) {
    form.value.requisitionId = this.reqId.toString();

    // form.value.assigneeTransitionDate = moment(form.value.assigneeTransitionDate).startOf('day');
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(form.value));

    this.requisitionService.addTransitionRequisition(fmdata)
      .subscribe(data => {

        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.ReviewCloseModal();
          // this.router.navigate(['/Requisition/Requisitionslist']);
          window.location.reload();
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ReviewCloseModal();
          // this.router.navigate(['/Requisition/Requisitionslist']);
          window.location.reload();
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');

        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');

        }
        else {

        }
      });
  }


  UserByRole() {
    this.workflowservice.UsersByRole('RequisitionsNew', 'Open & Start').subscribe({
      next: response => {
        const users = response.data
        this.currentUser = users.filter(i => i.userId == this.userId)
        if (this.reqId) {
          if (!this.requisitionFullData.roleId && this.requisitionFullData.originSite === 'Vessel') {
            if (this.requisitionFullData.modifiedBy) {
              const user = users.filter(i => i.userId === this.requisitionFullData.modifiedBy)
              this.FullNameUser = (user[0].user?.firstName + ' ' + user[0].user?.lastName);
            } else if (this.requisitionFullData.createdBy && !this.requisitionFullData.modifiedBy) {
              const user = users.filter(i => i.userId === this.requisitionFullData.createdBy)
              this.FullNameUser = (user[0].user?.firstName + ' ' + user[0].user?.lastName);
            }
            this.lockAll = true;
          } else {
            if (this.requisitionFullData.userId) {
              this.userFulldata = users.find(i => i.roleId == this.requisitionFullData.roleId && i.userId === this.requisitionFullData.userId)
            } else {
              this.userFulldata = users.find(i => i.roleId == this.requisitionFullData.roleId)
            }
            if (!this.userFulldata)
              this.userFulldata = users.find(i => i.roleId == this.requisitionFullData.roleId)

            this.isOfficeUser = this.userFulldata.user.site === 'Office';
            this.FullNameUser = `${this.userFulldata?.designationRoles?.roleName} 
            (${this.userFulldata?.user.firstName} ${this.userFulldata?.user.lastName})`;
            this.RightModal()
          }
        } else {
          this.FullNameUser = `${this.currentUser[0]?.designationRoles?.roleName} 
            (${this.currentUser[0]?.user.firstName} ${this.currentUser[0]?.user.lastName})`;
        }
      },
      error: (err) => {
        console.log('UsersByRole Method error :-', err)
      }
    })
  }

  RightModal() {
    console.log('ReqId :-', this.reqId)
    this.workflowservice.GetWorkFlowTranisitions(this.reqId, 'RequisitionsNew', 'Open & Start', 'Requisition').subscribe({
      next: response => {
        console.log('WQ transition data :-', response.data)
        this.wf.workQueueTransitionId.setValue('');
        this.wf.assignee.setValue('');
        this.wf.assigneeTransitionDate.setValue('');
        this.wf.comment.setValue('');
        this.WorkQueueTransition = []
        this.WorkQueueTransApprove = []
        this.WorkQueueTransCancel = []
        this.WorkQueueTransCreate = []
        this.WorkQueueTransReject = []
        if (response.data.length == 0) {
          this.lockAll = true;
        } else {
          response.data.forEach(item => {

            if (item.action == "Approve" && item.userId == parseInt(this.userId)) {
              this.ShowIcon = true;
              this.ApproveRight = true;
              this.WorkQueueTransApprove.push(item)
            }
            if (item.action == "Cancel" && item.isEditAllowed == true && item.rfqId == null
              && item.userId == parseInt(this.userId)) {
              this.WorkQueueTransCancel.push(item)
              this.CancelRight = true;
            }
            if (item.action == "Manual" && item.isEditAllowed == true) {
              this.WorkQueueTransition.push(item);
              this.transationRight = true
              if (this.currentUser[0].roleId != this.requisitionFullData.roleId)
                this.isAssigneeUser = true;
            }
            if (item.action == "Create" && item.isEditAllowed == true && item.rfqId != null
              && item.userId == parseInt(this.userId) && item.reviewButton) {
              this.ShowIcon = true;
              if (item.rfqId) {
                this.rfqId = item.rfqId
              }
              this.freezReq = item.currentPageUrl !== item.nextPageUrl
            }
            if (item.action == "Create" && item.isEditAllowed == true && item.rfqId == null
              && item.userId == parseInt(this.userId) && item.reviewButton) {
              this.WorkQueueTransCreate.push(item)
              if (this.currentUser[0].roleId != this.requisitionFullData.roleId)
                this.ShowIcon = true;
              if (this.ReqItems !== 1) {
                this.TempItemIcon = true;
              }
              else if (this.requisitionFullData != null) {
                if (this.requisitionFullData.pmOrderType.defaultOrderType.toLowerCase() == "service") {
                  this.TempItemIcon = true;
                }
              }
              this.ViewRFQButton = item.reviewButton
              this.freezReq = item.currentPageUrl !== item.nextPageUrl
            }

            if (item.action == "Reject" && item.isEditAllowed == true && item.poMasterId == null
              && item.userId == parseInt(this.userId) && item.rfqId == null && item.rejectFile == false) {
              this.WorkQueueTransReject.push(item);
              this.RejectRight = true
            }
            if (item.rejectFile == true) {
              this.lockAll = true
            }
          })
        }
      },
      error: (err) => {
        console.log('GetWorkFlowTranisitions Method error :-', err)
      }
    })
  }

  GetRequisitionLog() {
    this.requisitionService.GetRequisitionLog(this.reqId)
      .subscribe(response => {
        if (response.data.length > 0) {
          this.RequisitionLog = response.data.map(item => ({
            ...item, when: item.when ? new Date(item.when) : null
          }));
        }
        else {
          this.RequisitionLog = [];
        }
      })
  }

  // hasAttachments() {
  //   this.pmsService.getmattachment(0, 'Purchase Requisition', this.reqId).subscribe(res => {
  //     
  //     if (res.status === true && res.data && res.data.length > 0) {
  //       this.attachmentAvailable = true;
  //     } else {
  //       this.attachmentAvailable = false;
  //     }
  //     this.cdr.detectChanges();
  //     console.log(res.data);
  //   });
  // }

  // checkDate(event: any) {
  //   const selectedDate = new Date(event.target.value);
  //   const currentDate = new Date();

  //   if (selectedDate.toDateString() !== currentDate.toDateString()) {
  //     if (selectedDate < currentDate) {
  //       // Selected date is before the current date
  //       this.swal.error('Please select a date on or after the current date.');
  //       this.wf.assigneeTransitionDate.setValue(''); // Clear the input value

  //     }
  //   }
  // }



  AssigeenRight() {
    if (this.workflow == 1) {

      this.requisitionService.AssigeenRight(this.reqId, this.userId, this.approvestatus)
        .subscribe(response => {
          if (response.data.workQueueTransitions.length > 0) {

            if (Array.isArray(response.data.workQueueTransitions)) {

              response.data.workQueueTransitions.forEach(item => {

                if (item.action == "Approve" && item.isEditAllowed == true && item.rfqId == null && item.workQueueTransitionId != null &&
                  item.userId == parseInt(this.userId)) {

                  if (!Array.isArray(this.WorkQueueTransApprove)) {
                    this.WorkQueueTransApprove = [];
                  }
                  this.WorkQueueTransApprove.push(item);
                  this.ApproveRight = true;
                  this.TempHeaderView = true;
                }

                else if (item.action == "Reject" && item.isEditAllowed == true && item.rfqId == null && item.workQueueTransitionId != null &&
                  item.userId == parseInt(this.userId)) {

                  if (!Array.isArray(this.WorkQueueTransReject)) {
                    this.WorkQueueTransReject = [];
                  }
                  this.WorkQueueTransReject.push(item);
                  this.RejectRight = true;
                }
                else if (item.action == "Cancel" && item.isEditAllowed == true && item.rfqId == null && item.workQueueTransitionId != null &&
                  item.userId == parseInt(this.userId)) {

                  if (!Array.isArray(this.WorkQueueTransCancel)) {
                    this.WorkQueueTransCancel = [];
                  }
                  this.WorkQueueTransCancel.push(item);
                  this.CancelRight = true;
                  if (item.workQueueStateName == this.approvestatus)
                    this.TempHeaderView = true;
                }

                else if (item.action == "Create" && item.isEditAllowed == true && item.rfqId == null && item.workQueueTransitionId != null) {

                  if (!Array.isArray(this.WorkQueueTransCreate)) {
                    this.WorkQueueTransCreate = [];
                  }
                  this.WorkQueueTransCreate.push(item);
                  this.ViewRFQButton = true;
                  this.FinalHeaderView = true;
                  this.RTOFileshow = true;

                }

                else if (item.action == "Manual" && item.isEditAllowed == true && item.rfqId == null && item.workQueueTransitionId != null) {

                  if (!Array.isArray(this.WorkQueueTransManual)) {
                    this.WorkQueueTransManual = [];
                  }

                  this.WorkQueueTransManual.push(item);
                  this.HideTransationAfterManual = true;
                  this.HideTransationBeforeManual = false;
                  this.ShowTransationAction = false;
                  this.transationRight = true;
                  this.TempHeaderView = true;
                }

                else if (item.action == "Manual" && item.isEditAllowed == true && item.rfqId != null) {
                  this.ViewRFQPage = true;
                  this.RTOFileshow = true;
                  this.FinalHeaderView = true;
                  this.AutoSaveEditDisabled = true
                  // const vesselDisable = document.getElementById("vesselDisable") as HTMLSelectElement;
                  const projectNameCodeDisable = document.getElementById("projectNameCodeDisable") as HTMLSelectElement;
                  const categoryDisable = document.getElementById("categoryDisable") as HTMLSelectElement;
                  // vesselDisable.disabled = true;
                  projectNameCodeDisable.disabled = true;
                  categoryDisable.disabled = true;
                  this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = false;
                }

                else if ((item.action == "Open & Start" || item.action == "Open") && item.rfqId == null && item.workQueueTransitionId == null
                  && item.isEditAllowed == true) {

                  this.transationRight = true;
                  this.TempHeaderView = true;
                }

                else if (item.action == "Approve" && item.rfqId == null && item.workQueueTransitionId == null && item.isEditAllowed == true) {
                  this.AutoSaveEditDisabled = true
                  // const vesselDisable = document.getElementById("vesselDisable") as HTMLSelectElement;
                  const projectNameCodeDisable = document.getElementById("projectNameCodeDisable") as HTMLSelectElement;
                  const categoryDisable = document.getElementById("categoryDisable") as HTMLSelectElement;
                  // vesselDisable.disabled = true;
                  projectNameCodeDisable.disabled = true;
                  categoryDisable.disabled = true;
                  this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = false;
                  this.FinalHeaderView = true;
                  // this.ViewRFQButton = true;
                }
                else if (item.action == "Reject" && item.rfqId == null && item.workQueueTransitionId == null && item.isEditAllowed == true) {

                  this.TempHeaderView = true;
                }
                else if (item.isEditAllowed == false) {
                  this.AutoSaveEditDisabled = true
                  // const vesselDisable = document.getElementById("vesselDisable") as HTMLSelectElement;
                  const projectNameCodeDisable = document.getElementById("projectNameCodeDisable") as HTMLSelectElement;
                  const categoryDisable = document.getElementById("categoryDisable") as HTMLSelectElement;
                  // vesselDisable.disabled = true;
                  projectNameCodeDisable.disabled = true;
                  categoryDisable.disabled = true;
                  this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = false;
                }
                else if (item.action == "Approve" && item.isEditAllowed == true && item.rfqId != null) {
                  this.AutoSaveEditDisabled = true
                  // const vesselDisable = document.getElementById("vesselDisable") as HTMLSelectElement;
                  const projectNameCodeDisable = document.getElementById("projectNameCodeDisable") as HTMLSelectElement;
                  const categoryDisable = document.getElementById("categoryDisable") as HTMLSelectElement;
                  // vesselDisable.disabled = true;
                  projectNameCodeDisable.disabled = true;
                  categoryDisable.disabled = true;
                  this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = false;
                  this.FinalHeaderView = true;
                }
                else if (item.rfqId != null && item.poMasterId != null) {
                  this.AutoSaveEditDisabled = true
                  // const vesselDisable = document.getElementById("vesselDisable") as HTMLSelectElement;
                  const projectNameCodeDisable = document.getElementById("projectNameCodeDisable") as HTMLSelectElement;
                  const categoryDisable = document.getElementById("categoryDisable") as HTMLSelectElement;
                  // vesselDisable.disabled = true;
                  projectNameCodeDisable.disabled = true;
                  categoryDisable.disabled = true;
                  this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = false;
                  this.FinalHeaderView = true;
                }
              });
            }

          }
          else {
            if (this.requisitionFullData.originSite == "Vessel") {
              this.AutoSaveEditDisabled = true
              // const vesselDisable = document.getElementById("vesselDisable") as HTMLSelectElement;
              const projectNameCodeDisable = document.getElementById("projectNameCodeDisable") as HTMLSelectElement;
              const categoryDisable = document.getElementById("categoryDisable") as HTMLSelectElement;
              // vesselDisable.disabled = true;
              projectNameCodeDisable.disabled = true;
              categoryDisable.disabled = true;
              this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = false;
              this.FinalHeaderView = true;
            }
            if (this.requisitionFullData.originSite == "Office") {
              this.AutoSaveEditDisabled = true
              // const vesselDisable = document.getElementById("vesselDisable") as HTMLSelectElement;
              const projectNameCodeDisable = document.getElementById("projectNameCodeDisable") as HTMLSelectElement;
              const categoryDisable = document.getElementById("categoryDisable") as HTMLSelectElement;
              // vesselDisable.disabled = true;
              projectNameCodeDisable.disabled = true;
              categoryDisable.disabled = true;
              this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = false;
              this.FinalHeaderView = true;
            }
          }

        })
    }

  }


  //#endregion

  //#region TempItem

  ClearGroupTempItems() {

    this.ExistTempItem = false;
    this.tempItemsStore = [];
    this.TempStoreItemsForm.reset();
  }

  TempItemsAdd() {
    this.tempItemsStore = [];
    this.ExistTempItem = false;
    this.MaxDetaildisplay = false;

    if (this.requisitionFullData.orderReferenceType == 'Group' || this.requisitionFullData.orderReferenceType == 'Store') {
      this.TempStoreItemsForm.controls.unit.setValue('')
      $("#addModalEGLStore").modal('show');
    }

    if (this.requisitionFullData.orderReferenceType == 'Component' || this.requisitionFullData.orderReferenceType == 'Spare') {
      this.TempItemsForm.controls.unit.setValue('')
      $("#addModalEGL").modal('show');
    }

  }
  CloseTempItems() {
    this.tempItemsStore = [];
    this.TempItemsForm.reset();
    $("#addModalEGL").modal('hide');
    this.loadItemsData(0);
  }

  CloseGroupTempItems() {
    this.tempItemsStore = [];
    this.TempStoreItemsForm.reset();
    $("#addModalEGLStore").modal('hide');
    this.loadItemsData(0);
  }

  onSubmitTempItems(form: any) {

    form.value.pMReqId = this.requisitionFullData.requisitionId
    form.value.vesselId = this.requisitionFullData.vesselId
    form.value.tempItemsId = 0;
    this.tempItemsStore.push(form.value);

    this.TempItemsForm.reset();
    this.TempItemsForm.controls.unit.setValue('')
  }

  onSubmitStoreTempItems(form: any) {

    form.value.pMReqId = this.requisitionFullData.requisitionId
    form.value.vesselId = this.requisitionFullData.vesselId
    form.value.tempItemsId = 0;
    this.tempItemsStore.push(form.value);

    this.TempStoreItemsForm.reset();
    this.TempStoreItemsForm.controls.unit.setValue('')


  }

  MultiTempItempAdd() {
    if (this.tempItemsStore.length > 0) {

      let data = this.tempItemsStore
      this.requisitionService.multiAddTempItems(data)
        .subscribe(response => {

          this.getReqData(this.reqId);
          this.CloseTempItems();
          this.CloseGroupTempItems();
          this.loadItemsData(0)
          // this.loadWorkQTR(this.transitionId);
        });

    }
    else {
      this.swal.error('No items have been added.');
    }
  }

  TempItemsApproveOffice() {

    const numSelected = this.itemDataSource.filter((val) => {
      return this.selectedItems?.includes(val) && val.tempData === true && (val.tempStatus === 'NULL' || val.tempStatus === null);
    });
    if (numSelected.length <= 0) {
      this.swal.error("Please select temporary items to approve.")
      return;
    }

    if (this.requisitionFullData.orderReferenceType == 'Component' || this.requisitionFullData.orderReferenceType == 'Spare') {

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

      // $("#addModalOfficeItem").modal('show');
      this.addModalOfficeItem = true;
    }
    if (this.requisitionFullData.orderReferenceType === 'Group' || this.requisitionFullData.orderReferenceType === 'Store') {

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

      // $("#addModalOfficeStoreItem").modal('show');
      this.addModalOfficeStoreItem = true;

    }
  }

  get tempItemStore(): FormArray {
    return this.AddTempItemStore.get("tempItemStore") as FormArray;
  }

  get tempItemSpare(): FormArray {
    return this.AddTempItemSpare.get("tempItemSpare") as FormArray;
  }

  CloseSpareTempItemsOffice() {

    this.tempItemSpare.clear();
    this.selectedComp = [];
    this.selectedShipComp = [];
    this.selectedShipSpareAssembly = [];
    this.addModalOfficeItem = false;
    this.filteredComponent = [];
    this.filteredShipComponent = [];
    this.selected = [];
    // window.location.reload();

  }
  CloseStoreTempItemsOffice() {

    this.tempItemStore.clear();
    this.selectedGroup = [];
    // $("#addModalOfficeStoreItem").modal('hide');
    this.addModalOfficeStoreItem = false;
  }

  searchComponents($event: any) {

    if (this.requisitionFullData.vesselId == '') {
      this.swal.error('Please select vessel');
      return;
    }
    this.shipmasterService.loadComponentautodata($event.query, this.requisitionFullData.vesselId).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }
  searchSpareAssembly($event: any) {

    let value = $event.filter;
    this.filteredShipComponent = [];
    if (value.length >= 3) {

      if (this.requisitionFullData.vesselId == '') {
        this.swal.error('Please select vessel');
        return;
      }
      this.shipmasterService.loadShipSpareAssemblyautodata(value, this.requisitionFullData.vesselId).subscribe(
        (response) => {
          this.selected = response;
        }
      );
    } else {
      this.selected = []
    }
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
        }

        else {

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
            // this.getReqData(this.reqId);           
            this.swal.success('Data has been successfully Update.')
            setTimeout(() => {
              window.location.reload();
            }, 700);
          });
      }
    }
    else {
      this.swal.error("Please enter all required data.")
    }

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
        }
        // else if () {
        //   this.swal.error("Please select valid ship component for all spare part items.")
        //   spareData.length = 0;
        //   spareData = [];
        //   return;
        // }

        else {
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
            this.getReqData(this.reqId);
            this.addModalOfficeItem = false
            this.swal.success('Data has been successfully updated.');
            setTimeout(() => {
              window.location.reload();
            }, 100);
          });
      }
    }
    else {
      this.swal.error("Please enter all required data.")
    }
  }


  searchGroups($event: any) {

    this.shipmasterService.loadGroupsautodata($event.query).subscribe(
      (response) => {

        this.selectGroup = response;
      }
    );
  }

  TempItemsRejectOffice() {

    const numSelected = this.itemDataSource.filter((val) => {
      return this.selectedItems?.includes(val) && val.tempData === true;
    });

    if (numSelected.length <= 0) {
      this.swal.error("Please select temporary items to approve.")
      return;
    }

    if (this.requisitionFullData.orderReferenceType == 'Component' || this.requisitionFullData.orderReferenceType == 'Spare') {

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
            shipSpareAssemblyId: ''
          });

          this.tempItemReject.push(tempItemreject);
        });
        // $("#rejectModalOfficeItem").modal('show');
        this.rejectModalOfficeItem = true;
      }

    }

    if (this.requisitionFullData.orderReferenceType == 'Group' || this.requisitionFullData.orderReferenceType == 'Store') {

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
          });

          this.tempStoreItemReject.push(tempStoreItemreject);
        });
        // $("#rejectModalOfficeStoreItem").modal('show');

        this.rejectModalOfficeStoreItem = true;
      }

    }

  }

  CloserejectItems() {
    this.tempItemReject.clear()
    // $("#rejectModalOfficeItem").modal('hide');
    this.rejectModalOfficeItem = false;
    window.location.reload();
  }

  CloserejectStoreItems() {
    this.tempStoreItemReject.clear();
    this.addStoreItemReject.clear();
    // this.selectedStoreItem[''];
    this.rejectModalOfficeStoreItem = false;
  }

  get tempItemReject(): FormArray {
    return this.TempItemRejectForm.get("tempItemReject") as FormArray;
  }

  get tempStoreItemReject(): FormArray {
    return this.TempStoreItemRejectForm.get("tempStoreItemReject") as FormArray;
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
            // this.getReqData(this.reqId);
            this.swal.success('Data has been successfully Update.')
            setTimeout(() => {
              window.location.reload();
            }, 700);

          });
      }
    }
    else {
      this.swal.error("Please enter all required data.")
    }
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
            // this.getReqData(this.reqId);
            this.swal.success('Data has been successfully Update.')
            setTimeout(() => {
              window.location.reload();
            }, 700);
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


  // ShipStoreMaster() {

  //   this.shipmasterService.GetShipStoreList(0).subscribe(
  //     (response) => {

  //       this.ShipStoreMasterList = response.data;

  //     });
  // }

  filterSpareMaster(event, i) {

    if (this.requisitionFullData.vesselId == '') {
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

    this.shipmasterService.loadShipSparewithIds(event.query, this.requisitionFullData.vesselId, ShipComponentId, ShipSpareAssemblyId).subscribe(
      (response) => {
        let data = response;

        this.filteredSpare = data
      }
    );

  }

  AddSpareIteminReject(lineNo, i) {

    this.pmsService.GetComponentId(this.requisitionFullData.orderReference).subscribe(
      (response) => {

        let data = response.data;
        this.selectedHierarchy[i] = data;
        const value = this.tempItemReject.value.filter(x => x.lineNo === lineNo);

        if (value.length > 0 && value[0].shipspareId == '') {

          const tempAddSpare = this.fb.group({
            tempItemId: value[0].tempItemId,
            lineNo: value[0].lineNo,
            comment: value[0]?.comment || '',
            shipComponentId: '',
            childComponentId: '',
            shipSpareAssemblyId: '',
            shipspareId: ''
          });

          // Add the FormGroup to the list
          this.addSpareItemReject.push(tempAddSpare);
          this.selectedIndexRejectSpareAdd = i;

          this.rejectSpareAdd = true;
        } else {
          this.selectedIndexRejectSpareAdd = i;

          this.rejectSpareAdd = true;
        }
      },
      (error) => {
        // Handle the error
        console.error('Error fetching component data:', error);
      }
    );
  }

  get addSpareItemReject(): FormArray {
    return this.SpareAddRejectForm.get("addSpareItemReject") as FormArray;
  }

  CloseSpareIteminReject() {
    // this.addSpareItemReject.clear();
    this.rejectSpareAdd = false
  }



  onAddSpareItemsReject() {
    if (this.SpareAddRejectForm.valid) {
      for (let data of this.SpareAddRejectForm.value.addSpareItemReject) {

        if (data.shipComponentId == null) {
          this.swal.error("Please select a valid Hierarchy for all spare part items.");
          return;
        }

        if (data.childComponentId == null) {
          this.swal.error("Please select a valid ship component for all spare part items.");
          return;
        }

        if (data.shipspareId == null) {
          this.swal.error("Please select a valid Ship spare Item for all spare part items.");
          return;
        }

        const existingItemIndex = this.tempItemReject.value.findIndex(x => x.lineNo === data.lineNo);

        if (existingItemIndex !== -1) {

          const updatedItem = this.tempItemReject.at(existingItemIndex) as FormGroup;
          updatedItem.patchValue({
            comment: data.comment || '',
            shipComponentId: data.shipComponentId.componentId,
            childComponentId: data.childComponentId.shipComponentId,
            shipSpareAssemblyId: data.shipSpareAssemblyId?.shipSpareAssemblyId ?? 0,
            shipspareId: data.shipspareId.shipSpareId
          });
        }
        this.rejectSpareAdd = false;
      }
    }
  }



  filterHierarchyMaster(event) {

    this.pmsService.loadComponentautodata(event.query).subscribe(
      (response) => {

        this.filteredHierarchy = response;
      });

  }

  RejectSpareAssembly(event: any, i) {

    if (this.requisitionFullData.vesselId == '') {
      this.swal.error('Please select vessel');
      return;
    }

    if (this.selectedrejectShipComp[i] == undefined) {
      this.swal.error('Please select ship Component');
      this.selectedSpareAssembly = [];
      return;
    }

    let ShipComponentId = this.selectedrejectShipComp[i].shipComponentId;

    this.shipmasterService.loadShipSpareAssemblywithCompIds(event.query, this.requisitionFullData.vesselId, ShipComponentId).subscribe(
      (response) => {

        let data = response;

        this.selectedSpareAssembly = data
      }
    );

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

        this.shipmasterService.getShipComponentwithvessel(this.vesselId, componentIds).subscribe(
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

      this.shipmasterService.getShipComponentwithvessel(this.vesselId, componentIds).subscribe(
        (response) => {

          this.ShipComponentData = response.data;
          this.filteredComponent = [];
          this.filteredShipComponent = response.data.map(item => ({
            shipComponentId: item.shipComponentId,
            shipComponentName: `${item.shipComponentCode} - ${item.shipComponentName}`,
          }));

        });
    }
    else {
      this.swal.error('Please Select Hierarchy')
    }
  }



  get addGroupItem(): FormArray {
    return this.GroupAddForm.get("addGroupItem") as FormArray;
  }



  AddStoreIteminReject(lineNo, index) {
    this.pmsService.GetGroupId(this.requisitionFullData.orderReference).subscribe(
      (response) => {

        let dataFull = response.data;

        let dataArray = {
          groupId: dataFull.groupId,
          groupName: dataFull.groupName
        };

        // this.SelectedGroupData[index] = dataArray;
        const value = this.tempStoreItemReject.value.filter(x => x.lineNo === lineNo);

        if (value.length > 0 && value[0].shipStoreId == '') {
          const tempAddStore = this.fb.group({
            tempItemId: value[0].tempItemId,
            lineNo: value[0].lineNo,
            comment: value[0]?.comment || '',
            shipStoreId: '',
          });

          this.addStoreItemReject.push(tempAddStore);
          this.selectedstore = [];
          this.rejectStoreAdd = true;

        } else {

          this.getShipStoreMasterByid(value[0].shipStoreId).subscribe(res => {
            this.selectedstore = res
          })
          //  this.ShipStoreMasterList.filter(x => x.shipStoreId == value[0].shipStoreId)
          this.rejectStoreAdd = true;

        }
      },
      (error) => {
        console.error('Error fetching component data:', error);
      });
  }

  getShipStoreMasterByid(id) {
    return this.shipmasterService.GetShipStoreById(id).pipe(map(res => {
      return res.data
    }))
  }

  filterStoreMaster(event: any) {
    if (this.requisitionFullData.vesselId == '') {
      this.swal.error('Please select vessel');
      return;
    }

    const query = event.target.value;

    if (query.length < 3) {
      this.selectedstore = [];
      return;
    }

    if (query.length > 3) {
      this.shipmasterService.loadShipStoreItemCode(query, this.requisitionFullData.vesselId).subscribe(
        (response) => {
          let data = response;
          this.selectedstore = data
        });
    }
  }

  // SelectStoreItem(event, i) {

  //   let data = event.value;

  //   let maindata = {
  //     shipStoreId: data.shipStoreId, inventoryName: data.inventoryName,
  //   }
  //   const updatedItem = this.addStoreItemReject.at(i) as FormGroup;
  //   updatedItem.patchValue({
  //     comment: data.comment || '',
  //     shipStoreId: maindata,
  //     accountCode: data.accountCode,
  //     unitCode: data.unitCode,
  //     description: data.description,
  //     inventoryCode: data.inventoryCode,
  //     makerReference: data.makerReference,
  //     impaNo: data.partNo,
  //     groupId: data.groupId,
  //     groupName: data.group.groupName,
  //     vesselId: data.vesselId,
  //   });

  // }


  get addStoreItemReject(): FormArray {
    return this.StoreAddRejectForm.get("addStoreItemReject") as FormArray;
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
            shipStoreId: data.shipStoreId
          });
        }
        this.rejectStoreAdd = false;
      }
    }
  }

  CloseStoreIteminReject() {
    //  this.addStoreItemReject.clear();
    this.rejectStoreAdd = false
  }


  RoleBackTempValue(itemsId, tempStatus) {
    // let Category = this.requisitionFullData.orderReferenceType;
    this.requisitionService.RoleBackTempdata(itemsId, this.reqId, tempStatus).subscribe(
      (response) => {
        if (response.status == true) {
          // this.getReqData(this.reqId)
          // this.loadItemsData(0);
          // window.location.reload();
          this.swal.success('Data Roleback successfully completed.');
          this.loadData(0);
          this.UserByRole();
        } else {
          this.swal.error('Data rollback failed. Please try again or contact support.');
        }
      });
  }

  FinalReview() {
    if (this.requisitionFullData != null) {
      this.requisitionService.getItemsCheckUnitAndQty(this.reqId, this.requisitionFullData.pmOrderType.defaultOrderType)
        .subscribe(response => {
          if (response.data == 1) {
            if (this.requisitionFullData.pmOrderType.defaultOrderType !== 'Service') {
              this.swal.error("Please Check the item's unit or required quantity.");
            } else {
              this.swal.error("Please Check the service job's unit or required quantity.");
            }
            return;
          }
          else if (response.data === -1) {
            if (this.requisitionFullData.pmOrderType.defaultOrderType !== 'Service') {
              this.swal.error("No item lines have been added. Please add items.")
            } else {
              this.swal.error("No Services have been added. Please add Services.")
            }
            return;
          } else {
            this.GetFinalReview()
          }
        })
    }
  }

  GetFinalReview() {
    if (this.requisitionFullData != null) {
      if (this.requisitionFullData.pmOrderType.defaultOrderType.toLowerCase() != "service") {
        if (this.itemdata.some(x => x.tempData === true)) {
          if (this.itemdata.some(x => x.tempData === true && x.tempStatus === null)) {
            this.swal.error('Please approve or reject the item before clicking the Review button.');
            return;
          }
        }
      }
    }

    Swal.fire({
      text: "On approving the review, all temporary data added to the requisition will be removed. All actions will be carried out, and nothing will be pending. This process is not reversible. Are you sure you want to proceed?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        this.requisitionService.FinalReview(this.reqId).subscribe((response) => {

          if (response.status === true) {
            this.swal.success('Review successfully completed.');
            this.loadData(0);
            // this.UserByRole();
            // window.location.reload();
          }
        })
      }
    })
  }

  collapseForAddAttachment() {

    const selectForToggle = document.getElementById('collapse10');
    if (selectForToggle) {
      if (selectForToggle.classList.contains('show')) {
        $("#collapse10").collapse('hide');
      } else {
        $("#collapse10").collapse('show')

      }
    }
    this.updateAttachment = false;
    this.myItemFiles = [];
    this.listItemOfFiles = [];
    this.attachmentfrm.controls.purchaseAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
  }


  //#region  Service Items
  showServiceDialog() {
    this.loadServiceModifyColumn
    this.displayServiceDialog = true
  }
  loadServiceModifyColumn() {
    let tableName = 'RequisitionService';
    let HeaderName = this.ServiceHeaderName;
    this.purchaseService.GetServiceModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiyServiceColumnList = response.data;
      });
  }
  updateServiceSave() {
    this.purchaseService.UpdateServiceModifyColumn(this.modifiyServiceColumnList).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.displayServiceDialog = false
      this.loadServiceModifyColumn();
      if (this.reqId)
        this.getReqData(this.reqId)
    })
  }
  isServiceColumnVisible(columnName: string): boolean {
    const column = this.modifiyServiceColumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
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
      // this.swal.error("Quantity Received cannot exceed 6 digits before the decimal point.");
      return;
    }

    return value;
  }

  ChangeItemFiled(data, Field) {
    this.requisitionService.UpdateItemField(data, Field).subscribe(result => {
      if (result.status = true) {
        this.swal.success('Data has been updated successfully.');
      }
      else {
        this.swal.error('Data has Some Error');
      }
    })
  }

  //#region TEMP ITEM

  FilterTempItem(FormValue) {

    this.TempFilterData = FormValue.value
    this.requisitionService.TempItemsExisting(this.reqId, this.TempFilterData).subscribe(response => {

      if (response.message != "0") {
        this.ExistTempItem = true;
      }
      else {
        this.ExistTempItem = false;
      }
    });
  }

  Existpopup() {

    const Type = this.requisitionFullData?.pmOrderType?.defaultOrderType;
    let data: any = null;

    if (Type?.toLowerCase() === "store") {
      data = this.TempStoreItemsForm.value;
    } else if (Type?.toLowerCase() === "spare") {
      data = this.TempItemsForm.value;
    }

    if (data.unit === "" && data.reqQty === "" || data.unit == null && data.reqQty == null) {
      this.swal.error('First select the unit and enter the quantity, then click the button.');
      return;
    }

    if (data.unit === "" || data.unit == null) {
      this.swal.error('First select the Unit, then click the button.')
      return;
    }

    if (data.reqQty === "" || data.reqQty == null) {
      this.swal.error('First enter the required quantity, then click the button.')
      return;
    }

    this.requisitionService.getExistingItems(this.reqId, data).subscribe(response => {

      if (response.data != null) {
        this.selectedExistItem = [];
        this.TempExist = true
        this.ExistItemValue = response.data;

        this.ExistItemValue = this.ExistItemValue.map(item => ({
          ...item,
          uniqueKey: item.storeId ?? item.spareId
        }));
      }
      else {
        this.selectedExistItem = [];
        this.ExistItemValue = [];
      }

    })
  }

  isFieldMatched(fieldName: string, itemValue: any): boolean {
    const Type = this.requisitionFullData?.pmOrderType?.defaultOrderType;
    let data: any = null;

    if (Type?.toLowerCase() === "store") {
      data = this.TempStoreItemsForm.value;
    } else if (Type?.toLowerCase() === "spare") {
      data = this.TempItemsForm.value;
    }

    const formValue = data[fieldName];
    if (!formValue || !itemValue) return false;

    const normalizedFormValue = this.normalizeStringSafe(formValue.toString());
    const normalizedItemValue = this.normalizeStringSafe(itemValue.toString());

    return normalizedFormValue === normalizedItemValue;
  }

  normalizeStringSafe(input: string): string {
    return input?.normalize('NFKD')
      .replace(/−|–|—/g, '-') // Replace various dashes with normal hyphen
      .trim()
      .toLowerCase() || '';
  }


  DirectStoreItem() {

    if (this.selectedExistItem.length == 0) {
      this.swal.error('Please select the item before clicking on Submit Items.')
      return;
    }

    Swal.fire({
      icon: 'info',
      title: 'Confirm Item Storage',
      text: 'Are you sure you want to store the selected item(s) in this requisition?',
      confirmButtonText: 'Yes, Store Items'
    }).then(result => {
      if (result.isConfirmed) {
        this.requisitionService.ExistItemsStoreDirect(this.selectedExistItem).subscribe(response => {

          const message = response.message;
          const status = response.status;

          switch (status) {
            case 1:
              this.swal.success(message);
              break;
            case 2:
              this.swal.warning(message);
              break;
            case 0:
              this.swal.info(message);
              break;
            default:
              this.swal.error(message);
              break;
          }
          this.TempStoreItemsForm.reset();
          this.TempItemsForm.reset();
          this.TempExist = false;
          this.ExistTempItem = false;
        });
      }
    });
  }

  //#endregion

  MaximizableDetail() {
    this.MaxDeleteItems(null);
    this.MaxDetaildisplay = true;
  }

  CloseMaxDetail() {
    this.loadItemsData(0);
    this.MaxDetaildisplay = false;
  }

  onRadioFilterChange(value) {
    this.FitlerDetailLineData = value;
    this.loadItemsData(0);
  }

  MAXLoadItemsData(status: number) {

    const iconElement = document.querySelector('.MaxIcon') as HTMLElement;

    if (iconElement) {
      if (status == 1) {
        this.MaxDetailstatus = status
        iconElement.classList.add("fa-trash-restore", "text-primary");
        iconElement.classList.remove("fa-trash", "text-danger");
      } else {
        this.MaxDetailstatus = status
        iconElement.classList.add("fa-trash", "text-danger");
        iconElement.classList.remove("fa-trash-restore", "text-primary");
      }
    }
    this.requisitionService.MaxLoadDetail(status);
  }

  MAXOnSearchItem(query: string) {
    this.requisitionService.MaxSearchItem(query);
  }

  MaxDeleteItems(value) {
    this.requisitionService.MaxDeleteItem(value);
  }

  //#region Defect Modal Pop up Start here---
  ViewDefects() {
    this.loadLinkedDefects()
    this.linkedDefectDialog = true
  }
  loadLinkedDefects() {
    if (this.requisitionFullData.defectIds) {
      this.requisitionService.GetDefectByIds(this.requisitionFullData.defectIds).subscribe({
        next: (res) => {
          if (res.status === true) {
            this.linkedDefects = res.data
          } else {
            this.linkedDefects = []
          }
        }
      })
    }
  }
  openDefectModal() {
    if (this.vesselId) {
      this.loadDefects(this.vesselId)
      this.defectDialog = true
    }
  }
  loadDefects(vesselId) {
    this.requisitionService.GetDefects(vesselId).subscribe({
      next: (res) => {
        if (res.status === true) {
          debugger
          const ids = this.defectIds.split(',').map(x => Number(x));
          const data = res.data.filter(i => !ids.includes(i.defectId))
          this.defects = data
        } else {
          this.defects = []
        }
      }
    })
  }
  submitDefectLink() {
    debugger
    const ids = this.selectedDefect.map(i => i.componentId).join(',');
    const defIds = this.selectedDefect.map(i => i.defectId).join(',');
    this.saveValue = this.savedIds = [this.saveValue, ids].filter(Boolean).join(',')
    this.defectIds = [this.defectIds, defIds].filter(Boolean).join(',')
    this.autoSave('header')
    this.defectDialog = false
  }
  //#endregion

}