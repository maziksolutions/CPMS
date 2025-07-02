import { DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router,NavigationStart, Event as NavigationEvent  } from '@angular/router';
import { Table } from 'primeng/table';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { RequisitionService } from 'src/app/services/requisition.service';
import { RouteService } from 'src/app/services/route.service';
// import { SideNavService } from 'src/app/services/sidenavi-service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { saveAs } from 'file-saver';
import { ColumnConfiguration } from '../../Models/req-column-configuration';
import { SelectionModel } from '@angular/cdk/collections';
import { RightsModel } from '../../Models/page-rights';
import { FilterService, SortEvent } from 'primeng/api';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { Keys } from '../../Shared/localKeys';
import { WorkflowService } from 'src/app/services/workflow.service';
import { moduleEnum } from '../../Shared/rights-enum';
import { PurchaseLinkNavEnum } from '../../Models/rights-enum';
import { SideNavService } from 'src/app/services/sidenavi-service';
import { filter } from 'rxjs/operators';

declare var $: any; declare let Swal, PerfectScrollbar: any;
@Component({
  selector: 'app-requisition-list',
  templateUrl: './requisition-list.component.html',
  styleUrls: ['./requisition-list.component.css'],
})
export class RequisitionListComponent implements OnInit {
  //ng prime
  dataSource1: any[]; selectedReqTypes: any[]; @ViewChild('dt1') dt1: Table;
  //end
  flag; pkey: number = 0; @ViewChild('searchInput') searchInput: ElementRef; requisitionList: any;
  deletetooltip: any; targetLoc: string; currentRoute: string; VesselId: any; myFleet: any; pageSize: number = 200;
  accountcode: any; itemdata: any; serviceTypeDataSource: any[]; ReqData: any[]; rowsPerPageOptions: number[] = [200, 400, 600, 1000];

  displayDialog: boolean = false; userId: any; columnConfiguration: ColumnConfiguration[] = []; selection = new SelectionModel<any>(true, []);
  sortableColumns: string[] = ['vessel.vesselName', 'documentHeader', 'approvedReq', 'departments.departmentName', 'recDate', 'description',
    'orderReferenceNames', 'originSite', 'pmProjectNameCode.projectName', 'deliverySiteNames', 'pmOrderType.orderTypes'];
  rights: RightsModel; fileDes: string; fleetVessel: any; fullVesselList: any; page: number; currentPage: number; PageTotal: any;
  pageNumber: number = 1; FleetId: any; rows: number = 20; searchForm: FormGroup; VesselGroupId: any; modifiycolumnList: any;

selectedPMSReqIds: number[] = [];

  HeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'Vessel Name', tooltip: 'Vessel Name', index: 1 },
    { name: 'Requisition Number', tooltip: 'Requisition Number', index: 2 },
    { name: 'Status', tooltip: 'Status', index: 3 },
    { name: 'Assignee', tooltip: 'Assignee', index: 4 },
    { name: 'Req Received Date', tooltip: 'Requisition Received Date', index: 5 },
    { name: 'Req Create Date', tooltip: 'Requisition Create Date', index: 6 },
    { name: 'Priority', tooltip: 'Priority', index: 7 },
    { name: 'Description', tooltip: 'Description', index: 8 },
    { name: 'Origin', tooltip: 'Origin', index: 9 },
    { name: 'Department', tooltip: 'Department', index: 10 },
    { name: 'Type', tooltip: 'Type', index: 11 },
    { name: 'Category', tooltip: 'Category', index: 12 },
    { name: 'Remarks', tooltip: 'Remarks', index: 13 },
    { name: 'Delivery Site', tooltip: 'Delivery Site', index: 14 },
    { name: 'Expected Delivery Date', tooltip: 'Expected Delivery Date', index: 15 },
    { name: 'Vessel ETA', tooltip: 'Vessel ETA', index: 16 },
    { name: 'Vessel ETB', tooltip: 'Vessel ETB', index: 17 },
  ];

  workflow: number; wfStatus: string = ''; vesselName: any; vessels: any; selectedVessel: any; selecteCategory: string = "0";
  AssigneeValue: number; selectedMatchMode: string = 'Date is'; maxDate: string = '';
  matchModeOptions = [
    { label: 'Date is', value: 'Date is' },
    { label: 'Date is not', value: 'Date is not' },
    { label: 'Date is before', value: 'Date is before' },
    { label: 'Date is after', value: 'Date is after' },
  ];
  OrderTypeData: any; AssigneeDisplay: string; categoryDisplay: string; fromDateDisplay: string | null;
  ToDateDisplay: string | null; TypeDataDisplay: string; HazCriDisplay: string | null;
  fullDatasource: any[] = []; filterData: any[] = []; filterPageTotal: number = 0;
  TempDataDisplay: string;

  constructor(private activeroute: ActivatedRoute, private route: Router, private fb: FormBuilder, private sideNavService: SideNavService,
    private authStatusService: AuthStatusService, private routeService: RouteService, private filterService: FilterService,
    private userManagementService: UserManagementService, private vesselService: VesselManagementService, private wfService: WorkflowService,
    private requisitionService: RequisitionService, private swal: SwalToastService, private exportExcelService: ExportExcelService,
    private datePipe: DatePipe, private purchaseService: PurchaseMasterService, private ngxUiLoaderService: NgxUiLoaderService) {
    // this.route.events.subscribe((event) => {
    //   if (event instanceof NavigationEnd) {
    //     this.sideNavService.initSidenav();
    //   }
    // })
    this.registerCustomDateFilter();
  }

  ngOnInit(): void {

    const saved = localStorage.getItem('selectedPMSReqIds');
    if (saved) {

      this.selectedPMSReqIds = JSON.parse(saved);
    }

    // Now route change detection logic
    this.route.events
      .pipe(filter((event: NavigationEvent) => event instanceof NavigationStart))
      .subscribe((event: NavigationEvent) => {
        const nav = event as NavigationStart;
        const nextUrl = nav.url;

        const allowKeep =
          /^\/pmsOverview\/RequisitionsNew(\/\d+)?$/.test(nextUrl) ||
          nextUrl === '/pmsOverview/Requisitionslist';

        if (!allowKeep) {
          localStorage.removeItem('selectedPMSReqIds');
          this.selectedPMSReqIds = [];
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

    // this.sideNavService.setActiveComponent(false);
    // this.sideNavService.initSidenav();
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
      excel: [''],
      vesselId: ['0'],
      assignee: [''],
      fleetId: [''],
      targetLoc: [environment.location],
      category: [''],
      hazCri: ['0'],
    });

    this.loadRights();
    this.loadReqModifyColumn();
    this.loadFleetVessels();
    this.LoadOrdertype();
    // this.loadItem();
    // this.loadServiceType();
    this.loadScript('assets/js/SideNavi.js');
    this.searchForm.valueChanges.subscribe(values => {
      localStorage.setItem('fromDate', values.fromDate);
      localStorage.setItem('toDate', values.toDate);
    });
  }

  get sfm() { return this.searchForm.controls };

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
    console.log('Selected match mode:', this.selectedMatchMode);
  }

  ngAfterViewInit() {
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

  loadRights() {
    if (this.targetLoc == 'Vessel') {
      this.rights = new RightsModel();
      this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = true;
    }
    else {
      this.userManagementService.checkAccessRight(moduleEnum.PURCHASE, PurchaseLinkNavEnum.Requisitionslist).subscribe({
        next: (response) => {
          if (response.status) {
            this.rights = response.data;

            //Check Work Flow Start Rights
            if (this.workflow == 1) {
              this.requisitionService.getWorkFlowRights().subscribe((x) => {
                if (x.status) {

                  this.rights.addRight = x.data.isCreateAllowed;
                  this.rights.deleteRight = x.data.isDeleteAllowed;
                } else {
                  this.rights.addRight = false;
                  this.rights.deleteRight = false;
                }
              }, (error) => {
                console.log(error);
              })
              //End Work Flow code.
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
    let tableName = 'Requisitionslist';
    let HeaderName = this.HeaderName;
    this.purchaseService.ReqModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
        this.displayDialog = true
      });
  }

  updateSave() {

    this.purchaseService.updateReqModifyColumn(this.modifiycolumnList).subscribe(result => {

      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false
      this.loadReqModifyColumn();
      this.loadFleetVessels();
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

  editRequisition(id: any, isDeleted, orderType): void {
    debugger
   this.selectedPMSReqIds = [id]; // Replace existing with new one
    localStorage.setItem('selectedPMSReqIds', JSON.stringify(this.selectedPMSReqIds));

    if (isDeleted == false) {
      if (orderType !== 'Dispatch') {
        this.route.navigate(['/pmsOverview/RequisitionsNew', id]);
      } else {
        this.route.navigate(['/pmsOverview/CreateDispatch', id]);
      }
    }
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
            this.selection.clear();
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
            this.selection.clear();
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
    this.sfm.hazCri.setValue(form.value.hazCri)

    localStorage.setItem('isOpen', form.value.isOpen);
    localStorage.setItem('isTemp', form.value.isTemp);
    localStorage.setItem('Category', form.value.category);
    localStorage.setItem('hazCri', form.value.hazCri);

    const cat = this.OrderTypeData.filter(x => x.orderTypeId == form.value.category);
    if (cat.length > 0) {
      localStorage.setItem('CategoryName', cat[0].orderTypes);
    }

    if (parseInt(form.value.assignee) != -1) {
      this.Assignee(form.value.assignee);
    }
    else {
      localStorage.setItem('AssigneeValue', form.value.assignee.toString());
    }
    this.loadData(0);
  }

  Assignee(userId) {
    this.requisitionService.getRoleList(userId)
      .subscribe(response => {
        let roleIdList = response.data.map(x => x.roleId)
        this.dataSource1 = this.dataSource1?.filter(x => roleIdList.includes(x.roleId));
        localStorage.setItem('AssigneeValue', userId.toString());
        this.loadData(0);
      })
  }

  onFilter(event: any) {
    const filters = event.filters;

    this.filterData = this.sideNavService.filterData(this.fullDatasource, filters);

    if (this.filterData.length >= this.fullDatasource.length) {
      this.dataSource1 = this.fullDatasource
      this.PageTotal = this.filterPageTotal;
    } else {
      this.dataSource1 = this.filterData
      this.PageTotal = this.filterData.length;
    }
  }


  loadData(status: number) {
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
        this.pageSize = parseInt(storedRows, 10);
      this.sfm.pageSize.setValue(this.pageSize);
    }
    else {
      this.sfm.pageSize.setValue(this.pageSize);
    }

    this.sfm.pageNumber.setValue(this.pageNumber + 1);
    this.sfm.status.setValue(status);

    if (localStorage.getItem('AssigneeValue')) {
      this.sfm.assignee.setValue(localStorage.getItem('AssigneeValue'))
    }
    else {
      this.Assignee(this.userId);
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

    if (this.sfm.assignee.value == "-1") {
      this.AssigneeDisplay = "Assignee To All"
    }
    else {
      this.AssigneeDisplay = "Assignee To Me"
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

    this.requisitionService.GetRequisitionMasterList(this.searchForm.getRawValue())
      .subscribe((response) => {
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
        this.dataSource1 = response.data;
        this.fullDatasource = response.data;
        this.PageTotal = response.total;
        this.filterPageTotal = response.total;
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
debugger
      // Check for unreviewed requisitions
      if (this.ReqData.length > 0 && this.ReqData[0].requisitionReview === false) {
        const header = this.ReqData[0].documentHeader || "Unknown";
        this.swal.error(
          `'${header}' is a temporary item. Please complete and review it before downloading the RTO file.`
        );
        continue; // Skip this iteration
      }

      this.ReqData = this.dataSource1.filter(x => x.requisitionId == id[i].requisitionId && x.requisitionReview == true);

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

    // });

  }

  ClearSearch(searchInput: HTMLInputElement) {
    searchInput.value = '';
    this.sfm.keyword.setValue('');
    this.loadData(0);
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

    this.AssigneeValue = 0;
    this.selecteCategory = "0";
    openStatus.value = '0';
    this.categoryDisplay = "";
    this.HazCriDisplay = "";

    this.sfm.hazCri.setValue('0');
    this.sfm.isOpen.setValue(0)
    this.sfm.isTemp.setValue('0');
    this.sfm.fromDate.setValue(this.formatDate(firstDayOfYear))
    this.sfm.toDate.setValue(this.formatDate(today))
    this.sfm.assignee.setValue(this.userId)
    this.loadData(0);
  }

  AddRequisition() {

    let catData = this.OrderTypeData.find(x => x.orderTypeId == this.selecteCategory)
    if (catData?.orderTypes.toLowerCase() === 'dispatch')
      this.route.navigate(['/pmsOverview/CreateDO']);
    else
      this.route.navigate(['/pmsOverview/RequisitionsNew']);
  }

  generateDetalsExcel() {
    if (this.dataSource1.length == 0)
      this.swal.info('No data to Export');
    if (this.selectedReqTypes.length > 0) {
      this.exportDetailsExcelData(JSON.parse(JSON.stringify(this.selectedReqTypes)));
    }
    else {
      if (this.dt1.filteredValue) {
        this.exportDetailsExcelData(JSON.parse(JSON.stringify(this.dt1.filteredValue)));
      } else {
        this.exportDetailsExcelData(JSON.parse(JSON.stringify(this.dataSource1)));
      }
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
    else {
      this.Assignee(this.userId);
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
      'Req Create Date': formatDate(item.recDate),
      'Priority': item.preference,
      'Description': item.orderReferenceNames,
      'Origin': item.originSite,
      'Department': item.departmentName,
      'Type': item.projectNameCode,
      'Category': item.orderType,
      'Remarks': item.remarks,
      'Delivery Site': item.deliverySiteNames,
      'Expected Delivery Date': formatDate(item.expectedDeliveryDate),
      'Vessel ETA': formatDate(item.vesselETA),
      'Vessel ETB': formatDate(item.vesselETB),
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

  onSearch(query: string) {
    this.sfm.keyword.setValue(query);
    this.loadData(this.flag);
  }

}
