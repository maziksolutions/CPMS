
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import * as moment from 'moment';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { LazyLoadEvent } from 'primeng/api';
import { PaginatorState } from 'primeng/paginator';
declare let Swal, $: any;
@Component({
  selector: 'app-completed-maintenances',
  templateUrl: './completed-maintenances.component.html',
  styleUrls: ['./completed-maintenances.component.css']
})
export class CompletedMaintenancesComponent implements OnInit {
  WorkOrderId: any; searchForm: FormGroup; page: number = 1; VesselId: any; vessels: any; flag;
  attachmentdataSource: any[]; PageTotal: any;
  dataSource: any[]; workOrderDetails: any; workSparesdataSource: any[];
  targetLoc: string; jsaData: any;
  rights: RightsModel; JSAData: any;
  myFleet: any;
  fullVesselList: any;
  FleetId: any;
  fleetVessel: any;
  vesselName: string; pageNumber: number = 0;
  rows: number = 200; dropdownfiltervalue: number = 0;
  totalRecords = 0;
  //#region  Side Search
  componentData: any[]; rowsSearch: number = 200;
  maintenanceHistorySearchForm: FormGroup; FilterToggle: string = '9';
  dropdownComponentSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  selectDirectComponent: string[] = []; responsibilities: any[];
  today: string;
  dropdownResponsibiltySetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  selectResponsibilityDirect: string[] = [];
  jobGroups: any[]; jobTypes: any[]; ComponentCritical: boolean = false; MaintenanceCritical: boolean = false;
  SearchPagination: string; SimplePagination: string; pageSizeSearch = 200; currentPageSearch = 0; PageTotalSearch: number = 0;
  //#endregion
  MaintenanceForecast: any; JobCritical: any; CriticalToggle: any; DocumentReferenceData: any;
  SafetyProcedureData: any;
  OperationalProcedureData: any;
  ProcedureReferenceData: any;
  sortField: string = '';
  sortOrder: number = 1;
  first: number = 0;
  FormattedFromDate: any; FormattedToDate: any
  constructor(private shipmasterService: ShipmasterService, private exportExcelService: ExportExcelService, private fb: FormBuilder, private router: Router, private swal: SwalToastService, private pmsGroupService: PmsgroupService,
    private vesselManagementService: VesselManagementService, private authStatusService: AuthStatusService, private userManagementService: UserManagementService, private hierarchyService: PMSHierarchyService, private unitmasterService: UnitmasterService, private ngxUiLoaderService: NgxUiLoaderService) { }
  ngOnInit(): void {
    $('#maintenanceForecast').removeClass('active');
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    const currentDate = new Date();
    const pastDate = new Date();
    pastDate.setMonth(currentDate.getMonth() - 6);

    this.today = this.formatDate(currentDate);
    const formattedFromDate = this.formatDate(pastDate);
    const formattedToDate = this.formatDate(currentDate);
    this.FormattedFromDate = this.formatDate(pastDate);
    this.FormattedToDate = this.formatDate(currentDate);

    // futureDate.setMonth();
    //  this.maintenanceHistorySearchForm.controls.fromDate.setValue(fromDate);
    //    this.maintenanceHistorySearchForm.controls.toDate.setValue(toDate);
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
      sortOrder: [''],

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
      pageNumber: [''],
      pageSize: [this.pageSizeSearch],
      vesselId: [''],
      fleetId: [''],
      componentIds: [''],
      responsibilitySearch: [''],
      columnName: [''],
      searchText: ['']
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
    const now = new Date();
    this.today = now.toISOString().split('T')[0];
    this.loadRights();

    //this.loadFleetVessels();
    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      // this.loadData(0);
    }
    else {
      if (localStorage.getItem('searchVessel')) {
        this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
        this.VesselId = localStorage.getItem('searchVessel');
        // this.loadData(0);
      } else {
        this.VesselId = null;
      }
      if (localStorage.getItem('searchFleet')) {
        this.searchForm.controls.fleetId.patchValue(JSON.parse(localStorage.getItem('searchFleet') as string));
        this.FleetId = localStorage.getItem('searchFleet');
        // this.loadData(0);
      }
      else {
        this.FleetId = null;
      }

      //this.loadUserFleetData();
    }
    //this.loadVessels();  
    // this.loadData(0);

    this.searchForm.controls.fleetId.setValue('0');
    this.searchForm.controls.vesselId.setValue('0');
    this.loadData(0);
  }
  get sfm() { return this.searchForm.controls };
  get msfm() { return this.maintenanceHistorySearchForm.controls };
  // ngAfterViewInit() {
  //   if (this.targetLoc == 'Vessel') {
  //     this.VesselId = environment.vesselId;
  //     this.searchForm.controls.vesselId.setValue(environment.vesselId);
  //     this.searchForm.controls.vesselId.disable();
  //     this.loadData(0);
  //   }
  //   else {
  //       this.loadData(0);

  //   }
  // }
  onSort(event: any) {
    this.sortField = event.field;
    this.sortOrder = event.order;
    const initialEvent: LazyLoadEvent = {
      first: this.pageNumber,
      rows: this.rows, // current default page size
      sortField: event.field,
      sortOrder: event.order,
      filters: {}
    };
    this.loadLazyData(initialEvent);


  }

  loadLazyData(event: any) {

    // if(this.SearchPagination!='Yes'){
    //   if (event.first === 0) {
    //   this.pageNumber = 1;
    // }
    if (event.rows != 0) {
      this.pageNumber = Math.floor(event.first / event.rows);

      this.rows = event.rows;
      this.sortField = event.sortField || '';
      this.sortOrder = event.sortOrder || 1;
    }
    this.loadData(0);  // This will send correct PageNumber and PageSize

    // }

  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }
  loadattachment(id) {
    this.shipmasterService.getmattachment(0, 'Work Order', id)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
      });
  }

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

  openModal(id) {
    $("#openModal").modal('show');
    this.getWorkOrder(id);
    this.getJsaDataByJoin(id);
    $("#openModalJSA").modal('hide');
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
    this.loadattachment(id);
  }

  dropdownloaddata(status: number) {
    this.dropdownfiltervalue = 101;
    this.loadData(status);
  }

  loadData(status: number) {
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
      this.VesselId = localStorage.getItem('searchVessel');
      this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfm.fleetId.setValue((this.FleetId == null || this.FleetId == '') ? 0 : this.FleetId);
      this.sfm.excel.setValue('False');
      this.sfm.sortField.setValue(this.sortField || '');
      this.sfm.sortOrder.setValue(this.sortOrder === 1 ? 'asc' : 'desc');
      this.ngxUiLoaderService.start();
      this.shipmasterService.GetCompletedWorkOrderList(this.searchForm.getRawValue())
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
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData(this.flag);
    }
  }
  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }
  filteredData() {
    this.VesselId = this.sfm.vesselId.value;
    this.pageNumber = 0;
    this.first = 0;
    //  this.rows = this.rows;
    this.loadData(0);
  }


  //  loadVessels() {
  //   this.vesselManagementService.getVessels(0)
  //     .subscribe((response) => {
  //       if (response.status) {
  //         this.vessels = response.data;
  //       } else {
  //         this.vessels = [];
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.filteredData()
  }

  LoadWorkOrderSpares(id) {
    this.shipmasterService.GetWorkOrderSpares(0, id)
      .subscribe(response => {
        this.workSparesdataSource = response.data;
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
  //#region Excel
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.sfm.excel.setValue('True');
    this.shipmasterService.GetCompletedWorkOrderList(this.searchForm.getRawValue())
      .subscribe(response => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
      });
  }

  exportAsXLSX(data: any[]): void {

    data = data.map(item => ({

      VesselName: item.vesselName, WorkOrderNo: item.workOrderNo, Maintenance: item.jobName, Component: item.shipComponentName,
      PlannedDate: item.plannedDate = moment(new Date(item.plannedDate)).format("DD-MMM-YYYY"), Responisbility: item.positionName, CompletionDate: item.completionDate = moment(new Date(item.completionDate)).format("DD-MMM-YYYY"), MaintenanceType: item.nonRoutine != true ? 'Routine' : 'Non-Routine',
    }))



    data.forEach((item) => {



      // item.completionDate=moment(new Date(item.completionDate)).format("DD-MMM-YYYY");

      delete item.workOrderId, delete item.jobForecastId, delete item.shipMaintenanceId, delete item.jobType, delete item.jsa,
        delete item.shipComponentJobLinkId, delete item.shipComponentId, delete item.shipComponentCode, delete item.responisbilityId,
        delete item.vesselId, delete item.vesselName, delete item.targetDate, delete item.timeTaken, delete item.componentConditionId, delete item.componentCondition,
        delete item.lastCounterValue, delete item.currentCounterValue, delete item.nonRoutine, delete item.jsaFilled, delete item.raRequired,
        delete item.MaintenanceCause, delete item.MaintenanceCauseName, delete item.overDueRemarks, delete item.workOrderStatus
      delete item.cancellationDate, delete item.cancellationReasonId, delete item.cancellationRemarks, delete item.shipRecordId, delete item.responsibilityId,
        delete item.maintenanceCause, delete item.maintenanceCausename, delete item.completionRemarks,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Completed Maintenance', 'Completed Maintenance');
  }
  //#endregion

  //#region  Side Search


  loadLazyDataSearch(event: any) {
    if (event.first === 0) {
      this.currentPageSearch = 1;
    }
    if (event.rows != 0) {
      this.currentPageSearch = Math.floor(event.first / event.rows) + 1;

      this.rowsSearch = event.rows;
    }
    this.SearchSubmit();  // This will send correct PageNumber and PageSize
  }


  SearchSubmit() {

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
    this.ngxUiLoaderService.start();
    this.shipmasterService.MaintenanceHistorySearch(this.maintenanceHistorySearchForm.value)
      .subscribe((response) => {
        this.SearchPagination = 'Yes';
        this.SimplePagination = 'No';
        this.dataSource = response.data;
        this.PageTotalSearch = response.total;
        this.ngxUiLoaderService.stop();
      });
    this.ngxUiLoaderService.stop();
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
    this.ComponentCritical = false;
    this.MaintenanceCritical = false;
    this.msfm.filterType.setValue('9');
    this.loadData(0);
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
        } else {
          this.responsibilities = [];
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

  SideNavLoad() {
    this.loadComponents();
    this.loadResponsibility();
    this.loadJobGroup();
    this.loadJobType();
  }

  //#endregion

  // formatRemarks(remarks: string): string {
  //   if (!remarks) return '';
  //   return remarks.replace(/-\s*/g, '<br>- ');
  // }
  formatRemarks(remarks: string): string {
    if (!remarks) return '';
    return remarks.replace(/\/\*-\s*/g, '/*-<br>');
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

  //#region JobDetail Popup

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

  getCode(str) {
    if (str != null && str != undefined) {
      let newString = str.substring(str.length - 3);
      return newString;
    }
    else
      return '';
  }


  //#endregion


}
