import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { Keys } from '../../Shared/localKeys';
import { ActivatedRoute, Router } from '@angular/router';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import * as moment from 'moment';
import { DatePipe } from '@angular/common';
import {  isSameMonth,  isSameMinute, formatDate } from 'date-fns';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { CalendarEvent, CalendarView } from 'angular-calendar';
import { startOfDay } from 'date-fns/startOfDay';
import { endOfDay } from 'date-fns';
import { finalize, Subject } from 'rxjs';
import { UserManagementService } from 'src/app/services/user-management.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { files, RightsModel } from '../../Models/page-rights';
import { LazyLoadEvent } from 'primeng/api';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { MaintenanceDetailsComponent } from '../maintenance-details/maintenance-details.component';
import { RouteService } from 'src/app/services/route.service';
declare let Swal, $: any;
@Component({
  selector: 'app-maintenance-forecast-central',
  templateUrl: './maintenance-forecast-central.component.html',
  styleUrls: ['./maintenance-forecast-central.component.css'],
  providers: [DialogService]
})
export class MaintenanceForecastCentralComponent implements OnInit{
jobFilesMap: any = {}; jobfileListDirect: files[] = []; causeType:any; calendarVesselIds: string = '';
SimplePagination: string; 
  view: CalendarView = CalendarView.Month;
  viewMToP: CalendarView = CalendarView.Month;
  CalendarView = CalendarView;
  viewDate: Date = new Date(); files: any;
  directCardPageTotal: number = 0;
  postponePageTotalSearch: number;
  viewDate1: Date = new Date();
  directPageTotalSearch: number = 0;
  compConditions: any;
  colorChange: string; colorChangeYellow: string;
  modalData: {
    action: string;
    event: CalendarEvent;
  };
  fileDefectId: any; fileShipComponentJobLinkId: any;
  datasourceCalMtoP: any[];
  refresh = new Subject<void>();
  activeDayIsOpen: boolean;
  @ViewChild('attachments') fileInput: ElementRef;
  @ViewChild('attachments') DefectfileInput: ElementRef;
  @ViewChild('attachments') defectPostponefileInput: ElementRef;
  @ViewChild('jobAttachments') jobPostponefileInput: ElementRef;
  @ViewChild('attachments') defectApprovalfileInput: ElementRef;
  @ViewChild('attachments') jobApprovefileInput: ElementRef;
  VesselId: any = 0; searchForm: FormGroup; CalendarDirectForm: FormGroup; CalendarMtoPForm: FormGroup; CalendarWOForm: FormGroup; CalendarPostponeForm: FormGroup; MaintenanceToPlanSearchForm: FormGroup; jobPostponeForm: FormGroup; JobPlanForm: FormGroup; JSAForm: FormGroup; pageDirectSize = 200; pageDirectCalenSize = 200; pageWorkSize = 200; pagePostSize = 200; page: number = 1; currentPage = 0; currentCalenPage = 0; currentCalenMtoPPage = 0; jobCancellationForm: FormGroup; currentCalenWOPage = 0;
  flagMtoPlan; flagDirect; dataJobSource: any[]; currentCalenPOPage = 0;
  MaintenanceDirectSearchForm: FormGroup; defectForm: FormGroup;
  WorkOrderSearchForm: FormGroup;
  pkey: number = 0;
  SearchPaginationWO: string; defectAttachmentpkey: number = 0;
  PostponeJobSearchForm: FormGroup; DefectPostponeDetail: any; JobPostponeDetail: any;
  postponeDataSource: any[]; postponeDefectsDataSource: any[];
  dataDirectJobSource: any[];
  dataDirectJobSourceCalender: any[];
  dataWorkOrder: any[]; PageTotalDefectList: number = 0;
  datasourceCala: any[];
  dataMtoPCalender: any[];
  dataWOrderCalender: any[]; DefectPostponeId: any;
  pageDirectOptions: number[] = [200, 400, 600, 1000];
  pagePlanOptions: number[] = [200, 400, 600, 1000];
  pageWorkOptions: number[] = [200, 400, 600, 1000];
  pagePostOptions: number[] = [200, 400, 600, 1000];
  flagWorkOrder; flagAttac; flagDefectAttac;
  selection: any[];
  selectionPostpone: any[]; selectionDefectPostpone: any[];
  selectionDir: any[];selectionDirCalender: any[];
  selectionPost: any[];
  safetyProcedureData: any; operationalProcData: any; MaintenanceForecast: any; ReferenceData: any;
  JobCritical: any;
  MaintenanceName: any;
  ProcedureData: any;
  NextMonthformattedDate: any;
  DocumentReferenceData: any;
  SafetyProcedureData: any;
  OperationalProcedureData: any;
  ProcedureReferenceData: any;
  CriticalToggle: any;
  nowDate: any;
  reasons: any; defectReasons: any;
  users: any;
  date: any;
  jobTypes: any;
  componentData: any;
  flagPostpone;
  flagDefectPostpone;
  attachmentfrm: FormGroup; defectAttachmentfrm: FormGroup; jobAttachmentfrm: FormGroup;
  //#region  Select Component
Next:any;operationalAttachments: boolean = false;
  selectComponent: string[] = [];cms: boolean = false;
  selectDirectComponent: string[] = [];
  selectWorkOrderComponent: string[] = [];
  selectPostponeComponent: string[] = [];
  selectGroupPlan: string[] = [];
  dropdownComponentSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  selectVessel: string[] = [];selectAllMtoP:boolean=false;
  selectGroupDirect: string[] = [];
  selectDirectVessel: string[] = [];
  selectResponsibilityPlan: string[] = [];
  selectResponsibilityDirect: string[] = [];
  selectWorkOrderVessel: string[] = [];
  selectPostponeVessel: string[] = [];
  selectResponsibilityWorkOrder: string[] = [];
  selectGroupWorkOrder: string[] = [];
  selectResponsibilityPostpone: string[] = [];
  selectGroupPostpone: string[] = [];
  defectFlag;
  PageTotalDefect: number = 0;
  dropdownVesselSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  //#endregion
  dropdownGroupSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };

  dropdownResponsibiltySetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  isprocedureChecked: any = false;
  activeTab: any;
  workOrderVessel: any;
  cause: any;
  directPageTotal: number; mToPlanPageTotalTiles: number;
  mToPlanPageTotal: number; mToPlanSearchPageTotal: number; MtPCalPageTotal: number; WOCalPageTotal: number; POCalPageTotal: number;
  workOrderPageTotal: number; workOrderPageTotalSearch: number;
  postponePageTotal: number; postponeDefectPageTotal: number;
  pageTotal: number; procedureReferenceData: any; documentReferenceData: any;
  dataDefectPostpone: any[];
  dataJobPlanSource: any[];
  dataJobPlanSource1: any[];
  dataPostponeApprove: any[];
  dataDefectPostponeApprove: any[];
  jsaId: any;
  responsibilities: any;
  currentDate: any;
  dueDate: any;
  JSAData: any;
  SerialNumber: any;
  Options: any;
  Question: any;
  ans2: any;
  enableTime: boolean = false;
  CompCritical: boolean = false;
  DirectComponentCritical: boolean = false;
  OverDue: boolean = false;
  OverdueColor: string;
  DueColor: string;
  OverDueCount: any[];
  DateRange: boolean = false;
  InNext: boolean = false;
  workOrderOverdue: boolean = false;
  Due: boolean = false; userData: any[];
  WorkOrderComponentCritical: boolean = false;
  PostponeComponentCritical: boolean = false;
  MainCritical: boolean = false;
  MainOwnerEssential: boolean = false;
  DirectMaintenanceCritical: boolean = false; DirectOwnerEssential: boolean = false;
  WorkOrderMaintenanceCritical: boolean = false;WOOwnerEssential: boolean = false;
  PostponeMaintenanceCritical: boolean = false;PostponedOwnerEssential: boolean = false;
  DryDockToggle: boolean = false;
  ShowDate: boolean = false;
  ShowDropDown: boolean = false;
  FilterToggle: string = '8';
  DirectFilterToggle: string = '8';
  WorkOrderFilterToggle: string = '8';
  PostponeJobFilterToggle: string = '8';
  DueinMonth: any;
  DirectDueinMonth: any;
  postponeDueinMonth: any;
  newNextMonth: any;
  vessels: any;
  SearchPaginationMtoP: string;
  WorkOrderId: any;
  jobGroups: any;
  priorities: any;
  jsaData: any;
  jsaJobData: any; todayDirect: string;
  WorkOrderNo: any;
  directPageCalenTotal: number = 0;
  dateRange: number;
  MtoPlanVessels: any;
  selectionattachment: any[];
  selectionDefectAttachment: any[];
  selectionDefect: any[];
  dataSourceDefect: any[];
  deletetooltip: any;
  attachmentdataSource: any[]; defectAttachmentdataSource: any[];
  JobPostponeId: any;
  myFiles: string[] = []; defectmyFiles: string[] = [];
  listOfFiles: any[] = []; SearchPaginationPO: string; SearchPaginationDefectPO: string;
  FileName: string = "Choose file"; jobApprovemyFiles: string[] = [];
  fileList: File[] = []; defectlistOfFiles: any[] = []; fileListDApprove: File[] = [];
  attachmenttypelist: any; jobApprovelistOfFiles: any[] = [];
  fileToUpload: File; fileUrl; fileListDefectPostpone: files[] = []; jobApprovefileList: File[] = [];
  VesselsId: any; fileListDefectPostponeApproval: files[] = []; jobApprovefileToUpload: File;
  targetLoc: string; fileUrlDefect; jobApproveFileName: string = "Choose file"; fileListjobApprovePostponeApproval: files[] = [];
  rights: RightsModel; jobfileList: File[] = [];
  SearchPagination: string; jobfileToUpload: File; jobFileName: string = "Choose file";
  CalendarPagination: string; jobdefectmyFiles: string[] = []; jobdefectlistOfFiles: any[] = [];
  isDirectSearch: boolean; jobfileListDefectPostpone: files[] = [];
  myFleet: any;
  fullVesselList: any;
  fleetVessel: any;
  FleetId: any;
  Excel: any;
  vesselName: string;
  KeyWord: void;
  NextScheduleDate: any;
  EstScheduleDate: any;
  AlternateFrequency: any;
  Frequency: any; fileName: string;
  fileSize: any;
  events: CalendarEvent[] = [];
  DueCounts: any;
  ClickDate: any;
  JobForecastId: any; pageNumberDefect: number = 0;
  pageNumber: number = 0; pageNumberMtoP: number = 0; pageNumberWO: number = 0; pageNumberPostpone: number = 0;
  rowsMtoPlan: number = 200; rowsMtoPlanSearch: number = 200;
  rowsDirect: number = 200;
  rowsDirectSearch: number = 200;
  rowsDirectCal: number = 200; pageNumberDefectPostpone: number = 0;
  rowsMtoPCal: number = 200; rowsWOCal: number = 200; rowsPOCal: number = 200;
  rowsPostpone: number = 200; rowsDefectPostpone: number = 200;
  rows: number = 200; rowsDefect: number = 200;
  rowsWorkOrder: number = 200;
  WOVesselId: any; isMultiSelectDisable: boolean; selectedVessel: string[] = [];
  dueJOobs: any;
  dataSourcePostponeDefectList: any[];
  //1.5.2024
  groupedSimilarEvents: CalendarEvent[] = [];
  lenthGreen: string;
  countNext: any;
  CalType: any;
  CalTypeByDate: any;
  CalTypeMtoP: any;
  CalTypeWO: any;
  CalendarPaginationMtoP: string;
  PaginationMtoP: string;
  CalendarPaginationWO: string;
  CalendarPaginationPO: string;
  SearchPaginationSearchWO: string;
  CalTypePostpone: any;
  PaginationPO: string; PaginationDefectPO: string;
  DefectId: any; Id: any;
  calenderFilterType: any;

  AnalysisOverDue: any;
  AnalysisDue: any;
  AnalysisCriOverDue: any;
  AnalysisCriDue: any;
  AnalysisTotal: any; UserId: any;
  OverduePercentage: any;
  DuePercentage: any;
  CritJobsOverdue: any;
  CritJobsDue: any;
  AnalysisTotalMtoP: any; AnalysisOverDueMtoP: any; AnalysisDueMtoP: any; AnalysisCriOverDueMtoP: any;
  AnalysisCriDueMtoP: any; OverduePercentageMtoP: any; DuePercentageMtoP: any; CritOverduePercentageMtoP: any;
  CritDuePercentageMtoP: any;
  defectPostponeForm: FormGroup;
  UnReadCount: any[];
  DefectVesselId: any;
  IsRedirect: boolean;
  maintenanceHistoryData:any[];
dataJobPlanSourceCalender:any[];
sortField: string = '';
sortOrder: number = 1; 
selectedDate:any;
firstTab1: number = 0;firstTab2: number = 0;firstTab3: number = 0;firstTab4: number = 0;
selectAll: boolean = false;
checkedJobPlanSourceCalender: any[] = [];
  postUsers: any;selected:any[];
  constructor(private router: Router, private route: ActivatedRoute, private exportExcelService: ExportExcelService, private pmsGroupService: PmsgroupService, private unitmasterService: UnitmasterService, private fb: FormBuilder, private shipmasterService: ShipmasterService,private activeRoute: RouteService,
    private typemasterService: TypemasterService, private swal: SwalToastService, private userManagementService: UserManagementService, private vesselManagementService: VesselManagementService, private hierarchyService: PMSHierarchyService, private authStatusService: AuthStatusService, private ngxUiLoaderService: NgxUiLoaderService, private datePipe : DatePipe,private vesselLevelService: VesselLevelService,public dialog: DialogService) {
  }
  // nestedFilterCheck(search, data, key) {
  //   if (typeof data[key] === 'object') {
  //     for (const k in data[key]) {
  //       if (data[key][k] !== null) {
  //         search = this.nestedFilterCheck(search, data[key], k);
  //       }
  //     }
  //   } else {
  //     search += data[key];
  //   }
  //   return search;
  // }






  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };
    this.DefectId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);
    this.UserId = this.authStatusService.userId();

    const currentDate = new Date();
    this.todayDirect = this.formatDate(currentDate);
    // if (localStorage.getItem('JC') == 'True')
    // {
    //   $('#tab3').addClass('active show'); 
    //   $('#tablink3').addClass('active');    
    //   this.activeTab = 'tab3';
    // }
    // else
    // {
    //   // $('#tab1').tab('show');

    //   $('#tablink1').addClass('active');    
    //   this.activeTab = 'tab1';
    // }

    // localStorage.setItem('JC', 'False');

    this.currentDate = moment(new Date()).format('YYYY-MM-DD');
    this.dueDate = moment(new Date()).add(30, 'd').format('YYYY-MM-DD');
    //this.tab1 = true;
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      vesselId: ['0'],
      fromDate: [''],
      toDate: [''],
      fleetId: [''],
      excel: [''],
      selectDueDate: [''],
      jobType: [''],
      sortField: [''],
      sortOrder: [''],
      type:[''],
      site:['']
    });
    this.CalendarDirectForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      vesselId: ['0'],
      fleetId: [''],
      selectedDate: [''],
      type: [''],
      excel: [''],
    });
    this.CalendarMtoPForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      vesselId: ['0'],
      fleetId: [''],
      selectedDate: [''],
      type: [''],
      excel: [''],
    });
    this.CalendarWOForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      vesselId: ['0'],
      fleetId: [''],
      selectedDate: [''],
      type: [''],
      excel: [''],
    });
    this.CalendarPostponeForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      vesselId: ['0'],
      fleetId: [''],
      selectedDate: [''],
      type: [''],
      excel: [''],
    });
    this.MaintenanceDirectSearchForm = this.fb.group({
      vesselDirect: [''],
      componentIds: [''],
      responsibilityDirect: [''],
      groupDirect: [''],
      jobTypeId: [''],
      jobGroupId: [''],
      jobStatus: [''],
      frequencyType: [''],
      priorityId: [''],
      componentCritical: [''],
      maintenanceCritical: [''],
      ownerEssential: [''],
      fromDate: [''],
      toDate: [''],
      dateType: [''],
      filterType: [''],
      pageNumber: [''],
      pageSize: [this.pageDirectSize],
      dateTypeInput: ['0'],
      vesselIds: [''],
      fleetId: [''],
      components: [''],
      responsibilityIds: [''],
      excel: [''],
      frequency:[''],
      type:[''],
      cmsId:[''],
      cms:[false],
      operationalAttachments:['']
    });

    this.MaintenanceToPlanSearchForm = this.fb.group({
      vesselPlan: [''],
      componentMTIds: [''],
      responsibilityPlan: [''],
      groupPlan: [''],
      jobTypeId: [''],
      jobGroupId: [''],
      jobStatus: [''],
      frequencyType: [''],
      priorityId: [''],
      componentCritical: [''],
      maintenanceCritical: [''],
      ownerEssential: [''],
      fromDate: [''],
      toDate: [''],
      dateType: [''],
      filterType: [''],
      pageNumber: [''],
      pageSize: [this.rows],
      dateTypeInput: ['0'],
      vesselIds: [''],
      componentMTs: [''],
      responsibilityIds: [''],
      fleetId: [''],
      excel: [''],
      frequency:[''],
      type:['']
    });
    this.WorkOrderSearchForm = this.fb.group({
      vesselWO: [''],
      woComponentIds: [''],
      responsibilityWorkOrder: [''],
      groupWorkOrder: [''],
      jobTypeId: [''],
      jobGroupId: [''],
      frequencyType: [''],
      priorityId: [''],
      componentCritical: [''],
      maintenanceCritical: [''],
      fromDate: [''],
      toDate: [''],
      dateType: [''],
      filterType: [''],
      pageNumber: [''],
      pageSize: [this.pageWorkSize],
      dateTypeInput: ['0'],
      vesselIds: [''],
      componentWs: [''],
      responsibilityIds: [''],
      fleetId: [''],
      excel: [''],
      frequency:[''],
      ownerEssential:[''],
    });
    this.PostponeJobSearchForm = this.fb.group({
      vesselPO: [''],
      poComponentIds: [''],
      responsibilityPostpone: [''],
      groupPostpone: [''],
      jobTypeId: [''],
      jobGroupId: [''],
      jobStatus: [''],
      frequencyType: [''],
      priorityId: [''],
      componentCritical: [''],
      maintenanceCritical: [''],
      fromDate: [''],
      toDate: [''],
      dateType: [''],
      filterType: [''],
      pageNumber: [''],
      pageSize: [this.pagePostSize],
      dateTypeInput: ['0'],
      vesselIds: [''],
      componentPs: [''],
      responsibilityIds: [''],
      dryDock: [''],
      fleetId: [''],
      excel: [''],
      ownerEssential: [''],
    });

    this.JobPlanForm = this.fb.group({
      maintenancePlanningId: ['0'],
      shipComponentJobLinkId: [''],
      responsibilityId: ['0'],
      targetDate: [''],
      shipComponentJobLinkIds: ['']
    });

    this.jobPostponeForm = this.fb.group({
      JobPostponeId: [''],
      JobForecastId: [''],
      PostponeRequest: [''],
      RequestDate: [''],
      VesselId: [''],
      ShipComponentJobLinkId: [''],
      Frequency: [''],
      CurrentDuedate: [''],
      PostponeTill: [''],
      PostponeFrequency: [''],
      PostponeDate: [''],
      PostponeReason: [''],
      PostponeRemarks: [''],
      RiskAssessment: [''],
    });

    this.jobCancellationForm = this.fb.group({
      workOrderId: ['0'],
      cancellationReasonId: [''],
      cancellationRemarks: [''],
    });
    this.JSAForm = this.fb.group({
      jobJSAId: ['0'],
      workOrderId: [''],
      jSAId: [''],
      answer: [''],
      vesselId: [''],
    });

    this.attachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblJobPostpone'],
      tablePkeyId: [],
      pageName: ['Job Postpone'],
      attachment: [''],
      description: [''],
      vesselId: []
    });
    this.defectAttachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblDefectPostpone'],
      tablePkeyId: [],
      pageName: ['Defect Postpone Approval'],
      attachment: [''],
      description: [''],
      vesselId: []
    });
    this.jobAttachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblJobPostpone'],
      tablePkeyId: [],
      pageName: ['Job Postpone Approval'],
      attachment: [''],
      description: [''],
      vesselId: []
    });
    this.defectPostponeForm = this.fb.group({
      defectPostponeId: [0],
      defectId: [''],
      remarks: [''],
      oldTargetDate: [],
      postponeDate: [''],
      reasonId: [''],
      vesselId: [''],
      assigneTo: [''],
    });


    this.dropdownComponentSetting = {
      singleSelection: false,
      idField: 'shipComponentId',
      textField: 'shipComponentName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

    this.dropdownVesselSetting = {
      singleSelection: false,
      idField: 'vesselId',
      textField: 'vesselName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdownGroupSetting = {
      singleSelection: false,
      idField: 'jobGroupId',
      textField: 'jobGroup',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdownResponsibiltySetting = {
      singleSelection: false,
      idField: 'userPositionId',
      textField: 'positionName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

    this.loadRights();
    this.loadFleetVessels();
    this.loadUsers();
    this.targetLoc = environment.location;

    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
    }

    this.isMultiSelectDisable = false;

    this.loadCause();
    this.loadPriority();
    this.loadCompCondition();
    this.loadType();

    this.searchForm.controls.fleetId.setValue('0');
    this.searchForm.controls.vesselId.setValue('0');
  }


  ngAfterViewInit() {
    if (localStorage.getItem('JC') == 'True') {
      $('.nav-tabs a[href="#tab3"]').tab('show');
      $('#tablink3').addClass('active');
      this.activeTab = 'tab3';
      const initialEvent: LazyLoadEvent = {
    first: 0,
    rows: this.rowsWorkOrder, // current default page size
    sortField: '',
    sortOrder: 1,
    filters: {}
  };
this.activeRoute.getVessel().subscribe(vesselId => {
      if (vesselId) {
        this.VesselId = vesselId;
        this.searchForm.controls.vesselId.setValue(vesselId);
        this.pageNumberWO = 0;
         this.loadLazyData(initialEvent);
      }
    });
      // this.loadLazyData(initialEvent);

    }   
    else {
      //$('#tab1').tab('show');      
      $('.nav-tabs a[href="#tab1"]').tab('show');
      $('#tablink1').addClass('active');
      this.activeTab = 'tab1';

    }
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;

      if (localStorage.getItem('JC') == 'True') {
        this.WorkOrderSearchForm.patchValue(JSON.parse(localStorage.getItem('searchWorkOrder') as string));
        this.pageNumber = this.swofm.pageNumber.value;
        this.rows = this.swofm.pageSize.value;
        this.IsRedirect = true;
        this.OnSubmitWorkOrderSearch(this.WorkOrderSearchForm.value);
      }
      else {
        this.loadDirectComponentJobLink(0);
      }
      this.isMultiSelectDisable = true;
    }
    else {
      this.activeRoute.getVessel().subscribe(vesselId => {
      if (vesselId) {
        this.VesselId = vesselId;
        this.searchForm.controls.vesselId.setValue(vesselId);
        this.pageNumber = 0;
        this.filteredVessels();
      }
    });
      // this.filteredVessels();
    }
    localStorage.setItem('JC', 'False');
    localStorage.setItem('Def', 'False');
    localStorage.setItem('DefPost', 'False');
  }
  get sfm() { return this.searchForm.controls };
  get jpfm() { return this.JobPlanForm.controls };
  get jcfm() { return this.jobCancellationForm.controls };
  get ssfm() { return this.MaintenanceToPlanSearchForm.controls };
  get sdpfm() { return this.MaintenanceDirectSearchForm.controls };
  get swofm() { return this.WorkOrderSearchForm.controls };
  get spofm() { return this.PostponeJobSearchForm.controls };
  get atfm() { return this.attachmentfrm.controls };
  get jatfm() { return this.jobAttachmentfrm.controls };
  get cdfm() { return this.CalendarDirectForm.controls };
  get cmtpfm() { return this.CalendarMtoPForm.controls };
  get cWOfm() { return this.CalendarWOForm.controls };
  get cPOfm() { return this.CalendarPostponeForm.controls };

  getMaintenanceName() {
    this.dataJobPlanSource = this.selection;
  }


  //#region  Calander View


  setView(view: CalendarView) {
    this.view = view;
    if (this.viewDate.getMonth() + 1 < new Date().getMonth() + 1) {
      this.swal.info('Please select current or next month');
      return;
    }
    else {
      this.LoadDueCountsCalenderDirect();
    }
  }
  setViewMtoP(view: CalendarView) {
    this.view = view;
    this.LoadDueCountsCalenderMtoP();
  }
  setViewWO(view: CalendarView) {
    this.view = view;
    this.LoadDueCountsCalenderWO();
  }
  setViewPostpone(view: CalendarView) {
    this.view = view;
    this.LoadDueCountsCalenderPostpone();
  }
  setViewPrevious(view: CalendarView) {
    this.nowDate = new Date().toISOString().slice(0, 10);
    if (this.viewDate.getMonth() + 1 < new Date().getMonth() + 1) {
      this.swal.info('Please select current or next month');
      return;
    }
    else {
      this.view = view;
      this.LoadDueCountsCalenderDirect();
    }
  }
  setViewPreviousMtoP(view: CalendarView) {

    this.nowDate = new Date().toISOString().slice(0, 10);
    if (this.viewDate.toISOString().slice(0, 10) < this.nowDate) {
      this.swal.info('Please select current or next month');
      return;
    }
    else {
      this.view = view;
      this.LoadDueCountsCalenderMtoP();
    }
  }
  setViewPreviousWO(view: CalendarView) {

    this.nowDate = new Date().toISOString().slice(0, 10);
    if (this.viewDate.toISOString().slice(0, 10) < this.nowDate) {
      this.swal.info('Please select current or next month');
      return;
    }
    else {
      this.view = view;
      this.LoadDueCountsCalenderWO();
    }
  }
  setViewPreviousPostpone(view: CalendarView) {

    this.nowDate = new Date().toISOString().slice(0, 10);
    if (this.viewDate.toISOString().slice(0, 10) < this.nowDate) {
      this.swal.info('Please select current or next month');
      return;
    }
    else {
      this.view = view;
      this.LoadDueCountsCalenderPostpone();
    }
  }
  //#endregion
  //#region  Search Direct Maintenance

  OnSubmitDirectPlanSearch(form: any) {
    this.isDirectSearch = true;
    if (this.sdpfm.dateType.value == undefined || this.sdpfm.dateType.value == false) {
      this.sdpfm.dateType.setValue(0);
    }
    if (this.OverDue == true && this.InNext == false && this.ShowDate == false) {
      this.sdpfm.dateType.setValue('OverDue');
    }    
   else if (this.Due == true && this.OverDue == false  && this.InNext == false && this.ShowDate == false) {
      this.sdpfm.dateType.setValue('DueJobs');
    }
    else if (this.OverDue == true && this.InNext == true) {
      this.sdpfm.dateType.setValue('OverMonth');
      this.sdpfm.dateTypeInput.setValue(this.sdpfm.dateTypeInput.value);
    }
    else if (this.OverDue == true && this.ShowDate == true) {
      this.sdpfm.dateType.setValue('OverDate');
      this.sdpfm.dateTypeInput.setValue(0);
    }
    else if (this.OverDue == false) {
      if (this.ShowDate == true) {
        this.sdpfm.dateType.setValue('Date');
        this.sdpfm.dateTypeInput.setValue(0);
      }

      else if (this.InNext == true) {
        {
          this.sdpfm.dateType.setValue('Month');
          this.sdpfm.dateTypeInput.setValue(this.sdpfm.dateTypeInput.value);
        }
      }
    }
    // if (environment.location == 'Vessel') {
    //   this.VesselId = environment.vesselId;
    //   this.sdpfm.vesselDirect.setValue(environment.vesselId);
    // }
    // if (localStorage.getItem('searchVessel')) {
    //   this.sdpfm.vesselDirect.setValue(localStorage.getItem('searchVessel') as string);
    //   this.VesselId = localStorage.getItem('searchVessel');
    // }
    // if (localStorage.getItem('searchFleet')) {
    //   this.sdpfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    //   this.FleetId = localStorage.getItem('searchFleet');
    // }
    this.sdpfm.vesselDirect.setValue(this.VesselId == null ? 0 : this.VesselId);
    // this.sdpfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.sdpfm.pageNumber.setValue(this.currentPage);
    this.sdpfm.pageSize.setValue(this.rowsDirectSearch);

    this.sdpfm.componentIds.setValue(this.selectDirectComponent.join(','));
    this.sdpfm.responsibilityDirect.setValue(this.selectResponsibilityDirect.join(','));
    this.sdpfm.groupDirect.setValue(this.selectGroupDirect.join(','));
    if(this.activeTab=='tab1'){
       this.sdpfm.type.setValue('Direct')
    }
    this.ngxUiLoaderService.start();
    this.vesselLevelService.MFCompleteSearchBySP(this.MaintenanceDirectSearchForm.value)
    .pipe(finalize(() => this.ngxUiLoaderService.stop()))
      .subscribe( {next: (response) => {
        this.SearchPagination = 'Yes';
        this.CalendarPagination = 'No';
        this.SimplePagination = 'No';
        this.dataDirectJobSource = response.data;
        this.directPageTotalSearch = response.total;

        this.AnalysisTotal = response.total;
        this.AnalysisOverDue = response.overdue;
        this.AnalysisDue = response.criticalDue;
        this.AnalysisCriOverDue = response.criticalOverdue;
        this.AnalysisCriDue = response.due;
        this.OverduePercentage = this.getPercent(this.AnalysisTotal, this.AnalysisOverDue);
        this.DuePercentage = this.getPercent(this.AnalysisTotal, this.AnalysisDue);
        this.CritJobsOverdue = this.getPercent(this.AnalysisTotal, this.AnalysisCriOverDue);
        this.CritJobsDue = this.getPercent(this.AnalysisTotal, this.AnalysisCriDue);
      },
    error: (error) => {
       console.error('API Error:', error);
    }})      
  }

  ResetDirectSearch() {
    this.SearchPagination == 'No';
    this.CalendarPagination == 'No';
    this.SimplePagination = 'Yes';
    this.directPageCalenTotal = 0;
    this.ShowDate = false;
    this.ShowDropDown = false;
    this.InNext = false;
    this.Due = false;
    this.OverDue = false;
    $("#DueJobs").attr("checked", false);
    $("#OverDues").attr("checked", false);

    this.selectDirectComponent.length = 0;
    this.selectResponsibilityDirect = [];
    this.selectResponsibilityDirect.length = 0;
    this.selectGroupDirect = [];
    this.selectGroupDirect.length = 0;
    this.sdpfm.dateType.setValue(0);
    this.sdpfm.dateTypeInput.setValue(0);
    this.sdpfm.responsibilityIds.setValue([]);
    this.sdpfm.components.setValue([]);
    this.sdpfm.jobTypeId.setValue('');
    this.sdpfm.frequency.setValue('');
    this.sdpfm.jobGroupId.setValue('');
    this.sdpfm.jobStatus.setValue('');
    this.sdpfm.frequencyType.setValue('');
    this.sdpfm.priorityId.setValue('');
    this.sdpfm.fromDate.setValue('');
    this.sdpfm.toDate.setValue('');
    this.sdpfm.filterType.setValue(8);
    this.DirectComponentCritical = false;
    this.DirectMaintenanceCritical = false;
    this.DirectOwnerEssential = false;
    this.sdpfm.componentCritical.setValue(false);
    this.sdpfm.maintenanceCritical.setValue(false);
    this.sdpfm.ownerEssential.setValue(false);
    this.sdpfm.cms.setValue(false);
    this.sdpfm.operationalAttachments.setValue(false);
    this.sdpfm.priorityId.setValue('');
    this.DirectDueinMonth = null;


    if (localStorage.getItem('searchVessel')) {
    }
    else {
      this.sdpfm.vesselIds.setValue([]);
      this.selectDirectVessel = [];
      this.selectDirectVessel.length = 0;
    }
    // this.loadDirectComponentJobLink(0);

  }
  //#endregion
  //#region  Side Nav 2
  SideNavLoad() {
    this.loadVessels();
    this.loadResponsibility();
    this.loadJobGroup();
    this.loadComponents();
    this.loadJobType();
  }
  tabSelect(tab) {

    this.isDirectSearch = false;
    this.activeTab = tab;
    this.currentPage = 0;
    if (tab == 'tab1') {
      $('#tab1c').tab('show');
      this.selectionDir = [];
      this.selection = [];
      this.selectionPostpone = [];
      this.loadResponsibility();
      this.loadJobGroup();
      this.loadComponents();
      this.filteredVessels();
    }
    else if (tab == 'tab2') {
      $('#tab2c').tab('show');
      this.selectionDir = [];
      this.selection = [];
      this.selectionPostpone = [];
      this.loadReasonMaster();
      this.loadUsers();
      this.loadResponsibility();
      this.loadJobGroup();
      this.loadComponents();
      this.ResetSearch();
    }
    else if (tab == 'tab3') {
      $('#tab3c').tab('show');
      this.selectionDir = [];
      this.selection = [];
      this.selectionPostpone = [];
      this.loadWorkOrder(0);
      this.getJobJSAData();
      this.loadResponsibility();
      this.loadJobGroup();
      this.loadComponents();
      this.ResetWorkorderSearch();

    }
    else if (tab == 'tab4') {
      this.selectionDir = [];
      this.selection = [];
      this.selectionPostpone = [];
      this.fillattachmenttype();
      this.ResetPostponeSearch();
      this.loadJobPostpone(0);
      this.loadUser();
    }
    const element = document.getElementById('dispatch4');
    if (element && element.classList.contains('show')) {
      element.classList.remove('show');
    }
  }

  RemoveDateInput() {
    if ($('#OverDues').is(':checked')) {
      this.OverDue = true;
    }
    else {
      this.OverDue = false;
    }

  }
  ShowDateInput() {
    if ($('#DateRange').is(':checked')) {
      this.ShowDate = true;
      this.sdpfm.dateTypeInput.setValue(0);
    }
    else {
      this.ShowDate = false;
    }
    this.InNext = false;
    $("#InNext").attr("checked", false);
  }
  ShowDropdown() {
    if ($('#DueJobs').is(':checked')) {
      this.Due = true;
      this.sdpfm.dateType.setValue('DueJobs');
    }
    else {
      this.Due = false;
    }
    this.ShowDate = false;
    this.InNext = false;
  }
  ShowInput() {
    if ($('#InNext').is(':checked')) {
      this.InNext = true;
    }
    else {
      this.InNext = false;
    }
    this.ShowDate = false;
    $("#DateRange").attr("checked", false);
  }

  ResetSearch() {
    this.PaginationMtoP == 'Yes'
    this.CalendarPaginationMtoP == 'No'
    this.SearchPaginationMtoP = 'No';
    this.MtPCalPageTotal = 0;
    this.FilterToggle = '8';
    this.selectComponent = [];
    this.ssfm.componentMTs.setValue('');
    this.ShowDate = false;
    this.ShowDropDown = false;
    this.InNext = false;
    this.Due = false;
    this.OverDue = false;
    $("#DueJobs").attr("checked", false);
    $("#OverDues").attr("checked", false);
    this.ssfm.filterType.setValue(8);
    this.ssfm.jobTypeId.setValue('');
    this.ssfm.jobGroupId.setValue('');
    this.ssfm.jobStatus.setValue('');
    this.ssfm.dateTypeInput.setValue(0);
    this.ssfm.dateType.setValue(0);
    this.ssfm.frequencyType.setValue('');
    this.ssfm.priorityId.setValue('');
    this.ssfm.frequency.setValue('');
    this.ssfm.responsibilityIds.setValue([]);
    this.ssfm.componentMTIds.setValue([]);
    this.ssfm.fromDate.setValue('');
    this.ssfm.toDate.setValue('');
    this.ssfm.ownerEssential.setValue(false);
    this.CompCritical = false;
    this.MainCritical = false;
    this.MainOwnerEssential = false;
    this.ssfm.componentCritical.setValue(false);
    this.ssfm.maintenanceCritical.setValue(false);
    
    this.DueinMonth = null;

    if (localStorage.getItem('searchVessel')) {
    }
    else {
      this.ssfm.vesselIds.setValue([]);
      this.selectVessel = [];
      this.selectVessel.length = 0;
    }
    this.loadComponentJobLink(0);
  }


  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.maintenanceForecast).subscribe((response) => {
      if (response.status) {
        this.rights = response.data;
      } else {
        this.rights = new RightsModel();
        this.rights.addRight = this.rights.postponeApproval = this.rights.postponeRequest = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.hideDefect = this.rights.showHiddenDefect = this.rights.viewRight = false;
      }
      if (!this.rights.viewRight) {
        alert('you have no view right')
        this.router.navigate(['welcome']);
      }
    }, (error) => {
      console.log(error);
    })
  }


  OnSubmitSearch(form: any) {     
    this.isDirectSearch = true;
    let formValues = form.value;
    if (this.ssfm.dateType.value == undefined || this.ssfm.dateType.value == false) {
      this.ssfm.dateType.setValue(0);
    }
    if (this.OverDue == true && this.InNext == false && this.ShowDate == false) {
      this.ssfm.dateType.setValue('OverDue');
    }
    else if (this.Due == true && this.OverDue == false  && this.InNext == false && this.ShowDate == false) {
      this.ssfm.dateType.setValue('DueJobs');
    }
    else if (this.OverDue == true && this.InNext == true) {
      this.ssfm.dateType.setValue('OverMonth');
      this.ssfm.dateTypeInput.setValue(this.ssfm.dateTypeInput.value);
    }
    else if (this.OverDue == true && this.ShowDate == true) {
      this.ssfm.dateType.setValue('OverDate');
      this.ssfm.dateTypeInput.setValue(0);
    }

    else if (this.OverDue == false) {
      if (this.ShowDate == true) {
        this.ssfm.dateType.setValue('Date');
        this.ssfm.dateTypeInput.setValue(0);
      }
      else if (this.InNext == true) {
        {
          this.ssfm.dateType.setValue('Month');
          this.ssfm.dateTypeInput.setValue(this.ssfm.dateTypeInput.value);
        }
      }
    }

    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.ssfm.vesselPlan.setValue(environment.vesselId);
    }
    if (localStorage.getItem('searchVessel')) {
      this.ssfm.vesselPlan.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.ssfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.ssfm.vesselPlan.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.ssfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);

    var selCom = this.selectComponent;
    this.ssfm.componentMTIds.setValue(selCom.join(','));
    this.ssfm.pageNumber.setValue(this.pageNumber);
    this.ssfm.pageSize.setValue(this.rowsMtoPlanSearch);
    this.ssfm.responsibilityPlan.setValue(this.selectResponsibilityPlan.join(','));
    this.ssfm.groupPlan.setValue(this.selectGroupPlan.join(','));
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));


if(this.activeTab=='tab2'){
this.ssfm.type.setValue('MtoP')
    }
    this.ngxUiLoaderService.start();
    this.vesselLevelService.sideNavSearchMtoP(this.MaintenanceToPlanSearchForm.value)
      .subscribe((response) => {
        this.SearchPaginationMtoP = 'Yes';
        this.CalendarPaginationMtoP = 'No';
        this.PaginationMtoP = 'No';
        this.dataJobSource = response.data;
        this.mToPlanSearchPageTotal = response.total;
        this.AnalysisTotalMtoP = response.total;
        this.AnalysisOverDueMtoP = response.overdue;
        this.AnalysisDueMtoP = response.due;
        this.AnalysisCriOverDueMtoP = response.criticalOverdue;
        this.AnalysisCriDueMtoP = response.criticalDue;
        this.OverduePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisOverDueMtoP);
        this.DuePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisDueMtoP);
        this.CritOverduePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisCriOverDueMtoP);
        this.CritDuePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisCriDueMtoP);
this.ngxUiLoaderService.stop();
      });
      this.ngxUiLoaderService.stop();
  }
  //#endregion

  //#region  WorkorderSearch
  OnSubmitWorkOrderSearch(form: any) {
    this.isDirectSearch = true;
    if (this.swofm.dateType.value == undefined || this.swofm.dateType.value == false) {
      this.swofm.dateType.setValue(0);
    }
    if (this.OverDue == true && this.InNext == false && this.ShowDate == false) {
      this.swofm.dateType.setValue('OverDue');
    }
    if (this.Due == true && this.OverDue == false) {
      this.swofm.dateType.setValue('DueJobs');
    }
    else if (this.OverDue == true && this.InNext == true) {
      this.swofm.dateType.setValue('OverMonth');
      this.swofm.dateTypeInput.setValue(this.swofm.dateTypeInput.value);
    }
    else if (this.OverDue == true && this.ShowDate == true) {
      this.swofm.dateType.setValue('OverDate');
      this.swofm.dateTypeInput.setValue(0);
    }
    else if (this.OverDue == false) {
      if (this.ShowDate == true) {
        this.swofm.dateType.setValue('Date');
        this.swofm.dateTypeInput.setValue(0);
      }
      else if (this.InNext == true) {
        {
          this.swofm.dateType.setValue('Month');
          this.swofm.dateTypeInput.setValue(this.swofm.dateTypeInput.value);
        }
      }
    }

    // if (localStorage.getItem('searchVessel')) {
    //   this.swofm.vesselWO.setValue(localStorage.getItem('searchVessel') as string);
    //   // this.VesselId = localStorage.getItem('searchVessel');
    // }
    // else{
    //   this.swofm.vesselWO.setValue(this.selectWorkOrderVessel.join(','));
    // }

    //this.swofm.vesselWO.setValue(this.selectWorkOrderVessel.join(','));
    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.swofm.vesselWO.setValue(environment.vesselId);
    }

    if (localStorage.getItem('searchVessel')) {
      this.swofm.vesselWO.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.swofm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.swofm.vesselWO.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.swofm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);

    this.swofm.woComponentIds.setValue(this.selectWorkOrderComponent.join(','));

    if (this.IsRedirect != true)
      this.swofm.responsibilityWorkOrder.setValue(this.selectResponsibilityWorkOrder.join(','));

    this.swofm.groupWorkOrder.setValue(this.selectGroupWorkOrder.join(','));

    this.swofm.pageNumber.setValue(this.currentPage);
    this.swofm.pageSize.setValue(this.pageWorkSize);

    localStorage.setItem('searchWorkOrder', JSON.stringify(this.WorkOrderSearchForm.getRawValue()));
    this.vesselLevelService.WorkOrderCompleteSearch(this.WorkOrderSearchForm.value)
      .subscribe((response) => {
        this.SearchPaginationSearchWO = 'Yes';
        this.SearchPaginationWO = 'No';
        this.CalendarPaginationWO = 'No';
        this.dataWorkOrder = response.data;
        this.workOrderPageTotalSearch = response.total;
      })
  }

  ResetWorkorderSearch() {
    this.WorkOrderFilterToggle = '8';
    this.ShowDate = false;
    this.ShowDropDown = false;
    this.InNext = false;
    this.Due = false;
    this.OverDue = false;
    this.SearchPaginationWO == 'Yes'
    this.CalendarPaginationWO == 'No'
    this.SearchPaginationSearchWO == 'No'
    this.workOrderPageTotalSearch = 0;
    this.WOCalPageTotal = 0;
    $("#DueJobs").attr("checked", false);
    $("#OverDues").attr("checked", false);
    this.swofm.filterType.setValue(9);
    this.selectWorkOrderComponent = [];
    this.swofm.jobTypeId.setValue('');
    this.swofm.dateTypeInput.setValue(0);
    this.swofm.jobGroupId.setValue('');
    this.swofm.dateType.setValue(0);
    this.swofm.frequencyType.setValue('');
    this.swofm.filterType.setValue(8);
    this.swofm.frequency.setValue('');
    this.swofm.fromDate.setValue('');
    this.swofm.toDate.setValue('');
    this.swofm.responsibilityIds.setValue([]);
    this.swofm.componentWs.setValue([]);
    this.swofm.priorityId.setValue('');
    this.swofm.ownerEssential.setValue(false);
    this.WorkOrderComponentCritical = false;
    this.WorkOrderMaintenanceCritical = false;
    this.swofm.componentCritical.setValue(false);
    this.swofm.maintenanceCritical.setValue(false);
    this.DirectDueinMonth = null;
    this.WOOwnerEssential = false;
    if (localStorage.getItem('searchVessel')) {
    }
    else {
      this.swofm.vesselIds.setValue([]);
      this.selectWorkOrderVessel = [];
      this.selectWorkOrderVessel.length = 0;
    }


    this.loadWorkOrder(0);

  }


  //#endregion

  //#region  Postpone Search

  OnSubmitPostponeSearch(form: any) {
    this.isDirectSearch = true;
    if (this.DryDockToggle == true) {
      this.spofm.dryDock.setValue('Dry Dock');
    }
    if (this.DryDockToggle == false) {
      this.spofm.dryDock.setValue('');
    }
    if (this.spofm.dateType.value == undefined || this.spofm.dateType.value == false) {
      this.spofm.dateType.setValue(0);
    }
    if (this.OverDue == true && this.InNext == false && this.ShowDate == false) {
      this.spofm.dateType.setValue('OverDue');
    }
    if (this.Due == true && this.OverDue == false) {
      this.spofm.dateType.setValue('DueJobs');
    }
    else if (this.OverDue == true && this.InNext == true) {
      this.spofm.dateType.setValue('OverMonth');
      this.spofm.dateTypeInput.setValue(this.spofm.dateTypeInput.value);
    }
    else if (this.OverDue == true && this.ShowDate == true) {
      this.spofm.dateType.setValue('OverDate');
      this.spofm.dateTypeInput.setValue(0);
    }
    else if (this.OverDue == false) {
      if (this.ShowDate == true) {
        this.spofm.dateType.setValue('Date');
        this.spofm.dateTypeInput.setValue(0);
      }
      else if (this.InNext == true) {
        {
          this.spofm.dateType.setValue('Month');
          this.spofm.dateTypeInput.setValue(this.spofm.dateTypeInput.value);
        }
      }
    }
    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.spofm.vesselPO.setValue(environment.vesselId);
    }
    if (localStorage.getItem('searchVessel')) {
      this.spofm.vesselPO.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.spofm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.spofm.vesselPO.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.spofm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);

    this.spofm.poComponentIds.setValue(this.selectPostponeComponent.join(','));
    this.spofm.responsibilityPostpone.setValue(this.selectResponsibilityPostpone.join(','));
    this.spofm.groupPostpone.setValue(this.selectGroupPostpone.join(','));
    this.spofm.pageNumber.setValue(this.currentPage);
    this.spofm.pageSize.setValue(this.pagePostSize);
    this.vesselLevelService.PostponeSearch(this.PostponeJobSearchForm.value)
      .subscribe((response) => {
        this.SearchPaginationPO = 'Yes';
        this.CalendarPaginationPO = 'No';
        this.PaginationPO = 'No';
        this.postponeDataSource = response.data;
        this.postponePageTotalSearch = response.total;
      })
  }

  ResetPostponeSearch() {
    this.PostponeJobFilterToggle = '8';
    this.postponePageTotalSearch = 0;
    this.POCalPageTotal = 0;
    this.CalendarPaginationPO = 'No';
    this.SearchPaginationPO = 'No';
    this.PaginationPO = 'Yes';
    this.selectPostponeComponent = [];
    this.ShowDate = false;
    this.ShowDropDown = false;
    this.InNext = false;
    this.Due = false;
    this.OverDue = false;
    $("#DueJobs").attr("checked", false);
    $("#OverDues").attr("checked", false);
    this.spofm.filterType.setValue(8);
    this.spofm.dateType.setValue(0);
    this.spofm.dateTypeInput.setValue(0);
    this.selectPostponeComponent.length = 0;
    this.spofm.jobTypeId.setValue('');
    this.spofm.jobGroupId.setValue('');
    this.spofm.jobStatus.setValue('');
    this.spofm.ownerEssential.setValue(false);
    this.spofm.frequencyType.setValue('');
    this.spofm.priorityId.setValue('');
    this.spofm.responsibilityIds.setValue([]);
    this.spofm.componentPs.setValue([]);
    this.spofm.fromDate.setValue('');
    this.spofm.toDate.setValue('');
    this.PostponeComponentCritical = false;
    this.PostponeMaintenanceCritical = false;
    this.spofm.dryDock.setValue('');
    this.DryDockToggle = false;
    this.PostponedOwnerEssential = false;
    this.spofm.componentCritical.setValue(false);
    this.spofm.maintenanceCritical.setValue(false);
    this.postponeDueinMonth = null;

    if (localStorage.getItem('searchVessel')) {
    }
    else {
      this.spofm.vesselIds.setValue([]);
      this.selectPostponeVessel = [];
      this.selectPostponeVessel.length = 0;
    }
    this.loadJobPostpone(0);

  }


  //#endregion

  loadCause() {
    this.pmsGroupService.getCauses(0)
      .subscribe(response => {
        this.cause = response.data;
      })
  }
  loadReasonMaster() {
    this.typemasterService.getReasonForcastMasters(0)
      .subscribe((response) => {
        if (response.status) {
          this.reasons = response.data.filter(x => x.reasonType == 'Postpone');
        } else {
          this.reasons = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadUsers() {
    this.userManagementService.getUser(0)
      .subscribe((response) => {
        if (response.status) {
          this.users = response.data;
            this.postUsers =  response.data.filter(x=>x.site=='Office');
        } else {
          this.users = [];
           this.postUsers =[];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadResponsibility() {
    this.userManagementService.getUserPostions(0)
      .subscribe((response) => {
        if (response.status) {
          this.responsibilities = response.data.filter(x => x.siteRole == 'Vessel');
        } else {
          this.responsibilities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  filteredData() {
    this.VesselId = this.sfm.vesselId.value;
    this.page = 1; this.pageNumber = 0;
    this.loadDirectComponentJobLink(0);
  }

  loadVessels() {

    this.VesselId = localStorage.getItem('searchVessel');
    var vesselList = localStorage.getItem('vesselList');

    this.vesselManagementService.getVessels(0)
      .subscribe((response) => {
        if (response.status) {
          this.vessels = response.data.filter(x => x.vesselId == this.VesselId);
          if (vesselList != null && vesselList != undefined && this.fullVesselList != undefined) {
            this.vessels = response.data.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
          }


        } else {
          this.vessels = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadFleetVessels() {
    this.vesselManagementService.getVessels(0)
      .subscribe((response) => {
        if (response.status) {
          this.fleetVessel = response.data;
          this.fullVesselList = response.data;
        } else {
          this.fleetVessel = []
          this.fullVesselList = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadJobType() {
    this.unitmasterService.getJobTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.jobTypes = response.data;
        } else {
          this.jobTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadJobGroup() {
    this.unitmasterService.getJobGroups(0)
      .subscribe((response) => {
        if (response.status) {
          this.jobGroups = response.data;
        } else {
          this.jobGroups = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadComponents() {
    this.vesselLevelService.getShipComponents(0)
      .subscribe((response) => {
        if (response.status) {
          this.componentData = response.data;
        } else {
          this.componentData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.loadDirectComponentJobLink(0);
    this.selectionDir = [];
  }
  clearSearchInputMtoPlan() {
    this.sfm.keyword.setValue('');
    this.selection = [];
    this.loadComponentJobLink(0)
  }
  clearSearchInputWorkOrder() {
    this.sfm.keyword.setValue('');
    this.loadWorkOrder(0)
  }
  clearSearchInputPostpone() {
    this.sfm.keyword.setValue('');
    this.loadJobPostpone(0)
  }

  openModalPlan() {
    if (this.selection.length > 0) {
      $("#openModalPlan").modal('show');
      $(".abcd").val('');
      this.dataJobPlanSource = this.selection;
    }
    else
      this.swal.error('Please select maintenance to plan.');
  }

  openModalPostpone() {
    if (this.selection.length > 0) {
      $("#openModalPostpone").modal('show');
      this.dataJobPlanSource = this.selection;    
    }
    else
      this.swal.error('Please select maintenance to postpone.');
  }

  OnTypeChange(Id) {
    if ($('#frequency' + Id).val() == 'Frequency') {
      $('#postponeDate' + Id).attr("hidden", true)
      $('#postponeFreq' + Id).removeAttr("hidden")
    }
    else {
      $('#postponeDate' + Id).removeAttr("hidden")
      $('#postponeFreq' + Id).attr("hidden", true)
    }

    var pNo = 0;
    var frequency = $('#fType' + Id).html();
    var type = $('#frequency' + Id).val(); 
   
    if ($('#pNo' + Id).text().trim() === '1st')
    {     
      pNo = 1;
    }
    else if ($('#pNo' + Id).html() === '2nd')
    {
      pNo = 2;
    } 

    this.vesselLevelService.GetEstimatedDate(Id, frequency, pNo, type)
      .subscribe((response) => {      
        if(frequency.trim()=='Hours')
        $('#estimation' + Id).text('Max limit(hrs): ' + response["data"]);
      else
        $('#estimation' + Id).text('Max limit(months): ' + response["data"]);

        if (response["data"].toString().includes('-')) {
          $('#postponeDate' + Id).on('focus', function () {
            this.max = response["data"].toString().split('-').reverse().join("-").toString();
          });
        }

      },
        (error) => {
          console.log(error);
        })
  }


  openProcedure() {
    $("#openProcedure").modal('show');
  }
  CloseProc() {
    $("#openProcedure").modal('hide');
  }

  openModalDirect() {
    if (this.selectionDir.length > 0) {
      $("#openModalDirect").modal('show');
      $(".abcd").val('');
      this.dataJobPlanSource1 = this.selectionDir;
    }
    else
      this.swal.error('Please select maintenance to complete directly.')
  }

toggleSelectAll(event: any) {
  if (event.target.checked == true) {
      $(".abcd").removeAttr('disabled');
      $(".ggg").removeAttr('disabled');
      $("#maintenanceCause").removeAttr('disabled');
      $("#completionRemarks").removeAttr('disabled');
       $(".checkId").prop("checked", true);
  }
else {
     $(".abcd").prop("disabled", true);
      $(".ggg").prop("disabled", true);
      $("#maintenanceCause").prop("disabled", true);
      $("#completionRemarks").prop("disabled", true);
      $(".checkId").prop("checked", false);
}
}

copyCompletionRemarks(event: any){
if (event.target.checked==true) {
  
    let valueToCopy = '';
    $('.completionRemarkss').each(function () {
      if (!$(this).prop('disabled') && $(this).val()) {
        valueToCopy = $(this).val();
        return false; // break the loop
      }
    });
if (valueToCopy !== '') {
      $('.completionRemarkss').each(function () {
        if (!$(this).prop('disabled')) {
          $(this).val(valueToCopy);
        }
      });
    }
}
else {

  $('.completionRemarkss').each(function () {
    if (!$(this).prop('disabled')) {
      $(this).val('');
    }
  });
}
}

copyOverdueRemarks(event: any){
if (event.target.checked==true) {
  
    let valueToCopy = '';
    $('.overDueRemarkss').each(function () {
      if (!$(this).prop('disabled') && $(this).val()) {
        valueToCopy = $(this).val();
        return false; // break the loop
      }
    });
if (valueToCopy !== '') {
      $('.overDueRemarkss').each(function () {
        if (!$(this).prop('disabled')) {
          $(this).val(valueToCopy);
        }
      });
    }
}
else {
  
  $('.overDueRemarkss').each(function () {
    if (!$(this).prop('disabled')) {
      $(this).val('');
    }
  });
}
}

toggleSelect(event,shipComponentJobLinkId){

if (event.target.checked == true) {
      $("#completionDate" + shipComponentJobLinkId).removeAttr('disabled');
      $("#currentCounterReading" + shipComponentJobLinkId).removeAttr('disabled');
      $("#maintenanceCause" + shipComponentJobLinkId).removeAttr('disabled');
      $("#completionRemarks" + shipComponentJobLinkId).removeAttr('disabled');
       $("#responsibilities" + shipComponentJobLinkId).removeAttr('disabled');
       
}
else {
      $("#completionDate" + shipComponentJobLinkId).prop("disabled", true);
      $("#currentCounterReading" + shipComponentJobLinkId).prop("disabled", true);
      $("#maintenanceCause" + shipComponentJobLinkId).prop("disabled", true);
      $("#completionRemarks" + shipComponentJobLinkId).prop("disabled", true);
       $("#responsibilities" + shipComponentJobLinkId).prop("disabled", true);
       
    }

}


  openModalDirectCalender() {
    this.ngxUiLoaderService.start();
      $("#openModalDirectCalender").modal('show');
      this.loadResponsibility();
       this.dataJobPlanSourceCalender = this.dataJobPlanSourceCalender;
      $(".abcd").val('');
      this.ngxUiLoaderService.stop();
  }
closeModalDirectCalender() {
  this.JobPlanForm.reset();
  this.jpfm.maintenancePlanningId.setValue(0);
  this.jpfm.responsibilityId.setValue(0);
  this.jpfm.shipComponentJobLinkId.setValue(0);
  $("#openModalDirectCalender").modal('hide');
  this.selectedDate = null;
  this.dataJobPlanSourceCalender = [];
  this.jobFilesMap = {};          // NEW (sirf agar yeh modal bhi jobFilesMap use karta hai)
  this.jobfileListDirect = [];    // NEW
}

  closeModalpostpone() {
    this.JobPlanForm.reset();
    this.jpfm.maintenancePlanningId.setValue(0);
    this.jpfm.responsibilityId.setValue(0);
    this.jpfm.shipComponentJobLinkId.setValue(0);
    this.selectAllMtoP=false;
    $("#openModalPostpone").modal('hide');
    this.selection = [];
  }

  resetDirectModal() {
  // files
  this.jobFilesMap = {};
  this.jobfileListDirect = [];

  // Angular se bind wale fields
  (this.dataJobPlanSource1 || []).forEach((row: any) => {
    row.selectedRemarkId = null;
    row.completionRemarks = '';
    row.tooltipRemark = '';
    row.filteredRowCauses = null;
  });

  // HTML ke fields
  $('#tblDirectJobPlan tr').each(function () {
    const id = $(this).find('label:first').attr('id');
    if (!id) return;

    $('#completionDate' + id).val('');
    $('#currentCounterReading' + id).val('');
    $('#before' + id).val('');
    $('#after' + id).val('');
    $('#maintenanceType' + id).val('');
    $('#maintenanceCause' + id).val('0');
    $('#completionRemarks' + id).val('');
    $('#overDueRemarks' + id).val('');
  });
}

  closeModalDirect() {
    this.resetDirectModal(); 
    this.JobPlanForm.reset();
    this.jpfm.maintenancePlanningId.setValue(0);
    this.jpfm.responsibilityId.setValue(0);
    this.jpfm.shipComponentJobLinkId.setValue(0);
    $("#openModalDirect").modal('hide');
    this.selectionDir = [];
  }
  openCancelModal(workOrderId) {
    Swal.fire({
      title: 'Cancel Work Order?',
      text: 'Are you sure?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        this.jcfm.workOrderId.setValue(workOrderId);
        const formData = new FormData();
        formData.append('data', JSON.stringify(this.jobCancellationForm.value));
        this.vesselLevelService.submitCancelJob(formData)
          .subscribe((response) => {
            if (response.message) {
              this.swal.success('Maintenance cancelled successefully.');
              this.loadWorkOrder(0);
            }
          })
      }
    })
  }


  abc() {
    $('.abcd').on("change", function (e) {
      var txtVal = $(this).val();
      $('.abcd').val(txtVal);
    });
  }
  closeModalPlan() {
    this.JobPlanForm.reset();
    this.jpfm.maintenancePlanningId.setValue(0);
    this.jpfm.responsibilityId.setValue(0);
    this.jpfm.shipComponentJobLinkId.setValue(0);
    this.selectAllMtoP=false;
    $("#openModalPlan").modal('hide');
    this.selection = [];
  }

  openModal(id) {

    // const element = document.getElementById('dispatch4');
    // if (element && element.classList.contains('show')) {
    //   element.classList.remove('show');
    // }


    // $("#openModal").modal('show');
    // this.loadComponentJobLinkById(id);
    const dialogRef = this.dialog.open(MaintenanceDetailsComponent, {
      header: ' ', 
      showHeader: true, 
      closable: false,
      width: '95%', 
      styleClass: 'outside-scroll-dialog', 
      contentStyle: { "overflow": "visible", "padding": "1rem" },
      dismissableMask: true,
      baseZIndex: 10000,
      data: { ShipComponentJobLinkId: id }
    });

    dialogRef.onClose.subscribe((result) => {
      if (result === 'success') {}
    });

  }
  CloseopenModal() {
    $("#openModal").modal('hide');
  }


  openModalJobPostponeDetail(id) {
    $("#openModalJobPostponeDetail").modal('show');
    this.getJobPostponeDetail(id);
  }
  CloseModalJobPostponeDetail() {
    $("#openModalJobPostponeDetail").modal('hide');
  }
  getJobPostponeDetail(id) {
    this.vesselLevelService.GetJobPostponeDetailById(id)
      .subscribe((response) => {
        if (response.status) {
          this.JobPostponeDetail = response.data;
        }
        else {

        }
      });
  }
  loadComponentJobLinkById(ShipComponentJobLinkId) {
    this.vesselLevelService.GetmaintenanceForecastById(ShipComponentJobLinkId)
      .subscribe((response) => {
        if (response.status) {
          this.MaintenanceForecast = response.data;
          this.JobCritical = response.data?.jobCritical;
          this.CriticalToggle = response.data?.jobCritical;

          this.SafetyProcedureData = response.data?.safetyProcedure.replace(/\//g, ' ').split('*');
          this.OperationalProcedureData = response.data?.operationalProcedure.replace(/\//g, ' ').split('*');

          this.ProcedureReferenceData = response.data?.procedureReference.replace(/\//g, ' ').split('*');          
          this.DocumentReferenceData = response.data?.documentReference.replace(/\//g, ' ').split('*');

        }
        else {
          this.MaintenanceForecast = null;
        }
      })
  }

  //  maintenance.isCritical
  loadComponentJobLink(status: number) {
    this.nowDate = new Date();
    this.date = new Date();
    
    (document.getElementById('calenderMtoP') as HTMLElement).classList.remove("show");
    this.nowDate.setMonth(this.nowDate.getMonth() + 1);

    if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {

      this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    if (this.targetLoc == 'Vessel') {
      this.sfm.vesselId.setValue(environment.vesselId);
    }
    else {
      this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    }
    this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.sfm.excel.setValue('False');
    this.sfm.pageNumber.setValue(this.pageNumberMtoP);
    this.sfm.pageSize.setValue(this.rowsMtoPlan);
    if(this.activeTab=='tab2'){
this.sfm.type.setValue('MtoP')
    }
    if(this.targetLoc == 'Vessel'){
  this.sfm.site.setValue('Vessel');
}else{
 this.sfm.site.setValue('Office');
}
    this.ngxUiLoaderService.start();
    this.vesselLevelService.GetmaintenanceForecastBySP(this.searchForm.value)
      .subscribe((response) => {
        this.flagMtoPlan = status;
        this.SearchPaginationMtoP = 'No';
        this.PaginationMtoP = 'Yes';
        this.CalendarPaginationMtoP = 'No';
        this.dataJobSource = response.data;
        this.mToPlanPageTotal = response.total;
        this.AnalysisOverDue = 0;

        this.AnalysisTotalMtoP = response.total;
        this.AnalysisOverDueMtoP = response.overdue;
        this.AnalysisDueMtoP = response.due;
        this.AnalysisCriOverDueMtoP = response.criticalOverdue;
        this.AnalysisCriDueMtoP = response.criticalDue;
        this.OverduePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisOverDueMtoP);
        this.DuePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisDueMtoP);
        this.CritOverduePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisCriOverDueMtoP);
        this.CritDuePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisCriDueMtoP);
        this.ngxUiLoaderService.stop();
      },
        (error) => {
          console.log(error);
          this.ngxUiLoaderService.stop();
        })
  }

  //  maintenance.isCritical
//   loadDirectComponentJobLink(status: number) {
//     this.selectedDate = null;
//     (document.getElementById('calenderDirect') as HTMLElement).classList.remove("show");
//     // if (localStorage.getItem('searchVessel')) {
//     //   this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
//     //   this.VesselId = localStorage.getItem('searchVessel');
//     // }
//     // if (localStorage.getItem('searchFleet')) {

//     //   this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
//     //   this.FleetId = localStorage.getItem('searchFleet');
//     // }

//     this.isDirectSearch = false;
//     this.nowDate = new Date();
//     this.date = new Date();
//     this.nowDate.setMonth(this.nowDate.getMonth() + 1);

//     // this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
//     // this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
//     this.sfm.excel.setValue('False');
//     this.sfm.pageNumber.setValue(this.pageNumber);
//     this.sfm.pageSize.setValue(this.rowsDirect);
//     if(this.activeTab=='tab1'){
// this.sfm.type.setValue('Direct')
//     }

// if(this.targetLoc == 'Vessel'){
//   this.sfm.site.setValue('Vessel');
// }else{
//  this.sfm.site.setValue('Office');
// }

// this.ngxUiLoaderService.start();
//     this.vesselLevelService.GetmaintenanceDirectComplete(this.searchForm.value).subscribe({
//       next: (response) => {
//         if (response.status == true) {
//           this.flagDirect = status;
//           this.SimplePagination = 'Yes';
//           this.SearchPagination = 'No';
//           this.CalendarPagination = 'No';
//           this.dataDirectJobSource = response.data;
//           this.directPageTotal = response.total;
//           this.AnalysisTotal = response.total;
//           this.AnalysisOverDue = response.overdue;
//           this.mToPlanPageTotal = 0;
//           this.AnalysisDue = response.due;
//           this.AnalysisCriOverDue = response.criticalOverdue;
//           this.AnalysisCriDue = response.criticalDue;
//           this.OverduePercentage = this.getPercent(this.AnalysisTotal, this.AnalysisOverDue);
//           this.DuePercentage = this.getPercent(this.AnalysisTotal, this.AnalysisDue);
//           this.CritJobsOverdue = this.getPercent(this.AnalysisTotal, this.AnalysisCriOverDue);
//           this.CritJobsDue = this.getPercent(this.AnalysisTotal, this.AnalysisCriDue);
//           this.ngxUiLoaderService.stop();
//         }
//         else {
//           this.dataDirectJobSource = [];
//           this.directPageTotal = 0;
//           this.ngxUiLoaderService.stop();
//         }
//         this.ngxUiLoaderService.stop();
//       },
//       error: (error) => {
//         console.log(error);
//         this.ngxUiLoaderService.stop();
//       }
//     })
//   }

loadDirectComponentJobLink(status: number) {

  this.selectedDate = null;
  (document.getElementById('calenderDirect') as HTMLElement)
    ?.classList.remove("show");

  this.isDirectSearch = false;
  this.nowDate = new Date();
  this.date = new Date();
  this.nowDate.setMonth(this.nowDate.getMonth() + 1);

  this.sfm.excel.setValue('False');
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rowsDirect);

  if (this.activeTab == 'tab1') {
    this.sfm.type.setValue('Direct');
  }

  if (this.targetLoc == 'Vessel') {
    this.sfm.site.setValue('Vessel');
  } else {
    this.sfm.site.setValue('Office');
  }

    const requestData = {
    pageNumber: this.searchForm.value.pageNumber,
    fromDate: this.searchForm.value.fromDate,
    toDate: this.searchForm.value.toDate,
    pageSize: this.searchForm.value.pageSize,
    status: this.searchForm.value.status,
    keyword: this.searchForm.value.keyword,
    vesselId: Array.isArray(this.searchForm.value.vesselId)
      ? this.searchForm.value.vesselId.join(',')
      : this.searchForm.value.vesselId,
    excel: this.searchForm.value.excel,
    type: this.searchForm.value.type,
    site: this.searchForm.value.site
  };

  this.ngxUiLoaderService.start();

  this.vesselLevelService.GetmaintenanceDirectComplete(requestData)
    .pipe(
      finalize(() => this.ngxUiLoaderService.stop())
    )
    .subscribe({
      next: (response) => {
        if (response.status == true) {
          this.flagDirect = status;
          this.SimplePagination = 'Yes';
          this.SearchPagination = 'No';
          this.CalendarPagination = 'No';
          this.dataDirectJobSource = response.data;
          this.directPageTotal = response.total;
          this.AnalysisTotal = response.total;
          this.AnalysisOverDue = response.overdue;
          this.mToPlanPageTotal = 0;
          this.AnalysisDue = response.due;
          this.AnalysisCriOverDue = response.criticalOverdue;
          this.AnalysisCriDue = response.criticalDue;

          this.OverduePercentage = this.getPercent(
            this.AnalysisTotal, this.AnalysisOverDue
          );

          this.DuePercentage = this.getPercent(
            this.AnalysisTotal, this.AnalysisDue
          );

          this.CritJobsOverdue = this.getPercent(
            this.AnalysisTotal, this.AnalysisCriOverDue
          );

          this.CritJobsDue = this.getPercent(
            this.AnalysisTotal, this.AnalysisCriDue
          );
        } else {
          this.dataDirectJobSource = [];
          this.directPageTotal = 0;
        }
      },
      error: (error) => {
        console.error('API Error:', error);
      }
    });
}

//gg
  FilterDirectByCalendar(date, type, filterType, badgeVesselIds: string = '') {
    this.calenderFilterType = filterType;
    this.selectedDate = date;

    if (
      new Date(date) < new Date(moment(new Date()).startOf('day').toString()) &&
      new Date(date).getMonth() + 1 <= new Date().getMonth() + 1 &&
      new Date().getMonth() + 1 >= this.viewDate.getMonth() + 1
    ) {
      this.swal.info(
        'You cannot select date less than  current date. Please select valid date.',
      );
      this.SearchPagination = 'No';
      this.CalendarPagination = 'Yes';
      this.SimplePagination = 'No';
      this.dataDirectJobSource = [];
      this.directPageCalenTotal = 0;
    } else if (new Date(date).getMonth() + 1 != this.viewDate.getMonth() + 1) {
      this.swal.info('Please select date from selected month.');
      this.SearchPagination = 'No';
      this.CalendarPagination = 'Yes';
      this.SimplePagination = 'No';
      this.dataDirectJobSource = [];
      this.directPageCalenTotal = 0;
    } else {
      if (this.calenderFilterType != '') {
        this.CalType = this.calenderFilterType;
        this.calenderFilterType = '';
      } else this.CalType = type;

      this.cdfm.type.setValue(this.CalType);

      this.cdfm.selectedDate.setValue(
        moment(new Date(date)).format('DD-MMM-YYYY'),
      );

      let clickedIds = [...new Set(
        (badgeVesselIds || '').split(',').map(x => x.trim()).filter(x => x !== '')
      )].join(',');

      if (!clickedIds) {
          clickedIds = this.calendarVesselIds || (this.VesselId ?? '').toString();
        }

        this.cdfm.vesselId.setValue(clickedIds);

      this.isDirectSearch = false;
      this.cdfm.pageNumber.setValue(this.currentCalenPage);
      this.cdfm.pageSize.setValue(this.rowsDirectCal);

      this.ngxUiLoaderService.start();
      this.vesselLevelService
        .GetmaintenanceDirectByCalender(this.CalendarDirectForm.value)
        .pipe(
          finalize(() => {
            this.ngxUiLoaderService.stop();
          }),
        )
        .subscribe({
          next: (response) => {
            response.data.forEach((item: any, index: number) => {
});

            if (response.status == true) {
              this.SearchPagination = 'No';
              this.CalendarPagination = 'Yes';
              this.SimplePagination = 'No';
              this.dataDirectJobSource = response.data;
              this.dataJobPlanSourceCalender = response.data;
              this.directPageCalenTotal = response.total.total;
              if (this.todayDirect == this.formatDate(date)) {
                this.openModalDirectCalender();
              }
              this.AnalysisTotal = response.total.total;
              this.AnalysisOverDue = response.total.overdue;
              this.AnalysisDue = response.total.criticalDue;
              this.AnalysisCriOverDue = response.total.criticalOverdue;
              this.AnalysisCriDue = response.total.due;
              this.loadCompCondition();
            } else {
              this.SearchPagination = 'No';
              this.CalendarPagination = 'Yes';
              this.SimplePagination = 'No';
              this.dataDirectJobSource = [];
              this.directPageCalenTotal = 0;
              this.AnalysisTotal = 0;
              this.AnalysisOverDue = 0;
              this.AnalysisDue = 0;
              this.AnalysisCriOverDue = 0;
              this.AnalysisCriDue = 0;
            }
          },
          error: (error) => {
            console.log(error);
          },
        });
    }
  }


   FilterMtoPByCalendar(date, type,filterType = "") {
    this.calenderFilterType = filterType;
    this.selectedDate = date;

    if (new Date(date) < new Date(moment(new Date()).startOf('day').toString()) && (new Date(date).getMonth() + 1 <= new Date().getMonth() + 1) && (new Date().getMonth() + 1 >= this.viewDate.getMonth() + 1)) {
      this.swal.info('You cannot select date less than  current date. Please select valid date.')
      this.SearchPaginationMtoP = 'No';
      this.CalendarPaginationMtoP = 'Yes';
      this.PaginationMtoP = 'No';
      this.dataJobSource = [];
      this.MtPCalPageTotal = 0;

    }
else if ((new Date(date).getMonth() + 1 != this.viewDate.getMonth() + 1)) {
     
      this.swal.info('Please select date from selected month.')
      this.SearchPaginationMtoP = 'No';
      this.CalendarPaginationMtoP = 'Yes';
      this.PaginationMtoP = 'No';
      this.dataJobSource = [];
      this.MtPCalPageTotal = 0;
    }
else {
      if (this.calenderFilterType != "") {
        this.CalTypeMtoP = this.calenderFilterType;
        this.calenderFilterType = "";
      }
      else
        this.CalTypeMtoP = type
      this.cmtpfm.type.setValue(this.CalTypeMtoP);

      if (localStorage.getItem('searchVessel')) {
        this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
        this.VesselId = localStorage.getItem('searchVessel');
      }
 if (localStorage.getItem('searchFleet')) {
        this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
        this.FleetId = localStorage.getItem('searchFleet');
      }
      this.cmtpfm.selectedDate.setValue(moment(new Date(date)).format("DD-MMM-YYYY"));
      this.cmtpfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.cmtpfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
this.isDirectSearch = false;
      this.cmtpfm.pageNumber.setValue(this.currentCalenMtoPPage);
      this.cmtpfm.pageSize.setValue(this.rowsMtoPCal);
       this.ngxUiLoaderService.start();
      this.vesselLevelService.GetMtoPByCalender(this.CalendarMtoPForm.value)
        .subscribe((response) => {
          this.ngxUiLoaderService.stop();
 if (response.status == true) {
            this.SearchPaginationMtoP = 'No';
            this.CalendarPaginationMtoP = 'Yes';
            this.PaginationMtoP = 'No';
            this.dataJobSource = response.data;
            this.MtPCalPageTotal = response.total;
          }
          else {
this.SearchPaginationMtoP = 'No';
            this.CalendarPaginationMtoP = 'Yes';
            this.PaginationMtoP = 'No';
            this.dataJobSource = [];
            this.MtPCalPageTotal = 0;
          }
},
          (error) => {
            console.log(error);
            this.ngxUiLoaderService.stop();
          })
      this.ngxUiLoaderService.stop();
    }

  }

  FilterWOCalendar(date, type) {
    if (new Date(date) < new Date(moment(new Date()).startOf('day').toString()) && (new Date(date).getMonth() + 1 <= new Date().getMonth() + 1) && (new Date().getMonth() + 1 >= this.viewDate.getMonth() + 1)) {
      this.swal.info('You cannot select date less than  current date. Please select valid date.')
      this.dataWorkOrder = [];
      this.WOCalPageTotal = 0;
      this.CalendarPaginationWO = 'Yes';
      this.SearchPaginationSearchWO = 'No';
      this.SearchPaginationWO = 'No';

    }
    else if ((new Date(date).getMonth() + 1 != this.viewDate.getMonth() + 1)) {
      this.swal.info('Please select date from selected month.')
      this.dataWorkOrder = [];
      this.WOCalPageTotal = 0;
      this.CalendarPaginationWO = 'Yes';
      this.SearchPaginationSearchWO = 'No';
      this.SearchPaginationWO = 'No';
    }
    else {
      if (this.calenderFilterType != "") {
        this.CalTypeWO = this.calenderFilterType;
        this.calenderFilterType = "";
      }
      else
        this.CalTypeWO = type
      this.cWOfm.type.setValue(this.CalTypeWO);

      if (localStorage.getItem('searchVessel')) {
        this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
        this.VesselId = localStorage.getItem('searchVessel');
      }
      if (localStorage.getItem('searchFleet')) {
        this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
        this.FleetId = localStorage.getItem('searchFleet');
      }
      this.cWOfm.selectedDate.setValue(moment(new Date(date)).format("DD-MMM-YYYY"));
      this.cWOfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.cWOfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.isDirectSearch = false;
      this.cWOfm.pageNumber.setValue(this.currentCalenWOPage);
      this.cWOfm.pageSize.setValue(this.rowsWOCal);
      this.vesselLevelService.GetWOByCalender(this.CalendarWOForm.value)
        .subscribe((response) => {
          if (response.status == true) {
            this.CalendarPaginationWO = 'Yes';
            this.SearchPaginationSearchWO = 'No';
            this.SearchPaginationWO = 'No';
            this.dataWorkOrder = response.data;
            this.WOCalPageTotal = response.total;
          }
          else {
            this.dataWorkOrder = [];
            this.WOCalPageTotal = 0;
            this.CalendarPaginationWO = 'Yes';
            this.SearchPaginationSearchWO = 'No';
            this.SearchPaginationWO = 'No';
          }
        },
          (error) => {
            console.log(error);
          })
    }
  }
  FilterPostponeCalendar(date, type) {
    if (new Date(date) < new Date(moment(new Date()).startOf('day').toString()) && (new Date(date).getMonth() + 1 <= new Date().getMonth() + 1) && (new Date().getMonth() + 1 >= this.viewDate.getMonth() + 1)) {
      this.swal.info('You cannot select date less than  current date. Please select valid date.')
      this.CalendarPaginationPO = 'Yes';
      this.SearchPaginationPO = 'No';
      this.PaginationPO = 'No';
      this.postponeDataSource = [];
      this.POCalPageTotal = 0;

    }
    else if ((new Date(date).getMonth() + 1 != this.viewDate.getMonth() + 1)) {
      this.swal.info('Please select date from selected month.')
      this.CalendarPaginationPO = 'Yes';
      this.SearchPaginationPO = 'No';
      this.PaginationPO = 'No';
      this.postponeDataSource = [];
      this.POCalPageTotal = 0;
    }
    else {
      if (this.calenderFilterType != "") {
        this.CalTypePostpone = this.calenderFilterType;
        this.calenderFilterType = "";
      }
      else
        this.CalTypePostpone = type
      this.cPOfm.type.setValue(this.CalTypePostpone);




      //   this.CalTypePostpone = type;
      // this.cPOfm.type.setValue(type);
      if (localStorage.getItem('searchVessel')) {
        this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
        this.VesselId = localStorage.getItem('searchVessel');
      }

      // if (localStorage.getItem('searchFleet')) {
      //   this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      //   this.FleetId = localStorage.getItem('searchFleet');
      // }

      this.cPOfm.selectedDate.setValue(moment(new Date(date)).format("DD-MMM-YYYY"));
      this.cPOfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.cPOfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.isDirectSearch = false;
      this.cPOfm.pageNumber.setValue(this.currentCalenPOPage);
      this.cPOfm.pageSize.setValue(this.rowsPOCal);

      const requestBody = {
      pageNumber: this.currentCalenPOPage,
      pageSize: this.rowsPOCal,
      vesselId: this.VesselId == null ? '' : this.VesselId,
      selectedDate: moment(new Date(date)).format("DD-MMM-YYYY"),
      type: this.CalTypePostpone,
      excel: this.cPOfm.excel.value
    };

      this.vesselLevelService.GetPostponeByCalender(requestBody)
        .subscribe((response) => {
          if (response.status == true) {
            this.CalendarPaginationPO = 'Yes';
            this.SearchPaginationPO = 'No';
            this.PaginationPO = 'No';
            this.postponeDataSource = response.data;
            this.POCalPageTotal = response.total;
          }
          else {
            this.CalendarPaginationPO = 'Yes';
            this.SearchPaginationPO = 'No';
            this.PaginationPO = 'No';
            this.postponeDataSource = [];
            this.POCalPageTotal = 0;
          }
        },
          (error) => {
            console.log(error);
          })
    }
  }

  LoadDueCountsCalenderDirect() {
    if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    let vesselIds: string = this.VesselId == null ? '' : this.VesselId.toString();
      
    if (this.selectionDir && this.selectionDir.length > 0) {
      const selectedIds = [...new Set( 
        this.selectionDir
          .map((x: any) => x.vesselId)
          .filter((id: any) => id !== null && id !== undefined && id !== '')
      )];

      if (selectedIds.length > 0) {
        vesselIds = selectedIds.join(',');
      }
    }

    this.calendarVesselIds = vesselIds;

    var today = formatDate(this.viewDate, 'yyyy-MM-dd');

    this.vesselLevelService.LoadDueCountsCalender(vesselIds,today)
      .subscribe((response) => {
        this.events = [];

        this.datasourceCala = response.data;

        if(response.status && response.data) {
        response.data.forEach(element => {

            this.DueColor = 'True';

              // Overdue Event
              this.events.push({
                start: startOfDay(element.schduleDate.split('T')[0]),
                title: 'Overdue',
                badgeTotal: element.overDueJobs,
                id: element.vesselId,
                 meta: { type: 'warning', vesselIds: element.vesselId },
                end: endOfDay(element.schduleDate.split('T')[0]),
              });

              // Due Job Event
              this.events.push({
                start: startOfDay(element.schduleDate.split('T')[0]),
                title: 'Due Job',
                badgeTotal: element.dueJobs,
                id: element.vesselId,
                meta: { type: 'warning', vesselIds: element.vesselId },
                end: endOfDay(element.schduleDate.split('T')[0]),
              });

          this.dueJOobs = element.dueJobs
        })
      }
    this.refresh.next();});

  }

  LoadDueCountsCalenderMtoP() {
    this.selection = [];
    if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {

      this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.VesselId = this.VesselId == null ? 0 : this.VesselId;
    this.FleetId = this.FleetId == null ? 0 : this.FleetId;

    var today = formatDate(this.viewDate, 'MM-dd-yyyy');
    this.vesselLevelService.LoadDueCountsCalenderMtoP(this.VesselId, today, this.FleetId)
      .subscribe((response) => {
        this.events = [];
        this.datasourceCalMtoP = response.data;
        response.data.forEach(element => {
          this.DueColor = 'True';
          this.events.push(
            {

              start: startOfDay(element.schduleDate.split('T')[0].toString()),
              title: 'Overdue',
              badgeTotal: element.overDueJobs,
              id: element.vesselId,
              meta: {
                type: 'warning',
              },
              end: endOfDay(element.schduleDate.split('T')[0].toString()),
            }
          );
          this.dueJOobs = element.dueJobs;
        });
        response.data.forEach(element => {
          this.DueColor = 'True';
          this.events.push(
            {

              start: startOfDay(element.schduleDate.split('T')[0].toString()),
              title: 'Due Job',
              badgeTotal: element.dueJobs,
              id: element.vesselId,
              meta: {
                type: 'warning',
              },
              end: endOfDay(element.schduleDate.split('T')[0].toString()),
            }
          );
          this.dueJOobs = element.dueJobs
        })

      });
    this.refresh.next();
  }


  LoadDueCountsCalenderWO() {


    this.VesselId = localStorage.getItem('searchVessel');
    if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    this.VesselId = this.VesselId == null ? 0 : this.VesselId;
    this.FleetId = this.FleetId == null ? 0 : this.FleetId;

    var today = formatDate(this.viewDate, 'MM-dd-yyyy');
    this.vesselLevelService.LoadDueCountsCalenderWO(this.VesselId, today, this.FleetId)
      .subscribe((response) => {
        this.events = [];
        this.datasourceCalMtoP = response.data;
        response.data.forEach(element => {
          this.DueColor = 'True';
          this.events.push(
            {

              start: startOfDay(element.schduleDate.split('T')[0].toString()),
              title: 'Overdue',
              badgeTotal: element.overDueJobs,
              id: element.vesselId,
              meta: {
                type: 'warning',
              },
              end: endOfDay(element.schduleDate.split('T')[0].toString()),
            }
          );
          this.dueJOobs = element.dueJobs;
        });
        response.data.forEach(element => {
          this.DueColor = 'True';
          this.events.push(
            {

              start: startOfDay(element.schduleDate.split('T')[0].toString()),
              title: 'Due Job',
              badgeTotal: element.dueJobs,
              id: element.vesselId,
              meta: {
                type: 'warning',
              },
              end: endOfDay(element.schduleDate.split('T')[0].toString()),
            }
          );
          this.dueJOobs = element.dueJobs
        })

      });
    this.refresh.next();
  }
  LoadDueCountsCalenderPostpone() {
    // this.postponeDataSource = [];
    this.VesselId = localStorage.getItem('searchVessel');
    if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    this.VesselId = this.VesselId == null ? 0 : this.VesselId;
    this.FleetId = this.FleetId == null ? 0 : this.FleetId;

    var today = formatDate(this.viewDate, 'MM-dd-yyyy');
    this.vesselLevelService.LoadDueCountsCalenderPostpone(this.VesselId, today, this.FleetId)
      .subscribe((response) => {
        this.events = [];
        
        response.data.forEach(element => {
          this.DueColor = 'True';
          this.events.push(
            {

              start: startOfDay(element.schduleDate.split('T')[0].toString()),
              title: 'Overdue',
              badgeTotal: element.overDueJobs,
              id: element.vesselId,
              meta: {
                type: 'warning',
              },
              end: endOfDay(element.schduleDate.split('T')[0].toString()),
            }
          );
          this.dueJOobs = element.dueJobs;
        });
        response.data.forEach(element => {
          this.DueColor = 'True';
          this.events.push(
            {

              start: startOfDay(element.schduleDate.split('T')[0].toString()),
              title: 'Due Job',
              badgeTotal: element.dueJobs,
              id: element.vesselId,
              meta: {
                type: 'warning',
              },
              end: endOfDay(element.schduleDate.split('T')[0].toString()),
            }
          );
          this.dueJOobs = element.dueJobs
        })
      });
    this.refresh.next();
  }

  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.selectionDir = [];
    this.loadDirectComponentJobLink(this.flagDirect);
  }
  applyFilterMtoPlan() {
    this.page = 1; this.pageNumber = 0;
    this.selection = [];
    this.loadComponentJobLink(0);
  }
  applyFilterWorkOrder() {
    this.page = 1; this.pageNumber = 0;
    this.KeyWord = this.sfm.keyword.value;
    this.loadWorkOrder(0);
  }
  applyFilterPostpone() {
    this.page = 1; this.pageNumber = 0;
    this.loadJobPostpone(0);
  }

  JobPlanSubmit() {
    var flag;
    let jobPlanJson: any[] = [];
    $("#tblJobPlan tr").each(function () {
      var shipComponentJobLinkId = $(this).find("label:first").attr('id');

      if (shipComponentJobLinkId > 0) {
        var lastDoneDate = $('#LastDone' + shipComponentJobLinkId).html();

        if ($('#responsibilities' + shipComponentJobLinkId).val() == null || $('#responsibilities' + shipComponentJobLinkId).val() == undefined || $('#responsibilities' + shipComponentJobLinkId).val() == '') {
          flag = 'Responsibility';
          return;
        }
        else if ($('#nextScheduleDate' + shipComponentJobLinkId).val() == null || $('#nextScheduleDate' + shipComponentJobLinkId).val() == undefined || $('#nextScheduleDate' + shipComponentJobLinkId).val() == '') {
          flag = 'Date';
          return;
        }
        else if (lastDoneDate > ($('#nextScheduleDate' + shipComponentJobLinkId).val())) {
          flag = 'WrongDate';
          return;
        }

        else {
          jobPlanJson.push({
            shipComponentJobLinkId: shipComponentJobLinkId,
            responsibilityId: $('#responsibilities' + shipComponentJobLinkId).val(),
            targetDate: $('#nextScheduleDate' + shipComponentJobLinkId).val(),
            completionDate: $('#completionDate' + shipComponentJobLinkId).val(),
            maintenancePlanningId: 0,
            workOrderStatus: 'Planned'
          })
        }
      }
    })

    if (flag == 'Responsibility') {
      this.swal.error('Work order responsibility is missing. Please select responsibility.');
      flag = '';
    }
    else if (flag == 'Date') {
      this.swal.error('Target Date is missing. Please select date.');
      flag = '';
    }
    else if (flag == 'WrongDate') {
      this.swal.error('Target Date cannot be less than last done date. Please check dates.');
      flag = '';
    }
    else {
      this.ngxUiLoaderService.start();
      const formData = new FormData();
      formData.append('data', JSON.stringify(jobPlanJson));
      this.vesselLevelService.JobPlanSubmit(formData).subscribe(data => {
        if (data.message) {
          this.swal.success('Job Planned Successfully.')
          this.ngxUiLoaderService.stop();
          this.selection = [];
          this.closeModalPlan();
          this.loadComponentJobLink(0);
          this.loadWorkOrder(0);
        }
        else {
          (error) => {
         this.ngxUiLoaderService.stop();
        }
        }
      });
      this.ngxUiLoaderService.stop();
    }
  }


//   JobPlanDirect() {
//     var flag;
//     let jobPlanJson: any[] = [];
//     $("#tblDirectJobPlan tr").each(function () {
//       var shipComponentJobLinkId = $(this).find("label:first").attr('id');
//       var maintenanceId = $(this).find("span:first").html();
//       // var jobForcastId = $(this).find("b:first").html();
//       if (shipComponentJobLinkId > 0) {

//         if ($('#overDueRemarks' + shipComponentJobLinkId).val() != null && $('#overDueRemarks' + shipComponentJobLinkId).val() != undefined && $('#overDueRemarks' + shipComponentJobLinkId).val() == '') {
//           flag = 'Remarks Missing';
//           return;
//         }

//         if ($('#currentCounterReading' + shipComponentJobLinkId).val() != null && $('#currentCounterReading' + shipComponentJobLinkId).val() != undefined && $('#currentCounterReading' + shipComponentJobLinkId).val() == '') {
//           flag = 'Counter Missing';
//           return;
//         }
//          if ($('#completionRemarks' + shipComponentJobLinkId).val() != null && $('#completionRemarks' + shipComponentJobLinkId).val() != undefined && $('#completionRemarks' + shipComponentJobLinkId).val() == '') {
//           flag = 'CompletionRemark Missing';
//           return;
//         }

      
// if ( $('#PrevCounter' + shipComponentJobLinkId).length > 0) {
//       const old = $('#PrevCounter' + shipComponentJobLinkId).text();
//      if ($('#currentCounterReading' + shipComponentJobLinkId).val() != null && $('#currentCounterReading' + shipComponentJobLinkId).val() != undefined && $('#currentCounterReading' + shipComponentJobLinkId).val() != '' && old != '') {
//           var current=$('#currentCounterReading' + shipComponentJobLinkId).val();                
//           if(parseInt(current)<parseInt(old))
//           {
//               flag = 'Invalid counter';
//               return;    
//           }                
//         }
//     }         

//         if (
//           $('#completionDate' + shipComponentJobLinkId).val() == null ||
//           $('#completionDate' + shipComponentJobLinkId).val() == undefined ||
//           $('#completionDate' + shipComponentJobLinkId).val() == ''
//         ) {
//           flag = 'Date Missing';
//           return;
//         } else {
//           jobPlanJson.push({
//             shipComponentJobLinkId: shipComponentJobLinkId,
//             completionDate: $('#completionDate' + shipComponentJobLinkId).val(),
//             CurrentCounterValue: $('#currentCounterReading' + shipComponentJobLinkId).val(),
//             maintenanceCause: $('#maintenanceCause' + shipComponentJobLinkId).val(),
//             completionRemarks: $('#completionRemarks' + shipComponentJobLinkId).val(),
//             overDueRemarks: $('#overDueRemarks' + shipComponentJobLinkId).val(),
//             maintenancePlanningId: 0,
//             workOrderStatus: 'Completed'
//           })
//         }
//       }
//     })
//     if (flag == 'Date Missing') {
//       this.swal.error('Completion date is missing. Please select completion date.');
//       flag = '';
//     } else if (flag == 'CompletionRemark Missing') {
//       this.swal.error(
//         'Completion Remark is missing. Please enter Completion remarks',
//       );
//       flag = '';
//     }
//     else if (flag == 'Remarks Missing') {
//       this.swal.error('Overdue remarks is missing. Please enter overdue remarks');
//       flag = '';
//     }
//      else if (flag == 'Invalid counter') {
//       this.swal.error('Please check counters value, current ocunter value cannot be less than previous counter value.');
//       flag = '';
//     } else if (flag == 'Counter Missing') {
//       this.swal.error(
//         'For counter based maintenances, counter reading is required. Please enter current counter reading.',
//       );
//       flag = '';
//     } else {
//       this.ngxUiLoaderService.start();
//       const formData = new FormData();
//       formData.append('data', JSON.stringify(jobPlanJson));
//       this.vesselLevelService.JobPlanDirectSubmit(formData).subscribe(data => {
//         if (data.message) {
//           this.swal.success('Direct Job Completed Successfully.')
//           this.ngxUiLoaderService.stop();
//           this.selectionDir = [];
//           this.closeModalDirect();
//           this.loadDirectComponentJobLink(0);
//         }
//            this.ngxUiLoaderService.stop();
//       });
//       this.ngxUiLoaderService.stop();
//     }
//   }

JobPlanDirect() {
  var flag;
  let jobPlanJson: any[] = [];
  $("#tblDirectJobPlan tr").each(function () {
    var shipComponentJobLinkId = $(this).find("label:first").attr('id');
    if (shipComponentJobLinkId > 0) {

      if ($('#overDueRemarks' + shipComponentJobLinkId).val() != null && $('#overDueRemarks' + shipComponentJobLinkId).val() != undefined && $('#overDueRemarks' + shipComponentJobLinkId).val() == '') {
        flag = 'Remarks Missing';
        return;
      }

      if ($('#currentCounterReading' + shipComponentJobLinkId).val() != null && $('#currentCounterReading' + shipComponentJobLinkId).val() != undefined && $('#currentCounterReading' + shipComponentJobLinkId).val() == '') {
        flag = 'Counter Missing';
        return;
      }
      if ($('#completionRemarks' + shipComponentJobLinkId).val() != null && $('#completionRemarks' + shipComponentJobLinkId).val() != undefined && $('#completionRemarks' + shipComponentJobLinkId).val() == '') {
        flag = 'CompletionRemark Missing';
        return;
      }

      if ($('#PrevCounter' + shipComponentJobLinkId).length > 0) {
        const old = $('#PrevCounter' + shipComponentJobLinkId).text();
        if ($('#currentCounterReading' + shipComponentJobLinkId).val() != null && $('#currentCounterReading' + shipComponentJobLinkId).val() != undefined && $('#currentCounterReading' + shipComponentJobLinkId).val() != '' && old != '') {
          var current = $('#currentCounterReading' + shipComponentJobLinkId).val();
          if (parseInt(current) < parseInt(old)) {
            flag = 'Invalid counter';
            return;
          }
        }
      }

      if (
        $('#completionDate' + shipComponentJobLinkId).val() == null ||
        $('#completionDate' + shipComponentJobLinkId).val() == undefined ||
        $('#completionDate' + shipComponentJobLinkId).val() == ''
      ) {
        flag = 'Date Missing';
        return;
      } else {
        jobPlanJson.push({
          shipComponentJobLinkId: shipComponentJobLinkId,
          completionDate: $('#completionDate' + shipComponentJobLinkId).val(),
          currentCounterValue: $('#currentCounterReading' + shipComponentJobLinkId).val(),
          maintenanceCause: $('#maintenanceCause' + shipComponentJobLinkId).val(),
          completionRemarks: $('#completionRemarks' + shipComponentJobLinkId).val(),
          overDueRemarks: $('#overDueRemarks' + shipComponentJobLinkId).val(),
          componentConditionId: $('#before' + shipComponentJobLinkId).val(),
          componentConditionAfterId: $('#after' + shipComponentJobLinkId).val(),
          workOrderStatus: 'Completed'
        })
      }
    }
  })

  if (flag == 'Date Missing') {
    this.swal.error('Completion date is missing. Please select completion date.');
    flag = '';
  } else if (flag == 'CompletionRemark Missing') {
    this.swal.error('Completion Remark is missing. Please enter Completion remarks');
    flag = '';
  } else if (flag == 'Remarks Missing') {
    this.swal.error('Overdue remarks is missing. Please enter overdue remarks');
    flag = '';
  } else if (flag == 'Invalid counter') {
    this.swal.error('Please check counters value, current counter value cannot be less than previous counter value.');
    flag = '';
  } else if (flag == 'Counter Missing') {
    this.swal.error('For counter based maintenances, counter reading is required. Please enter current counter reading.');
    flag = '';
  } else {
    this.ngxUiLoaderService.start();
    const formData = new FormData();
    formData.append('data', JSON.stringify(jobPlanJson));

    // har job ki files "files_{jobLinkId}" naam se
    jobPlanJson.forEach(job => {
      const files = this.jobFilesMap[job.shipComponentJobLinkId];
      if (files && files.length > 0) {
        files.forEach((f: File) => {
          formData.append('files_' + job.shipComponentJobLinkId, f, f.name);
        });
      }
    });

    this.vesselLevelService.JobPlanDirectSubmit(formData).subscribe({
      next: data => {
        this.ngxUiLoaderService.stop();
        if (data.message) {
          this.swal.success('Direct Job Completed Successfully.');
          this.jobFilesMap = {};
          this.jobfileListDirect = [];
          this.selectionDir = [];
          this.closeModalDirect();
          this.loadDirectComponentJobLink(0);
        }
      },
      error: () => {
        this.ngxUiLoaderService.stop();
        this.swal.error('Something went wrong. Please try again.');
      }
    });
  }
}

// JobPlanDirectCalender(){
//   let flag;
//   let jobPlanJson: any[] = [];
  
// $("#tblDirectJobPlanCalender tr").each(function () {

// var shipComponentJobLinkId = $(this).find("label:first").attr('id');

//       var maintenanceId = $(this).find("span:first").html();
//       if (shipComponentJobLinkId > 0) {

// var chkBox = $(this).find("input:checkbox")[0];
//         if (chkBox == undefined) {
//           return;
//         }
//         else if (chkBox.checked == false) {
//           return;
//         }

// else {

// if ($('#overDueRemarks' + shipComponentJobLinkId).val() != null && $('#overDueRemarks' + shipComponentJobLinkId).val() != undefined && $('#overDueRemarks' + shipComponentJobLinkId).val() == '') {
//           flag = 'Remarks Missing';
//           return;
//         }

//         if ($('#currentCounterReading' + shipComponentJobLinkId).val() != null && $('#currentCounterReading' + shipComponentJobLinkId).val() != undefined && $('#currentCounterReading' + shipComponentJobLinkId).val() == '') {
//           flag = 'Counter Missing';
//           return;
//         }

      
// if ( $('#PrevCounter' + shipComponentJobLinkId).length > 0) {
//       const old = $('#PrevCounter' + shipComponentJobLinkId).text();
//      if ($('#currentCounterReading' + shipComponentJobLinkId).val() != null && $('#currentCounterReading' + shipComponentJobLinkId).val() != undefined && $('#currentCounterReading' + shipComponentJobLinkId).val() != '' && old != '') {
//           var current=$('#currentCounterReading' + shipComponentJobLinkId).val();                
//           if(parseInt(current)<parseInt(old))
//           {
//               flag = 'Invalid counter';
//               return;    
//           }                
//         }
//     }         
//         if ($('#completionDate' + shipComponentJobLinkId).val() == null || $('#completionDate' + shipComponentJobLinkId).val() == undefined || $('#completionDate' + shipComponentJobLinkId).val() == '') {
//           flag = 'Date Missing';
//           return;
//         }

// if ($('#dueDate' + shipComponentJobLinkId).val() >$('#completionDate' + shipComponentJobLinkId).val()) {
//           $('#overDueRemarks' + shipComponentJobLinkId).val(null);
//         }

// jobPlanJson.push({
  
//             shipComponentJobLinkId: shipComponentJobLinkId,
//             responsibilityId: $('#responsibilities' + shipComponentJobLinkId).val(),
//             completionDate: $('#completionDate' + shipComponentJobLinkId).val(),
//             CurrentCounterValue: $('#currentCounterReading' + shipComponentJobLinkId).val(),
//             maintenanceCause: $('#maintenanceCause' + shipComponentJobLinkId).val(),
//             completionRemarks: $('#completionRemarks' + shipComponentJobLinkId).val(),
//             overDueRemarks: $('#overDueRemarks' + shipComponentJobLinkId).val(),
//             maintenancePlanningId: 0,
//             workOrderStatus: 'Completed'
//           })
// }
//       }
// });

// if (flag == 'Date Missing') {
//       this.swal.error('Completion date is missing. Please select completion date.');
//       flag = '';
//     }
//     else if (flag == 'Remarks Missing') {
//       this.swal.error('Overdue remarks is missing. Please enter overdue remarks');
//       flag = '';
//     }
//      else if (flag == 'Invalid counter') {
//       this.swal.error('Please check counters value, current ocunter value cannot be less than previous counter value.');
//       flag = '';
//     }
//     else if (flag == 'Counter Missing') {
//       this.swal.error('For counter based maintenances, counter reading is required. Please enter current counter reading.');
//       flag = '';
//     }
//     else {
//        this.ngxUiLoaderService.start();
//       const formData = new FormData();
//       formData.append('data', JSON.stringify(jobPlanJson));
//       this.vesselLevelService.JobPlanDirectSubmit(formData).subscribe(data => {
//         if (data.message) {
//           this.swal.success('Direct Job Completed Successfully.')
//           this.ngxUiLoaderService.stop();
//           this.selectionDir = [];
//           this.closeModalDirectCalender();
//           this.FilterDirectByCalendar(this.cdfm.selectedDate.value, this.cdfm.type.value,this.calenderFilterType);
//           this.LoadDueCountsCalenderDirect();
//           this.selectedDate = null;
//           this.loadWorkOrder(0);
//         }
//             this.ngxUiLoaderService.stop();
//       });
//     }
// }


JobPlanDirectCalender() {
  let flag = '';
  let jobPlanJson: any[] = [];

  $("#tblDirectJobPlanCalender tbody tr").each(function () {

    const shipComponentJobLinkId = $(this).find("label:first").attr('id');

    if (!shipComponentJobLinkId || Number(shipComponentJobLinkId) <= 0) {
      return;
    }

    const chkBox = $(this).find("input.checkId")[0] as HTMLInputElement;

    if (!chkBox || !chkBox.checked) {
      return;
    }

    // Read all row values
    const oldCounter = $(`#PrevCounter${shipComponentJobLinkId}`).text().trim();
    const currentCounter = $(`#currentCounterReading${shipComponentJobLinkId}`).val();

    const completionDate = $(`#completionDate${shipComponentJobLinkId}`).val();
    const dueDate = $(`#dueDate${shipComponentJobLinkId}`).val();

    const responsibilityId = $(`#responsibilities${shipComponentJobLinkId}`).val();
    const maintenanceCause = $(`#maintenanceCause${shipComponentJobLinkId}`).val();

    const completionRemarks = $(`#completionRemarks${shipComponentJobLinkId}`).val();
    const overDueRemarks = $(`#overDueRemarks${shipComponentJobLinkId}`).val();

    const beforeCondition = $(`#before${shipComponentJobLinkId}`).val();
    const afterCondition = $(`#after${shipComponentJobLinkId}`).val();

    // 1. Completion Date validation
    if (!completionDate) {
      flag = 'Date Missing';
      return false;
    }

    // 2. Counter validation (only if Previous Counter exists)
    if ($(`#PrevCounter${shipComponentJobLinkId}`).length > 0) {

      if (currentCounter === null || currentCounter === undefined || currentCounter === '') {
        flag = 'Counter Missing';
        return false;
      }

      if (oldCounter !== '') {
        const old = Number(oldCounter);
        const current = Number(currentCounter);

        if (!Number.isFinite(current) || current < old) {
          flag = 'Invalid counter';
          return false;
        }
      }
    }

    // 3. Responsibility validation
    if (!responsibilityId || responsibilityId === '0') {
      flag = 'Responsibility Missing';
      return false;
    }

    // 4. Maintenance Cause validation
    if (!maintenanceCause || maintenanceCause === '0') {
      flag = 'Cause Missing';
      return false;
    }

    // 5. Component Condition validation
    if (!beforeCondition || !afterCondition) {
      flag = 'Condition Missing';
      return false;
    }

    // 6. Completion Remarks validation
    if (!completionRemarks || !String(completionRemarks).trim()) {
      flag = 'Completion Remarks Missing';
      return false;
    }

    // 7. Overdue Remarks validation
    // Apply only when overdue remarks textarea exists
    if ($(`#overDueRemarks${shipComponentJobLinkId}`).length > 0 &&
        (!overDueRemarks || !String(overDueRemarks).trim())) {
      flag = 'Remarks Missing';
      return false;
    }

    // If completion date is before due date, clear overdue remarks
    if (dueDate && completionDate < dueDate) {
      $(`#overDueRemarks${shipComponentJobLinkId}`).val(null);
    }

    // Prepare API payload
    jobPlanJson.push({

      shipComponentJobLinkId: Number(shipComponentJobLinkId),
      shipComponentId: $(this).attr('data-ship-component-id'),
      componentJobLinkId: $(this).attr('data-component-job-link-id'),
      vesselId: $(this).attr('data-vessel-id'),
      shipMaintenanceId: $(this).attr('data-ship-maintenance-id'),

      responsibilityId: responsibilityId,
      completionDate: completionDate,
      currentCounterValue: currentCounter || null,

      beforeConditionId: beforeCondition,
      afterConditionId: afterCondition,

      maintenanceCause: maintenanceCause,
      selectedRemarkId: $(`#suggestionRemark${shipComponentJobLinkId}`).val(),

      completionRemarks: completionRemarks,
      overDueRemarks: $(`#overDueRemarks${shipComponentJobLinkId}`).val(),

      maintenancePlanningId: 0,
      workOrderStatus: 'Completed'
    });

  });

  // Stop API call if any validation fails
  if (flag) {

    if (flag === 'Date Missing') {
      this.swal.error('Completion date is missing. Please select completion date.');
    }
    else if (flag === 'Counter Missing') {
      this.swal.error('For counter based maintenances, counter reading is required.');
    }
    else if (flag === 'Invalid counter') {
      this.swal.error('Current counter value cannot be less than previous counter value.');
    }
    else if (flag === 'Remarks Missing') {
      this.swal.error('Overdue remarks is missing. Please enter overdue remarks.');
    }
    else if (flag === 'Responsibility Missing') {
      this.swal.error('Please select Responsibility.');
    }
    else if (flag === 'Cause Missing') {
      this.swal.error('Please select Maintenance Cause.');
    }
    else if (flag === 'Condition Missing') {
      this.swal.error('Please select Before and After Component Condition.');
    }
    else if (flag === 'Completion Remarks Missing') {
      this.swal.error('Please enter Completion Remarks.');
    }

    return;
  }

  if (jobPlanJson.length === 0) {
    this.swal.error('Please select at least one job.');
    return;
  }

  // Submit
  this.ngxUiLoaderService.start();

  const formData = new FormData();
  formData.append('data', JSON.stringify(jobPlanJson));

  this.vesselLevelService.JobPlanDirectSubmit(formData).subscribe({
    next: (data) => {

      if (data.message) {
        this.swal.success('Direct Job Completed Successfully.');

        this.selectionDir = [];
        this.closeModalDirectCalender();

        this.FilterDirectByCalendar(
          this.cdfm.selectedDate.value,
          this.cdfm.type.value,
          this.calenderFilterType
        );

        this.LoadDueCountsCalenderDirect();
        this.selectedDate = null;
        this.loadWorkOrder(0);
      }

      this.ngxUiLoaderService.stop();
    },
    error: (error) => {
      console.log(error);
      this.ngxUiLoaderService.stop();
    }
  });
}



  loadReference() {
    this.unitmasterService.getMaintenanceReferences(0)
      .subscribe(response => {
        if (response.status) {
          this.ReferenceData = response.data;
        } else {
          this.ReferenceData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  loadProcedure() {
    this.unitmasterService.getMaintenanceProcedures(0)
      .subscribe(response => {
        if (response.status) {
          this.ProcedureData = response.data;
        } else {
          this.ProcedureData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  //#region  Work Order
onSort(event:any) {
  this.sortField = event.field;
  this.sortOrder = event.order;
  const initialEvent: LazyLoadEvent = {
      first: this.pageNumberWO,
    rows: this.rowsWorkOrder, // current default page size
    sortField: event.field,
    sortOrder: event.order,
    filters: {}
  };
  this.loadLazyData(initialEvent);


}

loadLazyData(event: any) {
   if(event.rows !=0){
  this.pageNumberWO = Math.floor(event.first / event.rows) ;//+ 1;
  this.rowsWorkOrder = event.rows;
  this.sortField = event.sortField || '';
    this.sortOrder = event.sortOrder || 1;
};
 this.loadWorkOrder(0);
}



  loadWorkOrder(status: number) {

    (document.getElementById('calenderWO') as HTMLElement).classList.remove("show");
    // this.VesselId = localStorage.getItem('searchVessel');
    // if (localStorage.getItem('searchVessel')) {
    //   this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
    //   this.VesselId = localStorage.getItem('searchVessel');
    // }
    // if (localStorage.getItem('searchFleet')) {
    //   this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    //   this.FleetId = localStorage.getItem('searchFleet');
    // }

    // this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    // this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.sfm.pageNumber.setValue(this.pageNumberWO);
    this.sfm.pageSize.setValue(this.rowsWorkOrder);
    this.sfm.sortField.setValue(this.sortField || '');
  this.sfm.sortOrder.setValue(this.sortOrder === 1 ? 'asc' : 'desc');
    this.sfm.excel.setValue('No');
        this.ngxUiLoaderService.start();
    this.vesselLevelService.GetWorkOrderList(this.searchForm.value)
      .subscribe((response) => {
         this.dataWorkOrder = response.data;
        this.workOrderPageTotal = response.total;
        this.flagWorkOrder = status;
        this.SearchPaginationWO = 'Yes';
        this.SearchPaginationSearchWO = 'No';
        this.CalendarPaginationWO = 'No';
        this.ngxUiLoaderService.stop();
      },
        (error) => {
          console.log(error);
          this.ngxUiLoaderService.stop();
        })

  }


  //#endregion

  onComponentSelect(event: any) {
    let isSelect = event.componentId;
    if (isSelect) {
      this.selectComponent.push(event.componentId);
    }
  }
  onDirectComponentSelect(event: any) {
    let isSelect = event.shipComponentId;
    if (isSelect) {
      this.selectDirectComponent.push(event.shipComponentId);
    }
  }
  onWorkOrderComponentSelect(event: any) {
    let isSelect = event.componentId;
    if (isSelect) {

      this.selectWorkOrderComponent.push(event.componentId);

    }
  }

  onPostponeComponentSelect(event: any) {
    let isSelect = event.componentId;
    if (isSelect) {

      this.selectPostponeComponent.push(event.componentId);

    }
  }
  onComponentSelectAll(event: any) {
    if (event)
      this.selectComponent = event.map((x: { componentId: any; }) => x.componentId);
  }
  onDirectComponentSelectAll(event: any) {
    if (event)
      this.selectDirectComponent = event.map((x: { shipComponentId: any; }) => x.shipComponentId);
  }
  onWorkOrderComponentSelectAll(event: any) {
    if (event)
      this.selectWorkOrderComponent = event.map((x: { componentId: any; }) => x.componentId);
  }
  onPostponeComponentSelectAll(event: any) {
    if (event)
      this.selectPostponeComponent = event.map((x: { componentId: any; }) => x.componentId);
  }
  onComponentDeSelect(event: any) {
    let rindex = this.selectComponent.findIndex(componentId => componentId == event.componentId);
    if (rindex != -1) {
      this.selectComponent.splice(rindex, 1)
    }
  }
  onDirectComponentDeSelect(event: any) {
    let rindex = this.selectDirectComponent.findIndex(shipComponentId => shipComponentId == event.shipComponentId);
    if (rindex != -1) {
      this.selectDirectComponent.splice(rindex, 1)
    }
  }
  onWorkOrderComponentDeSelect(event: any) {
    let rindex = this.selectWorkOrderComponent.findIndex(componentId => componentId == event.componentId);
    if (rindex != -1) {
      this.selectWorkOrderComponent.splice(rindex, 1)
    }
  }
  onPostponeComponentDeSelect(event: any) {
    let rindex = this.selectPostponeComponent.findIndex(componentId => componentId == event.componentId);
    if (rindex != -1) {
      this.selectPostponeComponent.splice(rindex, 1)
    }
  }

  onComponentDeSelectAll(event: any) {
    this.selectComponent.length = 0;
  }
  onDirectComponentDeSelectAll(event: any) {
    this.selectDirectComponent.length = 0;
  }
  onWorkOrderComponentDeSelectAll(event: any) {
    this.selectWorkOrderComponent.length = 0;
  }
  onPostponeDeSelectAll(event: any) {
    this.selectPostponeComponent.length = 0;
  }


  //#region  Multi select Responsibily

  onResponsibilyDirectSelect(event: any) {
    let isSelect = event.userPositionId;
    if (isSelect) {
      this.selectResponsibilityDirect.push(event.userPositionId);
    }
  }

  onResponsibilyDirectSelectAll(event: any) {
    if (event)
      this.selectResponsibilityDirect = event.map((x: { userPositionId: any; }) => x.userPositionId);
  }
  onResponsibilyDirectDeSelect(event: any) {
    let rindex = this.selectResponsibilityDirect.findIndex(userPositionId => userPositionId == event.userPositionId);
    if (rindex != -1) {
      this.selectResponsibilityDirect.splice(rindex, 1)
    }
  }

  onResponsibilyDirectDeSelectAll(event: any) {
    this.selectResponsibilityDirect.length = 0;
  }


  onResponsibilyPlanSelect(event: any) {
    let isSelect = event.userPositionId;
    if (isSelect) {
      this.selectResponsibilityPlan.push(event.userPositionId);
    }
  }

  onResponsibilyPlanSelectAll(event: any) {
    if (event)
      this.selectResponsibilityPlan = event.map((x: { userPositionId: any; }) => x.userPositionId);
  }

  onResponsibilyPlanDeSelect(event: any) {
    let rindex = this.selectResponsibilityPlan.findIndex(userPositionId => userPositionId == event.userPositionId);
    if (rindex != -1) {
      this.selectResponsibilityPlan.splice(rindex, 1)
    }
  }

  onResponsibilyPlanDeSelectAll(event: any) {
    this.selectResponsibilityPlan.length = 0;
  }

  onResponsibilyWorkOrderSelect(event: any) {
    let isSelect = event.userPositionId;
    if (isSelect) {
      this.selectResponsibilityWorkOrder.push(event.userPositionId);
    }
  }

  onResponsibilyWorkSelectAll(event: any) {
    if (event)
      this.selectResponsibilityWorkOrder = event.map((x: { userPositionId: any; }) => x.userPositionId);
  }

  onResponsibilyWorkDeSelect(event: any) {
    let rindex = this.selectResponsibilityWorkOrder.findIndex(userPositionId => userPositionId == event.userPositionId);
    if (rindex != -1) {
      this.selectResponsibilityWorkOrder.splice(rindex, 1)
    }
  }

  onResponsibilyWorkDeSelectAll(event: any) {
    this.selectResponsibilityWorkOrder.length = 0;
  }

  onResponsibilyPostponeSelect(event: any) {
    let isSelect = event.userPositionId;
    if (isSelect) {
      this.selectResponsibilityPostpone.push(event.userPositionId);
    }
  }

  onResponsibilyPostponeSelectAll(event: any) {
    if (event)
      this.selectResponsibilityPostpone = event.map((x: { userPositionId: any; }) => x.userPositionId);
  }

  onResponsibilyPostponeDeSelect(event: any) {
    let rindex = this.selectResponsibilityPostpone.findIndex(userPositionId => userPositionId == event.userPositionId);
    if (rindex != -1) {
      this.selectResponsibilityPostpone.splice(rindex, 1)
    }
  }
  onResponsibilyPostponeDeSelectAll(event: any) {
    this.selectResponsibilityPostpone.length = 0;
  }
  //#endregion

  //#region  Multiselect Group

  onGroupDirestSelect(event: any) {
    let isSelect = event.jobGroupId;
    if (isSelect) {
      this.selectGroupDirect.push(event.jobGroupId);
    }
  }

  onGroupDirectSelectAll(event: any) {
    if (event)
      this.selectGroupDirect = event.map((x: { jobGroupId: any; }) => x.jobGroupId);
  }

  onGroupDirectDeSelect(event: any) {
    let rindex = this.selectGroupDirect.findIndex(jobGroupId => jobGroupId == event.jobGroupId);
    if (rindex != -1) {
      this.selectGroupDirect.splice(rindex, 1)
    }
  }

  onGroupDirectDeSelectAll(event: any) {
    this.selectGroupDirect.length = 0;
  }

  onGroupPlanSelect(event: any) {
    let isSelect = event.jobGroupId;
    if (isSelect) {
      this.selectGroupPlan.push(event.jobGroupId);
    }
  }

  onGroupPlanSelectAll(event: any) {
    if (event)
      this.selectGroupPlan = event.map((x: { jobGroupId: any; }) => x.jobGroupId);
  }
  onGroupPlanDeSelect(event: any) {
    let rindex = this.selectGroupPlan.findIndex(jobGroupId => jobGroupId == event.jobGroupId);
    if (rindex != -1) {
      this.selectGroupPlan.splice(rindex, 1)
    }
  }
  onGroupPlanDeSelectAll(event: any) {
    this.selectGroupPlan.length = 0;
  }

  onGroupWorkOrderSelect(event: any) {
    let isSelect = event.jobGroupId;
    if (isSelect) {
      this.selectGroupWorkOrder.push(event.jobGroupId);
    }
  }

  onGroupWorkOrderSelectAll(event: any) {
    if (event)
      this.selectGroupWorkOrder = event.map((x: { jobGroupId: any; }) => x.jobGroupId);
  }

  onGroupWorkOrderDeSelect(event: any) {
    let rindex = this.selectGroupWorkOrder.findIndex(jobGroupId => jobGroupId == event.jobGroupId);
    if (rindex != -1) {
      this.selectGroupWorkOrder.splice(rindex, 1)
    }
  }

  onGroupWorkOrderDeSelectAll(event: any) {
    this.selectGroupWorkOrder.length = 0;
  }

  onGroupPostponeSelect(event: any) {
    let isSelect = event.jobGroupId;
    if (isSelect) {
      this.selectGroupPostpone.push(event.jobGroupId);
    }
  }
  onGroupPostponeSelectAll(event: any) {
    if (event)
      this.selectGroupPostpone = event.map((x: { jobGroupId: any; }) => x.jobGroupId);
  }

  onGroupPostponeDeSelect(event: any) {
    let rindex = this.selectGroupPostpone.findIndex(jobGroupId => jobGroupId == event.jobGroupId);
    if (rindex != -1) {
      this.selectGroupPostpone.splice(rindex, 1)
    }
  }

  onGroupPostponeDeSelectAll(event: any) {
    this.selectGroupPostpone.length = 0;
  }
  //#endregion

  //#region  MultiSelect Vessel


  onvesselSelect(event: any) {
    let isSelect = event.vesselId;
    if (isSelect) {

      this.selectVessel.push(event.vesselId);
    }
  }

  onvesselDirestSelect(event: any) {
    let isSelect = event.vesselId;
    if (isSelect) {
      this.selectDirectVessel.push(event.vesselId);
    }
  }

  onvesselWorkOrderSelect(event: any) {
    let isSelect = event.vesselId;
    if (isSelect) {
      this.selectWorkOrderVessel.push(event.vesselId);
    }
  }
  onvesselPostJobSelect(event: any) {
    let isSelect = event.vesselId;
    if (isSelect) {
      this.selectPostponeVessel.push(event.vesselId);
    }
  }
  onVesselSelectAll(event: any) {
    if (event)
      this.selectVessel = event.map((x: { vesselId: any; }) => x.vesselId);
  }
  onVesselDirectSelectAll(event: any) {
    if (event)
      this.selectDirectVessel = event.map((x: { vesselId: any; }) => x.vesselId);
  }
  onVesselWorkOrderSelectAll(event: any) {
    if (event)
      this.selectWorkOrderVessel = event.map((x: { vesselId: any; }) => x.vesselId);
  }
  onVesselPostponeSelectAll(event: any) {
    if (event)
      this.selectPostponeVessel = event.map((x: { vesselId: any; }) => x.vesselId);
  }


  onVesselDeSelect(event: any) {
    let rindex = this.selectVessel.findIndex(vesselId => vesselId == event.vesselId);
    if (rindex != -1) {
      this.selectVessel.splice(rindex, 1)
    }
  }

  onVesselDirectDeSelect(event: any) {
    let rindex = this.selectDirectVessel.findIndex(vesselId => vesselId == event.vesselId);
    if (rindex != -1) {
      this.selectDirectVessel.splice(rindex, 1)
    }
  }
  onVesselWorkOrderDeSelect(event: any) {
    let rindex = this.selectWorkOrderVessel.findIndex(vesselId => vesselId == event.vesselId);
    if (rindex != -1) {
      this.selectWorkOrderVessel.splice(rindex, 1)
    }
  }
  onVesselPostponeDeSelect(event: any) {
    let rindex = this.selectPostponeVessel.findIndex(vesselId => vesselId == event.vesselId);
    if (rindex != -1) {
      this.selectPostponeVessel.splice(rindex, 1)
    }
  }
  onVesselDeSelectAll(event: any) {
    this.selectVessel.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  onVesselDirectDeSelectAll(event: any) {
    this.selectDirectVessel.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  onVesselWorkOrderDeSelectAll(event: any) {
    this.selectWorkOrderVessel.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  onVesselPostponeDeSelectAll(event: any) {
    this.selectPostponeVessel.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  //#endregion
  loadPriority() {
    this.typemasterService.getPriorityList(0)
      .subscribe((response) => {
        if (response.status) {
          this.priorities = response.data.filter(x => x.priorityType == 'Component');
        } else {
          this.priorities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  setDue(next, est, afreq, freq) {    
    if (afreq > 0 && freq > 0) {
      if (next != null && est != null) {
        if (next > est) return est;
        else return next;
      }
      else if (next != null && est == null) {
        return next;
      }
      else if (next == null && est != null) {
        return est;
      }
      return '';
    }
    else if (afreq > 0 && freq <= 0) {
      return est;
    }
    else if (afreq <= 0 && freq > 0) {
      this.Next = next;
      return next;
    }
    else
      return '';
  }


  checkDue(nextDue, estDue, start, end) {
  const today = new Date();
  const dateOnly = today.toLocaleDateString('en-CA');
  var next=(nextDue==null?null: new Date(nextDue).toLocaleDateString('en-CA'));
  var est=(estDue==null?null:new Date(estDue).toLocaleDateString('en-CA'));

    if (start != null) {
      var dateBefore;
      var dateAfter

      if (next != null && est != null) {
        if (next > est) {
          dateBefore = moment(new Date(est)).add(-start, 'd');
          dateAfter = moment(new Date(est)).add(end, 'd');
          if (new Date(dateAfter) >= new Date(dateOnly) && new Date(dateBefore) <= new Date(dateOnly))
            return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          else if (new Date(dateAfter) < new Date(dateOnly)) return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));

          else return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
        }
        else {
          dateBefore = moment(new Date(next)).add(-start, 'd');
          dateAfter = moment(new Date(next)).add(end, 'd');

          if (new Date(dateAfter) >= new Date(dateOnly) && new Date(dateBefore) <= new Date(dateOnly)) return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          else if (new Date(dateAfter) < new Date(dateOnly)) return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          else return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
        }
      }
      else if (next != null && est == null) {
        dateBefore = moment(new Date(next)).add(-start, 'd');
        dateAfter = moment(new Date(next)).add(end, 'd');


        if (new Date(dateAfter) >= new Date(dateOnly) && new Date(dateBefore) <= new Date(dateOnly))
          return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
        else if (new Date(dateAfter) < new Date(dateOnly)) {
          this.OverDueCount = dateBefore;
          return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));

        }
        else {
          return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
        }
      }
      else if (next == null && est != null) {
        dateBefore = moment(new Date(est)).add(-start, 'd');
        dateAfter = moment(new Date(est)).add(end, 'd');

        if (new Date(dateAfter) >= new Date(dateOnly) && new Date(dateBefore) <= new Date(dateOnly)) return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
        else if (new Date(dateAfter) < new Date(dateOnly)) return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));

        else return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
      }
    }
    // return new Array('Not Due', dateBefore.format('DD.MM.YYYY') + ' - ' + dateAfter.format('DD.MM.YYYY'));
  }

  checkDirectDue(next, est, start, end,applyWindowAfter) {

    end = applyWindowAfter ? (end || 0) : 0;

    if (start != null) {

      var daysBefore = start;
      var daysAfter = end;
      if (next != null && est != null) {
        if (next > est) {
          if (new Date(moment(new Date(est)).add(daysAfter, 'd').toString()) > new Date() && new Date(moment(new Date(est)).add(-daysBefore, 'd').toString()) < new Date()) return 'Due';
          else if (new Date(moment(new Date(est)).add(daysAfter, 'd').toString()) < new Date()) return 'OverDue';
          else return 'Not Due';

        }
        else {
          if (new Date(moment(new Date(next)).add(daysAfter, 'd').toString()) > new Date() && new Date(moment(new Date(next)).add(-daysBefore, 'd').toString()) < new Date()) return 'Due';
          else if (new Date(moment(new Date(next)).add(daysAfter, 'd').toString()) < new Date()) return 'OverDue';
          else return 'Not Due';

        }
      }
      else if (next != null && est == null) {
        if (new Date(moment(new Date(next)).add(daysAfter, 'd').toString()) > new Date() && new Date(moment(new Date(next)).add(-daysBefore, 'd').toString()) < new Date()) return 'Due';
        else if (new Date(moment(new Date(next)).add(daysAfter, 'd').toString()) < new Date()) return 'OverDue';
        else return 'Not Due';
      }
      else if (next == null && est != null) {
        if (new Date(moment(new Date(est)).add(daysAfter, 'd').toString()) > new Date() && new Date(moment(new Date(est)).add(-daysBefore, 'd').toString()) < new Date()) return 'Due';
        else if (new Date(moment(new Date(est)).add(daysAfter, 'd').toString()) < new Date()) return 'OverDue';

        else return 'Not Due';
      }
    }
    return 'Not Due';
  }


  jobpostPone() {
    // this.ngxUiLoaderService.start();
    var flag;
    let jobPostpone: any[] = [];
    $("#tblPostPone tr").each(function () {
      var shipComponentJobLinkId = $(this).find("label:first").attr('id');
      var vesselId = $(this).find("strong:first").html();
      if (shipComponentJobLinkId > 0) {

     if (parseInt($('#postponeFreq' + shipComponentJobLinkId).val()) > parseInt($('#estimation' + shipComponentJobLinkId).html().split(':')[1])) {
      this.swal.info('Postpone interval cannot exceed max limit.')
      $('#postponeFreq' + shipComponentJobLinkId).val('');
    }
    else  if (parseInt($('#postponeFreq' + shipComponentJobLinkId).val()) <= parseInt($('#fr' + shipComponentJobLinkId).html())) {
      this.swal.info('The postpone interval must be equal to or greater than the frequency')
      $('#postponeFreq' + shipComponentJobLinkId).val('');
    }
                
     else  if ($('#postponeRemarks' + shipComponentJobLinkId).val() != null && $('#postponeRemarks' + shipComponentJobLinkId).val() != undefined && $('#postponeRemarks' + shipComponentJobLinkId).val() == '') {
          flag = 'Remarks Missing';
          return;
        }

        else if ($('#frequency' + shipComponentJobLinkId).val() == 'Date' && ($('#postponeDate' + shipComponentJobLinkId).val() == undefined || $('#postponeDate' + shipComponentJobLinkId).val() == '')) {
          flag = 'Frequency Missing';
          return;
        }

        else if ($('#frequency' + shipComponentJobLinkId).val() == 'Frequency' && ($('#postponeFreq' + shipComponentJobLinkId).val() == undefined || $('#postponeFreq' + shipComponentJobLinkId).val() == '')) {
          flag = 'Frequency Missing';
          return;
        }
        else {
          if ($('#frequency' + shipComponentJobLinkId).val() != undefined) {
            jobPostpone.push({
              vesselId: vesselId,
              shipComponentJobLinkId: shipComponentJobLinkId,
              currentDuedate: $('#dueDate' + shipComponentJobLinkId).val(),
              postponeTill: $('#frequency' + shipComponentJobLinkId).val(),
              postponeFrequency: $('#postponeFreq' + shipComponentJobLinkId).val(),
              postponeDate: $('#postponeDate' + shipComponentJobLinkId).val(),
              postponeReason: $('#postponeReason' + shipComponentJobLinkId).val(),
              postponeRemarks: $('#postponeRemarks' + shipComponentJobLinkId).val(),
              approvedBy: $('#approvedBy' + shipComponentJobLinkId).val(),
            })
          }
        }
      }
    })
    if (flag == 'Frequency Missing') {
      this.swal.error('Postpone interval/date is missing. Please enter postpone interval/date.');
      flag = '';
    }
    else if (flag == 'Remarks Missing') {
      this.swal.error('Postpone remarks is missing. Please enter overdue remarks');
      flag = '';
    }
    else {
      if (jobPostpone.length > 0) {
        jobPostpone.forEach(element => {
          const formData = new FormData();
          formData.append('data', JSON.stringify(element));
          if (this.jobfileListDefectPostpone.filter(x => x.id == element.shipComponentJobLinkId).length > 0) {
            var file = this.jobfileListDefectPostpone.filter(x => x.id == element.shipComponentJobLinkId)[0].file;
            formData.append('file', file, file.name);
          }
          this.vesselLevelService.JobPlanPostpone(formData).subscribe(data => {
            if (data.message) {
              this.swal.success('Job postponed successfully.');
              this.selection = [];
              this.closeModalpostpone();
              this.loadComponentJobLink(0);
              this.loadJobPostpone(0);
            }
          })
        })
      }
      else {
        this.swal.error('Postpone job queue is empty. Please select valid jobs to postpone.');
      }
    }
  }

  onInput(Id) {
    if (parseInt($('#postponeFreq' + Id).val()) > parseInt($('#estimation' + Id).html().split(':')[1])) {
      this.swal.info('Postpone interval cannot exceed max limit.')
      $('#postponeFreq' + Id).val('');
    }
    else  if (parseInt($('#postponeFreq' + Id).val()) <= parseInt($('#fr' + Id).html())) {
      this.swal.info('The postpone interval must be equal to or greater than the frequency')
      $('#postponeFreq' + Id).val('');
    }
  }

  completeJob(shipComponentJobLinkId, workOrderId, jsa, jsaFilled) {
    if (jsa == true && jsaFilled != true) {
      this.swal.info("JSA required. Please complete JSA before job completion.")
    }
    else {
      this.router.navigate(['/pmsOverview/jobCompletionCentral/' + this.getLink(shipComponentJobLinkId) + '/' + this.getLink(workOrderId)])
    }
  }
  getJSAData() {
    this.hierarchyService.getJSAs(0)
      .subscribe(response => {
        this.jsaData = response.data;
      })
  }
  getJobJSAData() {
    this.hierarchyService.getJobJSAs(0)
      .subscribe(response => {
        this.jsaJobData = response.data;
      })
  }

  //#region JSA
  openJSA(workOrderId, workOrderNo, vesselId) {

    this.WorkOrderId = workOrderId;
    this.WorkOrderNo = workOrderNo;
    this.WOVesselId = vesselId;

    this.getJSAData();
    this.getJsaDataByJoin(workOrderId);
    $("#openModalJSA").modal('show');
  }

  CloseJSA() {
    $("#openModalJSA").modal('hide');
  }

  //get JSA Job Data (Empty & Filled both)
  getJsaDataByJoin(workOrderId) {
    this.vesselLevelService.getJSADataJoin(0, workOrderId)
      .subscribe((response) => {
        if (response.status) {
          this.JSAData = response.data;
        } else {
          this.JSAData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  onAnswerChange(value, answer) {
    if (value != answer)
      return false;
    else
      return true;
  }



  JSAsubmit() {
    var flag;
    var vesselsId = this.WOVesselId;
    let JSAJson: any[] = [];
    $("#tblJSA tr").each(function () {
      // var vesselsId = this.VesselId;
      var jsaId = $(this).find("span:first").html();
      var workOrderId = $(this).find("label:first").html();
      var ans = $('input[name=' + jsaId + ']:checked').val();
      if (workOrderId > 0) {

        if ($('#answer' + workOrderId).val() != null && $('#answer' + workOrderId).val() != undefined && $('#answer' + workOrderId).val() == '') {
          flag = 'Remarks Missing';
          return;
        }
        if ($('#answer1' + workOrderId).val() != null && $('#answer1' + workOrderId).val() != undefined && $('#answer1' + workOrderId).val() == '') {

          var answers = $('#answer1' + workOrderId).val();
        }
        if ($('#answer2' + workOrderId).val() != null && $('#answer2' + workOrderId).val() != undefined && $('#answer2' + workOrderId).val() == '') {
          var answers = $('#answer2' + workOrderId).val();
        }
        else {
          JSAJson.push({
            jsaId: jsaId,
            workOrderId: workOrderId,
            vesselId: vesselsId,
            answer: ans,

          })

        }
      }
    })
    this.ngxUiLoaderService.start();
    const formData = new FormData();
    formData.append('data', JSON.stringify(JSAJson));
    this.vesselLevelService.JSASubmit(formData).subscribe(data => {
      if (data.message) {
        this.swal.success('JSA Job Completed Successfully.');
        this.ngxUiLoaderService.stop();
        this.CloseJSA();
        if (this.SearchPaginationSearchWO == 'Yes')
          this.OnSubmitWorkOrderSearch(this.WorkOrderSearchForm.value);
        else
          this.loadWorkOrder(0);
        this.ngxUiLoaderService.stop();
      }
    });
    this.ngxUiLoaderService.stop();
    // }
  }
  //#endregion

  //#region  Job Postpone Tab

  loadJobPostpone(status: number) {
  
    (document.getElementById('calenderPostpone') as HTMLElement).classList.remove("show");
    if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {

      this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    this.sfm.pageNumber.setValue(this.pageNumberPostpone);
    this.sfm.pageSize.setValue(this.rowsPostpone);
    this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.sfm.excel.setValue('False');
      this.ngxUiLoaderService.start();
    this.vesselLevelService.GetPostPoneJobs(this.searchForm.value)
      .subscribe((response) => {
        this.flagPostpone = status;
        this.SearchPaginationPO = 'No';
        this.PaginationPO = 'Yes';
        this.CalendarPaginationPO = 'No';
        this.postponeDataSource = response.data;
        this.postponePageTotal = response.total;
        this.ngxUiLoaderService.stop();
      },

        (error) => {
          console.log(error);
           this.ngxUiLoaderService.stop();
        })
  }





  closePostponeApprove() {
    this.selectionPostpone = [];
    $("#openPostPoneApprove").modal('hide');
  }

  openPostPoneApprove() {
    if (this.selectionPostpone.length > 0) {
      $("#openPostPoneApprove").modal('show');
      this.dataPostponeApprove = this.selectionPostpone;
    }
    else
      this.swal.error('Please select maintenance to approve postpone.')
  }

  FileSelectJobPostpone(event, shipComponentJobLinkId) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.jobfileToUpload = file;
      this.jobFileName = file.name;
      for (var i = 0; i <= event.target.files.length - 1; i++) {
        this.jobdefectmyFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.jobdefectlistOfFiles.indexOf(selectedFile.name) === -1) {
          this.jobfileList.push(selectedFile);
          this.jobdefectlistOfFiles.push(selectedFile);
          this.jobfileListDefectPostpone.push({
            id: shipComponentJobLinkId,
            file: selectedFile,
            fileName: ""
          });
          this.fileShipComponentJobLinkId = shipComponentJobLinkId;
        }
      }
    } else {
      this.jobFileName = "Choose file";
    }
  }

  ApprovePostpone() {
    var flag;
    let jobJson: any[] = [];
    $("#tblPostponeApprove tr").each(function () {
      var jobPostponeId = $(this).find("label:first").attr('id');
      var VesselId = $(this).find("b:first").html();
      if (jobPostponeId > 0) {

        if ($('#Remarks' + jobPostponeId).val() == '') {
          flag = 'Remarks Missing';
          return;
        }
        else {
          jobJson.push({
            jobPostponeId: jobPostponeId,
            vesselId: VesselId,
            postponeStatus: $('#Action' + jobPostponeId).val(),
            ApprovalRemarks: $('#Remarks' + jobPostponeId).val(),
            secondApprover: $('#defectAssigneTo' + jobPostponeId).val(),
          })
        }
      }
    })
    if (flag == 'Remarks Missing') {
      this.swal.error('Remarks is missing. Please enter remarks');
      flag = '';
    }
    else {
      if (jobJson.length > 0) {
        jobJson.forEach(element => {

          const formData = new FormData();
          formData.append('data', JSON.stringify(element));

          if (this.fileListjobApprovePostponeApproval.filter(x => x.id == element.jobPostponeId).length > 0) {
            var file = this.fileListjobApprovePostponeApproval.filter(x => x.id == element.jobPostponeId)[0].file;
            formData.append('file', file, file.name);
          }

          this.vesselLevelService.ApprovePostpone(formData).subscribe(data => {
            if (data.message) {
              this.swal.success('Postpone status update successfully.');
              // this.ngxUiLoaderService.stop();
              this.selectionPost = [];
              this.closePostponeApprove();
              this.loadJobPostpone(0);
            }
          })

        })
      }
    }
    
  }

  //#endregion

  //#region Postpone Attachment

  openAttachmentPopup(JobPostponeId, vesselId) {
    $("#openAttachmentModal").modal('show');
    this.JobPostponeId = JobPostponeId;
    this.VesselsId = vesselId;
    this.loadattachment(0);
  }
  CloseAttachment() {
    $("#openAttachmentModal").modal('hide');
  }

  loadattachment(status: number) {
    this.selectionattachment = [];
    this.shipmasterService.getmattachment(status, 'Vessel Job Postpone Approval', this.JobPostponeId)
      .subscribe(response => {
        this.flagAttac = status;
        this.attachmentdataSource = response.data;
        this.loadUser();
      });
  }
  loadUser() {
    this.userManagementService.getLineManagers(0)
      .subscribe(response => {
        this.userData = response.data;
      });
  }
  getUserName(userId) {
    var UserName = this.userData.filter(x => x.userId == userId);
    return UserName[0]?.firstName + ' ' + UserName[0]?.lastName;

  }
  Deleteattachment() {
    var message = ""
    var title = "";

    message = "Archived successfully.";
    title = "you want to archive data."

    const numSelected = this.attachmentdataSource.filter((val) => this.selectionattachment?.includes(val));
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
          this.shipmasterService.archiveattachments(numSelected).subscribe(result => {
            this.selectionattachment = [];
            this.swal.success(message);
            this.loadattachment(this.flagAttac);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveDataachment() {
    var message = ""
    var title = "";
    message = "Un-archived successfully.";
    title = "you want to un-archive data."
    const numSelected = this.attachmentdataSource.filter((val) => this.selectionattachment?.includes(val));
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
          this.shipmasterService.UnArchiveattachments(numSelected).subscribe(result => {
            this.selectionattachment = [];
            this.swal.success(message);
            this.loadattachment(this.flagAttac);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  addAttachmentCollapse() {
    this.attachmentfrm.controls.shipAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrl = undefined;
    this.myFiles = []; this.listOfFiles = [];
  }
  submitattachmentfrm(form: any) {
    if (this.JobPostponeId == 0) {
      this.swal.error('Please add (select) the maintenance ');
      return;
    }
    if (this.myFiles.length === 0 && this.fileUrl == undefined) {
      this.swal.error('Please add attachment ');
      return;
    }
    this.atfm.tablePkeyId.setValue(this.JobPostponeId);
    this.atfm.tableName.setValue('tblJobPostpone');
    this.atfm.pageName.setValue('Job Postpone Approval');
    this.atfm.vesselId.setValue(this.VesselsId);
    let formValues = form.value;
    formValues.jobPostponeId = this.JobPostponeId;

    
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    if (this.fileToUpload != null) {
      this.myFiles.forEach((f) => fmdata.append('attachment', f));
    }
    this.ngxUiLoaderService.start();
    this.shipmasterService.addattachment(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.'); 
          this.ngxUiLoaderService.stop();          
          this.CloseAttachmentFrm();
          (document.getElementById('collapse9') as HTMLElement).classList.remove("show");
          this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          (document.getElementById('collapse9') as HTMLElement).classList.remove("show");
          this.CloseAttachmentFrm(); this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
              this.ngxUiLoaderService.stop();
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
              this.ngxUiLoaderService.stop();
        }
        else {
    this.ngxUiLoaderService.stop();
        }
      });
      this.ngxUiLoaderService.stop();
  }


  clearattachmentfrm() {
    this.myFiles = []; this.listOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse9') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse9') as HTMLElement).classList.remove("show");
  }

  FileSelect(event) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.fileToUpload = file;
      this.FileName = file.name;
      for (var i = 0; i <= event.target.files.length - 1; i++) {
        this.myFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.listOfFiles.indexOf(selectedFile.name) === -1) {
          this.fileList.push(selectedFile);
          this.listOfFiles.push(selectedFile);
        }
      }
    } else {
      this.FileName = "Choose file";
    }
  }


  removeSelectedFile(index) {
    this.listOfFiles.splice(index, 1);
    this.fileList.splice(index, 1);
  }


  FileSelectJobPostponeApproval(event, jobPostponeId) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.jobApprovefileToUpload = file;
      this.jobApproveFileName = file.name;
      for (var i = 0; i <= event.target.files.length - 1; i++) {
        this.jobApprovemyFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.jobApprovelistOfFiles.indexOf(selectedFile.name) === -1) {
          this.jobApprovefileList.push(selectedFile);
          this.jobApprovelistOfFiles.push(selectedFile);
          this.fileListjobApprovePostponeApproval.push({
            id: jobPostponeId,
            file: selectedFile,
            fileName: ""
          });
          this.fileDefectId = jobPostponeId;
        }
      }
    } else {
      this.jobApproveFileName = "Choose file";
    }
  }
  fillattachmenttype() {
    this.typemasterService.getAttachmentTypes(0)
      .subscribe(response => {
        if (response.status) {
          this.attachmenttypelist = response.data;
        } else {
          this.attachmenttypelist = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  Updatesttachment(id) {

    (document.getElementById('collapse9') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse9') as HTMLElement).classList.add("show");
    this.shipmasterService.GetattachmentById(id)
      .subscribe((response) => {
        if (response.status) {
          this.attachmentfrm.patchValue(response.data);
          this.fileUrl = response.data.filePath;
          this.pkey = response.data.shipAttachmentId;
        }
      },
        (error) => {

        });
  }
  showAttachment(filePath) {
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url + filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }

  CloseAttachmentFrm() {
    this.myFiles = []; this.listOfFiles = [];
    this.attachmentfrm.reset();
    this.atfm.attachmentTypeId.setValue('');
    this.atfm.description.setValue('');
    this.atfm.attachment.setValue('');
    (document.getElementById('collapse9') as HTMLElement).classList.remove("show");
  }


  //#endregion

  filteredVessels() {
    // this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    // this.VesselId = localStorage.getItem('searchVessel');
    // var vesselList = localStorage.getItem('vesselList');
    //var vesselList =  this.myFleet.filter(x => x.userFleetId == id)[0]["vessels"];

    // if (vesselList != null && vesselList != undefined && this.fullVesselList != null) {
    //   this.fleetVessel = this.fullVesselList.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
    //   this.vessels = this.fullVesselList.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
    // }

    // if (localStorage.getItem('searchVessel')) {
    //   if (this.vessels != null) {
    //     this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
    //     const merge1 = this.selectedVessel.flat(1);
    //     this.selectedVessel = merge1;
    //     this.isMultiSelectDisable = true;
    //   }
    // }

    this.page = 1; this.currentPage = 0;
    if (this.activeTab == 'tab1') {
      this.loadDirectComponentJobLink(0);
    }
    else if (this.activeTab == 'tab2') {
      this.loadComponentJobLink(0);
    }
    else if (this.activeTab == 'tab3') {
    }
    else if (this.activeTab == 'tab4') {
      this.loadJobPostpone(0);
    }
  }


  //#region  Excel

  generateExcelDirect() {
      this.isDirectSearch = false;
      this.nowDate = new Date();
      this.date = new Date();
      this.nowDate.setMonth(this.nowDate.getMonth() + 1);
      this.sfm.pageNumber.setValue(this.currentPage);
      this.sfm.pageSize.setValue(this.pageDirectSize);
      this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.sfm.excel.setValue('True');
      this.sdpfm.excel.setValue('True');
      this.cdfm.excel.setValue('True');
      if (this.SimplePagination == 'Yes') {
         this.ngxUiLoaderService.start();
        this.vesselLevelService.GetmaintenanceDirectComplete(this.searchForm.value)
          .subscribe((response) => {
            if (response.data.length == 0){
              this.swal.info('No data to Export');
             this.ngxUiLoaderService.stop();
             }
            else{
              this.exportAsXLSX(JSON.parse(JSON.stringify(this.dataDirectJobSource)));
              this.ngxUiLoaderService.stop();
              }
          });
      }
      else if (this.SearchPagination == 'Yes') {
        this.vesselLevelService.MFCompleteSearchBySP(this.MaintenanceDirectSearchForm.value)
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSX(JSON.parse(JSON.stringify(this.dataDirectJobSource)));

          });
      }
      else if (this.CalendarPagination == 'Yes') {
        this.vesselLevelService.GetmaintenanceDirectByCalender(this.CalendarDirectForm.value)
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSX(JSON.parse(JSON.stringify(this.dataDirectJobSource)));

          });
      }
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      VesselName: item.vesselName, Maintenance: item.jobName, MaintenanceCode: item.jobCode,ParentComponent:item.parentComponentName, Component: item.shipComponentName + '-' + item.shipComponentCode, Responsibility: item.userPosition, 
NextDueDate: moment(new Date(item.lastDoneDate)).format("DD-MMM-YYYY") == '01-Jan-1970' ?'': (this.datePipe.transform((this.setDue(item.nextScheduleDate,item.estScheduleDate,item.alternateFrequency,item.frequency)), 'dd-MMM-YYYY')),
Frequency: item.frequency = (item.frequency > 0 ? (item.frequency + ' ' + item.frequencyType) : '') + '' + ((item.frequency > 0 && item.alternateFrequency > 0) ? ', ' : '') + '' + (item.alternateFrequency > 0 ? (item.alternateFrequency + ' ' + item.alternateFrequencyType) : ''),
      LastDoneDate: moment(new Date(item.lastDoneDate)).format("DD-MMM-YYYY") !== '01-Jan-1970' ? moment(new Date(item.lastDoneDate)).format("DD-MMM-YYYY") : '',
      Priority: item.prioirty,
    }))
    data.forEach((item) => {
      delete item.currentCounterValue,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy,
        delete item.jobForcastId, delete item.vesselId, delete item.ShipMaintenanceId, delete item.shipComponentJobLinkId, delete item.responsibilityId, delete item.frequencyType,
        delete item.JobCritical, delete item.componentCritical, delete item.jobGroup, delete item.lastCounterValue, delete item.CurrentCounterValue
        ,  delete item.alternateFrequencyType, delete item.windowStart, delete item.windowEnd, delete item.isPostpone, delete item.remainingHours
        , delete item.CurrentCounterUpdateDate, delete item.jobStatus, delete item.postponeNumber
        , delete item.postponeStatus, delete item.shipRecordId, delete item.counterId, delete item.currentCounterUpdateDate, delete item.compCritical, delete item.shipMaintenanceId
    })
    this.exportExcelService.exportAsExcelFile(data, 'Maintenance Direct Completion', 'Maintenance Direct Completion');
    this.ngxUiLoaderService.stop();
  }
  generateExcelMtoPlan() {
      this.nowDate = new Date();
      this.date = new Date();
      this.nowDate.setMonth(this.nowDate.getMonth() + 1);
      this.NextMonthformattedDate = this.nowDate.toISOString().slice(0, 10);
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);

      this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.sfm.excel.setValue('True');

      if (this.PaginationMtoP == 'Yes') {
        this.ngxUiLoaderService.start();
        this.vesselLevelService.GetmaintenanceForecastBySP(this.searchForm.value)
          .subscribe((response) => {
             
           
            if (response.data.length == 0){
               this.swal.info('No data to Export');
                this.ngxUiLoaderService.stop();
            }

            else{
              this.exportAsXLSXMtoPlan(JSON.parse(JSON.stringify(this.dataJobSource)));
                 this.ngxUiLoaderService.stop();
              }
          });
      }
      else if (this.CalendarPaginationMtoP == 'Yes') {
        this.cmtpfm.excel.setValue('True');
        this.vesselLevelService.GetMtoPByCalender(this.CalendarMtoPForm.value)
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSXMtoPlan(JSON.parse(JSON.stringify(this.dataJobSource)));
          });
      }
      else if (this.SearchPaginationMtoP == 'Yes') {
        this.ssfm.excel.setValue('True');
        this.shipmasterService.sideNavSearch(this.MaintenanceToPlanSearchForm.value)
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSXMtoPlan(JSON.parse(JSON.stringify(this.dataJobSource)));
          });
      }
  }
  onPageChangeDirect(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsDirect = event.rows;
      this.pageNumber = event.page;
      this.loadDirectComponentJobLink(this.flagDirect);
    }
  }
  onPageChangeDirectCalendar(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsDirectCal = event.rows;
      this.currentCalenPage = event.page;
      this.FilterDirectByCalendar(this.cdfm.selectedDate.value, this.CalType,this.calenderFilterType);
    }
  }
  onPageChangeMtoPCalendar(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsMtoPCal = event.rows;
      this.currentCalenMtoPPage = event.page;
      this.FilterMtoPByCalendar(this.cmtpfm.selectedDate.value, this.CalTypeMtoP);
    }
  }
  onPageChangeWOCalendar(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsWOCal = event.rows;
      this.currentCalenWOPage = event.page;
      this.FilterWOCalendar(this.cWOfm.selectedDate.value, this.CalTypeWO);
    }
  }
  onPageChangePostponeCalendar(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsPOCal = event.rows;
      this.currentCalenPOPage = event.page;
      this.FilterPostponeCalendar(this.cPOfm.selectedDate.value, this.CalTypePostpone);
    }
  }


  onPageChangeDirectSearch(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsDirectSearch = event.rows;
      this.currentPage = event.page;
      this.OnSubmitDirectPlanSearch(this.MaintenanceDirectSearchForm.value);
    }
  }
  onPageChangePostpone(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsPostpone = event.rows;
      this.pageNumberPostpone = event.page;
      this.loadJobPostpone(this.flagPostpone);
    }
  }
  onPageChangePostponeSearch(event: any) {
    if (event == undefined) {

    }
    else {
      this.pagePostSize = event.rows;
      this.currentPage = event.page;
      this.OnSubmitPostponeSearch(this.PostponeJobSearchForm.value);
    }
  }
  onPageChangeMtoPlan(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsMtoPlan = event.rows;
      this.pageNumberMtoP = event.page;
      this.loadComponentJobLink(this.flagMtoPlan);
    }
  }
  onPageChangeMtoPlanSearch(event: any) {
    if (event == undefined) {

    }
    else {


      this.rowsMtoPlanSearch = event.rows;
      this.pageNumber = event.page;
      this.OnSubmitSearch(this.MaintenanceToPlanSearchForm.value);
    }
  }
  onPageChangeWorkOrder(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsWorkOrder = event.rows;
      this.pageNumberWO = event.page;
      this.sortField = '';
      this.sortOrder = 1;
      this.loadLazyData(event);
    }
  }
  onPageChangeWorkOrderSearch(event: any) {
    if (event == undefined) {

    }
    else {
      this.pageWorkSize = event.rows;
      this.currentPage = event.page;
      this.OnSubmitWorkOrderSearch(this.WorkOrderSearchForm.value);
    }
  }
  exportAsXLSXMtoPlan(data: any[]): void {
    data = data.map(item => ({
      VesselName: item.vesselName, Maintenance: item.jobName, MaintenanceCode: item.jobCode, Component: item.shipComponentName + '-' + item.shipComponentCode, Responsibility: item.userPosition,
      NextDueDate: moment(new Date(item.lastDoneDate)).format("DD-MMM-YYYY") == '01-Jan-1970' ?'':(this.datePipe.transform((this.setDue(item.nextScheduleDate,item.estScheduleDate,item.alternateFrequency,item.frequency)), 'dd-MMM-YYYY')),
      Frequency: item.frequency = (item.frequency > 0 ? (item.frequency + ' ' + item.frequencyType) : '') + '' + ((item.frequency > 0 && item.alternateFrequency > 0) ? ', ' : '') + '' + (item.alternateFrequency > 0 ? (item.alternateFrequency + ' ' + item.alternateFrequencyType) : ''),
      LastDoneDate: moment(new Date(item.lastDoneDate)).format("DD-MMM-YYYY") !== '01-Jan-1970' ? moment(new Date(item.lastDoneDate)).format("DD-MMM-YYYY") : '',
      Priority: item.prioirty,
    }))
    data.forEach((item) => {
      delete item.currentCounterValue,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy, delete item.frequencyType,
        delete item.jobForcastId, delete item.vesselId, delete item.ShipMaintenanceId, delete item.shipComponentJobLinkId, delete item.responsibilityId
        , delete item.JobCritical, delete item.componentCritical, delete item.jobGroup, delete item.lastCounterValue, delete item.CurrentCounterValue
        , delete item.alternateFrequency, delete item.alternateFrequencyType, delete item.windowStart, delete item.windowEnd, delete item.isPostpone, delete item.remainingHours
        , delete item.CurrentCounterUpdateDate, delete item.estScheduleDate, delete item.jobStatus, delete item.postponeNumber
        , delete item.postponeStatus, delete item.shipRecordId, delete item.counterId, delete item.currentCounterUpdateDate, delete item.compCritical, delete item.shipMaintenanceId
    })
    this.exportExcelService.exportAsExcelFile(data, 'Maintenance To Plan', 'Maintenance To Plan');
    this.ngxUiLoaderService.stop();
  }

  generateExcelWorkOrder() {
    this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);

    if (this.SearchPaginationWO == 'Yes') {
      this.sfm.excel.setValue('True');
      this.vesselLevelService.GetWorkOrderList(this.searchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXWorkOrder(JSON.parse(JSON.stringify(this.dataWorkOrder)));
        });
    }
    if (this.SearchPaginationSearchWO == 'Yes') {
      this.swofm.excel.setValue('True');

      this.vesselLevelService.WorkOrderCompleteSearch(this.WorkOrderSearchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXWorkOrder(JSON.parse(JSON.stringify(this.dataWorkOrder)));
        });
    }
    if (this.CalendarPaginationWO == 'Yes') {
      this.cWOfm.excel.setValue('True');
      this.vesselLevelService.GetWOByCalender(this.CalendarWOForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXWorkOrder(JSON.parse(JSON.stringify(this.dataWorkOrder)));
        });
    }
  }
  exportAsXLSXWorkOrder(data: any[]): void {
    data = data.map(item => ({
      WorkOrderNo: item.workOrderNo,
      VesselName: item.vesselName, Maintenance: item.jobName, Component: item.shipComponentName + '-' + item.shipComponentCode, TargetDate: 
      moment(new Date(item.targetDate)).format("DD-MMM-YYYY") !== '01-Jan-1970' ? moment(new Date(item.targetDate)).format("DD-MMM-YYYY") : '',
      Responsibility: item.positionName
    }))


    data.forEach((item) => {
      delete item.jobForecastId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
        , delete item.workOrderId, delete item.jobForcastId, delete item.shipMaintenanceId, delete item.jobType, delete item.jsa
        , delete item.shipComponentJobLinkId, delete item.shipComponentId, delete item.responsibilityId, delete item.vesselId
      delete item.timeTaken, delete item.plannedDate, delete item.componentConditionId, delete item.componentCondition, delete item.completionDate
        , delete item.lastCounterValue, delete item.currentCounterValue, delete item.nonRoutine, delete item.jsaFilled, delete item.raRequired
        , delete item.maintenanceCause, delete item.maintenanceCausename, delete item.completionRemarks, delete item.overDueRemarks
        , delete item.workDoneStatus, delete item.cancellationDate, delete item.cancellationReasonId, delete item.cancellationRemarks
        , delete item.shipRecordId, delete item.workOrderStatus
    })
    this.exportExcelService.exportAsExcelFile(data, 'Maintenance Forecast Work Order', 'Maintenance Forecast Work Order');
  }

  generateExcelPostponeJob() {
    this.sfm.pageNumber.setValue(this.currentPage);
    this.sfm.pageSize.setValue(this.pagePostSize)
    this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);

    if (this.PaginationPO == 'Yes') {
      this.sfm.excel.setValue('True');
      this.vesselLevelService.GetPostPoneJobs(this.searchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXPostponeJob(JSON.parse(JSON.stringify(response.data)));
        });
    }
    if (this.SearchPaginationPO == 'Yes') {
      this.spofm.excel.setValue('True');
      this.vesselLevelService.PostponeSearch(this.PostponeJobSearchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXPostponeJob(JSON.parse(JSON.stringify(response.data)));
        });
    }
    if (this.CalendarPaginationPO == 'Yes') {
      this.cPOfm.excel.setValue('True');
      this.vesselLevelService.GetPostponeByCalender(this.CalendarPostponeForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXPostponeJob(JSON.parse(JSON.stringify(response.data)));
        });
    }
  }


  exportAsXLSXPostponeJob(data: any[]): void {
    data = data.map(item => ({
      VesselName: item.vesselName, Maintenance: item.jobName, MaintenanceCode: item.jobCode, Component: item.shipComponentName,
      ComponentCode: item.shipComponentCode, AssignTo: item.approver, PostponedDate: 
      moment(new Date(item.postponeDate)).format("DD-MMM-YYYY") !== '01-Jan-1970' ? moment(new Date(item.postponeDate)).format("DD-MMM-YYYY") : '', Priority: item.prioirty,
      PostponeRequest: item.postponeRequest, Status: item.postponeStatus
    }))
    data.forEach((item) => {
      delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Maintenance Forecast Postpone Job', 'Maintenance Forecast Postpone Job');
  }


  //#endregions
  CheckCurrentDates(Datdte) {  
    var DateStart = new Date();
    if (DateStart.getDate() == Datdte.getDate())
      return true;
  }

  CompareDates(DateStart, Datdte) {
    if (DateStart.getTime() == Datdte.getTime())
      return true;
  }
  compareDateWorkOrder(targetDate) {
    if (this.currentDate?.split('T')[0].toString() > targetDate?.split('T')[0].toString()) {
      return true;
    }
  }
  compareDateWorkOrderDue(targetDate) {
    if (this.currentDate?.split('T')[0].toString() == targetDate?.split('T')[0].toString()) {
      return true;
    }
  }

  postPoneDue(postponeDate) {
    if (this.currentDate?.split('T')[0].toString() == postponeDate?.split('T')[0].toString()) {
      return true;
    }
  }
  postPoneOverDue(postponeDate) {
    if (this.currentDate?.split('T')[0].toString() > postponeDate?.split('T')[0].toString()) {
      return true;
    }
  }

  //#endregion
  filterType(type) {
    this.calenderFilterType = type;
  }

filterTypeDirect(selectedDate,CalType,type) {
    this.calenderFilterType = type;
    this.FilterDirectByCalendar(selectedDate, CalType,type);
    this.openModalDirectCalender();
  }


  //get Percentage of Jobs analysis
  getPercent(total, count) {
    if (count <= 0 || total <= 0) {
      return 0;
    }
    else {
      return ((parseFloat(count) / parseFloat(total)) * 100).toFixed(2).toString();
    }
  }


  getLink(Id) {
    return `${btoa(Id)}`;
  }

  getCode(str) {
    if (str != null && str != undefined) {
      let newString = str.substring(str.length - 3);
      return newString;
    }
    else
      return '';
  }

   formatRemarks(remarks: string): string {
  if (!remarks) return '';
  return remarks.replace(/\/\*-\s*/g, '/*-<br>');
}
  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }

  getMaintenanceHistory(id) {
    this.maintenanceHistoryData = [];
    this.vesselLevelService.GetCompletedjobsByJobForcastId(id)
      .subscribe((response) => {
        if (response.status) {
          this.maintenanceHistoryData = response.data;
        }
        else {
          this.maintenanceHistoryData = [];
        }
      });

  }


trackByFn(index: number, item: any) {
  return item.jobForcastId; // or unique identifier
}

toggleSelectAllMtoP(event: any){
  if (event.checked) {
    // Select only those rows where jobStatus != 'Planned'
    this.selection = this.dataJobSource.filter(row => row.jobStatus !== 'Planned');
document.querySelector('.p-checkbox .p-checkbox-box')?.classList.add('p-highlight');
    // p-highlight
document.querySelector('.p-checkbox .p-checkbox-box')?.classList.add('p-checkbox-icon');
// document.querySelector('.p-checkbox .p-checkbox-box')?.classList.add('p-highlight');

  } else {
    this.selection = [];
    document.querySelector('.p-checkbox .p-checkbox-box')?.classList.remove('p-highlight');
    // p-highlight
document.querySelector('.p-checkbox .p-checkbox-box')?.classList.remove('p-checkbox-icon');
  }
  this.selectAllMtoP = this.selection.length === this.dataJobSource.filter(r => r.jobStatus !== 'Planned').length;
}

search($event: any) {
   const vesselId = this.searchForm.controls.vesselId.value;
   if (vesselId=='0') {
    this.swal.error('Please select vessel');
    return;
  }
  this.vesselLevelService.loadMaintenanceDirectCMSIddata(vesselId, $event.query).subscribe(
    (response) => {
      this.selected = response; 
    }
  );
}

  loadCompCondition() {
    this.unitmasterService.getComponentConditions(0)
      .subscribe(response => {
        this.compConditions = response.data;
      })
  }

  FileSelectDirectJob(event: any, shipComponentJobLinkId: any) {
    if (event.target.files.length > 0) {
      
      if (this.jobFilesMap[shipComponentJobLinkId] == undefined) {
        this.jobFilesMap[shipComponentJobLinkId] = [];
      }

      for (var i = 0; i < event.target.files.length; i++) {
        var selectedFile = event.target.files[i];
        
        var exists = this.jobFilesMap[shipComponentJobLinkId].some(x => x.name === selectedFile.name);
        
        if (!exists) {
          this.jobFilesMap[shipComponentJobLinkId].push(selectedFile);

          this.jobfileListDirect.push({
            id: shipComponentJobLinkId,
            file: selectedFile,
            fileName: selectedFile.name
          });
        }
      }
    }
    event.target.value = ''; 
  }

  RemoveFile(jobLinkId: any, index: number) {
    var fileToRemove = this.jobFilesMap[jobLinkId][index];
    this.jobFilesMap[jobLinkId].splice(index, 1);
    this.jobFilesMap[jobLinkId] = this.jobFilesMap[jobLinkId].slice();
    var mainListIndex = this.jobfileListDirect.findIndex(
      x => x.id === jobLinkId && x.file.name === fileToRemove.name
    );
    if (mainListIndex > -1) {
      this.jobfileListDirect.splice(mainListIndex, 1);
    }
  }

  onChangeType(planCrew: any, type: string) {
  planCrew.filteredRowCauses = this.cause.filter((x: any) => x.type === type);
  planCrew.completionRemarks = '';
  planCrew.tooltipRemark = '';
  planCrew.selectedRemarkId = null;
  planCrew.suggestedRemarksList = []; 
  
  planCrew.maintenanceCause = "0";
}

  loadType() {
    this.pmsGroupService.getType(0)
      .subscribe(response => {
        this.causeType = response.data;
      });
  }

  onCauseSelect(planCrew: any, event: any) {

  const causeList = planCrew.filteredRowCauses || this.cause;

  const causeName = causeList.find(
    (c: any) => c.maintenanceCauseId == event.target.value
  )?.maintenanceCause;

  // let causeList = planCrew.filteredRowCauses || this.cause;
  // let causeName = causeList.find((c: any) => c.maintenanceCauseId == event.target.value)?.maintenanceCause;
  planCrew.completionRemarks = '';
  planCrew.tooltipRemark = '';
  planCrew.selectedRemarkId = null;  

  if (planCrew.shipComponentName && planCrew.jobName && causeName) {
    this.shipmasterService.getSuggestedRemark(planCrew.shipComponentName, planCrew.jobName, causeName)
      .subscribe((res: any) => {        
        if (res?.status && res?.data && res.data.length > 0) {
          
          planCrew.suggestedRemarksList = res.data; 
          planCrew.selectedRemarkId = null;
          
        } else {
          planCrew.suggestedRemarksList = [];
          planCrew.selectedRemarkId = null;
          planCrew.completionRemarks = '';
          planCrew.tooltipRemark = '';
        }
      });
  }
}
onRemarkChange(planCrew: any) {
  if (planCrew.selectedRemarkId != null && planCrew.suggestedRemarksList) {

    const selectedItem = planCrew.suggestedRemarksList.find(
      (r: any) => r.remarkId == planCrew.selectedRemarkId   // == for safety
    );

    if (selectedItem) {
      planCrew.completionRemarks = selectedItem.standardRemark;
      planCrew.tooltipRemark = selectedItem.simpleRemark;
    }
  }
}

//Calendar Filter Type
toggleSelectDirectCalendar(event: any, shipComponentJobLinkId: number) {
  const row = this.dataJobPlanSourceCalender.find(
    (x: any) => x.shipComponentJobLinkId == shipComponentJobLinkId
  );

  if (row) {
    row.isSelected = event.target.checked;
  }
}

toggleDirectCalendarSelectAll(event: any) {
  const isChecked = event.target.checked;

  this.dataJobPlanSourceCalender.forEach((row: any) => {
    row.isSelected = isChecked;
  });
}

}
