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
import { VesselLevelService } from 'src/app/services/vessel-level.service';
//1.5.2024

// import { Title } from '@angular/platform-browser';

// interface EventGroupMeta {
//   type: string;
// }  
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
  excelName:any;
  //#region  Select Component   

  selectVessel: string[] = [];
  defectFlag;
  PageTotalDefect: number = 0;
  //#endregion
  isprocedureChecked: any = false;
  activeTab: any;
  workOrderVessel: any;
  cause: any;
  POCalPageTotal: number;

  postponePageTotal: number; postponeDefectPageTotal: number;
  pageTotal: number;
  dataDefectPostpone: any[];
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
  inProgresDefectCount: any;PageTotalGDCList: number = 0;
  completedDefectCount: number = 0; criticalOpenDefect: number = 0; criticalCloseDefectCount: number = 0; criticalOverdueDefectCount: number = 0; criticalCompletedDefectCount: number = 0;
  significantOpenDefect: number = 0; significantCloseDefectCount: number = 0; significantCompletedDefectCount: number = 0;
  dataSourceDefectPostpone: any[];
  postReasons: any;

  first: number = 0;
  posponeUsers: any;dataSourceGuaranteeDefectClaim: any[];
displayDialog: boolean = false;
  HeaderName: string[] = ['VesselName', 'Reference', 'Status', 'Defect Category', 'Defect Classification', 'Reason/Cause', 'Ship Component', 'BDD', 'Identified Date', 'Target Date','Rectified Date','Assigned To','Shore Assistence Required'];
  modifiycolumnList: any[];
  constructor(private router: Router, private route: ActivatedRoute, private exportExcelService: ExportExcelService, private fb: FormBuilder, private shipmasterService: ShipmasterService,
    private typemasterService: TypemasterService, private swal: SwalToastService, private userManagementService: UserManagementService, private vesselManagementService: VesselManagementService, private authStatusService: AuthStatusService, private ngxUiLoaderService: NgxUiLoaderService,public vesselLevelService:VesselLevelService,) {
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
    this.currentDate = moment(new Date()).format('YYYY-MM-DD');
    this.DefectId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);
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
      defectStatus: [''],
      dueStatus: [''],
      type: [''],
      significant: ['']
    });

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
  }

  ngAfterViewInit() {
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
    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
      this.loadDefectData(0);
      this.loadDefectModifyColumn();
      this.isMultiSelectDisable = true;
    }
    else {
      // this.loadUserFleetData();    
      this.searchForm.controls.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.defectForm.controls.fleetId.setValue(localStorage.getItem('searchFleet'));
      if (localStorage.getItem('DefPost') == 'True') {
        this.loadDefectPostpone(0);
      }
      else
        this.filteredVessels();
    }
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

  //#endregion


  //#region  Side Nav 2  
  tabSelect(tab) {
    // if(localStorage.getItem('searchVessel')){
    //   this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
    //    }
    this.isDirectSearch = false;
    this.activeTab = tab;
    this.currentPage = 0;

    if (tab == 'tab5') {
      this.selectionDefect = [];
      this.loadReasonMasterofDefect();
      this.loadUsers();
      this.loadDefectData(0);
      this.loadDefectModifyColumn();
    }
    else if (tab == 'tab6') {
      this.selectionDefectPostpone = [];
      this.loadDefectPostpone(0);
      this.loadDefectAttachment(0);
      this.fillattachmenttype();
      this.loadUser();
    }
else if (tab == 'tab7') {
      this.selectionDefect = [];
      this.loadReasonMasterofDefect();
      this.loadUsers();
      this.loadGDCData(0);
      this.loadDefectModifyColumn();
    }
  }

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
  CloseopenModalDefectPostponeDetail() {
    $("#openModalDefectPostponeDetail").modal('hide');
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



  // loadUserFleetData() {
  //   this.userManagementService.loadUserFleet(0, this.authStatusService.userId())
  //     .subscribe(response => {
  //       this.myFleet = response.data;
  //       if (response.data.filter(x => x.fleetName == 'Default Vessels').length > 0) {
  //         var defaultFleetId = response.data.filter(x => x.fleetName == 'Default Vessels')[0]['userFleetId'];
  //         this.searchForm.controls.fleetId.setValue(defaultFleetId);
  //         this.filteredVessels(localStorage.getItem('searchFleet'));
  //       }
  //     });
  // }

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
    this.loadDefectData(0);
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

  loadDefectData(status: number) {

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
    //this.page = 1; 
    this.pageNumberDefect = 0;
    this.first = 0;
    this.loadDefectData(this.defectFlag);
  }
  clearSearchInputDefect() {
    this.defectForm.controls.keyword.setValue('');
    this.applyFilterDefect();
  }

  //#region Pagination 24.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }

  loadDataDefectToStatus(value: number) {
    this.pageNumberDefect = 0;
    this.first = 0;
    this.loadDefectData(value);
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
    this.router.navigate(['/pmsOverview/addDefectManagement/' + btoa('0') + '/' + btoa('0')]);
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
    this.defectForm.controls.pageNumber.setValue(this.pageNumberDefect);
    this.defectForm.controls.pageSize.setValue(this.rowsDefect);

    this.defectForm.controls.excel.setValue('True');

    if (localStorage.getItem('searchVessel')) {
      this.defectForm.controls.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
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
    // this.defectForm.controls.excel.setValue('False');
    this.shipmasterService.getDefectList(this.defectForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else

          this.exportAsXLSXDefect(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSXDefect(data: any[]): void {
    this.excelName = 'Defect Management';
    if(this.defectForm.controls.significant.value=='Significant'){
      this.excelName = 'Defect Management (Significants)';
    }
    if(this.defectForm.controls.significant.value=='Critical'){
      this.excelName = 'Defect Management (Criticals)';
    }
    if(this.defectForm.controls.significant.value=='Both'){
      this.excelName = 'Defect Management (Significants & Criticals)';
    }

    if(this.defectForm.controls.dueStatus.value=='OverDue'){
      this.excelName = 'Defect Management (OverDue)';
    }
     if(this.defectForm.controls.dueStatus.value=='Not OverDue'){
      this.excelName = 'Defect Management (Not OverDue)';
    }

if(this.defectForm.controls.significant.value=='Significant' && this.defectForm.controls.dueStatus.value=='OverDue')
{
  this.excelName = 'Defect Management (Significants & OverDue)';
}
if(this.defectForm.controls.significant.value=='Critical' && this.defectForm.controls.dueStatus.value=='OverDue')
{
  this.excelName = 'Defect Management (Criticals & OverDue)';
}
if(this.defectForm.controls.significant.value=='Both' && this.defectForm.controls.dueStatus.value=='OverDue')
{
  this.excelName = 'Defect Management (Significants & Criticals , OverDue)';
}

if(this.defectForm.controls.significant.value=='Significant' && this.defectForm.controls.dueStatus.value=='Not OverDue')
{
  this.excelName = 'Defect Management (Significants & Not OverDue)';
}
if(this.defectForm.controls.significant.value=='Critical' && this.defectForm.controls.dueStatus.value=='Not OverDue')
{
  this.excelName = 'Defect Management (Criticals & Not OverDue)';
}
if(this.defectForm.controls.significant.value=='Both' && this.defectForm.controls.dueStatus.value=='Not OverDue')
{
  this.excelName = 'Defect Management (Significants & Criticals , Not OverDue)';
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

  // HideDefects() {
  //   var message = ""
  //   var title = "";
  //   message = "Defect hide successfully.";
  //   title = "you want to hide defect."
  //   const numSelected = this.dataSourceDefect.filter((val) => this.selectionDefect?.includes(val));
  //   if (numSelected.length > 0) {

  //     Swal.fire({
  //       title: 'Are you sure?',
  //       text: title,
  //       icon: 'warning',
  //       showCancelButton: true,
  //       confirmButtonText: 'Yes',
  //       cancelButtonText: 'No'
  //     }).then((result) => {
  //       if (result.value) {
  //         this.shipmasterService.HideDefects(numSelected).subscribe(result => {
  //           this.selectionDefect = [];
  //           this.swal.success(message);
  //           this.loadDefectData(0);
  //         })

  //       }
  //     })

  //   } else {
  //     this.swal.info('Select at least one row')
  //   }
  // }

  // UnHideDefects() {
  //   var message = ""
  //   var title = "";
  //   message = "Defect Unhide successfully.";
  //   title = "you want to Unhide defect."
  //   const numSelected = this.dataSourceDefect.filter((val) => this.selectionDefect?.includes(val));
  //   if (numSelected.length > 0) {
  //     Swal.fire({
  //       title: 'Are you sure?',
  //       text: title,
  //       icon: 'warning',
  //       showCancelButton: true,
  //       confirmButtonText: 'Yes',
  //       cancelButtonText: 'No'
  //     }).then((result) => {
  //       if (result.value) {
  //         this.shipmasterService.UnHideDefects(numSelected).subscribe(result => {
  //           this.selectionDefect = [];
  //           this.swal.success(message);
  //           this.loadDefectData(0);
  //         })
  //       }
  //     })

  //   } else {
  //     this.swal.info('Select at least one row')
  //   }
  // }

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
      VesselName: item.vesselName, DefectNumber: item.defectNumber, PostponeStatus: item.postponeStatus, Component: item.shipComponentName, TargetDate: moment(new Date(item.oldTargetDate)).format("DD-MMM-YYYY"), AssignTo: item.userName,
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
              this.loadDefectData(0);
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

//#region  Tab 3

 loadGDCData(status: number) {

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
    const formData = this.defectForm.value;
    this.vesselLevelService.getGuaranteeDefectClaimList(formData)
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

    generateGDCExcelDefect() {

    this.selectionDefect = [];
    this.defectForm.controls.pageNumber.setValue(this.pageNumberDefect);
    this.defectForm.controls.pageSize.setValue(this.rowsDefect);

    this.defectForm.controls.excel.setValue('True');

    if (localStorage.getItem('searchVessel')) {
      this.defectForm.controls.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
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
    // this.defectForm.controls.excel.setValue('False');
    this.vesselLevelService.getGuaranteeDefectClaimList(this.defectForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else

          this.exportAsXLSXGDC(JSON.parse(JSON.stringify(response.data)));

      });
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
            this.loadGDCData(this.defectFlag);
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
            this.loadGDCData(this.defectFlag);
          })
        }
      })

    } else {
      this.swal.info('Select at least one row')
    }

  }
    applyGDCFilter() {
    //this.page = 1; 
    this.pageNumberDefect = 0;
    this.first = 0;
    this.loadGDCData(this.defectFlag);
  }

  clearGDCSearchInput() {
    this.defectForm.controls.keyword.setValue('');
    this.applyGDCFilter();
  }
  loadGDCDataToStatus(value: number) {
    this.pageNumberDefect = 0;
    this.first = 0;
    this.loadGDCData(value);
  }

  //#endregion
}

