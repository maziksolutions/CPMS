import { ChangeDetectionStrategy, Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CalendarView, CalendarEvent, CalendarMonthViewDay } from 'angular-calendar';
import { EventColor } from 'calendar-utils';
import { RightsModel, files } from '../../Models/page-rights';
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
import { PaginatorState } from 'primeng/paginator';
import { RouteService } from 'src/app/services/route.service';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { Workbook } from 'exceljs';
import * as fs from 'file-saver';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service'; 
//1.5.2024


@Component({
  selector: 'app-defect',
  templateUrl: './defect.component.html',
  styleUrls: ['./defect.component.css'],
  providers: [DialogService]
})
export class DefectComponent {
  SimplePagination: string; SimplePaginationByCard: string;

  totalDefectCount: number = 0; totalCriticalDefectCount: number = 0;
  viewDate: Date = new Date(); files: any; totalsignificantDefectCount: number = 0;
  postponePageTotalSearch: number; significantOverdueCount: number = 0;
  viewDate1: Date = new Date();
  colorChange: string; colorChangeYellow: string;
  modalData: {
    action: string;
    event: CalendarEvent;
  };
  postponeDate: any;
  fileDefectId: any; fileShipComponentJobLinkId: any;
  MtoPtilesType: any;
  datasourceCalMtoP: any[];
  directTilesType: string;
  refresh = new Subject<void>();
  activeDayIsOpen: boolean;
  @ViewChild('attachments') fileInput: ElementRef;
  @ViewChild('attachments') DefectfileInput: ElementRef;
  @ViewChild('attachments') defectPostponefileInput: ElementRef;
  @ViewChild('attachments') defectApprovalfileInput: ElementRef;

  VesselId: any = 0; searchForm: FormGroup; dataJobSource: any[]; defectForm: FormGroup;
  pkey: number = 0; currentCardPage = 0; defectAttachmentpkey: number = 0;
  DefectPostponeDetail: any;
  postponeDefectsDataSource: any[];
  PageTotalDefectList: number = 0;
  PageTotalGDCList: number = 0;
  DefectPostponeId: any;

  flagDefectAttac;
  selectionDefectPostpone: any[];
  IsSecondApprover: boolean = false;
  nowDate: any;
  reasons: any; defectReasons: any;
  users: any;
  date: any;
  flagDefectPostpone;
  defectAttachmentfrm: FormGroup;
  excelName: any;
  //#region  Select Component   

  selectVessel: string[] = [];
  defectFlag;
  PageTotalDefect: number = 0;
  PageTotalGDC: number = 0;
  //#endregion
  isprocedureChecked: any = false;
  activeTab: any;
  workOrderVessel: any;
  cause: any;
  POCalPageTotal: number;

  postponePageTotal: number; postponeDefectPageTotal: number;
  pageTotal: number;
  dataDefectPostpone: any[];
  dataGDCPostpone: any[];
  dataPostponeApprove: any[];
  dataDefectPostponeApprove: any[];
  SerialNumber: any;
  Options: any;
  Question: any;
  ans2: any;
  enableTime: boolean = false;
  vessels: any;
  priorities: any;
  dateRange: number;
  selectionDefectAttachment: any[];
  selectionDefect: any[];
  dataSourceDefect: any[];
  dataSourceGuaranteeDefectClaim: any[];
  deletetooltip: any;
  defectAttachmentdataSource: any[];
  myFiles: string[] = []; defectmyFiles: string[] = [];
  listOfFiles: any[] = []; SearchPaginationPO: string; SearchPaginationDefectPO: string;
  FileName: string = "Choose file"; jobApprovemyFiles: string[] = [];
  fileList: File[] = []; defectlistOfFiles: any[] = []; fileListDApprove: File[] = [];
  attachmenttypelist: any; jobApprovelistOfFiles: any[] = [];
  fileToUpload: File; fileUrl; fileListDefectPostpone: files[] = []; jobApprovefileList: File[] = [];
  VesselsId: any; fileListDefectPostponeApproval: files[] = []; jobApprovefileToUpload: File;
  targetLoc: string; fileUrlDefect; jobApproveFileName: string = "Choose file"; fileListjobApprovePostponeApproval: files[] = [];
  rights: any; jobfileList: File[] = [];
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
  pageNumber: number = 0; pageNumberMtoP: number = 0; pageNumberMtoPTiles: number = 0; pageNumberWO: number = 0; pageNumberPostpone: number = 0;
  rowsMtoPlan: number = 200; rowsMtoPTiles: number = 200; rowsMtoPlanSearch: number = 200;
  rowsDirect: number = 200; rowsDirectCard: number = 200;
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
  CalTypePostpone: any;
  PaginationPO: string; PaginationDefectPO: string;
  DefectId: any; Id: any;
  SecondApprover: any; firstApprover: any;
  defectPostponeForm: FormGroup;
  UnReadCount: any[];
  DefectVesselId: any;
  IsRedirect: boolean;
  UserId: string;
  currentPage: number;
  page: number;
  calenderFilterType: any;
  selectionPost: never[];
  userData: any;
  currentDate: string;
  showHiddenRights: any;

  userActivity;
  userInactive: Subject<any> = new Subject();
  OpenDefect: any;
  openDefectCount: any;
  CloseDefect: any;
  closeDefectCount: any;
  OverdueDefect: any;
  overdueDefectCount: any;
  InProgresDefect: any;
  inProgresDefectCount: any;
  completedDefectCount: number = 0; criticalOpenDefect: number = 0; criticalCloseDefectCount: number = 0; criticalOverdueDefectCount: number = 0; criticalCompletedDefectCount: number = 0;
  significantOpenDefect: number = 0; significantCloseDefectCount: number = 0; significantCompletedDefectCount: number = 0;
  dataSourceDefectPostpone: any[];
  postReasons: any;

  defectStatusOptions: any;
  defectClassificationOptions: any[] = [];

  first: number = 0;
  posponeUsers: any;
  displayDialog: boolean = false;
  HeaderName: string[] = ['VesselName', 'Reference', 'Status', 'Defect Category', 'Defect Classification', 'Reason/Cause', 'Ship Component', 'BDD', 'Identified Date', 'Target Date', 'Rectified Date', 'Assigned To', 'Shore Assistence Required'];
  modifiycolumnList: any[]; extensionLogText: string = '';
  defectSearchForm: FormGroup; FilterToggle: string = '8'; selectComponentCategory: string[] = []; categories: any; dataSource: any[]; PageTotalSearch: number = 0;
  dropdownComponentCategorySetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  componentName: any; startupAvg: any; makers: any[]; Text: any; today: string; FormattedFromDate: any; FormattedToDate: any; rowsSearch: number = 200;
  componentType: any; FilterComponentToggle: string = '1'; checkFlag: boolean = false; severities: any; filterddefects: any; defectsTypes: any; currentPageSearch = 0;
  isGuaranteeDefect: boolean;
  isDefectClassificationDisable: boolean;
  isSEP: boolean = false;
  templates: any;
  constructor(private activeRoute: RouteService, private router: Router, private route: ActivatedRoute, private exportExcelService: ExportExcelService,
    private fb: FormBuilder, private shipmasterService: ShipmasterService, public dialog: DialogService, private unitservice: UnitmasterService,
    private typemasterService: TypemasterService, private swal: SwalToastService, private userManagementService: UserManagementService,private auditService:CentralAuditLogService,
    private vesselManagementService: VesselManagementService, private authStatusService: AuthStatusService, private ngxUiLoaderService: NgxUiLoaderService) {
  }
  ngOnDestroy() {
    $('#defect').removeClass('active');
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };

    //this.isSEP = this.route.snapshot.paramMap.get('isSEP') === 'true';

    const currentDate = new Date();
    const pastDate = new Date();
    pastDate.setMonth(currentDate.getMonth() - 6);
    this.today = this.formatDate(currentDate);
    const formattedFromDate = this.formatDate(pastDate);
    const formattedToDate = this.formatDate(currentDate);
    this.FormattedFromDate = formattedFromDate;
    this.FormattedToDate = formattedToDate;

    this.currentDate = moment(new Date()).format('YYYY-MM-DD');
    // this.DefectId = atob(this.route.snapshot.paramMap.get('id')!);
    // this.Id = atob(this.route.snapshot.paramMap.get('id')!);
    this.UserId = this.authStatusService.userId();
    this.loadRights();

    this.defectForm = this.fb.group({
      pageSize: [this.rowsDefect],
      pageNumber: [''],
      status: ['0'],
      keyword: [''],
      vesselId: [this.VesselId],
      fleetId: [''],
      excel: [''],
      rights: [''],
      defectStatusType: [''],
      dueStatus: [''],
      type: [''],
      defectStatus: [''],
      significant: [''],
      IsGC: ['']
    });

    this.defectSearchForm = this.fb.group({
      filterType: [''],
      defectClassificationId: [''],
      reasonId: [''],
      defectCategoryId: [''],
      defectTypeId: [''],
      fromDate: [''],
      toDate: [''],
      isVIRLinked:[''],
      templateId:['']
    })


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
      defectStatus: [''],
      defectStatusType: [''],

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

    this.targetLoc = environment.location;
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.defectForm.controls.vesselId.setValue(environment.vesselId);
    }
    // this.loadTemplates();
    this.loadDefectSeverity();
    this.loadFleetVessels();
    this.loadUsers();
    this.loadReasonMasterofDefect();

    this.isMultiSelectDisable = false;
    this.loadPriority();
    this.searchForm.controls.fleetId.setValue('0');
    this.searchForm.controls.vesselId.setValue('0');
    this.defectForm.controls.fleetId.setValue('0');
    this.defectForm.controls.vesselId.setValue('0');
    this.defectForm.controls.defectStatus.setValue('All');
    this.defectForm.controls.dueStatus.setValue('All');
    this.defectForm.controls.significant.setValue('All');


    this.activeRoute.getVessel().subscribe(vesselId => {
      if (this.targetLoc != 'Vessel' && vesselId) {
        this.VesselId = vesselId;
        this.searchForm.controls.vesselId.setValue(vesselId);
        this.defectForm.controls.vesselId.setValue(vesselId);
        // Reload only required data
        this.SearchSubmit();
      }
    });

    // 2. Assign Options Array
    this.defectStatusOptions = [
      { label: 'Open', value: 'Open' },
      { label: 'Completed', value: 'Completed' },
      { label: 'Closed', value: 'Closed' }
    ];

    // 3. Patch the default selected values after options are populated
    this.defectForm.patchValue({
      defectStatusType: ['Open', 'Completed']
    });

    this.searchForm.patchValue({
      defectStatusType: ['Open', 'Completed']
    });

    this.route.paramMap.subscribe(params => {
      this.isSEP =atob(this.route.snapshot.paramMap.get('isSEP')!) === 'true';
      const id = params.get('id');
      if (id) {
        this.DefectId = atob(id);
        this.Id = atob(id);
      }     
      this.SearchSubmit();
    });

  }
  ngAfterViewInit(): void {
    this.initializeDefectContent();
  }
 initializeDefectContent() {
    // 1. Determine and set the active tab UI
    if (localStorage.getItem('Def') == 'True') {
      $('.nav-tabs a[href="#tab5"]').tab('show');
      $('#tablink5').addClass('active');
      this.activeTab = 'tab5';
    }
    else if (localStorage.getItem('DefPost') == 'True') {
      $('.nav-tabs a[href="#tab6"]').tab('show');
      $('#tablink6').addClass('active');
      this.activeTab = 'tab6';
    }
    else {
      $('.nav-tabs a[href="#tab5"]').tab('show');
      $('#tablink5').addClass('active');
      this.activeTab = 'tab5';
    }

    // 2. Set Vessel/Fleet context based on location
    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
      this.isMultiSelectDisable = true;
      this.loadDefectModifyColumn();
    }
    else {
      this.searchForm.controls.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.defectForm.controls.fleetId.setValue(localStorage.getItem('searchFleet'));
    }

    // 3. Trigger the appropriate data load based on the active tab
    if (localStorage.getItem('DefPost') == 'True') {
      // Re-use tabSelect logic for tab6 to load postpone data properly
      this.tabSelect('tab6');
    }
    else if (environment.location != 'Vessel') {
      this.filteredVessels();
    }
    else {
      this.SearchSubmit();
    }

    // 4. Clear storage flags
    localStorage.setItem('Def', 'False');
    localStorage.setItem('DefPost', 'False');

    setTimeout(() => {
      $('#defect').addClass('active');
    }, 500)
  }

  get sfm() { return this.searchForm.controls };
  get datfm() { return this.defectAttachmentfrm.controls };
  get dfm() { return this.defectForm.controls };
  get dpfm() { return this.defectPostponeForm.controls };
  get dsfm() { return this.defectSearchForm.controls };

  //#endregion

  loadRights() {

    this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.maintenanceForecast).subscribe((response) => {
      if (response.status) {
        this.showHiddenRights = response.data.showHiddenDefect;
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



  //#endregion

  loadReasonMasterofDefect() {
    this.typemasterService.getReasonForcastMasters(0)
      .subscribe((response) => {
        if (response.status) {
          this.defectReasons = response.data.filter(x => x.reasonType == 'Defect');
          this.postReasons = response.data.filter(x => x.reasonType == 'Postpone');
        } else {
          this.defectReasons = [];
          this.postReasons = [];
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
          this.posponeUsers = response.data.filter(x => x.site == 'Office');
        } else {
          this.users = [];
          this.posponeUsers = [];
        }
      },
        (error) => {
          console.log(error);
        })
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



  abc() {
    $('.abcd').on("change", function (e) {
      var txtVal = $(this).val();
      $('.abcd').val(txtVal);
    });
  }


  openModalDefectPostponeDetail(id) {
    $("#openModalDefectPostponeDetail").modal('show');
    this.getDefectPostponeDetail(id);
  }
  openDefectPostponeDetailLog(id) {
    $("#openModalExtensionLog").modal('show');
    this.getDefectPostponeDetail(id);
  }
  CloseopenModalDefectPostponeDetail() {
    $("#openModalDefectPostponeDetail").modal('hide');
  }
  closeModalExtensionDefectpostpone() {
    $("#openExtensionPostponeDetail").modal('hide');
  }
  closeExtensionLogModal() {
    $('#openModalExtensionLog').modal('hide');
    this.extensionLogText = '';
  }
  getDefectPostponeDetail(id) {
    this.shipmasterService.GetDefectPostponeDetailById(id)
      .subscribe((response) => {
        if (response.status) {
          this.DefectPostponeDetail = response.data;
        }
        else {

        }
      });
  }

  onvesselSelect(event: any) {
    let isSelect = event.vesselId;
    if (isSelect) {

      this.selectVessel.push(event.vesselId);
    }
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


  //#region Postpone Attachment  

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
  FileSelectDefectPostpone(event, defectId) {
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
            id: defectId,
            file: selectedFile,
            fileName: ""
          });
          this.fileDefectId = defectId;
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

  FileSelectDefectPostponeApproval(event, defectId) {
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
            id: defectId,
            file: selectedFile,
            fileName: ""
          });
          this.fileDefectId = defectId;
        }
      }
    } else {
      this.FileName = "Choose file";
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

  showAttachment(filePath) {
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url + filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }


  //#endregion


  filteredVessels() {
    this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    this.dfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    this.VesselId = localStorage.getItem('searchVessel');
    var vesselList = localStorage.getItem('vesselList');
    //var vesselList =  this.myFleet.filter(x => x.userFleetId == id)[0]["vessels"];

    if (vesselList != null && vesselList != undefined && this.fullVesselList != null) {
      this.fleetVessel = this.fullVesselList.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
      this.vessels = this.fullVesselList.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
    }

    if (localStorage.getItem('searchVessel')) {
      if (this.vessels != null) {
        this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
        const merge1 = this.selectedVessel.flat(1);
        this.selectedVessel = merge1;
        this.isMultiSelectDisable = true;
      }
    }
    this.page = 1; this.currentPage = 0;
    this.SearchSubmit();;
    this.loadDefectModifyColumn();
  }



  CompareDates(DateStart, Datdte) {
    if (DateStart.getTime() == Datdte.getTime())
      return true;
  }

  postPoneOverDue(postponeDate) {
    if (this.currentDate?.split('T')[0].toString() > postponeDate?.split('T')[0].toString()) {
      return true;
    }
  }
  //#region  Defect

  loadDefectDataOld(status: number) {
    if (this.Id != '0') {
      this.defectForm.patchValue(JSON.parse(localStorage.getItem('searchData') as string));
      this.pageNumber = this.dfm.pageNumber.value;
      this.rows = this.dfm.pageSize.value;
      this.Id = '0';
      this.defectForm.controls.excel.setValue('False');
      this.defectForm.controls.type.setValue('Defect');
    }


    this.selectionDefect = [];
    this.defectForm.controls.pageNumber.setValue(this.pageNumberDefect);
    this.defectForm.controls.pageSize.setValue(this.rowsDefect);
    //this.defectForm.controls.rights.setValue(this.showHiddenRights);
    if (localStorage.getItem('searchVessel')) {
      this.defectForm.controls.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.dfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {

      this.defectForm.controls.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.defectForm.controls.vesselId.setValue(environment.vesselId);
    }
    else {
      this.defectForm.controls.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    }
    this.defectForm.controls.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.defectForm.controls.excel.setValue('False');
    this.defectForm.controls.type.setValue('Defect');
    localStorage.setItem('searchData', JSON.stringify(this.defectForm.getRawValue()))
    this.ngxUiLoaderService.start();

    const selectedStatuses = this.defectForm.controls.defectStatusType.value;

    this.defectForm.controls.defectStatus.setValue(
      Array.isArray(selectedStatuses)
        ? selectedStatuses.join(',')
        : ''
    );
    const formData = this.defectForm.value;

    this.shipmasterService.getDefectList(formData)
      .subscribe(response => {
        this.defectFlag = status;
        this.dataSourceDefect = response.data;
        this.UnReadCount = response.data.filter(x => x.isRead == false);
        //  alert(this.UnReadCount)
        this.PageTotalDefectList = response.total.total;
        this.PageTotalDefect = this.UnReadCount.length;

        if (response.total == 0) {
          this.first = -1;
        }

        this.openDefectCount = response.total.openDefect;
        this.closeDefectCount = response.total.closeDefectCount;
        this.overdueDefectCount = response.total.overdueDefectCount;
        this.completedDefectCount = response.total.completedDefectCount;
        this.totalDefectCount = response.total.totalDefectCount;

        this.criticalOpenDefect = response.total.criticalOpenDefect;
        this.criticalCloseDefectCount = response.total.criticalCloseDefectCount;
        this.criticalOverdueDefectCount = response.total.criticalOverdueDefectCount;
        this.criticalCompletedDefectCount = response.total.criticalCompletedDefectCount;
        this.totalCriticalDefectCount = response.total.totalCriticalDefectCount;

        this.significantOpenDefect = response.total.significantOpenDefect;
        this.significantCloseDefectCount = response.total.significantCloseDefectCount;
        this.significantCompletedDefectCount = response.total.significantCompletedDefectCount;
        this.totalsignificantDefectCount = response.total.totalSignificantDefectCount;
        this.significantOverdueCount = response.total.significantOverdueCount;
        this.ngxUiLoaderService.stop();
      });
    this.ngxUiLoaderService.stop();
  }

  loadGDCDataOld(status: number) {

    if (this.Id != '0') {
      this.defectForm.patchValue(JSON.parse(localStorage.getItem('searchData') as string));
      this.pageNumber = this.dfm.pageNumber.value;
      this.rows = this.dfm.pageSize.value;
      this.Id = '0';
      this.defectForm.controls.excel.setValue('False');
      this.defectForm.controls.type.setValue('Defect');
    }


    this.selectionDefect = [];
    this.defectForm.controls.pageNumber.setValue(this.pageNumberDefect);
    this.defectForm.controls.pageSize.setValue(this.rowsDefect);
    //this.defectForm.controls.rights.setValue(this.showHiddenRights);
    if (localStorage.getItem('searchVessel')) {
      this.defectForm.controls.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.dfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {

      this.defectForm.controls.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.defectForm.controls.vesselId.setValue(environment.vesselId);
    }
    else {
      this.defectForm.controls.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    }
    this.defectForm.controls.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.defectForm.controls.excel.setValue('False');
    this.defectForm.controls.type.setValue('Defect');
    localStorage.setItem('searchData', JSON.stringify(this.defectForm.getRawValue()))
    this.ngxUiLoaderService.start();

    const selectedStatuses = this.defectForm.controls.defectStatusType.value;

    this.defectForm.controls.defectStatus.setValue(
      Array.isArray(selectedStatuses)
        ? selectedStatuses.join(',')
        : ''
    );

    const formData = this.defectForm.value;
    this.shipmasterService.getGuaranteeDefectClaimList(formData)
      .subscribe(response => {
        this.defectFlag = status;
        this.dataSourceGuaranteeDefectClaim = response.data;
        this.UnReadCount = response.data.filter(x => x.isRead == false);
        //  alert(this.UnReadCount)
        this.PageTotalGDCList = response.total.total;
        this.PageTotalDefect = this.UnReadCount.length;

        if (response.total == 0) {
          this.first = -1;
        }

        this.openDefectCount = response.total.openDefect;
        this.closeDefectCount = response.total.closeDefectCount;
        this.overdueDefectCount = response.total.overdueDefectCount;
        this.completedDefectCount = response.total.completedDefectCount;
        this.totalDefectCount = response.total.totalDefectCount;

        this.criticalOpenDefect = response.total.criticalOpenDefect;
        this.criticalCloseDefectCount = response.total.criticalCloseDefectCount;
        this.criticalOverdueDefectCount = response.total.criticalOverdueDefectCount;
        this.criticalCompletedDefectCount = response.total.criticalCompletedDefectCount;
        this.totalCriticalDefectCount = response.total.totalCriticalDefectCount;

        this.significantOpenDefect = response.total.significantOpenDefect;
        this.significantCloseDefectCount = response.total.significantCloseDefectCount;
        this.significantCompletedDefectCount = response.total.significantCompletedDefectCount;
        this.totalsignificantDefectCount = response.total.totalSignificantDefectCount;
        this.significantOverdueCount = response.total.significantOverdueCount;
        this.ngxUiLoaderService.stop();
      });
    this.ngxUiLoaderService.stop();
  }


  loadGDCDataToStatus(value: number) {
    this.pageNumberDefect = 0;
    this.first = 0;
    this.SearchSubmit();
  }

  onPageChangeGDC(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsDefect = event.rows;
      this.pageNumberDefect = event.page;
      this.SearchSubmit();
    }
  }

  onPageChangeDefect(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsDefect = event.rows;
      this.pageNumberDefect = event.page;
      this.SearchSubmit();
    }
  }


  //#region Pagination 24.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }

  loadDataDefectToStatus(value: number) {
    this.pageNumberDefect = 0;
    this.first = 0;
    this.SearchSubmit();
  }





  AddDefect() {
    this.router.navigate(['/pmsOverview/addDefectManagement/' + btoa('0') + '/' + btoa('0') + '/' + btoa(this.isSEP.toString())]);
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
            this.SearchSubmit();
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  UnArchiveGDCData() {
    var message = ""
    var title = "";
    // if (this.flag == 1) {
    message = "Un-archived successfully.";
    title = "you want to un-archive data."

    const numSelected = this.dataSourceGuaranteeDefectClaim.filter((val) => this.selectionDefect?.includes(val));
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
            this.SearchSubmit();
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
            this.SearchSubmit();
          })
        }
      })

    } else {
      this.swal.info('Select at least one row')
    }

  }
  DeleteGDCData() {
    var message = ""
    var title = "";

    message = "Archived successfully.";
    title = "you want to archive data."

    // }
    const numSelected = this.dataSourceGuaranteeDefectClaim.filter((val) => this.selectionDefect?.includes(val));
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
            this.SearchSubmit();
          })
        }
      })

    } else {
      this.swal.info('Select at least one row')
    }

  }


  exportAsXLSXGDC(data: any[]): void {
    this.excelName = 'Guarantee Defect Claim';
    if (this.defectForm.controls.significant.value == 'Significant') {
      this.excelName = 'Guarantee Defect Claim (Significants)';
    }
    if (this.defectForm.controls.significant.value == 'Critical') {
      this.excelName = 'Guarantee Defect Claim (Criticals)';
    }
    if (this.defectForm.controls.significant.value == 'Both') {
      this.excelName = 'Guarantee Defect Claim (Significants & Criticals)';
    }

    if (this.defectForm.controls.dueStatus.value == 'OverDue') {
      this.excelName = 'Guarantee Defect Claim (OverDue)';
    }
    if (this.defectForm.controls.dueStatus.value == 'Not OverDue') {
      this.excelName = 'Guarantee Defect Claim (Not OverDue)';
    }

    if (this.defectForm.controls.significant.value == 'Significant' && this.defectForm.controls.dueStatus.value == 'OverDue') {
      this.excelName = 'Guarantee Defect Claim (Significants & OverDue)';
    }
    if (this.defectForm.controls.significant.value == 'Critical' && this.defectForm.controls.dueStatus.value == 'OverDue') {
      this.excelName = 'Guarantee Defect Claim (Criticals & OverDue)';
    }
    if (this.defectForm.controls.significant.value == 'Both' && this.defectForm.controls.dueStatus.value == 'OverDue') {
      this.excelName = 'Guarantee Defect Claim (Significants & Criticals , OverDue)';
    }

    if (this.defectForm.controls.significant.value == 'Significant' && this.defectForm.controls.dueStatus.value == 'Not OverDue') {
      this.excelName = 'Guarantee Defect Claim (Significants & Not OverDue)';
    }
    if (this.defectForm.controls.significant.value == 'Critical' && this.defectForm.controls.dueStatus.value == 'Not OverDue') {
      this.excelName = 'Guarantee Defect Claim (Criticals & Not OverDue)';
    }
    if (this.defectForm.controls.significant.value == 'Both' && this.defectForm.controls.dueStatus.value == 'Not OverDue') {
      this.excelName = 'Guarantee Defect Claim (Significants & Criticals , Not OverDue)';
    }



    data = data.map(item => ({
      VesselName: item.vesselName, DefectNumber: item.defectNumber, Description: item.defectDescription, Reason: item.reasonName,
      ShipComponent: item.shipComponentName, Category: item.categoryName, DefectType: item.defectType,
      DefectSeverity: item.defectSeverity, IdentifiedDate: moment(new Date(item.identifiedDate)).format("DD-MMM-YYYY"), TargetDate: moment(new Date(item.targetDate)).format("DD-MMM-YYYY"),
      RectifiedDate: moment(new Date(item.rectifiedDate)).format("DD-MMM-YYYY") !== '01-Jan-1970' ? moment(new Date(item.rectifiedDate)).format("DD-MMM-YYYY") : '', JobAssignedOn: item.jobAssignedType, JobAssignedTo: item.roleName, ShoreAssistenceRequired: item.shoreAssistenceRequired, Status: item.defectStatus,


    }))
    data.forEach((item) => {

      delete item.defectId, delete item.isDeleted, delete item.vesselId
    })
    this.exportExcelService.exportAsExcelFile(data, this.excelName, this.excelName);
    this.ngxUiLoaderService.stop();
  }


  exportAsXLSXDefect(data: any[], isFromSearch: boolean = false): void {
    this.excelName = 'Defect Management';
    if (this.defectForm.controls.significant.value == 'Significant') {
      this.excelName = 'Defect Management (Significants)';
    }
    if (this.defectForm.controls.significant.value == 'Critical') {
      this.excelName = 'Defect Management (Criticals)';
    }
    if (this.defectForm.controls.significant.value == 'Both') {
      this.excelName = 'Defect Management (Significants & Criticals)';
    }

    if (this.defectForm.controls.dueStatus.value == 'OverDue') {
      this.excelName = 'Defect Management (OverDue)';
    }
    if (this.defectForm.controls.dueStatus.value == 'Not OverDue') {
      this.excelName = 'Defect Management (Not OverDue)';
    }

    if (this.defectForm.controls.significant.value == 'Significant' && this.defectForm.controls.dueStatus.value == 'OverDue') {
      this.excelName = 'Defect Management (Significants & OverDue)';
    }
    if (this.defectForm.controls.significant.value == 'Critical' && this.defectForm.controls.dueStatus.value == 'OverDue') {
      this.excelName = 'Defect Management (Criticals & OverDue)';
    }
    if (this.defectForm.controls.significant.value == 'Both' && this.defectForm.controls.dueStatus.value == 'OverDue') {
      this.excelName = 'Defect Management (Significants & Criticals , OverDue)';
    }

    if (this.defectForm.controls.significant.value == 'Significant' && this.defectForm.controls.dueStatus.value == 'Not OverDue') {
      this.excelName = 'Defect Management (Significants & Not OverDue)';
    }
    if (this.defectForm.controls.significant.value == 'Critical' && this.defectForm.controls.dueStatus.value == 'Not OverDue') {
      this.excelName = 'Defect Management (Criticals & Not OverDue)';
    }
    if (this.defectForm.controls.significant.value == 'Both' && this.defectForm.controls.dueStatus.value == 'Not OverDue') {
      this.excelName = 'Defect Management (Significants & Criticals , Not OverDue)';
    }



    data = data.map(item => ({
      VesselName: item.vesselName, DefectNumber: item.defectNumber, Description: item.defectDescription, Reason: item.reasonName,
      ShipComponent: item.shipComponentName, Category: item.categoryName, DefectType: item.defectType,
      // DefectSeverity: item.defectSeverity,
      DefectSeverity: isFromSearch ? item.defectClassification : item.defectSeverity,
      IdentifiedDate: moment(new Date(item.identifiedDate)).format("DD-MMM-YYYY"),
      TargetDate: moment(new Date(item.targetDate)).format("DD-MMM-YYYY"),
      RectifiedDate: moment(new Date(item.rectifiedDate)).format("DD-MMM-YYYY") !== '01-Jan-1970' ? moment(new Date(item.rectifiedDate)).format("DD-MMM-YYYY") : '',
      JobAssignedOn: item.jobAssignedType, JobAssignedTo: item.roleName, ShoreAssistenceRequired: item.shoreAssistenceRequired, Status: item.defectStatus,


    }))
    data.forEach((item) => {

      delete item.defectId, delete item.isDeleted, delete item.vesselId
    })
    this.exportExcelService.exportAsExcelFile(data, this.excelName, this.excelName);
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
      this.fileListDefectPostpone = [];
    }

    else
      this.swal.error('Please select defect to postpone.');
  }
  openModalEditPostpone(defectId) {
    $("#openModalDefectPostponeEdit").modal('show');
    this.shipmasterService.GetDefectPostPoneById(defectId).subscribe(response => {
      this.dataSourceDefectPostpone = response.data;
      if (response.data[0].postponeDate != null) {
        this.postponeDate = response.data[0].postponeDate.split("T")[0];
      }
      if (response.data[0].secondApproverId > 0) {
        this.IsSecondApprover = true;
        this.SecondApprover = response.data[0].secondApproverId;
      } else {
        this.IsSecondApprover = false;
        this.firstApprover = response.data[0].firstApproverId;
      }

    });

    //alert(defectPostponeId);
  }

  openExtensionPostponeDetail(defectId) {
    $("#openExtensionPostponeDetail").modal('show');
    this.shipmasterService.GetDefectPostPoneById(defectId).subscribe(response => {
      this.dataSourceDefectPostpone = response.data;
      if (response.data[0].postponeDate != null) {
        this.postponeDate = response.data[0].postponeDate.split("T")[0];
      }
      // if (response.data[0].secondApproverId > 0) {
      //   this.IsSecondApprover = true;
      //   this.SecondApprover = response.data[0].secondApproverId;
      // } else {
      //   this.IsSecondApprover = false;
      //   this.firstApprover = response.data[0].firstApproverId;
      // }
    });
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
          if (this.fileListDefectPostpone.filter(x => x.id == element.defectId).length > 0) {
            var file = this.fileListDefectPostpone.filter(x => x.id == element.defectId)[0].file;
            formData.append('file', file, file.name);
          }
          this.shipmasterService.defectPostpone(formData).subscribe(data => {
            if (data.message) {
              this.swal.success('defect postponed successfully.');
              this.selectionDefect = [];
              this.closeModalDefectpostpone();
              this.SearchSubmit();;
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
    $("#openModalDefectPostponeEdit").modal('hide');
    this.selectionDefect = [];
    this.fileListDefectPostpone = [];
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
            vesselId: vesselId,
            defectId: defectId,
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
          if (this.fileListDefectPostponeApproval.filter(x => x.id == element.defectId).length > 0) {
            var file = this.fileListDefectPostponeApproval.filter(x => x.id == element.defectId)[0].file;
            formData.append('file', file, file.name);
          }
          this.shipmasterService.ApproveDefectPostpone(formData).subscribe(data => {
            if (data.message) {
              this.swal.success('Postpone status update successfully.')
              this.selectionPost = [];
              this.closeDefectsPostponeApprove();
              this.SearchSubmit();;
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
          this.SearchSubmit();;
        }
      })
    }
  }
  //#endregion


  getLink(Id) {
    return `${btoa(Id)}`;
  }


  //#region Defect Postpone

  loadDefectPostpone(status: number) {


    if (this.Id != '0') {
      this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchDataPostpone') as string));
      this.pageNumberDefectPostpone = this.sfm.pageNumber.value;
      this.rowsDefectPostpone = this.sfm.pageSize.value;
      this.Id = '0';
      this.searchForm.controls.excel.setValue('False');
    }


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
    localStorage.setItem('searchDataPostpone', JSON.stringify(this.searchForm.getRawValue()))
    this.ngxUiLoaderService.start();

    const selectedStatuses = this.searchForm.controls.defectStatusType.value;

    this.searchForm.controls.defectStatus.setValue(
      Array.isArray(selectedStatuses)
        ? selectedStatuses.join(',')
        : ''
    );

    this.shipmasterService.GetPostPoneDefects(this.searchForm.value)
      .subscribe((response) => {
        this.flagDefectPostpone = status;
        this.PaginationDefectPO = 'Yes';
        this.postponeDefectsDataSource = response.data;
        this.postponeDefectPageTotal = response.total;
        //this.JobPostponeId = response.data.jobPostponeId;
        this.ngxUiLoaderService.stop();
      },





        (error) => {
          console.log(error);
          this.ngxUiLoaderService.stop();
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
      VesselName: item.vesselName, DefectNumber: item.defectNumber, Status: item.status, PostponeStatus: item.postponeStatus, Component: item.shipComponentName, TargetDate: moment(new Date(item.oldTargetDate)).format("DD-MMM-YYYY"), AssignTo: item.userName,
      PostponeDate: moment(new Date(item.postponeDate)).format("DD-MMM-YYYY")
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
      // const hasDeletedRecords = this.selectionDefectPostpone.some(data => data.isDeleted === true);

      // if (hasDeletedRecords) {
      //   this.swal.error('You cannot approve or reject Archived (Deleted) records. Please uncheck them.');
      //   return; 
      // }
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

  addAttachmentCollapseDefect() {
    this.defectAttachmentfrm.controls.shipAttachmentId.setValue(0);
    this.defectAttachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrlDefect = undefined;
    this.defectmyFiles = []; this.defectlistOfFiles = [];
    this.defectAttachmentpkey = 0;
  }

  submitDefectAttachmentfrm(form: any) {
    if (this.DefectPostponeId == 0) {
      this.swal.error('Please add (select) the postpone defect.');
      return;
    }
    if (this.defectmyFiles.length === 0 && this.fileUrlDefect == undefined) {
      this.swal.error('Please add attachment.');
      return;
    } if (this.defectAttachmentpkey > 0 || this.defectAttachmentpkey != null) {
      this.datfm.shipAttachmentId.setValue(this.defectAttachmentpkey);
    }
    else {
      this.datfm.shipAttachmentId.setValue(0);
    }

    this.datfm.tablePkeyId.setValue(this.DefectPostponeId);
    this.datfm.tableName.setValue('tblDefectPostpone');
    this.datfm.pageName.setValue('Defect Postpone Approval');
    this.datfm.vesselId.setValue(this.DefectVesselId);
    let formValues = form.value;
    formValues.defectPostponeId = this.DefectPostponeId;

    this.ngxUiLoaderService.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    if (this.fileToUpload != null) {
      this.defectmyFiles.forEach((f) => fmdata.append('attachment', f));
      //fmdata.append('attachment', this.myFiles);
    }
    this.shipmasterService.addattachment(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.CloseDefectAttachmentFrm();
          (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
          this.loadDefectAttachment(0);
          this.defectmyFiles.length === 0;
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          // this.clearattachmentfrm(); 
          (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
          this.CloseDefectAttachmentFrm(); this.loadDefectAttachment(0);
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

  defectPostponePage() {
    localStorage.setItem('DefPost', 'True');
  }
  getCode(str) {
    let newString = str.substring(str.length - 3);
    return newString;
  }

 defectpostPoneEdit() {
    var flag;
    let defectPostpone: any[] = [];
    $("#tblEditDefectPostpone tr").each(function () {
      var defectId = $(this).find("label:first").attr('id');
      var defectPostponeId = $(this).find("p:first").attr('id');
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
              defectPostponeId: defectPostponeId,
              oldTargetDate: tagetDate,
              postponeDate: $('#defectPostponeDate' + defectId).val(),
              firstApprover: $('#defectAssigneTo' + defectId).val(),
              secondApprover: $('#defectAssigneToSeconnd' + defectId).val(),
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
          if (this.fileListDefectPostpone.filter(x => x.id == element.defectId).length > 0) {
            var file = this.fileListDefectPostpone.filter(x => x.id == element.defectId)[0].file;
            formData.append('file', file, file.name);
          }
          this.ngxUiLoaderService.start();
          this.shipmasterService.editDefectPostpone(formData).subscribe(data => {
            if (data.message) {
              this.ngxUiLoaderService.stop();
              this.swal.success('defect postponed successfully.');
              this.selectionDefect = [];
              this.closeModalDefectpostpone();
              this.SearchSubmit();;
              this.loadDefectPostpone(0);

            }
          })
          this.ngxUiLoaderService.stop();
        });
      }
      else {
        this.swal.error('Please select valid defects to postpone.');
      }
    }
  }
  saveExtension() {
    let flag = '';
    let payloads: any[] = [];

    $("#tblExtendDefectPostpone tbody tr").each((index, element) => {
      let defectId = $(element).find("label:first").attr('id');

      if (defectId && parseInt(defectId) > 0) {

        let postponeDate = $('#extensionDate' + defectId).val();
        let remarks = $('#extensionRemarks' + defectId).val();

        if (!postponeDate) {
          flag = 'PostponeDate Missing';
          return false;
        }

        if (!remarks || remarks.toString().trim() === '') {
          flag = 'Remarks Missing';
          return false;
        }

        payloads.push({
          defectId: parseInt(defectId),
          newPostponeDate: postponeDate,
          remarks: remarks.toString().trim()
        });
      }
    });

    if (flag === 'PostponeDate Missing') {
      this.swal.error('Postpone date is missing. Please select a date.');
      return;
    }
    if (flag === 'Remarks Missing') {
      this.swal.error('Postpone remarks are missing. Please enter remarks.');
      return;
    }

    if (payloads.length > 0) {
      this.ngxUiLoaderService.start();

      payloads.forEach(payload => {
        this.shipmasterService.extendDefectPostponeDate(payload).subscribe(
          (response: any) => {
            this.ngxUiLoaderService.stop();
            if (response && response.message) {
              this.swal.success(response.message);
              this.closeModalExtensionDefectpostpone();
              this.loadDefectPostpone(0);
            }
          },
          (error) => {
            this.ngxUiLoaderService.stop();
            this.swal.error('Error extending postpone date.');
          }
        );
      });
    } else {
      this.swal.error('No valid defect found to extend.');
    }
  }

  onActionChange(event: Event, defectPostponeId) {
    const selectedValue = (event.target as HTMLSelectElement).value;

    const elementId = 'defectAssigneTo' + defectPostponeId;
    const inputElement = document.getElementById(elementId) as HTMLInputElement;



    if (selectedValue == "Approved") {
      inputElement.style.display = 'block'; // Hide the element
    }
    else {
      inputElement.style.display = 'none'; // Show the element
    }

  }

  //#region Customize Column

  showDialog() {
    this.displayDialog = true;
    let tableName = 'tblDefect';
    let HeaderName = this.HeaderName;
    this.shipmasterService.DefectModifyColumn(this.authStatusService.userId(), tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
        this.displayDialog = true;
      });
  }

  updateSave() {
    this.shipmasterService.updateDefectModifyColumn(this.modifiycolumnList).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false;
      this.loadDefectModifyColumn();
      // this.loadFleetVessels();
    })
  }

  loadDefectModifyColumn() {
    let tableName = 'tblDefect';
    let HeaderName = this.HeaderName;
    this.shipmasterService.DefectModifyColumn(this.authStatusService.userId(), tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });

  }

  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }
  //#endregion
  canPostpone(item: any): boolean {
    if (!item) return false;

    if ((item.isSignificant || item.isCritical) && item.defectStatus === 'Open') {
      if (item.identifiedDate && item.targetDate) {
        const idDate = new Date(item.identifiedDate);
        const tgtDate = new Date(item.targetDate);
        const diffTime = tgtDate.getTime() - idDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays >= 60) {
          return false;
        }
      }
    }
    else if (item.defectStatus === 'Open') {
      const count = item.postponeCount || 0;
      if (count >= 2) {
        return false;
      }
    }
    return true;
  }

  canExtendPostpone(data: any): boolean {
    if (data.status === 'Closed') {
      return false;
    }
    if (data.isPostpone < 2 && data.postponeStatus !== 'Approved') {
      return false;
    }

    if (data.isCritical === true || data.isSignificant === true) {
      if (data.identifiedDate && data.postponeDate) {
        const idDate = new Date(data.identifiedDate);
        const postDate = new Date(data.postponeDate);

        const diffTime = Math.abs(postDate.getTime() - idDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 60;
      }
      return false;
    }
    if (data.postponeCount >= 2) {
      return true;
    }
    return false;
  }

  getMaxDate(item: any): string {
    if (!item || !item.targetDate) return '';
    let limitDate = new Date();

    if (item.isSignificant || item.isCritical) {
      if (item.identifiedDate) {
        limitDate = new Date(item.identifiedDate);
        limitDate.setDate(limitDate.getDate() + 60);
      } else {
        limitDate = new Date(item.targetDate);
        limitDate.setDate(limitDate.getDate() + 30);
      }
    } else {
      limitDate = new Date(item.targetDate);
      limitDate.setDate(limitDate.getDate() + 90);
    }
    const yyyy = limitDate.getFullYear();
    const mm = String(limitDate.getMonth() + 1).padStart(2, '0');
    const dd = String(limitDate.getDate()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd}`;
  }

  archivePostponeDefect(defectPostponeId: number) {
    var message = ""
    var title = "";
    message = "Archived successfully.";
    title = "you want to archive data."

    Swal.fire({
      title: 'Are you sure?',
      text: title,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {

      if (result.isConfirmed) {

        this.shipmasterService.archivePostponeDefect(defectPostponeId).subscribe({
          next: (result: any) => {
            this.swal.success(message);
            this.loadDefectPostpone(0);
          },
          error: (err) => {
            Swal.fire('Error!', 'Something went wrong while archiving.', 'error');
            console.error(err);
          }
        });
      }
    });
  }
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '550px',
      header: 'Import Defects', data: { modalTitle: "", tablename: "tblDefect" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.SearchSubmit();;
      }
    });
  }
  exportLoadSheet() {
    let workbook = new Workbook();
    let worksheet = workbook.addWorksheet('Defects');
    worksheet.columns = [
      { header: 'vessel', key: 'vessel', width: 12 },
      { header: 'DefectClassification', key: 'DefectClassification', width: 20 },
      { header: 'Reason', key: 'Reason', width: 12 },
      { header: 'DefectCategory', key: 'DefectCategory', width: 17 },
      { header: 'DefectSubCategory', key: 'DefectSubCategory', width: 25 },
      { header: 'IsSignificant', key: 'IsSignificant', width: 13 },
      { header: 'ShipComponentCode', key: 'ShipComponentCode', width: 20 },
      { header: 'IdentifiedDate', key: 'IdentifiedDate', width: 15 },
      // { header: 'TargetDate', key: 'TargetDate', width: 13 },
      { header: 'JobAssignedOn', key: 'JobAssignedOn', width: 15 },
      { header: 'JobAssignedTo', key: 'JobAssignedTo', width: 15 },
      { header: 'ShoreAssistanceRequired', key: 'ShoreAssistanceRequired', width: 25 },
      { header: 'Description', key: 'Description', width: 15 },
      { header: 'ActionToRectify', key: 'ActionToRectify', width: 16 },
      { header: 'ActionToPrevent', key: 'ActionToPrevent', width: 17 },
      { header: 'Site', key: 'Site', width: 7 },
      // { header: 'IsCritical', key: 'IsCritical', width: 10 },
    ];

    let header: any = [];
    let headerRow = worksheet.addRow(header);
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
    const requiredColumns = ['A1', 'B1', 'C1', 'D1', 'E1', 'H1', 'L1'];
    requiredColumns.forEach((cellPos) => {
      worksheet.getCell(cellPos).font = {
        color: { argb: 'FFFFFF' },
      };
      worksheet.getCell(cellPos).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF0000' }
      };
    });


    workbook.xlsx.writeBuffer().then((data) => {
      let blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      fs.saveAs(blob, 'Defect_LoadSheet.xlsx');
    });
  }

 SearchSubmit(isExcel: boolean = false) {
  if (this.Id != '0') {
    const savedSearchData = localStorage.getItem('searchData');

    if (savedSearchData) {
      const searchData = JSON.parse(savedSearchData);
      this.defectForm.patchValue(searchData);
      this.defectSearchForm.patchValue(searchData);
    }

    this.pageNumber = this.dfm.pageNumber.value;
    this.rows = this.dfm.pageSize.value;
    this.Id = '0';

    this.defectForm.controls.excel.setValue('False');
    this.defectForm.controls.type.setValue('Defect');
  }

  // 1. Sync Vessel & Fleet Context
  const searchVessel = localStorage.getItem('searchVessel');

  if (this.targetLoc === 'Vessel' || environment.location === 'Vessel') {
    // Vessel portal: use the current vessel only
    this.VesselId = String(environment.vesselId);
    this.defectForm.controls.vesselId.setValue(String(environment.vesselId));
  } else if (searchVessel) {
    // Fleet/office portal: support multiple vessel IDs, e.g. "1,2,3"
    this.VesselId = searchVessel;
    this.defectForm.controls.vesselId.setValue(searchVessel);
  } else {
    // Use the existing vessel selection
    this.defectForm.controls.vesselId.setValue(
      this.VesselId != null ? String(this.VesselId) : '0'
    );
  }

  // Keep both forms synchronized to prevent payload overwrites
  const vesselId = this.defectForm.controls.vesselId.value;

  this.defectSearchForm.controls.vesselId?.setValue(vesselId);
  this.dfm?.vesselId?.setValue(vesselId);

  const searchFleet = localStorage.getItem('searchFleet');

  if (searchFleet) {
    this.FleetId = searchFleet;
  }

  this.defectForm.controls.fleetId.setValue(this.FleetId ?? 0);
  this.defectSearchForm.controls.fleetId?.setValue(this.FleetId ?? 0);

  this.defectForm.controls.pageNumber.setValue(this.pageNumberDefect);
  this.defectForm.controls.pageSize.setValue(this.rowsDefect);

  // 2. Excel flag and defect type
  this.defectForm.controls.excel.setValue(isExcel ? 'True' : 'False');
  this.defectForm.controls.type.setValue(this.isSEP ? 'SEP' : 'Defect');

  // 3. Guarantee claim flag
  this.defectForm.controls.IsGC.setValue(
    this.isGuaranteeDefect ? 'True' : 'False'
  );

  // 4. Normalize NULL dropdown values
  if (this.dsfm) {
    if (this.dsfm.filterType?.value == null) {
      this.dsfm.filterType.setValue(8);
    }

    if (this.dsfm.defectClassificationId?.value == null) {
      this.dsfm.defectClassificationId.setValue('');
    }

    if (this.dsfm.reasonId?.value == null) {
      this.dsfm.reasonId.setValue('');
    }

    if (this.dsfm.defectCategoryId?.value == null) {
      this.dsfm.defectCategoryId.setValue('');
    }

    if (this.dsfm.defectTypeId?.value == null) {
      this.dsfm.defectTypeId.setValue('');
    }
  }

  // 5. Format multi-select statuses
  const selectedStatuses = this.defectForm.controls.defectStatusType.value;

  this.defectForm.controls.defectStatus.setValue(
    Array.isArray(selectedStatuses)
      ? selectedStatuses.join(',')
      : ''
  );

  // 6. Merge both forms into the API payload
  const combinedPayload = {
    ...this.defectForm.getRawValue(),
    ...this.defectSearchForm.getRawValue(),

    // Explicitly preserve the correct vessel and fleet values
    vesselId: vesselId,
    fleetId: this.FleetId ?? 0,

    // Ensure Excel flag and defect type are preserved
    excel: isExcel ? 'True' : 'False',
    type: this.isSEP ? 'SEP' : 'Defect',
    IsGC: this.isGuaranteeDefect ? 'True' : 'False',

    pageNumber: this.pageNumberDefect,
    pageSize: this.rowsDefect
  };

  localStorage.setItem('searchData', JSON.stringify(combinedPayload));

  // 7. Execute API search
  this.ngxUiLoaderService.start();

  this.shipmasterService
    .DefectSideSearch(combinedPayload)
    .subscribe({
      next: (response: any) => {
        this.SearchPagination = 'Yes';
        this.SimplePagination = 'No';

        if (isExcel) {
          if (!this.isGuaranteeDefect) {
            this.exportAsXLSXDefect(
              JSON.parse(JSON.stringify(response.data)),
              true
            );
          } else {
            this.exportAsXLSXGDC(
              JSON.parse(JSON.stringify(response.data))
            );
          }
        } else {
          // Bind data source
          if (this.isGuaranteeDefect) {
            this.dataSourceGuaranteeDefectClaim = response.data;
          } else {
            this.dataSourceDefect = response.data;
          }

          // Unread items count
          if (Array.isArray(response.data)) {
            this.UnReadCount = response.data.filter(
              (x: any) => x.isRead === false
            );

            this.PageTotalDefect = this.UnReadCount.length;
          }

          // Bind analytics and total counts
          if (typeof response.total === 'object' && response.total !== null) {
            this.PageTotalDefectList = response.total.total ?? 0;

            this.openDefectCount = response.total.openDefect;
            this.closeDefectCount = response.total.closeDefectCount;
            this.overdueDefectCount = response.total.overdueDefectCount;
            this.completedDefectCount = response.total.completedDefectCount;
            this.totalDefectCount = response.total.totalDefectCount;

            this.criticalOpenDefect = response.total.criticalOpenDefect;
            this.criticalCloseDefectCount =
              response.total.criticalCloseDefectCount;
            this.criticalOverdueDefectCount =
              response.total.criticalOverdueDefectCount;
            this.criticalCompletedDefectCount =
              response.total.criticalCompletedDefectCount;
            this.totalCriticalDefectCount =
              response.total.totalCriticalDefectCount;

            this.significantOpenDefect =
              response.total.significantOpenDefect;
            this.significantCloseDefectCount =
              response.total.significantCloseDefectCount;
            this.significantCompletedDefectCount =
              response.total.significantCompletedDefectCount;
            this.totalsignificantDefectCount =
              response.total.totalSignificantDefectCount;
            this.significantOverdueCount =
              response.total.significantOverdueCount;
          } else {
            this.PageTotalDefectList = response.total ?? 0;
          }

          if (this.PageTotalDefectList === 0) {
            this.first = -1;
          }
        }

        this.ngxUiLoaderService.stop();
      },
      error: () => {
        this.ngxUiLoaderService.stop();
      }
    });
}

  onComponentCategorySelect(event: any) {
    let isSelect = event.categoryId;
    if (isSelect) {
      this.selectComponentCategory.push(event.categoryId);
    }
  }

  onComponentCategorySelectAll(event: any) {
    if (event)
      this.selectComponentCategory = event.map((x: { categoryId: any; }) => x.categoryId);
  }

  onComponentCategoryDeSelect(event: any) {
    let rindex = this.selectComponentCategory.findIndex(categoryId => categoryId == event.categoryId);
    if (rindex != -1) {
      this.selectComponentCategory.splice(rindex, 1)
    }
  }

  onComponentCategoryDeSelectAll(event: any) {
    this.selectComponentCategory.length = 0;
  }

  SearchReset() {
    //this.page = 1; 
    this.pageNumberDefect = 0;
    this.first = 0;
    this.defectForm.controls.keyword.setValue('');
    this.defectSearchForm.reset();
    this.dfm.pageNumber.setValue(1);
    this.SearchSubmit();
    this.setClassificationSelection();
  }

  SideNavLoad() {

    if (this.checkFlag === false) {

      this.checkFlag = true;

      this.sfm.keyword.setValue('');
      this.loadDefectType();
      this.loadReason();
      this.loadCategory();
      this.CheckCategory();
    }
  }


  tabSelect(tab) {

    this.isDirectSearch = false;
    this.activeTab = tab;
    this.currentPage = 0;

    if (tab === 'tab5') {

      this.isGuaranteeDefect = false;
      this.resetClassificationSelection();

      this.selectionDefect = [];

      this.loadReasonMasterofDefect();
      this.loadUsers();
      this.SearchSubmit();
      this.loadDefectModifyColumn();

    }
    else if (tab === 'tab6') {

      this.isGuaranteeDefect = false;
      this.resetClassificationSelection();

      this.selectionDefectPostpone = [];

      this.loadDefectPostpone(0);
      this.loadDefectAttachment(0);
      this.fillattachmenttype();
      this.loadUser();

    }
    else if (tab === 'tab7') {

      this.isGuaranteeDefect = true;

      this.selectionDefect = [];

      this.setClassificationSelection();

      this.loadReasonMasterofDefect();
      this.loadUsers();
      this.SearchSubmit();
      this.loadDefectModifyColumn();
    }
  }

  setClassificationSelection() {

    const control = this.defectSearchForm.get('defectClassificationId');

    if (this.isGuaranteeDefect === true) {

      const guaranteeClaim = this.severities.find(
        x => x.defectClassification === 'Guarantee Claim'
      );

      if (guaranteeClaim) {
        control?.setValue([guaranteeClaim.defectClassificationId]);
        this.isDefectClassificationDisable = true;
      }

    } else {
      this.resetClassificationSelection();
    }
  }

  resetClassificationSelection() {
    const control = this.defectSearchForm.get('defectClassificationId');

    control?.setValue([]);
    this.isDefectClassificationDisable = false;
  }


  loadDefectSeverity() {
    this.unitservice.getDefectSeverities(0)
      .subscribe((response) => {
        if (response.status) {
          this.severities = response.data;
        } else {
          this.severities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadReason() {
    this.typemasterService.getReasonMasters(0)
      .subscribe((response) => {
        if (response.status) {
          this.reasons = response.data.filter(x => x.reasonType == 'Defect');
        } else {
          this.reasons = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadCategory() {
    this.typemasterService.GetcategoryList(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType == 'Defect');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadDefectType() {
    this.unitservice.getDefectTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.defectsTypes = response.data;
        } else {
          this.defectsTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadTemplates() {
    this.unitservice.getTemplates()
      .subscribe((response) => {
      this.templates = response.data;
        // if (response.status) {
        //   this.templates = response.data;          
        // } else {
        //   this.templates = [];
        // }
      },
        (error) => {
          console.log(error);
        })
  }



  CheckCategory() {
    var categoryId = this.defectSearchForm.controls.defectCategoryId.value;

    var categoryIds = Array.isArray(categoryId)
      ? categoryId
      : categoryId ? [categoryId] : [];

    this.filterddefects = this.defectsTypes?.filter(x =>
      categoryIds.includes(Number(x.categoryId))
    );
  }



  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }

  checkDates() {
    const fromDate = this.dsfm.fromDate.value;
    const toDate = this.dsfm.toDate.value;

    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);

      if (to < from) {
        this.swal.info('To date must be greater than or equal to From date');
        this.dsfm.toDate.setValue(null);
      }
    }
    if (fromDate == '' || toDate == '') {
      this.dsfm.fromDate.setValue(this.FormattedFromDate);
      this.dsfm.toDate.setValue(this.FormattedToDate);
      return;
    }
  }
openHistoryPopup(row: any) {
  const tableName = 'tblDefect'; 
  const pk = row.defectId.toString();

  this.auditService.getRecordHistory(tableName, pk).subscribe((logs: any[]) => {
    
    if (!logs || logs.length === 0) {
      this.swal.info("No history found for this record."); 
      return;
    }

    let totalRelated = 0;
    logs.forEach(log => {
      if (log.relatedRecordsCount > 0) {
        totalRelated += log.relatedRecordsCount;
      }
    });

    const groupData = {
      tableName: logs[0].tableName || tableName, 
      primaryKey: pk,
      recordName: logs[0].recordName || pk, 
      latestOperation: logs[0].operation,
      latestUser: logs[0].userName,
      lastChangeDate: logs[0].changedDate,
      totalChanges: logs.length,
      
      totalRelatedCount: totalRelated, 
      
      history: logs 
    };

    this.dialog.open(CommonHistoryPopupComponentComponent, {
      showHeader: false,
      width: '90%',
      styleClass: 'outside-scroll-dialog',
      contentStyle: { "overflow": "auto", "padding": "0" },
      baseZIndex: 10000,
      dismissableMask: true,
      data: {
        auditGroupData: groupData 
      }
    });

  });
}
openPostponeHistoryPopup(row: any) {
  const tableName = 'tblDefectPostpone'; 
  const pk = row.defectPostponeId.toString();

  this.auditService.getRecordHistory(tableName, pk).subscribe((logs: any[]) => {
    
    if (!logs || logs.length === 0) {
      this.swal.info("No history found for this record."); 
      return;
    }

    let totalRelated = 0;
    logs.forEach(log => {
      if (log.relatedRecordsCount > 0) {
        totalRelated += log.relatedRecordsCount;
      }
    });

    const groupData = {
      tableName: logs[0].tableName || tableName, 
      primaryKey: pk,
      recordName: logs[0].recordName || pk, 
      latestOperation: logs[0].operation,
      latestUser: logs[0].userName,
      lastChangeDate: logs[0].changedDate,
      totalChanges: logs.length,
      
      totalRelatedCount: totalRelated, 
      
      history: logs 
    };

    this.dialog.open(CommonHistoryPopupComponentComponent, {
      showHeader: false,
      width: '90%',
      styleClass: 'outside-scroll-dialog',
      contentStyle: { "overflow": "auto", "padding": "0" },
      baseZIndex: 10000,
      dismissableMask: true,
      data: {
        auditGroupData: groupData 
      }
    });

  });
}
}

