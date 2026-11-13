import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Keys } from '../../Shared/localKeys';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { UserManagementService } from 'src/app/services/user-management.service';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { RightsModel } from '../../Models/page-rights';
import { RouteService } from 'src/app/services/route.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { LazyLoadEvent } from 'primeng/api';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import * as moment from 'moment';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
declare let Swal, $: any;
@Component({
  selector: 'app-completed-maintenances',
  templateUrl: './completed-maintenances.component.html',
  styleUrls: ['./completed-maintenances.component.css']
})
export class CompletedMaintenancesComponent  {
  searchForm: FormGroup; rows: number = 50; VesselId: any; vesselName: string; FleetId: any; currentPageSearch = 0; selectDirectComponent: string[] = [];
  displayDialog: boolean = false; WorkOrderId: any; rights: RightsModel; pageNumber: number = 0; rowsSearch: number = 50; dataSource: any[]; dropdownfiltervalue: number = 0;
  HeaderName: string[] = ['VesselName', 'Job Number', 'Maintenance', 'Component', 'Parent Component', 'Planned Date', 'Frequency & Interval', 'Responsibility', 'Completion Date', 'Maintenance Type', 'Current Counter'];
  modifiycolumnList: any[]; showAttachmentSection: boolean = false; procedureAttachments: any[] = []; attachmentTotal: number = 0; FormattedFromDate: any; FormattedToDate: any;
  isMaintenanceHistorySearched: boolean; maintenanceHistorySearchForm: FormGroup; editjobForm: FormGroup; attachmentfrm: FormGroup; today: string; targetLoc: string;
  searchFormAttachment: FormGroup; pageSizeSearch = 50; selectResponsibilityDirect: string[] = []; flag; PageTotal: any; historyAttachments: boolean = false; workSparesdataSource: any[];
  dropdownComponentSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  dropdownResponsibiltySetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  SearchPagination: string; SimplePagination: string; PageTotalSearch: number = 0; ClosedAsOverdue: boolean = false; sortField: string = ''; compConditions: any[];
  sortOrder: number = 1; FilterToggle: string = '8'; componentData: any[]; Breakdown: boolean = false; editResponsibilities: any[]; responsibilities: any[]; isprocedureChecked: any = false;
  first: number = 0; ComponentCritical: boolean = false; MaintenanceCritical: boolean = false; UnPlanned: boolean = false; jobTypes: any[]; jobGroups: any[];expandedRows: { [key: string]: boolean } = {};
  attachmentdataSource: any[]; reasons: any[]; cause: any[]; attachmenttypelist: any; selectedStatus: number = 0; ShipOperationalData: any; status: string;attachmentdataSources:any[];
  operationalProcedure: any; JobName: string; ShipComponentName: string; TimeTaken: any; CompletionDate: any; fileList: File[] = []; EditVesselId: any; overdueRemarks: any;
  ShipComponentCode: string; PlannedDate: any; TargetDate: any; CurrentCounterValue: any; LastCounterValue: any; safetyProcedure: any; workOrderDetails: any;
  selectedAccessModules: any[] = []; SafetyProcedureData: any; ProcedureData: any; isResaonCheck: any = false; JSAData: any; jsaData: any; DocumentReferenceData: any;
  OperationalProcedureData: any; private selectedReasons: any[] = []; FileName: string = "Choose file"; @ViewChild('attachments') fileInput: ElementRef; CriticalToggle: any;
  ProcedureReferenceData: any; fileUrl; myFiles: string[] = []; listOfFiles: any[] = []; selectionattachment: any[]; fileToUpload: File; MaintenanceForecast: any; JobCritical: any;
  constructor(private fb: FormBuilder, private shipmasterService: ShipmasterService, private authStatusService: AuthStatusService, private swal: SwalToastService,
    private router: Router, private userManagementService: UserManagementService, private activeRoute: RouteService, private ngxUiLoaderService: NgxUiLoaderService,
    private pmsGroupService: PmsgroupService, private unitmasterService: UnitmasterService, private typemasterService: TypemasterService, private hierarchyService: PMSHierarchyService,
     private exportExcelService: ExportExcelService,
  ) { }
  ngOnInit() {

    $('#maintenanceForecast').removeClass('active');

    const userSession = localStorage.getItem(Keys.token);

    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue");
      this.router.navigateByUrl('/login');
      return;
    }

    const currentDate = new Date();
    const pastDate = new Date();

    pastDate.setMonth(currentDate.getMonth() - 6);

    this.today = this.formatDate(currentDate);

    const formattedFromDate = this.formatDate(pastDate);
    const formattedToDate = this.formatDate(currentDate);

    this.FormattedFromDate = formattedFromDate;
    this.FormattedToDate = formattedToDate;

    this.targetLoc = environment.location;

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
      type: ['All'],
      sortField: [''],
      sortOrder: ['']
    });

    this.searchFormAttachment = this.fb.group({
      status1: ['0']
    });

    this.maintenanceHistorySearchForm = this.fb.group({
      filterType: [''],
      components: [''],
      responsibilityIds: [''],
      jobTypeId: [''],
      jobGroupId: [''],
      frequencyType: [''],
      frequency: [''],
      fromDate: [formattedFromDate],
      toDate: [formattedToDate],
      componentCritical: [''],
      maintenanceCritical: [''],
      closedAsOverdue: [''],
      pageNumber: [''],
      pageSize: [this.pageSizeSearch],
      vesselId: [''],
      fleetId: [''],
      componentIds: [''],
      responsibilitySearch: [''],
      columnName: [''],
      searchText: [''],
      excel: [''],
      unPlanned: [''],
      breakdown: [''],
      historyAttachments: ['']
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

    this.dropdownResponsibiltySetting = {
      singleSelection: false,
      idField: 'userPositionId',
      textField: 'positionName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

    this.editjobForm = this.fb.group({
      workOrderId: [''],
      componentConditionId: [''],
      componentConditionAfterId: [''],
      symptoms: [''],
      completionRemarks: [''],
      responsibilityId: [''],
      maintenanceCause: [''],
      overDueRemarks: ['']
    });

    this.attachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblShipWorkOrder'],
      tablePkeyId: [this.WorkOrderId],
      pageName: ['Work Order'],
      attachment: [''],
      description: [''],
      vesselId: []
    });

    const now = new Date();
    this.today = now.toISOString().split('T')[0];

    this.loadRights();

    if (this.targetLoc == 'Vessel') {

      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;

      this.searchForm.controls.vesselId.setValue(environment.vesselId);

    }
    else {

      const vesselId = localStorage.getItem('searchVessel');

if (vesselId) {
    this.searchForm.controls.vesselId.setValue(vesselId);
    this.VesselId = vesselId;
}
else {
    this.VesselId = null;
    this.searchForm.controls.vesselId.setValue('0');
}

      if (localStorage.getItem('searchFleet')) {

        const fleetId = JSON.parse(
          localStorage.getItem('searchFleet') as string
        );

        this.searchForm.controls.fleetId.setValue(fleetId);
        this.FleetId = fleetId;

      }
      else {

        this.FleetId = null;
        this.searchForm.controls.fleetId.setValue('0');

      }

      this.activeRoute.getVessel().subscribe(vesselId => {
        if (vesselId) {
         this.expandedRows = {};
          this.VesselId = vesselId;

          this.searchForm.controls.vesselId.setValue(vesselId);
          this.pageNumber = 0;
          this.loadHistoryData(0);

          if (this.isMaintenanceHistorySearched) {

            this.msfm.vesselId.setValue(vesselId);

            this.currentPageSearch = 0;

            this.SearchSubmit();
          }
        }

      });

    }
    // this.loadHistoryData(0);

  }
  get sfm() { return this.searchForm.controls };
  get msfm() { return this.maintenanceHistorySearchForm.controls };
  get efm() { return this.editjobForm.controls };
  get afm() { return this.attachmentfrm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.completedMaintenances).subscribe((response) => {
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

  loadData(status: number) {
    this.dropdownfiltervalue = 101;
    this.loadHistoryData(status);
  }

  loadHistoryData(status: number) {
    if (this.SearchPagination != 'Yes') {
      this.sfm.pageNumber.setValue(this.pageNumber);

      if (this.dropdownfiltervalue == 101) {
        this.sfm.pageNumber.setValue(0);
        this.dropdownfiltervalue = 0;
      } else {
        this.sfm.pageNumber.setValue(this.pageNumber);
      }
      this.sfm.pageSize.setValue(this.rows);
      if (this.sfm.keyword.value != null || this.sfm.keyword.value != '') {
        this.sfm.keyword.setValue(this.sfm.keyword.value);
      } else {
        this.sfm.keyword.setValue('');
      }
     
      
      if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }


      this.sfm.fleetId.setValue((this.FleetId == null || this.FleetId == '') ? 0 : this.FleetId);
      this.sfm.excel.setValue('False');
      this.sfm.sortField.setValue(this.sortField || '');
      this.sfm.sortOrder.setValue(this.sortOrder === 1 ? 'asc' : 'desc');
      this.ngxUiLoaderService.start();
      this.shipmasterService.GetCompletedWorkOrderListV1(this.searchForm.getRawValue())
        .subscribe((response) => {
          this.flag = status;
          this.SearchPagination = 'No';
          this.SimplePagination = 'Yes';
          this.dataSource = response.data;

          this.PageTotal = response.total;
          if (response.total == 0) {
            this.first = -1;
          }
          this.ngxUiLoaderService.stop();
        });
      //this.ngxUiLoaderService.stop();
    }
  }

  generateExcel() {
    if (this.SearchPagination != 'Yes') {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfm.excel.setValue('True');
      this.ngxUiLoaderService.start();
      this.shipmasterService.GetCompletedWorkOrderListV1(this.searchForm.getRawValue())
        .subscribe(response => {
          if (response.data.length == 0) {
            this.swal.info('No data to Export');
            this.ngxUiLoaderService.stop();
          }
          else {
            this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
            this.ngxUiLoaderService.stop();
          }
        });
    }
    else {

      if (environment.location == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.msfm.vesselId.setValue(environment.vesselId);
      }

      if (localStorage.getItem('searchVessel')) {
    this.msfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
    this.VesselId = localStorage.getItem('searchVessel');
  }

      
      if (localStorage.getItem('searchFleet')) {
        this.msfm.fleetId.setValue(localStorage.getItem('searchFleet'));
        this.FleetId = localStorage.getItem('searchFleet');
      }
      this.msfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.msfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.msfm.pageNumber.setValue(this.currentPageSearch);
      this.msfm.pageSize.setValue(this.rowsSearch);
      this.msfm.componentIds.setValue(this.selectDirectComponent.join(','));
      this.msfm.responsibilitySearch.setValue(this.selectResponsibilityDirect.join(','));
      this.msfm.excel.setValue('True');
      this.ngxUiLoaderService.start();
      this.shipmasterService.MaintenanceHistorySearchV1(this.maintenanceHistorySearchForm.value)
        .subscribe((response) => {
          if (response.data.length == 0) {
            this.swal.info('No data to Export');
            this.ngxUiLoaderService.stop();
          }
          else {
            this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
            this.ngxUiLoaderService.stop();
          }
        });
    }
  }
 exportAsXLSX(data: any[]): void {
    const excelData = data.map(item => ({
      'Vessel Name': item.vesselName, 
      'Job No': item.jobCode, 
      'Maintenance': item.jobName, 
      'Component': item.shipComponentName,
      'Planned Date': item.plannedDate ? moment(new Date(item.plannedDate)).format("DD-MMM-YYYY") : null, 
      'Responsibility': item.positionName, 
      'Completion Date': item.completionDate ? moment(new Date(item.completionDate)).format("DD-MMM-YYYY") : null, 
      'Maintenance Type': item.nonRoutine != true ? 'Routine' : 'Non-Routine'
    }));

    this.exportExcelService.exportAsExcelFile(excelData, 'Completed Maintenance', 'Completed Maintenance');
  }

  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.filteredData()
  }

  filteredData() {
    this.VesselId = this.sfm.vesselId.value;
    this.pageNumber = 0;
    this.first = 0;
    this.loadHistoryData(0);
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }

  SearchSubmit() {
    this.expandedRows = {};
    this.isMaintenanceHistorySearched = true;

    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.msfm.vesselId.setValue(environment.vesselId);
    }

    if (localStorage.getItem('searchVessel')) {
      this.msfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }

    if (localStorage.getItem('searchFleet')) {
      this.msfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.msfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.msfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);

    this.msfm.pageNumber.setValue(this.currentPageSearch);
    this.msfm.pageSize.setValue(this.rowsSearch);
    this.msfm.componentIds.setValue(this.selectDirectComponent.join(','));
    this.msfm.responsibilitySearch.setValue(this.selectResponsibilityDirect.join(','));
    this.msfm.excel.setValue('False');
    if (this.msfm.frequencyType.value === null) {
    this.msfm.frequencyType.setValue('');
  }
  if (this.msfm.frequency.value === null) {
    this.msfm.frequency.setValue('');
  }
  if (this.msfm.jobTypeId.value === null) {
    this.msfm.jobTypeId.setValue('');
  }
   if (this.msfm.jobGroupId.value === null) {
    this.msfm.jobGroupId.setValue('');
  }

    this.ngxUiLoaderService.start();

    this.shipmasterService
      .MaintenanceHistorySearchV1(this.maintenanceHistorySearchForm.value)
      .subscribe((response) => {
        console.log(response.data);
        this.SearchPagination = 'Yes';
        this.SimplePagination = 'No';
        this.dataSource = response.data;
        this.PageTotalSearch = response.total;

        this.ngxUiLoaderService.stop();
      });
  }

  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadHistoryData(this.flag);
    }
  }

  onPageChangeSearch(event: any) {

    this.SearchPagination = 'Yes';

    if (event == undefined) {

    }
    else {
      this.rowsSearch = event.rows;
      this.currentPageSearch = event.page;
      this.loadLazyDataSearch(event);
    }
  }

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }

  loadLazyDataSearch(event: any) {
    if (event.first === 0) {
      this.currentPageSearch = 1;
    }
    if (event.rows != 0) {
      this.currentPageSearch = Math.floor(event.first / event.rows) + 1;

      this.rowsSearch = event.rows;
    }
    this.SearchSubmit();
  }

  onSort(event: any) {
    this.sortField = event.field;
    this.sortOrder = event.order;
    const initialEvent: LazyLoadEvent = {
      first: this.pageNumber,
      rows: this.rows,
      sortField: event.field,
      sortOrder: event.order,
      filters: {}
    };
    this.loadLazyData(initialEvent);

  }
  loadLazyData(event: any) {
    if (event.rows != 0) {
      this.pageNumber = Math.floor(event.first / event.rows);

      this.rows = event.rows;
      this.sortField = event.sortField || '';
      this.sortOrder = event.sortOrder || 1;
    }
    this.loadHistoryData(0);

  }

  getCode(str) {
    if (str != null && str != undefined) {
      let newString = str.substring(str.length - 3);
      return newString;
    }
    else
      return '';
  }

 getHistoryData(event: any) {debugger
    const rowData = event.data;

    if (rowData.maintenanceHistory && rowData.maintenanceHistory.length > 0) {
      return;
    }

    let filterParams: any = {
      jobCode: rowData.jobCode,
      vesselId: rowData.vesselId
    };

    if (this.SearchPagination === 'Yes') {
      const formVals = this.maintenanceHistorySearchForm.getRawValue();
      
      filterParams = { 
        ...formVals, 
        jobCode: rowData.jobCode, 
        vesselId: rowData.vesselId 
      };

      filterParams.componentIds = this.selectDirectComponent ? this.selectDirectComponent.join(',') : '';
      filterParams.responsibilitySearch = this.selectResponsibilityDirect ? this.selectResponsibilityDirect.join(',') : '';
    }

    this.ngxUiLoaderService.start();
    
    this.shipmasterService.GetJobMaintenanceHistory(filterParams)
      .subscribe({
        next: (res: any) => {
          rowData.maintenanceHistory = (res && res.status) ? res.data : [];
          this.ngxUiLoaderService.stop();
        },
        error: (err) => {
          console.error("Error fetching history: ", err);
          rowData.maintenanceHistory = [];
          this.ngxUiLoaderService.stop();
        }
      });
  }

  ResetSearch() {
    this.SearchPagination = 'No';
    this.SimplePagination = 'Yes';
    this.selectResponsibilityDirect = [];
    this.selectResponsibilityDirect.length = 0;
    this.selectDirectComponent.length = 0;
    this.selectDirectComponent = [];
    this.msfm.responsibilityIds.setValue([]);
    this.msfm.components.setValue([]);
    this.msfm.jobTypeId.setValue('');
    this.msfm.jobGroupId.setValue('');
    this.msfm.frequencyType.setValue('');
    this.msfm.frequency.setValue('');
    this.msfm.columnName.setValue('');
    this.msfm.searchText.setValue('');
    this.msfm.fromDate.setValue(this.FormattedFromDate);
    this.msfm.toDate.setValue(this.FormattedToDate);
    this.msfm.unPlanned.setValue('');
    this.msfm.breakdown.setValue('');
    this.ComponentCritical = false;
    this.MaintenanceCritical = false;
    this.ClosedAsOverdue = false;
    this.UnPlanned = false;
    this.Breakdown = false;
    this.msfm.filterType.setValue('9');
    this.msfm.excel.setValue('False');
    this.loadHistoryData(0);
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

  loadResponsibility() {
    this.userManagementService.getUserPostions(0)
      .subscribe((response) => {
        if (response.status) {
          this.responsibilities = response.data.filter(x => x.siteRole == 'Vessel');
          this.editResponsibilities = response.data;
        } else {
          this.responsibilities = [];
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

  onDirectComponentSelect(event: any) {
    let isSelect = event.componentId;
    if (isSelect) {
      this.selectDirectComponent.push(event.componentId);
    }
  }

  onDirectComponentSelectAll(event: any) {
    if (event)
      this.selectDirectComponent = event.map((x: { componentId: any; }) => x.componentId);
  }

  onDirectComponentDeSelect(event: any) {
    let rindex = this.selectDirectComponent.findIndex(componentId => componentId == event.componentId);
    if (rindex != -1) {
      this.selectDirectComponent.splice(rindex, 1)
    }
  }

  onDirectComponentDeSelectAll(event: any) {
    this.selectDirectComponent.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }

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

  checkDates() {
    const fromDate = this.msfm.fromDate.value;
    const toDate = this.msfm.toDate.value;

    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);

      if (to < from) {
        this.swal.info('To date must be greater than or equal to From date');
        this.msfm.toDate.setValue(null);
      }
    }
    if (fromDate == '' || toDate == '') {
      this.msfm.fromDate.setValue(this.FormattedFromDate);
      this.msfm.toDate.setValue(this.FormattedToDate);
      return;
    }
  }

  SideNavLoad() {
    this.loadComponents();
    this.loadResponsibility();
    this.loadJobGroup();
    this.loadJobType();
  }
  onDownloadReport(WorkOrderId) {
    if (!WorkOrderId) {
      this.swal.warning("Invalid WorkOrderId. Cannot download report.");
      return;
    }
    this.ngxUiLoaderService.start();
    this.shipmasterService.downloadWorkorderReport(WorkOrderId).subscribe({
      next: (blob: Blob) => {
        const fileURL = window.URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = fileURL;
        anchor.download = 'PMS_Job_Report.pdf';
        anchor.click();
        window.URL.revokeObjectURL(fileURL);
        this.ngxUiLoaderService.stop();
      },
      error: (err) => {
        console.error('PDF download failed', err);
        this.ngxUiLoaderService.stop();
      }
    });
  }
  openEditModal(id) {
    
    $("#openEditModal").modal('show');
    this.loadCompCondition();
    this.loadResponsibility();
    this.loadCause();
    this.loadReasonMaster();
    this.getWorkOrderdetail(id);
    this.loadattachment(0, id);
    // this.getJsaDataByJoin(id);
    // $("#openModalJSA").modal('hide');
  }
  loadCompCondition() {
    this.unitmasterService.getComponentConditions(0)
      .subscribe(response => {
        this.compConditions = response.data;
      })
  }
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
          this.reasons = response.data.filter(x => x.reasonType == 'Overdue');
        } else {
          this.reasons = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  getWorkOrderdetail(id) {
    this.shipmasterService.getWorkOrderdetail(id).subscribe((response) => {
      if (response.status) {
        this.editjobForm.patchValue(response.data);
        this.JobName = response.data.jobName;
        this.ShipComponentName = response.data.shipComponentName;
        this.ShipComponentCode = response.data.shipComponentCode;
        this.PlannedDate = response.data.plannedDate;
        this.TargetDate = response.data.targetDate;
        this.CompletionDate = response.data.completionDate;
        this.TimeTaken = response.data.timeTaken;
        this.CurrentCounterValue = response.data.currentCounterValue;
        this.LastCounterValue = response.data.lastCounterValue;
        this.WorkOrderId = response.data.workOrderId;
        this.EditVesselId = response.data.vesselId;
        this.overdueRemarks = response.data.overdueRemarks;
        this.checkOverDue(response.data.nextScheduleDate, response.data.estScheduleDate, response.data.windowStart, response.data.windowEnd, response.data.nonRoutineValue);

        if (response.data.safetyProcedure != null && response.data.safetyProcedure != '') {
          this.safetyProcedure = response.data.safetyProcedure.split(',');
        }
        if (response.data.operationalProcedure != null && response.data.operationalProcedure != '') {
          this.operationalProcedure = response.data.operationalProcedure.split(',');
          this.loadShipReference(response.data.operationalProcedure.split(',')[0]);
        }
      }
      else {
        // this.workOrderDetails = [];
      }
      this.loadattachment(id, this.selectedStatus);
      this.fillattachmenttype();
    });

    // this.LoadWorkOrderSpares(id);
    // this.loadattachment(id);

  }

  loadattachment(id, selectedStatus) {
    this.shipmasterService.getmattachment(selectedStatus, 'Work Order', id)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
      });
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
  loadShipReference(Id: any) {

    this.shipmasterService.getMaintenanceProcedureById(Id)
      .subscribe((response) => {
        if (response.status) {
          this.ShipOperationalData = response.data;
        }
        else {
          this.ShipOperationalData = [];
        }
      },
        (error) => {
        });
  }
  checkOverDue(next, est, start, end, nonRoutineValue) {
    //console.log(`${next}${est}${start}${end}${nonRoutineValue}`)

    if (start != null) {

      var daysBefore;
      var daysAfter;
      var nonBefore;
      var nonRout;
      var getStartPeriod = start.split('(');
      var getEndPeriod = end.split('(');
      if (nonRoutineValue != null)
        nonRout = nonRoutineValue.split('(');

      if (next != null && est != null) {
        if (next > est) {

          if (getStartPeriod.length > 1) daysBefore = Math.round(getStartPeriod[1].split(')')[0] / 24);
          else daysBefore = Math.round(getStartPeriod[0] / 24);

          if (getEndPeriod.length > 1) daysAfter = Math.round(getEndPeriod[1].split(')')[0] / 24);
          else daysAfter = Math.round(getEndPeriod[0] / 24);

          if (new Date(moment(new Date(est)).add(daysAfter, 'd').toString()) < new Date())
            this.status = 'OverDue';
          else this.status = 'Normal';

          if (nonRoutineValue != null) {
            if (nonRout.length > 1) nonBefore = Math.round(nonRout[1].split(')')[0] / 24);
            else nonBefore = Math.round(nonRout[0] / 24);


            if (new Date(moment(new Date(est)).add(-nonBefore, 'd').toString()) >= new Date())
              this.status = 'Non-Routine';
          }

        }
        else {

          daysBefore = getStartPeriod[0];
          daysAfter = getEndPeriod[0];

          if (new Date(moment(new Date(next)).add(daysAfter, 'd').toString()) < new Date()) this.status = 'OverDue';
          else this.status = '';

          if (nonRoutineValue != null) {
            nonBefore = Math.round(nonRout[0] / 24);

            if (new Date(moment(new Date(next)).add(-nonBefore, 'd').toString()) >= new Date())
              this.status = 'Non-Routine';
          }
        }
      }
      else if (next != null && est == null) {

        daysBefore = getStartPeriod[0];
        daysAfter = getEndPeriod[0];

        if (new Date(moment(new Date(next)).add(daysAfter, 'd').toString()) < new Date()) this.status = 'OverDue';
        else this.status = '';

        if (nonRoutineValue != null) {
          nonBefore = Math.round(nonRout[0] / 24);
          if (new Date(moment(new Date(next)).add(-nonBefore, 'd').toString()) >= new Date())
            this.status = 'Non-Routine';
        }

      }
      else if (next == null && est != null) {

        if (getStartPeriod.length > 1) daysBefore = Math.round(getStartPeriod[1].split(')')[0] / 24);
        else daysBefore = Math.round(getStartPeriod[0] / 24);

        if (getEndPeriod.length > 1) daysAfter = Math.round(getEndPeriod[1].split(')')[0] / 24);
        else daysAfter = Math.round(getEndPeriod[0] / 24);

        if (new Date(moment(new Date(est)).add(daysAfter, 'd').toString()) < new Date()) this.status = 'OverDue';
        else this.status = '';

        if (nonRoutineValue != null) {
          if (nonRout.length > 1) nonBefore = Math.round(nonRout[1].split(')')[0] / 24);
          else nonBefore = Math.round(nonRout[0] / 24);

          if (new Date(moment(new Date(est)).add(-nonBefore, 'd').toString()) >= new Date())
            this.status = 'Non-Routine';
        }

      }
    }
  }

  onSubmit() {

    // this.loader.start();
    var message = "";
    if (this.efm.componentConditionId.value == '') {

      $("#componentCondition").addClass('ng-invalid');
      message += '-Please select the component condition.\n';
      // this.swal.error('Please select the component condition.');
      // return;
    }

    if (this.efm.maintenanceCause.value == '') {
      $("#maintenanceCause").addClass('ng-invalid');
      message += '-Please select the maintenance cause.\n';
      // this.swal.error('Please select the Maintenance Cause.');
      // return;
    }

    if (message.length > 0) {
      this.swal.error(message.replace("\n", "<br>"));
      return;
    }
    else {

      const formData = new FormData();
      // return;

      if (this.WorkOrderId > 0)
        this.editjobForm.controls.workOrderId.setValue(this.WorkOrderId);
      formData.append('data', JSON.stringify(this.editjobForm.value));
      this.ngxUiLoaderService.start();
      this.shipmasterService.EditWorkOrder(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Maintenance Edited successfully.');
            this.ngxUiLoaderService.stop();
            //  this.router.navigateByUrl("/pmsOverview/maintenanceForecast");
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.ngxUiLoaderService.stop();
            //  this.router.navigateByUrl("/pmsOverview/maintenanceForecast");
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.ngxUiLoaderService.stop();
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.ngxUiLoaderService.stop();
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
  CloseEditModal() {
    $("#openEditModal").modal('hide');
  }
  getWorkOrder(id) {
    this.shipmasterService.getWorkOrder(id)
      .subscribe((response) => {
        if (response.status) {
          this.workOrderDetails = response.data;
        }
        else {
          this.workOrderDetails = [];
        }
      });
    this.LoadWorkOrderSpares(id);

  }
  LoadWorkOrderSpares(id) {
    this.shipmasterService.GetWorkOrderSpares(0, id)
      .subscribe(response => {
        this.workSparesdataSource = response.data;
      })
  }
  addRemarks() {
    if (this.selectedAccessModules.length > 0) {
      this.isprocedureChecked = true;
    }
    else {
      this.isprocedureChecked = false;
    }
    var strRemarks = this.selectedAccessModules.join('. ');
    this.editjobForm.controls.completionRemarks.setValue(strRemarks);
    this.closeModalPlan();
  }
  closeModalPlan() {
    $("#openModalPlan").modal('hide');
    $("#openEditModal").modal('show');
  }
  openModalPlan() {

    this.SetProcData();
    $("#openModalPlan").modal('show');
  }

  SetProcData() {
    if (this.safetyProcedure != null && this.safetyProcedure != '') {
      if (this.ProcedureData != null && this.ProcedureData != undefined) {
        var description = this.ProcedureData?.filter(x => this.safetyProcedure?.includes(x.procedureId.toString())).map(x => x.description).join(',');
        if (description != null && description != undefined)
          this.SafetyProcedureData = description.split('/*');
        else
          this.SafetyProcedureData = description;
      }
    }
    if (this.operationalProcedure != null && this.operationalProcedure != '') {
      // this.OperationalProcedureData = this.ShipOperationalData.filter(x => this.operationalProcedure.includes(x.shipProcedureId.toString())).map(x => x.description).join(',').split('/*');
      if (this.ShipOperationalData?.description != null && this.ShipOperationalData?.description != undefined)
        this.OperationalProcedureData = this.ShipOperationalData?.description.split('/*');
      else
        this.OperationalProcedureData = this.ShipOperationalData?.description;
    }
  }
  closeModalReason() {
    $("#openModalOverDue").modal('hide');
    $("#openEditModal").modal('show');
  }
  openModalOverDue() {
    $("#openModalOverDue").modal('show');
  }
  addOverDueReasons() {
    if (this.selectedReasons.length > 0) {
      this.isResaonCheck = true;
    }
    else {
      this.isResaonCheck = false;
    }
    var strRemarks = this.selectedReasons.join('. ');
    this.editjobForm.controls.overDueRemarks.setValue(strRemarks);
    this.closeModalReason();
  }
  onStatusChange() {
    this.selectedStatus = +this.searchFormAttachment.get('status1')?.value;
    this.loadattachment(this.WorkOrderId, this.selectedStatus,);
  }
  addAttachmentCollapse() {
    this.attachmentfrm.controls.shipAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrl = undefined;
    this.myFiles = []; this.listOfFiles = [];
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
            this.loadattachment(this.WorkOrderId, this.selectedStatus);
          })
        }
      })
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
            this.loadattachment(this.WorkOrderId, this.selectedStatus);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }
  }

  submitattachmentfrm(form: any) {

    if (this.WorkOrderId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }
    if (this.myFiles.length === 0 && this.fileUrl == undefined) {
      this.swal.error('Firstly please add attachment ');
      return;
    }
    this.afm.tablePkeyId.setValue(this.WorkOrderId);
    this.afm.vesselId.setValue(this.EditVesselId);
    let formValues = form.value;
    formValues.workOrderId = this.WorkOrderId;
    formValues.vesselId = this.EditVesselId;
    formValues.tablePkeyId = this.WorkOrderId;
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
          this.clearattachmentfrm();
          this.loadattachment(this.WorkOrderId, this.selectedStatus);
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.clearattachmentfrm();
          this.loadattachment(this.WorkOrderId, this.selectedStatus);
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
          (error) => {
            this.ngxUiLoaderService.stop();
          }
        }
      });
    this.ngxUiLoaderService.stop();
  }
  clearattachmentfrm() {
    this.myFiles = []; this.listOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }

  removeSelectedFile(index) {
    this.listOfFiles.splice(index, 1);
    this.fileList.splice(index, 1);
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
  Updatesttachment(id) {
    (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.add("show");
    this.shipmasterService.GetattachmentById(id)
      .subscribe((response) => {
        if (response.status) {
          this.attachmentfrm.patchValue(response.data);
          this.fileUrl = response.data.filePath;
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
  updateCheckbox(event: any) {
    let isChecked = event.target.checked;
    if (isChecked) {
      this.selectedAccessModules.push(event.target.value);
    } else {
      let rindex = this.selectedAccessModules.findIndex(rank => rank == event.target.value);
      if (rindex != -1) {
        this.selectedAccessModules.splice(rindex, 1)
      }
    }
  }
  openModal(id) {
    $("#openModal").modal('show');
    this.getWorkOrder(id);
    this.loadattachment(id, this.selectedStatus);
    this.getJsaDataByJoin(id);
    // this.geta
    $("#openModalJSA").modal('hide');
  }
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
  CloseopenModal() {
    $("#openModal").modal('hide');
  }
  openJSA(workOrderId) {

    this.WorkOrderId = workOrderId;

    this.getJSAData();
    this.getJsaDataByJoin(workOrderId);
    $("#openModalJSA").modal('show');
  }
  CloseJSA() {
    $("#openModalJSA").modal('hide');
  }
  getJSAData() {
    this.hierarchyService.getJSAs(0)
      .subscribe(response => {
        this.jsaData = response.data;
      })
  }
  openModalJobDetail(id) {
    this.loadComponentJobLinkById(id);
    $("#openModalJobDetail").modal('show');
  }


  CloseJobDetail() {
    $("#openModalJobDetail").modal('hide');
  }


  loadComponentJobLinkById(ShipComponentJobLinkId) {
    this.shipmasterService.GetmaintenanceForecastById(ShipComponentJobLinkId)
      .subscribe((response) => {
        if (response.status) {
          this.MaintenanceForecast = response.data;

          this.JobCritical = response.data?.isCritical;
          this.CriticalToggle = response.data?.isCritical;

          this.SafetyProcedureData = response.data?.safetyProcedure.replace(/\//g, ' ').split('*');

          this.OperationalProcedureData = response.data?.operationalProcedure.replace(/\//g, ' ').split('*');
          this.ProcedureReferenceData = response.data?.procedureReference.replace(/\//g, ' ').split('*');

          this.DocumentReferenceData = response.data.scheduleReference ? response.data.scheduleReference.replace(/\//g, ' ').split('*') : [];

          this.operationalProcedure = response.data.operationalProcedureId.split(',');
          if (this.operationalProcedure && this.operationalProcedure.length > 0) {
            const opIds = this.operationalProcedure
              .map((id: any) => id.trim())
              .filter((id: any) => id)
              .join(',');

            if (opIds) {
              this.procedureAttachments = [];
              this.loadProcedureAttachments(opIds);
            }
          }
        }
        else {
          this.MaintenanceForecast = null;
        }
      })
  }

  loadProcedureAttachments(tablePkeyIds: string) {
    this.shipmasterService.GetattachmentByOperationalProcedure(tablePkeyIds).subscribe(
      (res: any) => {
        if (res && res.status) {
          this.procedureAttachments = res.data;
          this.attachmentTotal = this.procedureAttachments.length;
        }
      },
      (error) => {
        console.error("Error fetching attachments:", error);
      }
    );
  }
  formatRemarks(remarks: string): string {
    if (!remarks) return '';
    return remarks.replace(/\/\*-\s*/g, '/*-<br>');
  }

  onView() {
    this.showAttachmentSection = !this.showAttachmentSection;
  }
   loadattachments(id, selectedStatus) {
    this.shipmasterService.getmattachment(selectedStatus, 'Work Order', id)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSources = response.data;

      });
    const modalElement = document.getElementById('attachmentModal');
    if (modalElement) {
      const modal = new (window as any).bootstrap.Modal(modalElement);
      modal.show();
    }
  }
}
