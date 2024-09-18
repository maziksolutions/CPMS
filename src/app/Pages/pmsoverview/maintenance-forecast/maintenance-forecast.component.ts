import { ChangeDetectionStrategy, Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CalendarView, CalendarEvent, CalendarMonthViewDay } from 'angular-calendar';
import { EventColor } from 'calendar-utils';
import { RightsModel,files } from '../../Models/page-rights';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import * as moment from 'moment';
import { endOfDay, isSameMonth, startOfDay, isSameMinute, formatDate } from 'date-fns';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { Keys } from '../../Shared/localKeys';
import { MenuItem } from 'primeng/api';
import { NgxUiLoaderService } from 'ngx-ui-loader';
declare let Swal, $: any;
import { DialogService } from 'primeng/dynamicdialog';
//1.5.2024

import { Title } from '@angular/platform-browser';

interface EventGroupMeta {
  type: string;
}
@Component({
  selector: 'app-maintenance-forecast',
  // changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './maintenance-forecast.component.html',
  styleUrls: ['./maintenance-forecast.component.css'],
  providers: [DialogService]
})
export class MaintenanceForecastComponent implements OnInit {
  SimplePagination: string; SimplePaginationByCard: string;
  view: CalendarView = CalendarView.Month;
  viewMToP: CalendarView = CalendarView.Month;
  CalendarView = CalendarView;
  viewDate: Date = new Date();files: any;
  directCardPageTotal: number = 0;
  postponePageTotalSearch: number;
  viewDate1: Date = new Date();
  directPageTotalSearch: number = 0;
  colorChange: string; colorChangeYellow: string;
  modalData: {
    action: string;
    event: CalendarEvent;
  };
  fileDefectId:any;fileShipComponentJobLinkId:any;
  MtoPtilesType: any;
  datasourceCalMtoP: any[];
  directTilesType: string;
  refresh = new Subject<void>();
  activeDayIsOpen: boolean;
  @ViewChild('attachments') fileInput: ElementRef;
  @ViewChild('attachments') DefectfileInput: ElementRef;
  @ViewChild('attachments') defectPostponefileInput: ElementRef;
  @ViewChild('jobAttachments') jobPostponefileInput: ElementRef;
  @ViewChild('attachments') defectApprovalfileInput: ElementRef;
  @ViewChild('attachments') jobApprovefileInput: ElementRef;
  VesselId: any = 0; searchForm: FormGroup; CalendarDirectForm: FormGroup; CalendarMtoPForm: FormGroup; CalendarWOForm: FormGroup; CalendarPostponeForm: FormGroup; MaintenanceToPlanSearchForm: FormGroup; jobPostponeForm: FormGroup; JobPlanForm: FormGroup; JSAForm: FormGroup; pageDirectSize = 20; pageDirectCalenSize = 20; pageWorkSize = 20; pagePostSize = 20; page: number = 1; currentPage = 0; currentCalenPage = 0; currentCalenMtoPPage = 0; jobCancellationForm: FormGroup; currentCalenWOPage = 0;
  flagMtoPlan; flagDirect; dataJobSource: any[]; currentCalenPOPage = 0;
  MaintenanceDirectSearchForm: FormGroup; defectForm: FormGroup;
  WorkOrderSearchForm: FormGroup;
  pkey: number = 0; currentCardPage = 0;
  SearchPaginationWO: string;  defectAttachmentpkey: number = 0;
  PostponeJobSearchForm: FormGroup;DefectPostponeDetail: any;JobPostponeDetail: any;
  postponeDataSource: any[];postponeDefectsDataSource: any[];
  dataDirectJobSource: any[];
  dataDirectJobSourceCalender: any[];
  dataWorkOrder: any[]; PageTotalDefectList: number = 0;
  datasourceCala: any[];
  dataMtoPCalender: any[];
  dataWOrderCalender: any[];DefectPostponeId:any;
  pageDirectOptions: number[] = [20, 40, 60, 100];
  pagePlanOptions: number[] = [20, 40, 60, 100];
  pageWorkOptions: number[] = [20, 40, 60, 100];
  pagePostOptions: number[] = [20, 40, 60, 100];
  flagWorkOrder; flagAttac;flagDefectAttac;
  selection: any[];
  selectionPostpone: any[];selectionDefectPostpone: any[];
  selectionDir: any[];
  selectionPost: any[];
  safetyProcedureData: any; operationalProcData: any;
  jobForCastId: any; MaintenanceForecast: any; ReferenceData: any;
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
  attachmentfrm: FormGroup;defectAttachmentfrm: FormGroup;jobAttachmentfrm: FormGroup;
  //#region  Select Component

  selectComponent: string[] = [];
  selectDirectComponent: string[] = [];
  selectWorkOrderComponent: string[] = [];
  selectPostponeComponent: string[] = [];
  selectGroupPlan: string[] = [];
  dropdownComponentSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  selectVessel: string[] = [];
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
  postponePageTotal: number;postponeDefectPageTotal: number;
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
  DirectMaintenanceCritical: boolean = false;
  WorkOrderMaintenanceCritical: boolean = false;
  PostponeMaintenanceCritical: boolean = false;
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
  jsaJobData: any;
  WorkOrderNo: any;
  directPageCalenTotal: number = 0;
  dateRange: number;
  MtoPlanVessels: any;
  selectionattachment: any[];
  selectionDefectAttachment: any[];
  selectionDefect: any[];
  dataSourceDefect: any[];
  deletetooltip: any;
  attachmentdataSource: any[];defectAttachmentdataSource: any[];
  JobPostponeId: any;
  myFiles: string[] = [];defectmyFiles: string[] = [];
  listOfFiles: any[] = []; SearchPaginationPO: string;SearchPaginationDefectPO: string;
  FileName: string = "Choose file";jobApprovemyFiles: string[] = [];
  fileList: File[] = [];defectlistOfFiles: any[] = [];  fileListDApprove: File[] = [];
  attachmenttypelist: any;jobApprovelistOfFiles: any[] = [];
  fileToUpload: File; fileUrl;fileListDefectPostpone: files[] = [];jobApprovefileList: File[] = [];
  VesselsId: any;fileListDefectPostponeApproval: files[] = [];jobApprovefileToUpload: File;
  targetLoc: string;fileUrlDefect;jobApproveFileName: string = "Choose file";fileListjobApprovePostponeApproval: files[] = [];
  rights: RightsModel;jobfileList: File[] = [];
  SearchPagination: string;jobfileToUpload: File;jobFileName: string = "Choose file";
  CalendarPagination: string;jobdefectmyFiles: string[] = [];jobdefectlistOfFiles: any[] = [];
  isDirectSearch: boolean;jobfileListDefectPostpone: files[] = [];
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
  Frequency: any;fileName:string;
  fileSize:any;
  events: CalendarEvent[] = [];
  DueCounts: any;
  ClickDate: any;
  JobForecastId: any; pageNumberDefect: number = 0;
  pageNumber: number = 0; pageNumberMtoP: number = 0; pageNumberMtoPTiles: number = 0; pageNumberWO: number = 0; pageNumberPostpone: number = 0;
  rowsMtoPlan: number = 20; rowsMtoPTiles: number = 20; rowsMtoPlanSearch: number = 20;
  rowsDirect: number = 20; rowsDirectCard: number = 20;
  rowsDirectSearch: number = 20;
  rowsDirectCal: number = 20;pageNumberDefectPostpone: number = 0;
  rowsMtoPCal: number = 20; rowsWOCal: number = 20; rowsPOCal: number = 20;
  rowsPostpone: number = 20; rowsDefectPostpone: number = 20;
  rows: number = 20; rowsDefect: number = 20;
  rowsWorkOrder: number = 20;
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
  PaginationMtoPTile: string;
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
  constructor(private router: Router, private route: ActivatedRoute, private exportExcelService: ExportExcelService, private pmsGroupService: PmsgroupService, private unitmasterService: UnitmasterService, private fb: FormBuilder, private shipmasterService: ShipmasterService,
    private typemasterService: TypemasterService, private swal: SwalToastService, private userManagementService: UserManagementService, private vesselManagementService: VesselManagementService, private hierarchyService: PMSHierarchyService, private authStatusService: AuthStatusService, private ngxUiLoaderService: NgxUiLoaderService) {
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
    this.Id= atob(this.route.snapshot.paramMap.get('id')!);
    this.UserId = this.authStatusService.userId();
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
      excel: ['']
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
      excel: ['']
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
      excel: ['']
    });

    this.JobPlanForm = this.fb.group({
      maintenancePlanningId: ['0'],
      shipMaintenanceId: [''],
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
      ShipMaintenanceId: [''],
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
      idField: 'componentId',
      textField: 'componentName',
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
    
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
    }
    this.loadRights();
    this.loadFleetVessels();
    this.loadUsers();
    this.loadReasonMasterofDefect();
    this.targetLoc = environment.location;
    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
    }
    this.defectForm = this.fb.group({
      pageSize: [this.rowsDefect],
      pageNumber: [''],
      status: ['0'],
      keyword: [''],
      vesselId: [this.VesselId],
      fleetId: [''],
      excel: [''],
      rights: ['']
    });
    this.isMultiSelectDisable = false;
    //this.loadVessels();
    //this.getMaintenanceName();

    //this.loadReasonMaster();
    //this.loadUsers();
    // this.loadResponsibility();

    // this.loadJobPostpone(0);
    // this.loadJobType();
    // this.loadJobGroup();
    // this.loadComponents();

    // this.loadReference();
    // this.loadProcedure();

    // this.loadWorkOrder(0);
    this.loadCause();
    this.loadPriority();

    this.searchForm.controls.fleetId.setValue('0');
    this.searchForm.controls.vesselId.setValue('0');
  }


  ngAfterViewInit() {
    
    if (localStorage.getItem('JC') == 'True') {
      $('.nav-tabs a[href="#tab3"]').tab('show');
      $('#tablink3').addClass('active');
      this.activeTab = 'tab3';
    }
    else if (localStorage.getItem('Def') == 'True') {
      $('.nav-tabs a[href="#tab5"]').tab('show');
      $('#tablink5').addClass('active');
      this.activeTab = 'tab5';
    }
    else if (localStorage.getItem('DefPost') == 'True') {
      $('.nav-tabs a[href="#tab6"]').tab('show');
      $('#tablink6').addClass('active');
      this.activeTab = 'tab6';
      this.loadDefectPostpone(0);
    }
    else {
      //$('#tab1').tab('show');      
      $('.nav-tabs a[href="#tab1"]').tab('show');
      $('#tablink1').addClass('active');
      this.activeTab = 'tab1';

    }
    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;     

      if (localStorage.getItem('JC') == 'True') {      
      this.WorkOrderSearchForm.patchValue(JSON.parse(localStorage.getItem('searchWorkOrder') as string));
        this.pageNumber = this.swofm.pageNumber.value;
        this.rows = this.swofm.pageSize.value;  
        this.IsRedirect=true;
        this.OnSubmitWorkOrderSearch(this.WorkOrderSearchForm.value);
      }
      else
      {
      this.loadDirectComponentJobLink(0);
      }
      this.isMultiSelectDisable = true;
    }
    else {      
      this.loadUserFleetData();      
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
  get datfm() { return this.defectAttachmentfrm.controls };
  get jatfm() { return this.jobAttachmentfrm.controls };
  get cdfm() { return this.CalendarDirectForm.controls };
  get cmtpfm() { return this.CalendarMtoPForm.controls };
  get cWOfm() { return this.CalendarWOForm.controls };
  get cPOfm() { return this.CalendarPostponeForm.controls };
  get dfm() { return this.defectForm.controls };
  get dpfm() { return this.defectPostponeForm.controls };
  
  getMaintenanceName() {
    // this.MaintenanceName =  numSelected.map(x=>x.maintenance?.jobName).join(',');
    this.dataJobPlanSource = this.selection;


    // console.log(this.dataJobPlanSource)
    // this.dataJobPlanSource.data = numSelected.map(x=>x.dataJobSource);
  }


  //#region  Calander View

  // dayClicked({ date, events }: { date: Date; events: CalendarEvent[] }): void {
  //   if (isSameMonth(date, this.viewDate)) {
  //     //     this.ClickDate =  moment(new Date(date)).format("DD-MMM-YYYY");
  //     // this.VesselId = this.sfm.vesselId.value;
  //     // this.shipmasterService.GetDueCount(this.ClickDate,this.VesselId)
  //     // .subscribe((response) => {
  //     //   response.data.forEach(element => {
  //     //     this.viewDate = response.data.total;
  //     //this.DueCounts = this.setDue(element.nextScheduleDate,element.estScheduleDate,element.alternateFrequency,element.frequency).length;
  //     // alert(this.DueCounts)
  //     //  this.viewDate = date;
  //     //  })
  //     // })
  //     // if (
  //     //   (isSameDay(this.viewDate, date) && this.activeDayIsOpen === true) ||
  //     //   events.length === 0
  //     // ) {
  //     //   this.activeDayIsOpen = false;
  //     // } else {
  //     //   this.activeDayIsOpen = true;
  //     // }
  //     this.viewDate = date;
  //     this.viewDate1=date;
  //   }
  // }


  // handleEvent(action: string, event: CalendarEvent): void {
  //   this.modalData = { event, action };
  //   this.sfm.selectDueDate.setValue(moment(new Date(this.modalData.event.start)).format("DD-MMM-YYYY"));
  //   this.shipmasterService.GetmaintenanceDirectCalender(this.searchForm.value)
  //     .subscribe((response) => {
  //       this.dataDirectJobSourceCalender = response.data;
  //     });
  // }
  // handleEventMtoP(action: string, event: CalendarEvent) {
  //   this.modalData = { event, action };
  //   this.sfm.selectDueDate.setValue(moment(new Date(this.modalData.event.start)).format("DD-MMM-YYYY"));
  //   this.shipmasterService.GetmaintenanceForecastCalender(this.searchForm.value)
  //     .subscribe((response) => {
  //       this.dataMtoPCalender = response.data;
  //     });
  // }
  // handleEventWO(action: string, event: CalendarEvent) {
  //   this.modalData = { event, action };
  //   this.sfm.selectDueDate.setValue(moment(new Date(this.modalData.event.start)).format("DD-MMM-YYYY"));
  //   this.shipmasterService.GetWorkOrderListCalender(this.searchForm.value)
  //     .subscribe((response) => {
  //       this.dataWOrderCalender = response.data;
  //     });
  // }


  // deleteEvent(eventToDelete: CalendarEvent) {
  //   this.events = this.events.filter((event) => event !== eventToDelete);
  // }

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
    if (this.Due == true && this.OverDue == true) {
      this.sdpfm.dateType.setValue('OverDue');
    }
    if (this.Due == true && this.OverDue == false) {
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
    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.sdpfm.vesselDirect.setValue(environment.vesselId);
    }
    if (localStorage.getItem('searchVessel')) {
      this.sdpfm.vesselDirect.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.sdpfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.sdpfm.vesselDirect.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.sdpfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    // if (localStorage.getItem('searchFleet')) {

    //   this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    //   this.FleetId = localStorage.getItem('searchFleet');
    // }



    this.sdpfm.pageNumber.setValue(this.currentPage);
    this.sdpfm.pageSize.setValue(this.rowsDirectSearch);

    this.sdpfm.componentIds.setValue(this.selectDirectComponent.join(','));
    this.sdpfm.responsibilityDirect.setValue(this.selectResponsibilityDirect.join(','));
    this.sdpfm.groupDirect.setValue(this.selectGroupDirect.join(','));
    this.shipmasterService.DirectCompleteSearch(this.MaintenanceDirectSearchForm.value)
      .subscribe((response) => {
        this.SearchPagination = 'Yes';
        this.CalendarPagination = 'No';
        this.SimplePagination = 'No';
        this.SimplePaginationByCard = 'No';
        this.dataDirectJobSource = response.data;
        this.directPageTotalSearch = response.total.total;

        this.AnalysisTotal = response.total.total;
        this.AnalysisOverDue = response.total.overdue;
        this.AnalysisDue = response.total.criticalDue;
        this.AnalysisCriOverDue = response.total.criticalOverdue;
        this.AnalysisCriDue = response.total.due;
        this.OverduePercentage = this.getPercent(this.AnalysisTotal, this.AnalysisOverDue);
        this.DuePercentage = this.getPercent(this.AnalysisTotal, this.AnalysisDue);
        this.CritJobsOverdue = this.getPercent(this.AnalysisTotal, this.AnalysisCriOverDue);
        this.CritJobsDue = this.getPercent(this.AnalysisTotal, this.AnalysisCriDue);
      })
  }

  ResetDirectSearch() {
    this.SearchPagination == 'No';
    this.CalendarPagination == 'No';
    this.SimplePagination = 'Yes';
    this.SimplePaginationByCard = 'No';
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
    this.sdpfm.jobGroupId.setValue('');
    this.sdpfm.jobStatus.setValue('');
    this.sdpfm.frequencyType.setValue('');
    this.sdpfm.priorityId.setValue('');
    this.sdpfm.fromDate.setValue('');
    this.sdpfm.toDate.setValue('');
    this.sdpfm.filterType.setValue(8);
    this.DirectComponentCritical = false;
    this.DirectMaintenanceCritical = false;
    this.sdpfm.componentCritical.setValue(false);
    this.sdpfm.maintenanceCritical.setValue(false);
    this.sdpfm.priorityId.setValue('');
    this.DirectDueinMonth = null;


    if (localStorage.getItem('searchVessel')) {
      // this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
      // const merge1 = this.selectedVessel.flat(1);
      // this.selectedVessel = merge1;
      // this.isMultiSelectDisable = true;
    }
    else {
      this.sdpfm.vesselIds.setValue([]);
      this.selectDirectVessel = [];
      this.selectDirectVessel.length = 0;
    }
    this.loadDirectComponentJobLink(0);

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
    // if(localStorage.getItem('searchVessel')){
    //   this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
    //    }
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
      //this.loadDirectComponentJobLink(0);
      // this.loadDirectComponentJobLink(0);
      this.loadUserFleetData();
      // if(localStorage.getItem('searchVessel')){
      //   this.MaintenanceDirectSearchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
      //    }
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
      //this.loadComponentJobLink(0);
      // this.loadUserFleetData();
      // this.loadComponentJobLink(this.flagMtoPlan)
      // this.loadVessels();
      // this.loadResponsibility();
      // this.loadJobGroup();
      // this.loadComponents();
      // this.loadComponentJobLink(0);
      this.ResetSearch();
      // if(localStorage.getItem('searchVessel')){
      //   this.MaintenanceDirectSearchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
      //    }
    }
    else if (tab == 'tab3') {
      $('#tab3c').tab('show');
      this.selectionDir = [];
      this.selection = [];
      this.selectionPostpone = [];
      this.getJobJSAData();
      // this.loadVessels();
      // this.loadResponsibility();
      // this.loadJobGroup();
      // this.loadComponents();
      //this.loadWorkOrder(0);
      this.loadResponsibility();
      this.loadJobGroup();
      this.loadComponents();
      // this.loadWorkOrder(0);
      this.ResetWorkorderSearch();
      // if(localStorage.getItem('searchVessel')){
      //   this.MaintenanceDirectSearchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
      //    }
    }
    else if (tab == 'tab4') {
      this.selectionDir = [];
      this.selection = [];
      this.selectionPostpone = [];
      this.fillattachmenttype();
      // this.loadVessels();
      // this.loadResponsibility();
      // this.loadJobGroup();
      // this.loadComponents();
      //this.loadJobPostpone(0);
      this.ResetPostponeSearch();
      this.loadJobPostpone(0);
      this.loadUser();
      // if(localStorage.getItem('searchVessel')){
      //   this.MaintenanceDirectSearchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
      //    }
    }
    else if(tab == 'tab5'){
      this.selectionDefect = [];
      this.loadReasonMasterofDefect();
      this.loadUsers();
      this.loadDefectData(0);
    }
    else if(tab == 'tab6'){
      this.selectionDefectPostpone = [];
      this.loadDefectPostpone(0);
this.loadDefectAttachment(0);
this.fillattachmenttype();
this.loadUser();
    }

  }

  RemoveDateInput() {
    if ($('#OverDues').is(':checked')) {
      this.OverDue = true;
    }
    else {
      this.OverDue = false;
    }
    // if($('#InNext').is(':checked')){
    //   $("#InNext").attr("checked", false);
    //   this.InNext = false;
    // }
    // this.ShowDate = false;
    // this.InNext = false;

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
    this.InNext = false;
    // this.OverDue = false;
    $("#InNext").attr("checked", false);
    // $("#OverDues").attr("checked", false);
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
    this.PaginationMtoPTile = 'No';
    this.CalendarPaginationMtoP == 'No'
    this.SearchPaginationMtoP = 'No';
    this.MtPCalPageTotal = 0;
    // this.MaintenanceToPlanSearchForm.reset();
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
    this.ssfm.filterType.setValue(9);
    this.ssfm.jobTypeId.setValue('');
    this.ssfm.jobGroupId.setValue('');
    this.ssfm.jobStatus.setValue('');
    this.ssfm.dateTypeInput.setValue(0);
    this.ssfm.dateType.setValue(0);
    this.ssfm.frequencyType.setValue('');
    this.ssfm.priorityId.setValue('');

    this.ssfm.responsibilityIds.setValue([]);
    this.ssfm.componentMTIds.setValue([]);
    this.ssfm.fromDate.setValue('');
    this.ssfm.toDate.setValue('');
    this.CompCritical = false;
    this.MainCritical = false;
    this.ssfm.componentCritical.setValue(false);
    this.ssfm.maintenanceCritical.setValue(false);
    this.DueinMonth = null;

    if (localStorage.getItem('searchVessel')) {
      // this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
      // const merge1 = this.selectedVessel.flat(1);
      // this.selectedVessel = merge1;
      // this.isMultiSelectDisable = true;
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
    if (this.Due == true && this.OverDue == false) {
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
    // this.ssfm.vesselPlan.setValue(this.selectVessel.join(','));
    this.ssfm.componentMTIds.setValue(selCom.join(','));
    this.ssfm.pageNumber.setValue(this.pageNumber);
    this.ssfm.pageSize.setValue(this.rowsMtoPlanSearch);
    this.ssfm.responsibilityPlan.setValue(this.selectResponsibilityPlan.join(','));
    this.ssfm.groupPlan.setValue(this.selectGroupPlan.join(','));
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    // if(this.ssfm.filterType.value=="8"){
    this.shipmasterService.sideNavSearch(this.MaintenanceToPlanSearchForm.value)
      .subscribe((response) => {
        this.SearchPaginationMtoP = 'Yes';
        this.CalendarPaginationMtoP = 'No';
        this.PaginationMtoP = 'No';
        this.PaginationMtoPTile = 'No';
        this.dataJobSource = response.data;
        this.mToPlanSearchPageTotal = response.total.total;

        this.AnalysisTotalMtoP = response.total.total;
        this.AnalysisOverDueMtoP = response.total.overdue;
        this.AnalysisDueMtoP = response.total.due;
        this.AnalysisCriOverDueMtoP = response.total.criticalOverdue;
        this.AnalysisCriDueMtoP = response.total.criticalDue;
        this.OverduePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisOverDueMtoP);
        this.DuePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisDueMtoP);
        this.CritOverduePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisCriOverDueMtoP);
        this.CritDuePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisCriDueMtoP);


      })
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
       
    if( this.IsRedirect!=true)
    this.swofm.responsibilityWorkOrder.setValue(this.selectResponsibilityWorkOrder.join(','));
  
    this.swofm.groupWorkOrder.setValue(this.selectGroupWorkOrder.join(','));

    this.swofm.pageNumber.setValue(this.currentPage);
    this.swofm.pageSize.setValue(this.pageWorkSize);

    localStorage.setItem('searchWorkOrder', JSON.stringify(this.WorkOrderSearchForm.getRawValue()));
    this.shipmasterService.WorkOrderCompleteSearch(this.WorkOrderSearchForm.value)
      .subscribe((response) => {
        this.SearchPaginationSearchWO = 'Yes';
        this.SearchPaginationWO = 'No';
        this.CalendarPaginationWO = 'No';
        this.dataWorkOrder = response.data;
        this.workOrderPageTotalSearch = response.total;
      })
  }

  ResetWorkorderSearch() {
    //this.WorkOrderSearchForm.reset();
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
    // this.swofm.jobStatus.setValue('');
    this.swofm.dateType.setValue(0);
    this.swofm.frequencyType.setValue('');
    this.swofm.fromDate.setValue('');
    this.swofm.toDate.setValue('');
    this.swofm.responsibilityIds.setValue([]);
    this.swofm.componentWs.setValue([]);
    this.swofm.priorityId.setValue('');
    this.WorkOrderComponentCritical = false;
    this.WorkOrderMaintenanceCritical = false;
    this.swofm.componentCritical.setValue(false);
    this.swofm.maintenanceCritical.setValue(false);
    this.DirectDueinMonth = null;

    if (localStorage.getItem('searchVessel')) {
      // this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
      // const merge1 = this.selectedVessel.flat(1);
      // this.selectedVessel = merge1;
      // this.isMultiSelectDisable = true;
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
      // alert('Un Checked')
    }
    if (this.DryDockToggle == false) {
      this.spofm.dryDock.setValue('');
      // alert('Un Checked')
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
    // if (localStorage.getItem('searchVessel')) {
    //   this.spofm.vesselPO.setValue(localStorage.getItem('searchVessel') as string);
    //   // this.VesselId = localStorage.getItem('searchVessel');
    // }
    // else{
    //   this.spofm.vesselPO.setValue(this.selectPostponeVessel.join(','));
    // }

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

    // this.spofm.vesselPO.setValue(this.selectPostponeVessel.join(','));
    this.spofm.poComponentIds.setValue(this.selectPostponeComponent.join(','));
    this.spofm.responsibilityPostpone.setValue(this.selectResponsibilityPostpone.join(','));
    this.spofm.groupPostpone.setValue(this.selectGroupPostpone.join(','));
    this.spofm.pageNumber.setValue(this.currentPage);
    this.spofm.pageSize.setValue(this.pagePostSize);
    // const fmdata = new FormData();
    //   fmdata.append('data', JSON.stringify(formValues));
    this.shipmasterService.PostponeSearch(this.PostponeJobSearchForm.value)
      .subscribe((response) => {
        this.SearchPaginationPO = 'Yes';
        this.CalendarPaginationPO = 'No';
        this.PaginationPO = 'No';
        this.postponeDataSource = response.data;
        this.postponePageTotalSearch = response.total;
      })
  }

  ResetPostponeSearch() {
    //this.PostponeJobSearchForm.reset();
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
    this.spofm.filterType.setValue(9);
    this.spofm.dateType.setValue(0);
    this.spofm.dateTypeInput.setValue(0);
    this.selectPostponeComponent.length = 0;
    this.spofm.jobTypeId.setValue('');
    this.spofm.jobGroupId.setValue('');
    this.spofm.jobStatus.setValue('');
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
    this.spofm.componentCritical.setValue(false);
    this.spofm.maintenanceCritical.setValue(false);
    this.postponeDueinMonth = null;

    if (localStorage.getItem('searchVessel')) {
      // this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
      // const merge1 = this.selectedVessel.flat(1);
      // this.selectedVessel = merge1;
      // this.isMultiSelectDisable = true;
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
  loadReasonMasterofDefect() {
    this.typemasterService.getReasonForcastMasters(0)
      .subscribe((response) => {
        if (response.status) {
          this.defectReasons = response.data.filter(x => x.reasonType == 'Defect');
        } else {
          this.defectReasons = [];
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
        } else {
          this.users = [];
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
    // this.loadComponentJobLink(0);
    this.loadDirectComponentJobLink(0);
    // this.loadJobPostpone(0);
    // this.loadWorkOrder(0);
    // this.onSubmit(this.searchForm)
    //this.pageChanged(this.pageEvent);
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

          // if (localStorage.getItem('searchVessel')) {
          //   this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
          //   const merge1 = this.selectedVessel.flat(1);
          //   this.selectedVessel = merge1;
          //   this.isMultiSelectDisable = true;


          // }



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
    this.pmsGroupService.GetComponent(0)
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
  }
  clearSearchInputMtoPlan() {
    this.sfm.keyword.setValue('');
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

      // $("#tblJobPlan tr").each(function () {
      //   alert($(this).find("label:first").attr('id'))
      //   var shipComponentJobLinkId = $(this).find("label:first").attr('id');
      //   var prevRes = $('#PrevRes'+shipComponentJobLinkId).html();       
      //   $("#responsibilities"+shipComponentJobLinkId).val(prevRes);
      // })  
    }
    else
      this.swal.error('Please select maintenance to plan.')
  }

  openModalPostpone() {
    if (this.selection.length > 0) {
      $("#openModalPostpone").modal('show');
      this.dataJobPlanSource = this.selection;
    }
    else
      this.swal.error('Please select maintenance to postpone.')
  }

  OnTypeChange(Id, jobForcastId) {
    if ($('#frequency' + Id).val() == 'Frequency' || $('#frequency' + Id).val() == 'Dry Dock') {
      $('#postponeDate' + Id).attr("hidden", true)
      $('#postponeFreq' + Id).removeAttr("hidden")
    }
    else {
      $('#postponeDate' + Id).removeAttr("hidden")
      $('#postponeFreq' + Id).attr("hidden", true)
    }
    // if ($('#frequency' + Id).val() == 'Dry Dock') {
    //   $('#postponeDate' + Id).attr("hidden", true)
    //   $('#postponeFreq' + Id).removeAttr("hidden")
    // }
    // else {
    //   $('#postponeDate' + Id).removeAttr("hidden")
    //   $('#postponeFreq' + Id).attr("hidden", true)
    // }

    var pNo = 0;
    var frequency = $('#fType' + Id).html();
    var type = $('#frequency' + Id).val();

    if ($('#pNo' + Id).html() == '1st')
      pNo = 1;
    else if ($('#pNo' + Id).html() == '2nd')
      pNo = 2;
    this.shipmasterService.GetEstimatedDate(jobForcastId, frequency, pNo, type)
      .subscribe((response) => {
        $('#estimation' + Id).text('Max limit: ' + response["data"]);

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
      //this.getMaintenanceName();
    }
    else
      this.swal.error('Please select maintenance to complete directly.')
  }
  closeModalpostpone() {
    this.JobPlanForm.reset();
    this.jpfm.maintenancePlanningId.setValue(0);
    this.jpfm.responsibilityId.setValue(0);
    this.jpfm.shipComponentJobLinkId.setValue(0);
    this.jpfm.shipMaintenanceId.setValue(0);
    $("#openModalPostpone").modal('hide');
    this.selection = [];
  }

  closeModalDirect() {
    this.JobPlanForm.reset();
    this.jpfm.maintenancePlanningId.setValue(0);
    this.jpfm.responsibilityId.setValue(0);
    this.jpfm.shipComponentJobLinkId.setValue(0);
    this.jpfm.shipMaintenanceId.setValue(0);
    $("#openModalDirect").modal('hide');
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
        this.shipmasterService.submitCancelJob(formData)
          .subscribe((response) => {
            if (response.message) {
              this.swal.success('Maintenance cancelled successefully.')
              // this.closeCancelModal();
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
    this.jpfm.shipMaintenanceId.setValue(0);
    $("#openModalPlan").modal('hide');
    this.selection = [];
  }

  openModal(id) {
    $("#openModal").modal('show');
    this.jobForCastId = id;
    this.loadComponentJobLinkById(id);
  }
  CloseopenModal() {
    $("#openModal").modal('hide');
  }

  openModalDefectPostponeDetail(id){
    $("#openModalDefectPostponeDetail").modal('show');
    this.getDefectPostponeDetail(id);
  }
  CloseopenModalDefectPostponeDetail() {
    $("#openModalDefectPostponeDetail").modal('hide');
  }
  getDefectPostponeDetail(id){
    this.shipmasterService.GetDefectPostponeDetailById(id)
    .subscribe((response) => {
      if (response.status) {
        this.DefectPostponeDetail=response.data;
      }
      else {
        
      }
    });
  }
  openModalJobPostponeDetail(id){
    $("#openModalJobPostponeDetail").modal('show');
    this.getJobPostponeDetail(id);
  }
  CloseModalJobPostponeDetail() {
    $("#openModalJobPostponeDetail").modal('hide');
  }
  getJobPostponeDetail(id){
    this.shipmasterService.GetJobPostponeDetailById(id)
    .subscribe((response) => {
      if (response.status) {
        this.JobPostponeDetail=response.data;
      }
      else {
        
      }
    });
  }
  loadComponentJobLinkById(ShipComponentJobLinkId) {
    this.shipmasterService.GetmaintenanceForecastById(ShipComponentJobLinkId)
      .subscribe((response) => {
        if (response.status) {
          this.MaintenanceForecast = response.data;

          this.JobCritical = response.data?.isCritical;
          this.CriticalToggle = response.data?.isCritical;

          // if (response.data.safetyProcedure != null && response.data.safetyProcedure != '') {

          //   var SafetyProcedure = response.data.safetyProcedure.split(',');
          //   this.SafetyProcedureData = this.ProcedureData.filter(x => SafetyProcedure.includes(x.procedureId.toString())).map(x => x.description).join(',').replace(/\//g, ' ').split('*');
          this.SafetyProcedureData = response.data?.safetyProcedure.replace(/\//g, ' ').split('*');
          // }

          // if (response.data.operationalProcedure != null && response.data.operationalProcedure != '') {
          //   var OpProcedure = response.data.operationalProcedure.split(',');
          // this.OperationalProcedureData = this.ProcedureData.filter(x => OpProcedure.includes(x.procedureId.toString())).map(x => x.description).join(',').replace(/\//g, ' ').split('*');

          this.OperationalProcedureData = response.data?.operationalProcedure.replace(/\//g, ' ').split('*');

          // }

          // if (response.data.documentReference != null && response.data.documentReference != '') {
          //   var DocReference = response.data.documentReference.split(',');
          //   this.ProcedureReferenceData = this.ReferenceData.filter(x => DocReference.includes(x.referenceId.toString())).map(x => x.description).join(',').replace(/\//g, ' ').split('*');
          this.ProcedureReferenceData = response.data?.procedureReference.replace(/\//g, ' ').split('*');
          // }
          // if (response.data.procedureReference != null && response.data.procedureReference != '') {
          //   var ProReference = response.data.procedureReference.split(',');
          //   this.DocumentReferenceData = this.ReferenceData.filter(x => ProReference.includes(x.referenceId.toString())).map(x => x.description).join(',').replace(/\//g, ' ').split('*');
          this.DocumentReferenceData = response.data?.scheduleReference.replace(/\//g, ' ').split('*');


          // }

          // console.log( this.SafetyProcedureData )
          // 
        }
        else {
          this.MaintenanceForecast = null;
        }
      })
  }

  loadMtoPbyTiles(status: number, type) {
    this.MtoPtilesType = type;
    this.nowDate = new Date();
    this.date = new Date();
    (document.getElementById('calenderMtoP') as HTMLElement).classList.remove("show");
    this.nowDate.setMonth(this.nowDate.getMonth() + 1);
    //this.NextMonthformattedDate=this.nowDate.toISOString().slice(0,10);    
    // this.sfm.pageNumber.setValue(this.pageNumber);
    // this.sfm.pageSize.setValue(this.rows);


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
    this.sfm.pageNumber.setValue(this.pageNumberMtoPTiles);
    this.sfm.pageSize.setValue(this.rowsMtoPTiles);
    this.sfm.jobType.setValue(this.MtoPtilesType);
    this.shipmasterService.GetmaintenanceForecastByTiles(this.searchForm.value)
      .subscribe((response) => {
        if (response.status == true) {
          this.flagMtoPlan = status;
          this.SearchPaginationMtoP = 'No';
          this.PaginationMtoP = 'No';
          this.PaginationMtoPTile = 'Yes';
          this.CalendarPaginationMtoP = 'No';
          this.dataJobSource = response.data;
          this.mToPlanPageTotalTiles = response.total.total;

          this.AnalysisTotalMtoP = response.total.total;
        }
        else {
          this.flagMtoPlan = 0;
          this.SearchPaginationMtoP = 'No';
          this.PaginationMtoP = 'No';
          this.PaginationMtoPTile = 'Yes';
          this.CalendarPaginationMtoP = 'No';
          this.dataJobSource = [];
          this.mToPlanPageTotalTiles = 0;
        }
        //  if (response.status == true) {
        //   this.ngxUiLoaderService.start();
        //   this.flagDirect = status;
        //   this.SimplePaginationByCard = 'Yes';
        //   this.SearchPagination = 'No';
        //   this.CalendarPagination = 'No';
        //   this.SimplePagination = 'No';
        //   this.dataDirectJobSource = response.data;
        //   this.directCardPageTotal = response.total.total;
        //   this.ngxUiLoaderService.stop();
        // }
        // else{
        //   this.flagDirect = 0;
        //   this.SimplePaginationByCard = 'Yes';
        //   this.SearchPagination = 'No';
        //   this.CalendarPagination = 'No';
        //   this.SimplePagination = 'No';
        //   this.dataDirectJobSource =[];
        //   this.directCardPageTotal = 0;
        // }


      },
        (error) => {
          console.log(error);
        })
  }
  //  maintenance.isCritical
  loadComponentJobLink(status: number) {
    this.nowDate = new Date();
    this.date = new Date();
    this.ngxUiLoaderService.start();
    (document.getElementById('calenderMtoP') as HTMLElement).classList.remove("show");
    this.nowDate.setMonth(this.nowDate.getMonth() + 1);
    //this.NextMonthformattedDate=this.nowDate.toISOString().slice(0,10);    
    // this.sfm.pageNumber.setValue(this.pageNumber);
    // this.sfm.pageSize.setValue(this.rows);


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
    this.shipmasterService.GetmaintenanceForecast(this.searchForm.value)
      .subscribe((response) => {
        this.flagMtoPlan = status;
        this.SearchPaginationMtoP = 'No';
        this.PaginationMtoP = 'Yes';
        this.PaginationMtoPTile = 'No';
        this.CalendarPaginationMtoP = 'No';
        this.dataJobSource = response.data;
        this.mToPlanPageTotal = response.total.total;

        this.AnalysisTotalMtoP = response.total.total;
        this.AnalysisOverDueMtoP = response.total.overdue;
        this.AnalysisDueMtoP = response.total.due;
        this.AnalysisCriOverDueMtoP = response.total.criticalOverdue;
        this.AnalysisCriDueMtoP = response.total.criticalDue;
        this.OverduePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisOverDueMtoP);
        this.DuePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisDueMtoP);
        this.CritOverduePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisCriOverDueMtoP);
        this.CritDuePercentageMtoP = this.getPercent(this.AnalysisTotalMtoP, this.AnalysisCriDueMtoP);
        this.ngxUiLoaderService.stop();
      },
        (error) => {
          console.log(error);
        })
  }
  //Set Ship
  // setShip(shipid) {
  //   this.VesselId = shipid;
  //   // this.loadDirectComponentJobLink(0);
  //   // this.loadComponentJobLink(0);
  //   // this.loadWorkOrder(0);
  //   // this.loadJobPostpone(0);
  //   //  this.tabSelect('tab1');
  //   //  this.tabSelect('tab2');
  //   //  this.tabSelect('tab3');
  //   //  this.tabSelect('tab4');
  //   this.currentPage = 0;
  //   if (this.activeTab == 'tab1') {
  //     this.loadResponsibility();
  //     this.loadJobGroup();
  //     this.loadComponents();
  //     this.loadDirectComponentJobLink(0);
  //   }
  //   else if (this.activeTab == 'tab2') {
  //     this.loadResponsibility();
  //     this.loadJobGroup();
  //     this.loadComponents();
  //     this.loadComponentJobLink(0);
  //     // this.loadMtoPlanDataCalender();
  //   }
  //   else if (this.activeTab == 'tab3') {
  //     this.loadResponsibility();
  //     this.loadJobGroup();
  //     this.loadComponents();
  //     this.loadWorkOrder(0);
  //     // this.loadWorkOrderCalender();
  //   }
  //   else {
  //     this.loadJobPostpone(0);
  //   }
  // }
  overDueCartClickDirect(status: number, type) {


    this.directTilesType = type;
    (document.getElementById('calenderDirect') as HTMLElement).classList.remove("show");
    if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {

      this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.isDirectSearch = false;
    this.nowDate = new Date();
    this.date = new Date();
    this.nowDate.setMonth(this.nowDate.getMonth() + 1);
    this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.sfm.excel.setValue('False');
    this.sfm.pageNumber.setValue(this.currentCardPage);
    this.sfm.pageSize.setValue(this.rowsDirectCard);
    this.sfm.jobType.setValue(this.directTilesType);
    this.shipmasterService.GetmaintenanceDirectCompleteCard(this.searchForm.value)
      .subscribe((response) => {
        if (response.status == true) {
          this.ngxUiLoaderService.start();
          this.flagDirect = status;
          this.SimplePaginationByCard = 'Yes';
          this.SearchPagination = 'No';
          this.CalendarPagination = 'No';
          this.SimplePagination = 'No';
          this.dataDirectJobSource = response.data;
          this.directCardPageTotal = response.total.total;
          this.ngxUiLoaderService.stop();
        }
        else {
          this.flagDirect = 0;
          this.SimplePaginationByCard = 'Yes';
          this.SearchPagination = 'No';
          this.CalendarPagination = 'No';
          this.SimplePagination = 'No';
          this.dataDirectJobSource = [];
          this.directCardPageTotal = 0;
        }
      },
        (error) => {
          console.log(error);
        })
  }
  //  maintenance.isCritical
  loadDirectComponentJobLink(status: number) {
    this.ngxUiLoaderService.start();
    (document.getElementById('calenderDirect') as HTMLElement).classList.remove("show");
    if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {

      this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.isDirectSearch = false;
    this.nowDate = new Date();
    this.date = new Date();
    this.nowDate.setMonth(this.nowDate.getMonth() + 1);

    // this.NextMonthformattedDate=this.nowDate.toISOString().slice(0,10);
    // this.sfm.pageNumber.setValue(this.currentPage);
    // this.sfm.pageSize.setValue(this.pageDirectSize);

    this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.sfm.excel.setValue('False');
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rowsDirect);

    this.shipmasterService.GetmaintenanceDirectComplete(this.searchForm.value)
      .subscribe((response) => {
        if (response.status == true) {
          this.flagDirect = status;
          this.SimplePagination = 'Yes';
          this.SearchPagination = 'No';
          this.CalendarPagination = 'No';
          this.SimplePaginationByCard = 'No';
          this.dataDirectJobSource = response.data;
          this.directPageTotal = response.total.total;

          this.AnalysisTotal = response.total.total;
          this.AnalysisOverDue = response.total.overdue;
          this.AnalysisDue = response.total.due;
          this.AnalysisCriOverDue = response.total.criticalOverdue;
          this.AnalysisCriDue = response.total.criticalDue;
          this.OverduePercentage = this.getPercent(this.AnalysisTotal, this.AnalysisOverDue);
          this.DuePercentage = this.getPercent(this.AnalysisTotal, this.AnalysisDue);
          this.CritJobsOverdue = this.getPercent(this.AnalysisTotal, this.AnalysisCriOverDue);
          this.CritJobsDue = this.getPercent(this.AnalysisTotal, this.AnalysisCriDue);

        }
        else {
          this.dataDirectJobSource = [];
          this.directPageTotal = 0;
        }
        this.ngxUiLoaderService.stop();
      },
        (error) => {
          console.log(error);
        })
  }
  // FilterDirectByCalendarByDate(date,type){
  //     this.cdfm.type.setValue(type);
  //   if (localStorage.getItem('searchVessel')) {
  //     this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
  //     this.VesselId = localStorage.getItem('searchVessel');
  //   }
  //   if (localStorage.getItem('searchFleet')) {
  //     this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
  //     this.FleetId = localStorage.getItem('searchFleet');
  //   }
  //   this.cdfm.selectedDate.setValue(moment(new Date(date)).format("DD-MMM-YYYY"));
  //   this.cdfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
  //   this.cdfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
  //   this.isDirectSearch = false;
  //   this.cdfm.pageNumber.setValue(this.currentCalenPage);
  //   this.cdfm.pageSize.setValue(this.rowsDirectCal);
  //   this.shipmasterService.GetmaintenanceDirectByCalender(this.CalendarDirectForm.value)
  //   .subscribe((response) => {
  //     if (response.status == true) {
  //       this.SearchPagination = 'No';
  //       this.CalendarPagination = 'Yes';
  //       this.dataDirectJobSource = response.data;
  //       this.directPageCalenTotal = response.total;
  //     }
  //   },
  //     (error) => {
  //       console.log(error);
  //     })
  // }
  //   if(this.viewDate.getMonth()+1<new Date().getMonth()+1){
  // this.swal.info('Please select current or next month');
  // return;
  FilterDirectByCalendar(date, type) {
    if (new Date(date) < new Date(moment(new Date()).startOf('day').toString()) && (new Date(date).getMonth() + 1 <= new Date().getMonth() + 1) && (new Date().getMonth() + 1 >= this.viewDate.getMonth() + 1)) {
      this.swal.info('You cannot select date less than  current date. Please select valid date.')
      this.SearchPagination = 'No';
      this.CalendarPagination = 'Yes';
      this.SimplePagination = 'No';
      this.SimplePaginationByCard = 'No';
      this.dataDirectJobSource = [];
      this.directPageCalenTotal = 0;

    }
    else if ((new Date(date).getMonth() + 1 != this.viewDate.getMonth() + 1)) {
      this.swal.info('Please select date from selected month.')
      this.SearchPagination = 'No';
      this.CalendarPagination = 'Yes';
      this.SimplePagination = 'No';
      this.SimplePaginationByCard = 'No';
      this.dataDirectJobSource = [];
      this.directPageCalenTotal = 0;
    }
    else {
      if (this.calenderFilterType != "") {
        this.CalType = this.calenderFilterType;
        this.calenderFilterType = "";
      }
      else
        this.CalType = type
      this.cdfm.type.setValue(this.CalType);
      if (localStorage.getItem('searchVessel')) {
        this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
        this.VesselId = localStorage.getItem('searchVessel');
      }
      if (localStorage.getItem('searchFleet')) {

        this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
        this.FleetId = localStorage.getItem('searchFleet');
      }
      this.cdfm.selectedDate.setValue(moment(new Date(date)).format("DD-MMM-YYYY"));
      this.cdfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.cdfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.isDirectSearch = false;
      this.cdfm.pageNumber.setValue(this.currentCalenPage);
      this.cdfm.pageSize.setValue(this.rowsDirectCal);
      this.shipmasterService.GetmaintenanceDirectByCalender(this.CalendarDirectForm.value)
        .subscribe((response) => {
          if (response.status == true) {
            this.SearchPagination = 'No';
            this.CalendarPagination = 'Yes';
            this.SimplePagination = 'No';
            this.SimplePaginationByCard = 'No';
            this.dataDirectJobSource = response.data;
            this.directPageCalenTotal = response.total.total;

            this.AnalysisTotal = response.total.total;
            this.AnalysisOverDue = response.total.overdue;
            this.AnalysisDue = response.total.criticalDue;
            this.AnalysisCriOverDue = response.total.criticalOverdue;
            this.AnalysisCriDue = response.total.due;
          }
          else {
            this.SearchPagination = 'No';
            this.CalendarPagination = 'Yes';
            this.SimplePagination = 'No';
            this.SimplePaginationByCard = 'No';
            this.dataDirectJobSource = [];
            this.directPageCalenTotal = 0;

            this.AnalysisTotal = 0;
            this.AnalysisOverDue = 0;
            this.AnalysisDue = 0;
            this.AnalysisCriOverDue = 0;
            this.AnalysisCriDue = 0;
          }
        },
          (error) => {
            console.log(error);
          })
    }

  }
  FilterMtoPByCalendar(date, type) {

    if (new Date(date) < new Date(moment(new Date()).startOf('day').toString()) && (new Date(date).getMonth() + 1 <= new Date().getMonth() + 1) && (new Date().getMonth() + 1 >= this.viewDate.getMonth() + 1)) {
      this.swal.info('You cannot select date less than  current date. Please select valid date.')
      this.SearchPaginationMtoP = 'No';
      this.CalendarPaginationMtoP = 'Yes';
      this.PaginationMtoP = 'No';
      this.PaginationMtoPTile = 'No';
      this.dataJobSource = [];
      this.MtPCalPageTotal = 0;

    }
    else if ((new Date(date).getMonth() + 1 != this.viewDate.getMonth() + 1)) {
      this.ngxUiLoaderService.start();
      this.swal.info('Please select date from selected month.')
      this.SearchPaginationMtoP = 'No';
      this.CalendarPaginationMtoP = 'Yes';
      this.PaginationMtoP = 'No';
      this.PaginationMtoPTile = 'No';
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
      this.shipmasterService.GetMtoPByCalender(this.CalendarMtoPForm.value)
        .subscribe((response) => {
          if (response.status == true) {
            this.SearchPaginationMtoP = 'No';
            this.CalendarPaginationMtoP = 'Yes';
            this.PaginationMtoP = 'No';
            this.PaginationMtoPTile = 'No';
            this.dataJobSource = response.data;
            this.MtPCalPageTotal = response.total;
          }
          else {
            this.SearchPaginationMtoP = 'No';
            this.CalendarPaginationMtoP = 'Yes';
            this.PaginationMtoP = 'No';
            this.PaginationMtoPTile = 'No';
            this.dataJobSource = [];
            this.MtPCalPageTotal = 0;
          }
        },
          (error) => {
            console.log(error);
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
      this.shipmasterService.GetWOByCalender(this.CalendarWOForm.value)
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
      if (localStorage.getItem('searchFleet')) {
        this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
        this.FleetId = localStorage.getItem('searchFleet');
      }
      this.cPOfm.selectedDate.setValue(moment(new Date(date)).format("DD-MMM-YYYY"));
      this.cPOfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.cPOfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.isDirectSearch = false;
      this.cPOfm.pageNumber.setValue(this.currentCalenPOPage);
      this.cPOfm.pageSize.setValue(this.rowsPOCal);
      this.shipmasterService.GetPostponeByCalender(this.CalendarPostponeForm.value)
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


  LoadDueCounts({ date, events }: { date: Date; events: CalendarEvent[] }) {


    if (isSameMonth(date, this.viewDate)) {
      if (this.targetLoc == 'Vessel') {
        this.sfm.vesselId.setValue(environment.vesselId);
      }
      else {
        this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      }
      this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.sfm.excel.setValue('False');
      this.sfm.pageNumber.setValue(this.currentPage);
      this.sfm.pageSize.setValue(this.pageDirectSize);
      this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfm.selectDueDate.setValue(moment(new Date(date)).format("DD-MMM-YYYY"));
      this.shipmasterService.GetmaintenanceDirectCalender(this.searchForm.value)
        .subscribe((response) => {
          this.dataDirectJobSourceCalender = response.data;
        });
    }
  }
  LoadMtoPCounts({ date, events }: { date: Date; events: CalendarEvent[] }) {
    if (isSameMonth(date, this.viewDate)) {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);

      if (this.targetLoc == 'Vessel') {
        this.sfm.vesselId.setValue(environment.vesselId);
      }
      else {
        this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      }
      this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.sfm.excel.setValue('False');
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.selectDueDate.setValue(moment(new Date(date)).format("DD-MMM-YYYY"));
      this.shipmasterService.GetmaintenanceForecastCalender(this.searchForm.value)
        .subscribe((response) => {
          this.dataMtoPCalender = response.data;
        });
    }
  }

  LoadWorkOrderCounts({ date, events }: { date: Date; events: CalendarEvent[] }) {
    if (isSameMonth(date, this.viewDate)) {
      this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.sfm.excel.setValue('False');
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.selectDueDate.setValue(moment(new Date(date)).format("DD-MMM-YYYY"));
      this.shipmasterService.GetWorkOrderListCalender(this.searchForm.value)
        .subscribe((response) => {
          this.dataWOrderCalender = response.data;
        });
    }
  }

  // loadMtoPlanDataCalender() {
  //   this.sfm.pageNumber.setValue(this.pageNumber);
  //   this.sfm.pageSize.setValue(this.rows);

  //   if (this.targetLoc == 'Vessel') {
  //     this.sfm.vesselId.setValue(environment.vesselId);
  //   }
  //   else {
  //     this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
  //   }
  //   this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
  //   this.sfm.excel.setValue('False');
  //   this.sfm.pageNumber.setValue(this.pageNumber);
  //   this.sfm.pageSize.setValue(this.rows);
  //   this.shipmasterService.GetmaintenanceForecastCalender(this.searchForm.value)
  //     .subscribe((response) => {
  //       this.events = [];
  //       if (response.data) {
  //         response.data.forEach(element => {
  //           this.events.push(
  //             {
  //               start: startOfDay(new Date(this.setDue(element.nextScheduleDate, element.estScheduleDate, element.alternateFrequency, element.frequency))),
  //               title: 'Due Job',
  //                color: colors.yellow,
  //               id: element.jobForcastId,
  //               badgeTotal:element.dueJobs,
  //               backgroundColor:colors.yellow,
  //               end: endOfDay(new Date(this.setDue(element.nextScheduleDate, element.estScheduleDate, element.alternateFrequency, element.frequency))),
  //             }
  //           );
  //           this.JobForecastId = response.data.jobForcastId;
  //         });
  //       }
  //       this.refresh.next();
  //     })
  // }

  // loadWorkOrderCalender() {
  //   this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
  //   this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
  //   this.sfm.pageNumber.setValue(this.pageNumber);
  //   this.sfm.pageSize.setValue(this.rows);
  //   this.shipmasterService.GetWorkOrderList(this.searchForm.value)
  //     .subscribe((response) => {
  //       this.events = [];
  //       if (response.data) {
  //         response.data.forEach(element => {
  //           this.events.push(
  //             {
  //               start: startOfDay(new Date(element.targetDate)),
  //               title: 'Target Date',         
  //               color: colors.yellow,
  //               backgroundColor:colors.red,
  //               id: element.jobForcastId,
  //               badgeTotal:element.dueJobs,
  //               end: endOfDay(new Date(element.targetDate)),
  //             }
  //           );
  //           this.JobForecastId = response.data.jobForcastId;
  //         });
  //       }
  //       this.refresh.next();
  //     })
  // }
  LoadDueCountsCalenderDirect() {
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
    // var today = new Date();
    this.shipmasterService.LoadDueCountsCalender(this.VesselId, today, this.FleetId)
      .subscribe((response) => {
        this.events = [];
        this.datasourceCala = response.data;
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
        // }

      });
    this.refresh.next();
  }

  LoadDueCountsCalenderMtoP() {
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
    // var today = new Date();
    this.shipmasterService.LoadDueCountsCalenderMtoP(this.VesselId, today, this.FleetId)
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
        // }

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
    // var today = new Date();
    this.shipmasterService.LoadDueCountsCalenderWO(this.VesselId, today, this.FleetId)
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
        // }

      });
    this.refresh.next();
  }
  LoadDueCountsCalenderPostpone() {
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
    // var today = new Date();
    this.shipmasterService.LoadDueCountsCalenderPostpone(this.VesselId, today, this.FleetId)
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
        // }

      });
    this.refresh.next();
  }

  // beforeMonthViewRender({
  //   body,
  // }: {
  //   body: CalendarMonthViewDay<EventGroupMeta>[];
  // }): void {
  //   // month view has a different UX from the week and day view so we only really need to group by the type
  //   body.forEach((cell) => {
  //     const groups: { [key: string]: CalendarEvent<EventGroupMeta>[] } = {};
  //     cell.events.forEach((event: CalendarEvent<EventGroupMeta>) => {
  //       if (event.meta) {
  //         groups[event.meta.type] = groups[event.meta.type] || [];
  //         groups[event.meta.type].push(event);
  //       }
  //     });
  //     cell['eventGroups'] = Object.entries(groups);
  //   });
  // }  

  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadDirectComponentJobLink(this.flagDirect);
  }
  applyFilterMtoPlan() {
    this.page = 1; this.pageNumber = 0;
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

  // onSubmit(form: any) {
  //   this.sfm.pageNumber.setValue(this.pageNumber);
  //   this.sfm.pageSize.setValue(this.rows);

  //   this.shipmasterService.GetmaintenanceForecast(this.searchForm.value)
  //     .subscribe((response) => {
  //       this.SearchPaginationMtoP = 'Yes';
  //       this.flagMtoPlan = status;
  //       this.dataJobSource = response.data;
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }

  JobPlanSubmit() {
    var flag;
    let jobPlanJson: any[] = [];
    $("#tblJobPlan tr").each(function () {
      var shipComponentJobLinkId = $(this).find("label:first").attr('id');
      var jobForcastId = $(this).find("b:first").html();
      var maintenanceId = $(this).find("span:first").html();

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
            shipMaintenanceId: maintenanceId,
            jobForecastId: jobForcastId,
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

      const formData = new FormData();
      formData.append('data', JSON.stringify(jobPlanJson));
      this.shipmasterService.JobPlanSubmit(formData).subscribe(data => {
        if (data.message) {
          this.swal.success('Job Planned Successfully.')
          this.selection = [];
          this.closeModalPlan();
          this.loadComponentJobLink(0);
          this.loadWorkOrder(0);
        }
      })
    }
  }

  JobPlanDirect() {
    var flag;
    let jobPlanJson: any[] = [];
    $("#tblDirectJobPlan tr").each(function () {
      var shipComponentJobLinkId = $(this).find("label:first").attr('id');
      var maintenanceId = $(this).find("span:first").html();
      var jobForcastId = $(this).find("b:first").html();
      if (shipComponentJobLinkId > 0) {

        if ($('#overDueRemarks' + shipComponentJobLinkId).val() != null && $('#overDueRemarks' + shipComponentJobLinkId).val() != undefined && $('#overDueRemarks' + shipComponentJobLinkId).val() == '') {
          flag = 'Remarks Missing';
          return;
        }

        if ($('#currentCounterReading' + shipComponentJobLinkId).val() != null && $('#currentCounterReading' + shipComponentJobLinkId).val() != undefined && $('#currentCounterReading' + shipComponentJobLinkId).val() == '') {
          flag = 'Counter Missing';
          return;
        }

        if ($('#completionDate' + shipComponentJobLinkId).val() == null || $('#completionDate' + shipComponentJobLinkId).val() == undefined || $('#completionDate' + shipComponentJobLinkId).val() == '') {
          flag = 'Date Missing';
          return;
        }
        else {
          jobPlanJson.push({
            shipMaintenanceId: maintenanceId,
            shipComponentJobLinkId: shipComponentJobLinkId,
            jobForecastId: jobForcastId,
            //  responsibilityId: $('#responsibilities' + shipComponentJobLinkId).val(),
            // targetDate: $('#nextScheduleDate' + shipComponentJobLinkId).val(),
            completionDate: $('#completionDate' + shipComponentJobLinkId).val(),
            CurrentCounterValue: $('#currentCounterReading' + shipComponentJobLinkId).val(),
            maintenanceCause: $('#maintenanceCause' + shipComponentJobLinkId).val(),
            // timeTaken:$('#timeTaken' + shipComponentJobLinkId).val(),
            completionRemarks: $('#completionRemarks' + shipComponentJobLinkId).val(),
            overDueRemarks: $('#overDueRemarks' + shipComponentJobLinkId).val(),
            maintenancePlanningId: 0,
            workOrderStatus: 'Completed'
          })
        }
      }
    })
    if (flag == 'Date Missing') {
      this.swal.error('Completion date is missing. Please select completion date.');
      flag = '';
    }
    else if (flag == 'Remarks Missing') {
      this.swal.error('Overdue remarks is missing. Please enter overdue remarks');
      flag = '';
    }
    else if (flag == 'Counter Missing') {
      this.swal.error('For counter based maintenances, counter reading is required. Please enter current counter reading.');
      flag = '';
    }
    else {
      const formData = new FormData();
      formData.append('data', JSON.stringify(jobPlanJson));
      this.shipmasterService.JobPlanDirectSubmit(formData).subscribe(data => {
        if (data.message) {
          this.swal.success('Direct Job Completed Successfully.')
          this.selectionDir = [];
          this.closeModalDirect();
          this.loadDirectComponentJobLink(0);
          // this.loadComponentJobLink(0);
          this.loadWorkOrder(0);
        }
      })
    }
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

  loadWorkOrder(status: number) {
    (document.getElementById('calenderWO') as HTMLElement).classList.remove("show");
    this.VesselId = localStorage.getItem('searchVessel');
    if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.sfm.pageNumber.setValue(this.pageNumberWO);
    this.sfm.pageSize.setValue(this.rowsWorkOrder);
    this.sfm.excel.setValue('No');
    this.shipmasterService.GetWorkOrderList(this.searchForm.value)
      .subscribe((response) => {
        this.flagWorkOrder = status;
        this.SearchPaginationWO = 'Yes';
        this.SearchPaginationSearchWO = 'No';
        this.CalendarPaginationWO = 'No';
        this.workOrderVessel = response.data?.shipComponentJobLink?.components?.vesselId;
        this.dataWorkOrder = response.data;
        this.workOrderPageTotal = response.total;
      },
        (error) => {
          console.log(error);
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
    let isSelect = event.componentId;
    if (isSelect) {
      this.selectDirectComponent.push(event.componentId);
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
      this.selectDirectComponent = event.map((x: { componentId: any; }) => x.componentId);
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
    let rindex = this.selectDirectComponent.findIndex(componentId => componentId == event.componentId);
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
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  onDirectComponentDeSelectAll(event: any) {
    this.selectDirectComponent.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  onWorkOrderComponentDeSelectAll(event: any) {
    this.selectWorkOrderComponent.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  onPostponeDeSelectAll(event: any) {
    this.selectPostponeComponent.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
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
    // this.selectedCountries.splice(0, this.selectedCountries.length);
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
    // this.selectedCountries.splice(0, this.selectedCountries.length);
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
    // this.selectedCountries.splice(0, this.selectedCountries.length);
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
    // this.selectedCountries.splice(0, this.selectedCountries.length);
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
    // this.selectedCountries.splice(0, this.selectedCountries.length);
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
    // this.selectedCountries.splice(0, this.selectedCountries.length);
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
    // this.selectedCountries.splice(0, this.selectedCountries.length);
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
    // this.selectedCountries.splice(0, this.selectedCountries.length);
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
      return next;
    }
    else
      return '';
  }
  checkDue(next, est, start, end) {

    if (start != null) {
      var dateBefore;
      var dateAfter

      if (next != null && est != null) {
        if (next > est) {
          dateBefore = moment(new Date(est)).add(-start, 'd');
          dateAfter = moment(new Date(est)).add(end, 'd');

          if (new Date(dateAfter) >= new Date() && new Date(dateBefore) <= new Date())
            return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          else if (new Date(dateAfter) < new Date()) return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));

          else return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));

        }
        else {

          dateBefore = moment(new Date(next)).add(-start, 'd');
          dateAfter = moment(new Date(next)).add(end, 'd');


          if (new Date(dateAfter) >= new Date() && new Date(dateBefore) <= new Date()) return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          else if (new Date(dateAfter) < new Date()) return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          else return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));

        }
      }
      else if (next != null && est == null) {
        dateBefore = moment(new Date(next)).add(-start, 'd');
        dateAfter = moment(new Date(next)).add(end, 'd');

        if (new Date(dateAfter) >= new Date() && new Date(dateBefore) <= new Date())
          return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
        else if (new Date(dateAfter) < new Date()) {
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

        if (new Date(dateAfter) >= new Date() && new Date(dateBefore) <= new Date()) return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
        else if (new Date(dateAfter) < new Date()) return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));

        else return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
      }
    }
    // return new Array('Not Due', dateBefore.format('DD.MM.YYYY') + ' - ' + dateAfter.format('DD.MM.YYYY'));
  }

  checkDirectDue(next, est, start, end) {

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
    var flag;
    let jobPostpone: any[] = [];
    $("#tblPostPone tr").each(function () {
      var shipComponentJobLinkId = $(this).find("label:first").attr('id');
      var maintenanceId = $(this).find("span:first").html();
      var jobForcastId = $(this).find("b:first").html();
      if (shipComponentJobLinkId > 0) {
        if ($('#postponeRemarks' + shipComponentJobLinkId).val() != null && $('#postponeRemarks' + shipComponentJobLinkId).val() != undefined && $('#postponeRemarks' + shipComponentJobLinkId).val() == '') {
          flag = 'Remarks Missing';
          return;
        }
        // else if ($('#frequency' + shipComponentJobLinkId).val() == 'Frequency' && ($('#postponeFreq' + shipComponentJobLinkId).val() == undefined || $('#postponeFreq' + shipComponentJobLinkId).val() == '')) {
        //   flag = 'Frequency Missing';
        //   return;
        // }
        else if ($('#frequency' + shipComponentJobLinkId).val() == 'Date' && ($('#postponeDate' + shipComponentJobLinkId).val() == undefined || $('#postponeDate' + shipComponentJobLinkId).val() == '')) {
          flag = 'Frequency Missing';
          return;
        }
        else {
          if ($('#frequency' + shipComponentJobLinkId).val() != undefined) {
            jobPostpone.push({
              shipMaintenanceId: maintenanceId,
              shipComponentJobLinkId: shipComponentJobLinkId,
              jobForecastId: jobForcastId,
              currentDuedate: $('#dueDate' + shipComponentJobLinkId).val(),
              postponeTill: $('#frequency' + shipComponentJobLinkId).val(),
              postponeFrequency: $('#postponeFreq' + shipComponentJobLinkId).val(),
              postponeDate: $('#postponeDate' + shipComponentJobLinkId).val(),
              postponeReason: $('#postponeReason' + shipComponentJobLinkId).val(),
              postponeRemarks: $('#postponeRemarks' + shipComponentJobLinkId).val(),
              approvedBy: $('#approvedBy' + shipComponentJobLinkId).val(),
              // riskAssessment: $('#maintenanceCause' + shipComponentJobLinkId).val(), 
              // vesselId: ,  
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
        if(this.jobfileListDefectPostpone.filter(x=>x.id==element.shipComponentJobLinkId).length>0)
          {
         var file=this.jobfileListDefectPostpone.filter(x=>x.id==element.shipComponentJobLinkId)[0].file;  
        formData.append('file', file,file.name);
          }    
        this.shipmasterService.JobPlanPostpone(formData).subscribe(data => {
          if (data.message) {
            this.swal.success('Job postponed successfully.')
            this.selection = [];
            this.closeModalpostpone();
            this.loadComponentJobLink(0);
            this.loadJobPostpone(0);
            // this.loadComponentJobLink(0);
            //this.loadWorkOrder(0);
          }
        })
      })
      }
      else {
        this.swal.error('Postpone job queue is empty. Please select valid jobs to postpone.');
      }
    }
  }
  completeJob(shipComponentJobLinkId, workOrderId, jsa, jsaFilled) {
    //  alert(this.aaaa)
    if (jsa == true && jsaFilled != true) {
      this.swal.info("JSA required. Please complete JSA before job completion.")
    }
    else {
      this.router.navigate(['/pmsOverview/jobCompletion/' + this.getLink(shipComponentJobLinkId) + '/' + this.getLink(workOrderId)])
      // [routerLink]="['/pmsOverview/jobCompletion',row.shipComponentJobLinkId,row.workOrderId]"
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
    this.shipmasterService.getJSADataJoin(0, workOrderId)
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

  onInput(Id) {
    if (parseInt($('#postponeFreq' + Id).val()) > parseInt($('#estimation' + Id).html().split(':')[1])) {
      this.swal.info('Postpone interval cannot exceed max limit.')
      $('#postponeFreq' + Id).val('');
    }

  }

  JSAsubmit() {
    var flag;
    var vesselsId = this.WOVesselId;
    let JSAJson: any[] = [];
    $("#tblJSA tr").each(function () {
      // var vesselsId = this.VesselId;
      var jsaId = $(this).find("span:first").html();
      var workOrderId = $(this).find("label:first").html();
      //var ans = $(this).find("select:first").val();
      var ans = $('input[name=' + jsaId + ']:checked').val();
      //  var ans2 = $(this).find("select:last").val();
      // alert(ans2)

      // var jobForcastId = $(this).find("b:first").html();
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
            //  responsibilityId: $('#responsibilities' + shipComponentJobLinkId).val(),
            // targetDate: $('#nextScheduleDate' + shipComponentJobLinkId).val(),
            answer: ans,
            // answer: $('#answer2' + workOrderId).val(),

          })

        }
      }
    })
    // if (flag == 'Date Missing') {
    //   this.swal.error('Completion date is missing. Please select completion date.');
    //   flag = '';
    // }
    // else if (flag == 'Remarks Missing') {
    //   this.swal.error('Overdue remarks is missing. Please enter overdue remarks');
    //   flag = '';
    // }
    // else if (flag == 'Counter Missing') {
    //   this.swal.error('For counter based maintenances, counter reading is required. Please enter current counter reading.');
    //   flag = '';
    // }
    //else {
    const formData = new FormData();
    formData.append('data', JSON.stringify(JSAJson));
    this.shipmasterService.JSASubmit(formData).subscribe(data => {
      if (data.message) {
        this.swal.success('JSA Job Completed Successfully.');
        this.CloseJSA();
        if(this.SearchPaginationSearchWO == 'Yes')
        this.OnSubmitWorkOrderSearch(this.WorkOrderSearchForm.value);
else
        this.loadWorkOrder(0);
        // this.selectionDir.clear();
        // this.closeModalDirect();
        // this.loadDirectComponentJobLink(0);
        // this.loadComponentJobLink(0);
        // this.loadWorkOrder(0);
      }
    })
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
    this.shipmasterService.GetPostPoneJobs(this.searchForm.value)
      .subscribe((response) => {
        this.flagPostpone = status;
        this.SearchPaginationPO = 'No';
        this.PaginationPO = 'Yes';
        this.CalendarPaginationPO = 'No';
        this.postponeDataSource = response.data;
        this.postponePageTotal = response.total;
        //this.JobPostponeId = response.data.jobPostponeId;
      },





        (error) => {
          console.log(error);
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

  FileSelectJobPostpone(event,shipComponentJobLinkId) {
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
            id:shipComponentJobLinkId,
            file:selectedFile,
            fileName:""
                      });
          this.fileShipComponentJobLinkId=shipComponentJobLinkId;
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
      if (jobPostponeId > 0) {

        if ($('#Remarks' + jobPostponeId).val() == '') {
          flag = 'Remarks Missing';
          return;
        }
        else {
          jobJson.push({
            jobPostponeId: jobPostponeId,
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

      if(this.fileListjobApprovePostponeApproval.filter(x=>x.id==element.jobPostponeId).length>0)
        {
       var file=this.fileListjobApprovePostponeApproval.filter(x=>x.id==element.jobPostponeId)[0].file;  
      formData.append('file', file,file.name);
        }  

      this.shipmasterService.ApprovePostpone(formData).subscribe(data => {
        if (data.message) {
          this.swal.success('Postpone status update successfully.')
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
    this.shipmasterService.getmattachment(status, 'Job Postpone Approval', this.JobPostponeId)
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

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Archived successfully.";
    title = "you want to archive data."

    // }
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
    // if (this.flag == 1) {
    message = "Un-archived successfully.";
    title = "you want to un-archive data."
    // }
    // else {
    //   message = "Archived successfully.";
    //   title = "you want to archive data."

    // }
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
  addAttachmentCollapse(){
    this.attachmentfrm.controls.shipAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrl=undefined;
    this.myFiles = [];this.listOfFiles= [];
  }
  submitattachmentfrm(form: any) {
    if (this.JobPostponeId == 0) {
      this.swal.error('Please add (select) the maintenance ');
      return;
    }
    if (this.myFiles.length === 0 && this.fileUrl==undefined) {
      this.swal.error('Please add attachment ');
      return;
    }
    //this.atfm.shipAttachmentId.setValue(0);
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
      //fmdata.append('attachment', this.myFiles);
    }
    this.shipmasterService.addattachment(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.'); this.CloseAttachmentFrm();
          (document.getElementById('collapse9') as HTMLElement).classList.remove("show");
          this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          // this.clearattachmentfrm(); 
          (document.getElementById('collapse9') as HTMLElement).classList.remove("show");
          this.CloseAttachmentFrm(); this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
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
  FileSelectDefectPostpone(event,defectId) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.fileToUpload = file;
      this.FileName = file.name;
      for (var i = 0; i <= event.target.files.length - 1; i++) {
        this.defectmyFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.defectlistOfFiles.indexOf(selectedFile.name) === -1) {
          this.fileList.push(selectedFile);
          this.defectlistOfFiles.push(selectedFile);
          this.fileListDefectPostpone.push({
            id:defectId,
            file:selectedFile,
            fileName:""
                      });
          this.fileDefectId=defectId;
        }
      }
    } else {
      this.FileName = "Choose file";
    }
  }

  removeSelectedFile(index) {
    // Delete the item from fileNames list
    this.listOfFiles.splice(index, 1);
    // delete file from FileList
    this.fileList.splice(index, 1);
  }

  FileSelectDefectPostponeApproval(event,defectId) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.fileToUpload = file;
      this.FileName = file.name;
      for (var i = 0; i <= event.target.files.length - 1; i++) {
        this.defectmyFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.defectlistOfFiles.indexOf(selectedFile.name) === -1) {
          this.fileList.push(selectedFile);
          this.defectlistOfFiles.push(selectedFile);
          this.fileListDefectPostponeApproval.push({
            id:defectId,
            file:selectedFile,
            fileName:""
                      });
          this.fileDefectId=defectId;
        }
      }
    } else {
      this.FileName = "Choose file";
    }
  }
  FileSelectJobPostponeApproval(event,jobPostponeId) {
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
            id:jobPostponeId,
            file:selectedFile,
            fileName:""
                      });
          this.fileDefectId=jobPostponeId;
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
    // this.atfm.attachmentLinkingId.setValue(0);
    this.atfm.attachmentTypeId.setValue('');
    this.atfm.description.setValue('');
    this.atfm.attachment.setValue('');
    // (document.getElementById('collapse9') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse9') as HTMLElement).classList.remove("show");
  }


  //#endregion



  loadUserFleetData() {
    this.userManagementService.loadUserFleet(0, this.authStatusService.userId())
      .subscribe(response => {
        this.myFleet = response.data;
        if (response.data.filter(x => x.fleetName == 'Default Vessels').length > 0) {
          var defaultFleetId = response.data.filter(x => x.fleetName == 'Default Vessels')[0]['userFleetId'];
          this.searchForm.controls.fleetId.setValue(defaultFleetId);
          this.filteredVessels(localStorage.getItem('searchFleet'));
        }
      });
  }

  filteredVessels(id) {
    //alert(id)
    this.sfm.fleetId.setValue(id);
    this.VesselId = localStorage.getItem('searchVessel');
    var vesselList = localStorage.getItem('vesselList');
    //var vesselList =  this.myFleet.filter(x => x.userFleetId == id)[0]["vessels"];
    if (vesselList != null && vesselList != undefined && this.fullVesselList.length > 0) {
      this.fleetVessel = this.fullVesselList.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
    }
    if (vesselList != null && vesselList != undefined && this.fullVesselList != undefined) {
      this.vessels = this.fullVesselList.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
    }
    if (localStorage.getItem('searchVessel')) {
      this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
      const merge1 = this.selectedVessel.flat(1);
      this.selectedVessel = merge1;
      this.isMultiSelectDisable = true;
    }
    //   this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
    //   this.isMultiSelectDisable = true;

    // }
    // else {
    //   this.VesselId = null;
    //   this.isMultiSelectDisable = false;
    // }
    // this.FleetId = id;;
    this.page = 1; this.currentPage = 0;
    if (this.activeTab == 'tab1') {
      this.loadDirectComponentJobLink(0);
    }
    else if (this.activeTab == 'tab2') {
      this.loadComponentJobLink(0);
    }
    else if (this.activeTab == 'tab3') {
      this.loadWorkOrder(0);
    }
    else if (this.activeTab == 'tab4') {
      this.loadJobPostpone(0);
    }
    else {
      this.loadDefectData(0);
    }
  }


  //#region  Excel

  generateExcelDirect() {
    if (this.VesselId <= 0) {
      this.swal.info("Please select vessel to get maintenance details.")
    }
    else {
      this.ngxUiLoaderService.start();
      this.isDirectSearch = false;
      this.nowDate = new Date();
      this.date = new Date();
      this.nowDate.setMonth(this.nowDate.getMonth() + 1);
      // this.NextMonthformattedDate=this.nowDate.toISOString().slice(0,10);
      this.sfm.pageNumber.setValue(this.currentPage);
      this.sfm.pageSize.setValue(this.pageDirectSize);
      this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.sfm.excel.setValue('True');
      this.sdpfm.excel.setValue('True');
      this.cdfm.excel.setValue('True');
      if (this.SimplePagination == 'Yes') {
        this.shipmasterService.GetmaintenanceDirectComplete(this.searchForm.value)
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

          });
      }
      else if (this.SearchPagination == 'Yes') {
        this.shipmasterService.DirectCompleteSearch(this.MaintenanceDirectSearchForm.value)
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

          });
      }
      else if (this.CalendarPagination == 'Yes') {
        this.shipmasterService.GetmaintenanceDirectByCalender(this.CalendarDirectForm.value)
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

          });
      }
    }
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      VesselName: item.vesselName, Maintenance: item.jobName, MaintenanceCode: item.jobCode, Component: item.shipComponentName + '-' + item.shipComponentCode, Responsibility: item.userPosition, Frequency: item.frequency = (item.frequency > 0 ? (item.frequency + ' ' + item.frequencyType) : '') + '' + ((item.frequency > 0 && item.alternateFrequency > 0) ? ', ' : '') + '' + (item.alternateFrequency > 0 ? (item.alternateFrequency + ' ' + item.alternateFrequencyType) : ''),
      LastDoneDate: moment(new Date(item.lastDoneDate)).format("DD-MMM-YYYY"),
      Priority: item.prioirty,
      // OperationProcedure: item.operationProcedure, SafetyProcedure: item.safetyProcedure, ScheduleReference: item.scheduleReference, ProcedureReference: item.procedureReference,

    }))
    data.forEach((item) => {
      // item.nextScheduleDate = moment(new Date(this.setDue(item.nextScheduleDate, item.estScheduleDate, item.alternateFrequency, item.frequency))).format("DD-MMM-YYYY");
      // item.lastDoneDate = moment(new Date(item.lastDoneDate)).format("DD-MMM-YYYY");
      // item.frequency = (item.frequency > 0 ? (item.frequency + ' ' + item.frequencyType) : '') + '' + ((item.frequency > 0 && item.alternateFrequency > 0) ? ', ' : '') + '' + (item.alternateFrequency > 0 ? (item.alternateFrequency + ' ' + item.alternateFrequencyType) : '');
      delete item.currentCounterValue,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy,
        delete item.jobForcastId, delete item.vesselId, delete item.ShipMaintenanceId, delete item.shipComponentJobLinkId, delete item.responsibilityId, delete item.frequencyType,
        delete item.JobCritical, delete item.componentCritical, delete item.jobGroup, delete item.lastCounterValue, delete item.CurrentCounterValue
        , delete item.alternateFrequency, delete item.alternateFrequencyType, delete item.windowStart, delete item.windowEnd, delete item.isPostpone, delete item.remainingHours
        , delete item.CurrentCounterUpdateDate, delete item.estScheduleDate, delete item.jobStatus, delete item.postponeNumber
        , delete item.postponeStatus, delete item.shipRecordId, delete item.counterId, delete item.currentCounterUpdateDate, delete item.compCritical, delete item.shipMaintenanceId
    })
    this.exportExcelService.exportAsExcelFile(data, 'Maintenance Direct Completion', 'Maintenance Direct Completion');
    this.ngxUiLoaderService.stop();
  }
  generateExcelMtoPlan() {
    if (this.VesselId <= 0) {
      this.swal.info("Please select vessel to get maintenance details.")
    }
    else {
      this.ngxUiLoaderService.start();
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
        this.shipmasterService.GetmaintenanceForecast(this.searchForm.value)
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSXMtoPlan(JSON.parse(JSON.stringify(response.data)));
          });
      }
      else if (this.CalendarPaginationMtoP == 'Yes') {
        this.cmtpfm.excel.setValue('True');
        this.shipmasterService.GetMtoPByCalender(this.CalendarMtoPForm.value)
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSXMtoPlan(JSON.parse(JSON.stringify(response.data)));
          });
      }
      else if (this.SearchPaginationMtoP == 'Yes') {
        this.ssfm.excel.setValue('True');
        this.shipmasterService.sideNavSearch(this.MaintenanceToPlanSearchForm.value)
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSXMtoPlan(JSON.parse(JSON.stringify(response.data)));
          });
      }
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
      this.FilterDirectByCalendar(this.cdfm.selectedDate.value, this.CalType);
    }
  }
  onPageChangeDirectCard(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsDirectCard = event.rows;
      this.currentCardPage = event.page;
      this.overDueCartClickDirect(0, this.directTilesType);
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
  onPageChangeMtoPTiles(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsMtoPTiles = event.rows;
      this.pageNumberMtoPTiles = event.page;
      this.loadMtoPbyTiles(0, this.MtoPtilesType);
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
      this.loadWorkOrder(this.flagWorkOrder);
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
      VesselName: item.vesselName, Maintenance: item.jobName, MaintenanceCode: item.jobCode, Component: item.shipComponentName + '-' + item.shipComponentCode, Responsibility: item.userPosition, Frequency: item.frequency = (item.frequency > 0 ? (item.frequency + ' ' + item.frequencyType) : '') + '' + ((item.frequency > 0 && item.alternateFrequency > 0) ? ', ' : '') + '' + (item.alternateFrequency > 0 ? (item.alternateFrequency + ' ' + item.alternateFrequencyType) : ''),
      LastDoneDate: moment(new Date(item.lastDoneDate)).format("DD-MMM-YYYY"),
      Priority: item.prioirty,
      // OperationProcedure: item.operationProcedure, SafetyProcedure: item.safetyProcedure, ScheduleReference: item.scheduleReference, ProcedureReference: item.procedureReference,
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
      this.shipmasterService.GetWorkOrderList(this.searchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXWorkOrder(JSON.parse(JSON.stringify(response.data)));
        });
    }
    if (this.SearchPaginationSearchWO == 'Yes') {
      this.swofm.excel.setValue('True');

      this.shipmasterService.WorkOrderCompleteSearch(this.WorkOrderSearchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXWorkOrder(JSON.parse(JSON.stringify(response.data)));
        });
    }
    if (this.CalendarPaginationWO == 'Yes') {
      this.cWOfm.excel.setValue('True');
      this.shipmasterService.GetWOByCalender(this.CalendarWOForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXWorkOrder(JSON.parse(JSON.stringify(response.data)));
        });
    }
  }
  exportAsXLSXWorkOrder(data: any[]): void {
    data = data.map(item => ({
      WorkOrderNo: item.workOrderNo,
      VesselName: item.vesselName, Maintenance: item.jobName, Component: item.shipComponentName + '-' + item.shipComponentCode, TargetDate: moment(new Date(item.targetDate)).format("DD-MMM-YYYY"),
      Responsibility: item.positionName
    }))


    data.forEach((item) => {
      // item.targetDate = moment(new Date(item.targetDate)).format("DD-MMM-YYYY");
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
      this.shipmasterService.GetPostPoneJobs(this.searchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXPostponeJob(JSON.parse(JSON.stringify(response.data)));
        });
    }
    if (this.SearchPaginationPO == 'Yes') {
      this.spofm.excel.setValue('True');
      this.shipmasterService.PostponeSearch(this.PostponeJobSearchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXPostponeJob(JSON.parse(JSON.stringify(response.data)));
        });
    }
    if (this.CalendarPaginationPO == 'Yes') {
      this.cPOfm.excel.setValue('True');
      this.shipmasterService.GetPostponeByCalender(this.CalendarPostponeForm.value)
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
      ComponentCode: item.shipComponentCode, AssignTo: item.approver, PostponedDate: moment(new Date(item.postponeDate)).format("DD-MMM-YYYY"), Priority: item.prioirty,
      PostponeRequest: item.postponeRequest, Status: item.postponeStatus
    }))
    data.forEach((item) => {
      delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Maintenance Forecast Postpone Job', 'Maintenance Forecast Postpone Job');
  }


  //#endregions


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
  //#region  Defect

  loadDefectData(status: number) {
    this.selectionDefect = [];
    this.dfm.pageNumber.setValue(this.pageNumberDefect);
    this.dfm.pageSize.setValue(this.rowsDefect);
    this.dfm.rights.setValue(this.rights.showHiddenDefect);
    if (localStorage.getItem('searchVessel')) {
      this.dfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {

      this.dfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.dfm.vesselId.setValue(environment.vesselId);
    }
    else {
      this.dfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    }
    this.dfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.dfm.excel.setValue('False');
    this.shipmasterService.getDefectList(this.defectForm.value)
      .subscribe(response => {
        this.defectFlag = status;
        this.dataSourceDefect = response.data;
        this.UnReadCount = response.data.filter(x => x.isRead == false);
        //  alert(this.UnReadCount)
        this.PageTotalDefectList = response.total
        this.PageTotalDefect = this.UnReadCount.length;
      });
  }

  onPageChangeDefect(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsDefect = event.rows;
      this.pageNumberDefect = event.page;
      this.loadDefectData(this.defectFlag);
    }
  }
  applyFilterDefect() {
    this.page = 1; this.pageNumberDefect = 0;
    this.loadDefectData(this.defectFlag);
  }
  clearSearchInputDefect() {
    this.dfm.keyword.setValue('');
    this.applyFilterDefect();
  }

  AddDefect() {
    // if (this.targetLoc == 'Vessel') {
    //   this.VesselId = environment.vesselId;
    //   this.router.navigate(['/pmsOverview/addDefectManagement/' + 0 + '/' + this.VesselId]);
    // }
    // if (this.sfm.vesselId.value == 0) {
    //   this.swal.error('Please select the Ship then click on add button');
    //   return;
    // }
    // else{
    this.router.navigate(['/pmsOverview/addDefectManagement/' +btoa('0')  + '/' + btoa('0')]);
  }

  // }
  UnArchiveDefectData() {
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
    const numSelected = this.dataSourceDefect.filter((val) => this.selectionDefect?.includes(val));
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
          this.shipmasterService.UnArchiveDefectData(numSelected).subscribe(result => {
            this.selectionDefect = [];
            this.swal.success(message);
            this.loadDefectData(this.defectFlag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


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
    const numSelected = this.dataSourceDefect.filter((val) => this.selectionDefect?.includes(val));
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
          this.shipmasterService.archiveDefect(numSelected).subscribe(result => {
            this.selectionDefect = [];
            this.swal.success(message);
            this.loadDefectData(this.defectFlag);
          })
        }
      })

    } else {
      this.swal.info('Select at least one row')
    }

  }


  generateExcelDefect() {

    this.selectionDefect = [];
    this.dfm.pageNumber.setValue(this.pageNumberDefect);
    this.dfm.pageSize.setValue(this.rowsDefect);
    if (localStorage.getItem('searchVessel')) {
      this.dfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {

      this.dfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.dfm.vesselId.setValue(environment.vesselId);
    }
    else {
      this.dfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    }
    this.dfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.dfm.excel.setValue('False');
    this.shipmasterService.getDefectList(this.defectForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSXDefect(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSXDefect(data: any[]): void {
    data = data.map(item => ({
      VesselName: item.vesselName, DefectNumber: this.rights.showHiddenDefect == true ? item.defectNumber : item.externalCode, Description: item.defectDescription,
      ShipComponent: item.shipComponentName, Category: item.categoryName, DefectType: item.defectType,
      DefectSeverity: item.defectSeverity, IdentifiedDate: moment(new Date(item.identifiedDate)).format("DD-MMM-YYYY"), TargetDate: moment(new Date(item.targetDate)).format("DD-MMM-YYYY"),
      RectifiedDate: moment(new Date(item.rectifiedDate)).format("DD-MMM-YYYY"), JobAssignedOn: item.jobAssignedType, JobAssignedTo: item.roleName, ShoreAssistenceRequired: item.shoreAssistenceRequired, Status: item.defectStatus,


    }))
    data.forEach((item) => {
      delete item.defectId, delete item.isDeleted, delete item.vesselId
    })
    this.exportExcelService.exportAsExcelFile(data, 'Defect Management', 'Defect Management');
    this.ngxUiLoaderService.stop();
  }

  //#endregion
  filterType(type) {
    this.calenderFilterType = type;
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

  //#region Postpone Defect

  openModalPostponeDefect() {
    if (this.selectionDefect.length > 0) {
      $("#openModalDefectPostpone").modal('show');
      this.dataDefectPostpone = this.selectionDefect;
      this.fileListDefectPostpone= [];
    }

    else
      this.swal.error('Please select defect to postpone.')
  }
  handleFileInput(file: any) {
    this.files = file.target.files;
    this.fileName = file.target.name;
    this.fileSize = file.target.size;
    this.fileToUpload = this.files.item(0);
  }
  defectpostPone() {
    var flag;
    let defectPostpone: any[] = [];
    $("#tblDefectPostpone tr").each(function () {
      var defectId = $(this).find("label:first").attr('id');
      var vesselId = $(this).find("span:first").html();
      var tagetDate = $(this).find("b:first").html();
      if (defectId > 0) {
        // if ($('#defectPostponeRemarks' + defectId).val() != null && $('#defectPostponeRemarks' + defectId).val() != undefined && $('#defectPostponeRemarks' + defectId).val() == '') {
        //   flag = 'Remarks Missing';
        //   alert(flag)
        //   return;
        // }
         if ($('#defectPostponeDate' + defectId).val() != null && $('#defectPostponeDate' + defectId).val() != undefined && $('#defectPostponeDate' + defectId).val() == '') {
          flag = 'PostponeDate Missing';
          //alert(flag)
          return;
        }

        else if ($('#defectPostponeReason' + defectId).val() == 'Date' && ($('#defectPostponeReason' + defectId).val() == undefined || $('#defectPostponeReason' + defectId).val() == '')) {
          flag = 'Reason Missing';
          //alert(flag)
          return;
        }
        else {
          if ($('#defectPostponeDate' + defectId).val() != undefined || $('#defectPostponeDate' + defectId).val() != null) {
            defectPostpone.push({
              defectId: defectId,
              vesselId: vesselId,
              oldTargetDate: tagetDate,
              postponeDate: $('#defectPostponeDate' + defectId).val(),
              firstApprover: $('#defectAssigneTo' + defectId).val(),
              reasonId: $('#defectPostponeReason' + defectId).val(),
              remarks: $('#defectPostponeRemarks' + defectId).val(),
              // riskAssessment: $('#maintenanceCause' + shipComponentJobLinkId).val(), 
              // vesselId: ,  
            })
          }
        }
      }
    })
    if (flag == 'PostponeDate Missing') {
      this.swal.error('Postpone date is missing. Please enter postpone date.');
      flag = '';
    }
    else if (flag == 'Remarks Missing') {
      this.swal.error('Postpone remarks is missing. Please enter remarks');
      flag = '';
    }
    else if (flag == 'Reason Missing') {
      this.swal.error('Postpone reason is missing. Please select reason');
      flag = '';
    }
    else {
      if (defectPostpone.length > 0) {

        defectPostpone.forEach(element => {
        
          const formData = new FormData();  
          formData.append('data', JSON.stringify(element));
          if(this.fileListDefectPostpone.filter(x=>x.id==element.defectId).length>0)
            {
           var file=this.fileListDefectPostpone.filter(x=>x.id==element.defectId)[0].file;  
          formData.append('file', file,file.name);
            }         
          this.shipmasterService.defectPostpone(formData).subscribe(data => {
            if (data.message) {
              this.swal.success('defect postponed successfully.');
              this.selectionDefect = [];
              this.closeModalDefectpostpone();
              this.loadDefectData(0);
            }
          })  
});        
      }
      else {
        this.swal.error('Please select valid defects to postpone.');
      }
    }
  }

  closeModalDefectpostpone() {
    this.defectPostponeForm.reset();
    this.dpfm.defectPostponeId.setValue(0);
    this.dpfm.defectId.setValue('');
    this.dpfm.reasonId.setValue('');
    this.dpfm.assigneTo.setValue('');
    $("#openModalDefectPostpone").modal('hide');
    this.selectionDefect = [];
    this.fileListDefectPostpone= [];
  }

  // openDefectPostponeList(defectId) {
  //   $("#openModalDefectPostponeList").modal('show');
  //   this.shipmasterService.GetDefectPostponeList(defectId)
  //     .subscribe(response => {
  //       this.dataSourcePostponeDefectList = response.data;
  //     });
  // }

  closeModalDefectpostponeList() {
    $("#openModalDefectPostponeList").modal('hide');
    this.selectionDefect = [];
    
  }


  ApproveDefectPostponeToSecond() {
    var flag;
    let defJson: any[] = [];
    $("#tblPostponeApproveDefect tr").each(function () {
      var defectPostponeId = $(this).find("label:first").attr('id');
      var defectId = $(this).find("span:first").html();
      var vesselId = $(this).find("b:first").html();
      if (defectPostponeId > 0) {

        if ($('#Remarks' + defectPostponeId).val() == '') {
          flag = 'Remarks Missing';
          return;
        }
        else {
          defJson.push({
            defectPostponeId: defectPostponeId,
            vesselId:vesselId,
            defectId:defectId,
            postponeStatus: $('#Action' + defectPostponeId).val(),
            approvalRemarks: $('#Remarks' + defectPostponeId).val(),
            secondApprover: $('#defectAssigneTo' + defectPostponeId).val(),         
            
          })
        }
      }
    })
    if (flag == 'Remarks Missing') {
      this.swal.error('Remarks is missing. Please enter remarks');
      flag = '';
    }
    else {
      if (defJson.length > 0) {
        defJson.forEach(element => {
          const formData = new FormData();
          formData.append('data', JSON.stringify(element));
          if(this.fileListDefectPostponeApproval.filter(x=>x.id==element.defectId).length>0)
            {
           var file=this.fileListDefectPostponeApproval.filter(x=>x.id==element.defectId)[0].file;  
          formData.append('file', file,file.name);
            }  
          this.shipmasterService.ApproveDefectPostpone(formData).subscribe(data => {
            if (data.message) {
              this.swal.success('Postpone status update successfully.')
              this.selectionPost = [];
              this.closeDefectsPostponeApprove();
              this.loadDefectData(0);
              this.loadDefectPostpone(0);
            }
          })
        });
      }
      else {
        this.swal.error('Please select valid defects to postpone approval.');
      }


     
    }
  }


  ApproveDefectPostpone() {
    var flag;
    let defJson: any[] = [];
    $("#tblDefectPostponeList tr").each(function () {
      var defectId = $(this).find("label:first").attr('id');
      var userId = $(this).find("span:first").html();

      if (defectId > 0) {

        if ($('#Remarks' + defectId).val() == '') {
          flag = 'Remarks Missing';
          return;
        }
        else {
          defJson.push({
            defectId: defectId,
            postponeStatus: $('#Action' + defectId).val(),
            approvalRemarks: $('#Remarks' + defectId).val(),
          })
        }
      }
    })
    if (flag == 'Remarks Missing') {
      this.swal.error('Remarks is missing. Please enter remarks');
      flag = '';
    }
    else {
      const formData = new FormData();
      formData.append('data', JSON.stringify(defJson));
      this.shipmasterService.ApproveDefectPostpone(formData).subscribe(data => {
        if (data.message) {
          this.swal.success('Postpone status update successfully.')
          this.selectionPost = [];
          this.closeModalDefectpostponeList();
          this.loadDefectData(0);
        }
      })
    }
  }
  //#endregion


  //#region  Hide Defects

  HideDefects() {
    var message = ""
    var title = "";

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Defect hide successfully.";
    title = "you want to hide defect."

    // }
    const numSelected = this.dataSourceDefect.filter((val) => this.selectionDefect?.includes(val));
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
          this.shipmasterService.HideDefects(numSelected).subscribe(result => {
            this.selectionDefect = [];
            this.swal.success(message);
            this.loadDefectData(0);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }
  }

  UnHideDefects() {
    var message = ""
    var title = "";

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Defect Unhide successfully.";
    title = "you want to Unhide defect."

    // }
    const numSelected = this.dataSourceDefect.filter((val) => this.selectionDefect?.includes(val));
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
          this.shipmasterService.UnHideDefects(numSelected).subscribe(result => {
            this.selectionDefect = [];
            this.swal.success(message);
            this.loadDefectData(0);
          })
        }
      })

    } else {
      this.swal.info('Select at least one row')
    }
  }

  //#endregion
  getLink(Id) {
    return `${btoa(Id)}`;
  }


//#region Defect Postpone

loadDefectPostpone(status: number) {
  if (localStorage.getItem('searchVessel')) {
    this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
    this.VesselId = localStorage.getItem('searchVessel');
  }
  if (localStorage.getItem('searchFleet')) {

    this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    this.FleetId = localStorage.getItem('searchFleet');
  }
  this.sfm.pageNumber.setValue(this.pageNumberDefectPostpone);
  this.sfm.pageSize.setValue(this.rowsDefectPostpone);
  this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
  this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
  this.sfm.excel.setValue('False');
  this.shipmasterService.GetPostPoneDefects(this.searchForm.value)
    .subscribe((response) => {
      this.flagDefectPostpone = status;
      this.PaginationDefectPO = 'Yes';
      this.postponeDefectsDataSource = response.data;
      this.postponeDefectPageTotal = response.total;
      //this.JobPostponeId = response.data.jobPostponeId;
    },





      (error) => {
        console.log(error);
      })
}

applyFilterDefctPostpone() {
  this.page = 1; this.pageNumber = 0;
  this.loadDefectPostpone(0);
}

clearSearchInputDefectPostpone() {
  this.sfm.keyword.setValue('');
  this.loadDefectPostpone(0)
}

generateExcelPostponeDefect() {
  this.sfm.pageNumber.setValue(this.pageNumberDefectPostpone);
  this.sfm.pageSize.setValue(this.rowsDefectPostpone)
  this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
  this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);

  if (this.PaginationDefectPO == 'Yes') {
    this.sfm.excel.setValue('True');
    this.shipmasterService.GetPostPoneDefects(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSXPostponeDefect(JSON.parse(JSON.stringify(response.data)));
      });
  }
}

exportAsXLSXPostponeDefect(data: any[]): void {
  data = data.map(item => ({
    VesselName: item.vesselName, DefectNumber: item.defectNumber, PostponeStatus: item.postponeStatus, Component: item.shipComponentName, TargetDate: moment(new Date(item.oldTargetDate)).format("DD-MMM-YYYY"), AssignTo: item.userName,
    PostponeDate:  moment(new Date(item.postponeDate)).format("DD-MMM-YYYY")
  }))
  data.forEach((item) => {
    delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
  })
  this.exportExcelService.exportAsExcelFile(data, 'Postpone Defects', 'Postpone Defects');
}


closeDefectsPostponeApprove() {
  this.selectionDefectPostpone = [];
  $("#openDefectPostPoneApprove").modal('hide');
}

openPostPoneDefectsApprove() {
  if (this.selectionDefectPostpone.length > 0) {
    $("#openDefectPostPoneApprove").modal('show');
    this.dataDefectPostponeApprove = this.selectionDefectPostpone;
  }
  else
    this.swal.error('Please select defect to approve postpone.')
}


onPageChangeDefectPostpone(event: any) {
  if (event == undefined) {

  }
  else {
    this.rowsDefectPostpone = event.rows;
    this.pageNumberDefectPostpone = event.page;
    this.loadDefectPostpone(this.flagDefectPostpone);
  }
}
//#endregion

//#region Defect Postpone Attachment

openDefectAttachmentPopup(defectPostponeId, vesselId) {
  $("#openDefectAttachmentModal").modal('show');
  this.DefectPostponeId = defectPostponeId;
  this.DefectVesselId = vesselId;
  this.loadDefectAttachment(0);
}
CloseDefectAttachment() {
  $("#openDefectAttachmentModal").modal('hide');
}

loadDefectAttachment(status: number) {
  this.selectionDefectAttachment = [];
  this.shipmasterService.getmattachment(status, 'Defect Postpone Approval', this.DefectPostponeId)
    .subscribe(response => {
      this.flagDefectAttac = status;
      this.defectAttachmentdataSource = response.data;
      this.loadUser();
    });
}
clearDefectAttachmentfrm() {
  this.defectmyFiles = []; this.defectlistOfFiles = [];
  this.defectAttachmentfrm.controls.attachmentTypeId.setValue('');
  this.defectAttachmentfrm.controls.description.setValue('');
  (document.getElementById('collapse10') as HTMLElement).classList.add("collapse");
  (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
}

CloseDefectAttachmentFrm() {
  this.defectmyFiles = []; this.defectlistOfFiles = [];
  this.defectAttachmentfrm.reset();
  // this.atfm.attachmentLinkingId.setValue(0);
  this.datfm.attachmentTypeId.setValue('');
  this.datfm.description.setValue('');
  this.datfm.attachment.setValue('');
  // (document.getElementById('collapse9') as HTMLElement).classList.add("collapse");
  (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
}


DefectFileSelect(event) {
  if (event.target.files.length > 0) {
    const file = event.target.files[0];
    this.fileToUpload = file;
    this.FileName = file.name;
    for (var i = 0; i <= event.target.files.length - 1; i++) {
      this.defectmyFiles.push(event.target.files[i]);
      var selectedFile = event.target.files[i];
      if (this.defectlistOfFiles.indexOf(selectedFile.name) === -1) {
        this.fileListDApprove.push(selectedFile);
        this.defectlistOfFiles.push(selectedFile);
      }
    }
  } else {
    this.FileName = "Choose file";
  }
}
removeSelectedFileDefect(index) {
  // Delete the item from fileNames list
  this.defectlistOfFiles.splice(index, 1);
  // delete file from FileList
  this.fileList.splice(index, 1);
}
UpdateDefectAttachment(id) {
  (document.getElementById('collapse10') as HTMLElement).classList.remove("collapse");
  (document.getElementById('collapse10') as HTMLElement).classList.add("show");
  this.shipmasterService.GetattachmentById(id)
    .subscribe((response) => {
      if (response.status) {
        this.defectAttachmentfrm.patchValue(response.data);
        this.fileUrlDefect = response.data.filePath;
        this.defectAttachmentpkey = response.data.shipAttachmentId;
      }
    },
      (error) => {

      });
}

addAttachmentCollapseDefect(){
  this.defectAttachmentfrm.controls.shipAttachmentId.setValue(0);
  this.defectAttachmentfrm.controls.attachmentTypeId.setValue('');
  this.fileUrlDefect=undefined;
  this.defectmyFiles = [];this.defectlistOfFiles= [];
  this.defectAttachmentpkey = 0;
}

submitDefectAttachmentfrm(form: any) {
  if (this.DefectPostponeId == 0) {
    this.swal.error('Please add (select) the postpone defect.');
    return;
  }
  if (this.defectmyFiles.length === 0 && this.fileUrlDefect==undefined) {
    this.swal.error('Please add attachment.');
    return;
  }if(this.defectAttachmentpkey>0 || this.defectAttachmentpkey!=null){
    this.datfm.shipAttachmentId.setValue(this.defectAttachmentpkey);
  }
  else{
    this.datfm.shipAttachmentId.setValue(0);
  }
  
  this.datfm.tablePkeyId.setValue(this.DefectPostponeId);
  this.datfm.tableName.setValue('tblDefectPostpone');
  this.datfm.pageName.setValue('Defect Postpone Approval');
  this.datfm.vesselId.setValue(this.DefectVesselId);
  let formValues = form.value;
  formValues.defectPostponeId = this.DefectPostponeId;
  const fmdata = new FormData();
  fmdata.append('data', JSON.stringify(formValues));
  if (this.fileToUpload != null) {
    this.defectmyFiles.forEach((f) => fmdata.append('attachment', f));
    //fmdata.append('attachment', this.myFiles);
  }
  this.shipmasterService.addattachment(fmdata)
    .subscribe(res => {
      if (res.message == "data added") {
        this.swal.success('Added successfully.'); this.CloseDefectAttachmentFrm();
        (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
        this.loadDefectAttachment(0);
        this.defectmyFiles.length === 0;
        this.fileInput.nativeElement.value = null;
      }
      else if (res.message == "updated") {
        this.swal.success('Data has been updated successfully.');
        // this.clearattachmentfrm(); 
        (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
        this.CloseDefectAttachmentFrm(); this.loadDefectAttachment(0);
        this.myFiles.length === 0;
        this.fileInput.nativeElement.value = null;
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
DeleteDefectattachment() {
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
  const numSelected = this.defectAttachmentdataSource.filter((val) => this.selectionDefectAttachment?.includes(val));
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
          this.selectionDefectAttachment = [];
          this.swal.success(message);
          this.loadDefectAttachment(this.flagDefectAttac);
        })
      }
    })
  } else {
    this.swal.info('Select at least one row');
  }
}
UnArchiveDefectDataachment() {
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
  const numSelected = this.defectAttachmentdataSource.filter((val) => this.selectionDefectAttachment?.includes(val));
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
          this.selectionDefectAttachment = [];
          this.swal.success(message);
          this.loadDefectAttachment(this.flagDefectAttac);
        })

      }
    })

  } else {
    this.swal.info('Select at least one row')
  }


}
//#endregion

defectPostponePage(){
  localStorage.setItem('DefPost', 'True');
}
getCode(str) {
  let newString = str.substring(str.length - 3);
  return newString;
}
}
