import { ChangeDetectorRef, Component, ElementRef, HostListener, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Table } from 'primeng/table';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { environment } from 'src/environments/environment';
import { Keys } from '../../Shared/localKeys';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { WorkflowService } from 'src/app/services/workflow.service';
import { RequisitionService } from 'src/app/services/requisition.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SideNavService } from 'src/app/services/sidenavi-service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UserManagementService } from 'src/app/services/user-management.service';
import { RightsModel } from '../../Models/page-rights';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';

@Component({
  selector: 'app-purchase-tracking',
  templateUrl: './purchase-tracking.component.html',
  styleUrls: ['./purchase-tracking.component.css']
})
export class PurchaseTrackingComponent implements OnInit {
  searchSubject: Subject<string> = new Subject<string>();
  @ViewChildren('colFilter') columnFilters!: QueryList<any>;
  @ViewChild('dt1') dt1: Table; private subscription: any; @ViewChild('searchInput') searchInput: ElementRef;
  isMenuOpen = false; firstClick = true; menuClosed = true; openStages: Set<string> = new Set(); stages: any[] = [];
  targetLoc: any; selectedTrack: string = 'Requisition Track'; VesselId: any; VesselGroupId: string | null;
  pageSize: number = 200; rowsPerPageOptions: number[] = [200, 400, 600, 1000]; userId: any; vesselName: string;
  fleetVessel: any; fullVesselList: any; FleetId: any; Vessels: any; page: number; pageNumber: number = 0; dataSource: any;
  PageTotal: number = 0; filterPageTotal: number = 0; rows: number = 200; flag; pkey: number = 0; searchForm: FormGroup;
  selectedReqTypes: any[]; selectedStage: string = "0"; selectedPO: string = "0"; selectedMaterialReceipt: string = "0";

  selecteCategory: string = "0"; assignee: string = '0';

  RequisitionHeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'Vessel Name', tooltip: 'Vessel Name', index: 1 },
    { name: 'Requisition Number', tooltip: 'Requisition Number', index: 2 },
    { name: 'RFQ Number', tooltip: 'RFQ Number', index: 3 },
    { name: 'PO Number', tooltip: 'PO Number', index: 4 },
    { name: 'Material Receipt', tooltip: 'Material Receipt', index: 5 },
    { name: 'Current Status', tooltip: 'Current Status', index: 6 },
    { name: 'Assignee', tooltip: 'Assignee', index: 7 },
    { name: 'Origin', tooltip: 'Origin', index: 8 },
    { name: 'Requisition Create Date', tooltip: 'Requisition Create Date', index: 9 },
    { name: 'Description', tooltip: 'Description', index: 10 },
    { name: 'Priority', tooltip: 'Priority', index: 11 },
    { name: 'Department', tooltip: 'Department', index: 12 },
    { name: 'Type', tooltip: 'Type', index: 13 },
    { name: 'Category', tooltip: 'Category', index: 14 },
    { name: 'Account Code', tooltip: 'Account Code', index: 15 },
    { name: 'Delivery Requested Date/Port', tooltip: 'Delivery Requested Date/Port', index: 16 },
  ];

  POHeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'Vessel Name', tooltip: 'Vessel Name', index: 1 },
    { name: 'Purchase Number', tooltip: 'Purchase Number', index: 2 },
    { name: 'Current Status', tooltip: 'Current Status', index: 3 },
    { name: 'Assignee', tooltip: 'Assignee', index: 4 },
    { name: 'Origin', tooltip: 'Origin', index: 5 },
    { name: 'PO Create Date', tooltip: 'PO Create Date', index: 6 },
    { name: 'Description', tooltip: 'Description', index: 7 },
    { name: 'Priority', tooltip: 'Priority', index: 8 },
    { name: 'Type', tooltip: 'Type', index: 9 },
    { name: 'Category', tooltip: 'Category', index: 10 },
    { name: 'PO Amount and Currency', tooltip: 'PO Amount and Currency', index: 11 },
    { name: 'PO Amount in Base Currency', tooltip: 'PO Amount in Base Currency', index: 12 },
    { name: 'Suppllier', tooltip: 'Suppllier', index: 13 },
    { name: 'Vendor Refference', tooltip: 'Vendor Refference', index: 14 },
    { name: 'Radiness Date', tooltip: 'Radiness Date', index: 15 },
    { name: 'Order Availability Location', tooltip: 'Order Availability Location', index: 16 },
    { name: 'Airway Bill No', tooltip: 'Airway Bill No', index: 17 },
    { name: 'Estimated Arrival Time', tooltip: 'Estimated Arrival Time', index: 18 },
    { name: 'Order Origin', tooltip: 'Order Origin', index: 19 },
    { name: 'Order Delevery Location', tooltip: 'Order Delevery Location', index: 20 },
    { name: 'Invoice No', tooltip: 'Invoice No', index: 21 },
    { name: 'Invoice Currency', tooltip: 'Invoice Currency', index: 22 },
    { name: 'Invoice Status', tooltip: 'Invoice Status', index: 23 },
    { name: 'Invoice Due Date', tooltip: 'Invoice Due Date', index: 24 },
    { name: 'Invoice Amount In Base Currency', tooltip: 'Invoice Amount In Base Currency', index: 25 },
    { name: 'Account Code', tooltip: 'Account Code', index: 26 },
  ];

  modifiycolumnList: any; displayDialog: boolean = false;

  tracks = [
    { value: 'Requisition Track', label: 'Requisition Track' },
    { value: 'PO Track', label: 'PO Track' }
  ];

  OrderType: any; AssigneeValue: number; workflow: number; isAnyIcon: boolean = false; selectedRequisitionIds: number[] = [];
  emailForm: FormGroup; emailDialog: boolean = false; showCcBccFields = false; maxDate: string = '';
  fromDateDisplay: string | null; ToDateDisplay: string | null; categoryDisplay: string; AssigneeDisplay: string;
  HazCriDisplay: string | null; fullDatasource: any[] = []; filteredData: any[] = []; rights: RightsModel;
  searchKeyword: string; columnName: string = ''; keyword: any; Departments: any; TypeDataDisplay: string;

  constructor(private workflowservice: WorkflowService, private elRef: ElementRef, private authStatusService: AuthStatusService,
    private requisitionService: RequisitionService, private activeroute: ActivatedRoute, private fb: FormBuilder,
    private vesselService: VesselManagementService, private route: Router, private purchaseService: PurchaseMasterService,
    private swal: SwalToastService, private exportExcelService: ExportExcelService, private cdr: ChangeDetectorRef,
    private sideNavService: SideNavService, private userManagementService: UserManagementService,) { }


  ngOnInit(): void {

    this.targetLoc = environment.location;
    this.userId = this.authStatusService.userId();
    const userSession = localStorage.getItem(Keys.token);
    if (userSession === null || userSession === '' || userSession === undefined || this.userId === 'userId') {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.route.navigateByUrl('/login');
    }

    this.workflow = environment.workflow;
    if (this.targetLoc !== 'Office') {
      this.tracks = this.tracks.filter(track => track.value !== 'PO Track');
    }

    this.VesselGroupId = this.activeroute.snapshot.paramMap.get('vesselGroupId');
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
    }

    const today = new Date();
    const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
    this.maxDate = this.formatDate(today);
    const storedFromDate = localStorage.getItem('fromDate');
    const storedToDate = localStorage.getItem('toDate');
    const fromDate = storedFromDate ? this.formatDate(storedFromDate) : firstDayOfYear;
    const toDate = storedToDate ? this.formatDate(storedToDate) : today;
    this.assignee = this.userId

    this.searchForm = this.fb.group({
      fromDate: [this.formatDate(fromDate)],
      toDate: [this.formatDate(toDate)],
      pageNumber: [''],
      status: ['0'],
      isOpen: ['0'],
      pageSize: [this.pageSize],
      keyword: [''],
      columnName: [''],
      excel: [''],
      vesselId: ['0'],
      roleId: [''],
      fleetId: [''],
      track: [''],
      stage: [''],
      category: [''],
      targetLoc: [environment.location],
      hazCri: ['0'],
      department: ['0'],
    });

    this.emailForm = this.fb.group({
      emailId: [0],
      toEmail: ['', [Validators.required, Validators.email]],
      cc: ['', Validators.email],
      bcc: ['', Validators.email],
      subject: ['', Validators.required],
      emailContent: ['', Validators.required],
    });

    this.loadRights();
    this.loadRequisitionTrackModifyColumn();
    this.LoadDepartment();
    this.loadFleetVessels();
    this.LoadOrdertype();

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

  get sfm() { return this.searchForm.controls };

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private formatDate(dateString: string | Date): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().split('T')[0];
  }
  filterHeadersForVessel() {
    if (this.targetLoc === 'Vessel' && this.selectedTrack === 'Requisition Track') {
      this.RequisitionHeaderName = this.RequisitionHeaderName
        .filter(h => !['RFQ Number', 'PO Number', 'Account Code'].includes(h.name))
        .map((h, i) => ({ ...h, index: i + 1 }));
    }
  }
  ngAfterViewInit() {
    const storedKeyword = localStorage.getItem('searchKeyword');
    if (storedKeyword && this.searchInput) {
      this.searchInput.nativeElement.value = storedKeyword;
      this.searchSubject.next(storedKeyword);
    }
    if (this.targetLoc == 'Vessel') {
      if (this.workflow === 1)
        this.searchForm.controls.roleId.setValue(this.userId);
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
      this.searchForm.controls.fleetId.setValue(this.VesselGroupId);
      this.flag = 0
      this.onPageChange({ page: 0, rows: this.pageSize });
      this.filterHeadersForVessel()
    } else {
      if (localStorage.getItem('searchVessels')) {
        this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessels') as string));
        this.VesselId = localStorage.getItem('searchVessels');
        this.filteredVessels(localStorage.getItem('searchFleet'));
      }
      else {
        this.filteredVessels(localStorage.getItem('searchFleet'));
      }
    }
  }

  LoadDepartment() {
    this.userManagementService.getDepartment(0)
      .subscribe(response => {
        this.Departments = response.data;
      })
  }
  UserByRole(onComplete?: () => void) {
    this.workflowservice.UsersByRole('RequisitionsNew', 'Open & Start').subscribe({
      next: (response) => {
        debugger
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
    debugger
    if (this.targetLoc == 'Vessel') {
      this.vesselName = environment.vesselname;
      this.rights = new RightsModel();
      this.UserByRole(() => {
      });
    }
    else {
      this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.RequisitionTracking).subscribe({
        next: (response) => {
          debugger
          if (response.status) {
            this.rights = response.data;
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

  onFilter(event: any) {
    const filters = event.filters;

    this.filteredData = this.sideNavService.filterData(this.fullDatasource, filters);

    if (this.filteredData.length >= this.fullDatasource.length) {
      this.dataSource = this.fullDatasource
      this.PageTotal = this.filterPageTotal;
    } else {
      this.dataSource = this.filteredData
      this.PageTotal = this.filteredData.length;
    }
  }

  loadRequisitionTrackModifyColumn() {

    let tableName = this.selectedTrack;
    let HeaderName;

    if (this.selectedTrack == 'Requisition Track') {
      HeaderName = this.RequisitionHeaderName;
    }
    else {
      HeaderName = this.POHeaderName;
    }

    this.purchaseService.RequisitionTrackModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });
  }

  showDialog() {
    let tableName = this.selectedTrack;
    let HeaderName;

    if (this.selectedTrack == 'Requisition Track') {
      HeaderName = this.RequisitionHeaderName;
    }
    else {
      HeaderName = this.POHeaderName;
    }
    this.purchaseService.POModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
        this.displayDialog = true
      });
  }

  updateSave() {

    this.purchaseService.updateRequisitionTrackModifyColumn(this.selectedTrack, this.modifiycolumnList).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false
      this.loadRequisitionTrackModifyColumn();

    })
  }

  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }

  filteredVessels(id) {
    this.FleetId = id;
    //this.sfm.fleetId.setValue(id);
    this.VesselId = localStorage.getItem('searchVessel');
    var vesselList = localStorage.getItem('vesselList');

    if (vesselList != null && vesselList != undefined && this.fullVesselList != undefined) {
      this.Vessels = this.fullVesselList.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
    }
    this.FleetId = id;
    this.page = 1; this.pageNumber = 0;
    this.loadData(0);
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
          this.swal.error(error)
        }
      })
  }

  LoadShowStage() {
    debugger
    const roleId = parseInt(this.sfm.roleId.getRawValue())
    const category = parseInt(this.sfm.category.getRawValue())
    const isOpen = parseInt(this.sfm.isOpen.getRawValue())
    const fromDate = this.sfm.fromDate.getRawValue()
    const toDate = this.sfm.toDate.getRawValue()
    const haz = parseInt(this.sfm.hazCri.getRawValue())
    const department = parseInt(this.sfm.department.getRawValue())
    const fleetId = this.sfm.fleetId.getRawValue() ?? 0

    const data = {
      status: 0,
      vesselId: localStorage.getItem('searchVessel') ?? 0,
      fleetId: fleetId,
      assignee: roleId,
      category: category,
      isOpen: isOpen,
      fromDate: fromDate,
      toDate: toDate,
      hazCri: haz,
      department: department
    }
    this.workflowservice.GetShowStage(data).subscribe(response => {
      this.stages = response;
    });
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  toggleStage(stage: any) {
    if (this.openStages.has(stage.eventId)) {
      this.openStages.clear();
    } else {
      this.openStages.clear();
      this.openStages.add(stage.eventId);
    }
    this.cdr.detectChanges();
  }

  @HostListener('document:click', ['$event'])
  CloseMenu(event: Event) {
    const target = event.target as HTMLElement;
    const menuElement = this.elRef.nativeElement.querySelector('#menu-cnt');
    const buttonElement = this.elRef.nativeElement.querySelector('#menu-ctn');

    if (menuElement && buttonElement && !menuElement.contains(target) && !buttonElement.contains(target)) {
      this.isMenuOpen = false;
      this.openStages.clear();
    }
  }

  isStageOpen(stage: any): boolean {
    return this.openStages.has(stage.eventId);
  }

  SelectStageItem(item: any) {
    this.selectedStage = item.stateName;
    this.sfm.stage.setValue(this.selectedStage);
    this.loadRequisitionTrackModifyColumn();
    this.loadData(0);
    this.openStages.clear();
    this.isMenuOpen = false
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
    localStorage.removeItem('hazCri');
    localStorage.removeItem('department');

    this.selectedStage = '0';
    openStatus.value = '0';
    this.sfm.stage.setValue(this.selectedStage);
    this.sfm.fromDate.setValue(this.formatDate(firstDayOfYear))
    this.sfm.toDate.setValue(this.formatDate(today))
    this.sfm.hazCri.setValue('0');
    this.sfm.department.setValue('0');
    this.sfm.isOpen.setValue(0)
    this.AssigneeValue = 0;
    this.assignee = this.userId;
    this.selecteCategory = "0";
    this.categoryDisplay = "";
    this.HazCriDisplay = "";
    this.selectedTrack = 'Requisition Track';
    this.sfm.category.setValue(0);
    this.sfm.track.setValue(this.selectedTrack);
    this.loadRequisitionTrackModifyColumn();
    this.loadData(this.flag);
  }

  onTrackChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.selectedTrack = target.id;
    if (this.selectedStage !== '0' && this.selectedTrack === 'PO Track') {
      this.swal.info('Please reset stage data first...');
    }
    this.sfm.track.setValue(this.selectedTrack);
    this.loadRequisitionTrackModifyColumn();
    this.loadData(0);
  }

  FilterSearch(form) {
    this.sfm.toDate.setValue(form.value.toDate);
    this.sfm.fromDate.setValue(form.value.fromDate);
    this.sfm.category.setValue(form.value.category);
    this.sfm.isOpen.setValue(form.value.isOpen);
    this.sfm.hazCri.setValue(form.value.hazCri);
    this.sfm.department.setValue(form.value.department);


    localStorage.setItem('Category', form.value.category);
    localStorage.setItem('isOpen', form.value.isOpen);
    localStorage.setItem('hazCri', form.value.hazCri);
    localStorage.setItem('department', form.value.department);

    const cat = this.OrderType.filter(x => x.orderTypeId == form.value.category);
    if (cat.length > 0) {
      localStorage.setItem('CategoryName', cat[0].orderTypes);
    }
    localStorage.setItem('AssigneeValue', form.value.roleId.toString());
    this.loadData(0);
  }

  loadData(status: number) {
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
    if (localStorage.getItem('searchVessel')) {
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

    if (localStorage.getItem('Category')) {
      this.sfm.category.setValue(localStorage.getItem('Category'));
      this.categoryDisplay = `${localStorage.getItem('CategoryName')}`;
    }

    if (localStorage.getItem('isOpen')) {
      this.sfm.isOpen.setValue(localStorage.getItem('isOpen'));
    }

    if (localStorage.getItem('AssigneeValue')) {
      this.sfm.roleId.setValue(localStorage.getItem('AssigneeValue'))
    }
    else {
      this.sfm.roleId.setValue(this.userId)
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

    if (localStorage.getItem('department')) {
      this.sfm.department.setValue(localStorage.getItem('department'));
    }

    if (this.assignee == "-1") {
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

    this.sfm.pageNumber.setValue(this.pageNumber + 1);
    this.sfm.pageSize.setValue(this.pageSize);
    this.sfm.status.setValue(status);
    this.sfm.track.setValue(this.selectedTrack);
    this.sfm.stage.setValue(this.selectedStage);
    this.sfm.excel.setValue('');
    this.LoadShowStage()
    this.requisitionService.purchaseTracksListsList(this.searchForm.getRawValue())
      .subscribe((response) => {
        this.flag = status;
        if (response.data.length > 0) {
          let track = response.data[0].track;
          if (track != null) {
            this.selectedTrack = track;
            this.sfm.track.setValue(this.selectedTrack);
            this.loadRequisitionTrackModifyColumn();
          }
        }

        response.data.forEach(i => {
          if (i.requisitionCreateDate)
            i.requisitionCreateDate = new Date(i.requisitionCreateDate)
          if (i.poDate)
            i.poDate = new Date(i.poDate)
          if (i.radinessDate)
            i.radinessDate = new Date(i.radinessDate)
          if (i.invoiceDueDate)
            i.invoiceDueDate = new Date(i.invoiceDueDate)
        });

        this.dataSource = this.fullDatasource = response.data;
        this.PageTotal = this.filterPageTotal = response.total;
        // this.pageSize = response.pageSize; 
        // this.pageNumber = response.page || 0;
      });
  }

  EditRequisition(data) {
    this.selectedRequisitionIds = [data.requisitionId]; // Replace existing with new one
    localStorage.setItem('selectedRequisitionIds', JSON.stringify(this.selectedRequisitionIds));
    this.route.navigate(['/pmsOverview/RequisitionsNew', data.requisitionId]);
  }


  loadMaterialReceipt(event) {
    const MaterialRecId = (event.target as HTMLSelectElement).value;
    if (MaterialRecId != null)
      this.route.navigate(['/pmsOverview/MaterialReceiptNew', MaterialRecId]);
  }

  generateExcel() {
    if (this.dataSource.length == 0)
      this.swal.info('No data to Export');
    else
      this.downLoadExcel(this.flag)
    // this.exportAsXLSX(JSON.parse(JSON.stringify(this.dataSource)));
  }
  exportAsXLSX(data: any[]): void {
    const visibleColumnNames = this.modifiycolumnList.filter(x => x.visible == true).map(x => x.columnName);
    let Showdata: any[] = []
    if (this.selectedTrack == 'Requisition Track' && this.targetLoc == 'Office') {
      data.forEach(item => {
        let referenceDocuments: string[] = [];
        if (item.poData && item.poData.length > 0) {
          referenceDocuments.push(...item.poData.map(po => po.poHeader).filter(poHeader => poHeader));
        }
        item.referenceDocument = referenceDocuments.join(', ');
      });
      Showdata = data.map(item => ({
        'Vessel Name': item.vesselName,
        'Requisition Number': item.requisitionNumber,
        'Purchase Number': item.poNumber,
        'RFQ Number': item.rfqHeader,
        'PO Number': item.referenceDocument,
        'Material Receipt': item.materialReceipt.length == 0 ? '-' : item.materialReceipt.map(po => po.poHeader).join(', '),
        'Current Status': item.currentStatus,
        'Assignee': item.assignee,
        'Origin': item.originSite,
        'Requisition Create Date': item.requisitionCreateDate,
        'PO Create Date': item.poDate,
        'Description': item.description,
        'Priority': item.priority,
        'Department': item.department,
        'Type': item.type,
        'Category': item.category,
        'Account Code': item.accountCode,
        'Delivery Requested Date/Port': item.deliveryRequestedDatePort,
        'PO Amount and Currency': item.poAmountWithCurrency,
        'PO Amount in Base Currency': item.poAmountInBC,
        'Suppllier': item.suppllier,
        'Vendor Refference': item.vendorRefference,
        'Radiness Date': item.radinessDate,
        'Order Availability Location': item.orderAvailabilityLocation,
        'Airway Bill No': item.airwayBillNo,
        'Estimated Arrival Time': item.estimatedArrivlTime,
        'Order Origin': item.orderOrigin,
        'Order Delevery Location': item.orderDeleveryLocation,
        'Invoice No': item.invoiceNo,
        'Invoice Currency': item.invoiceCurrency,
        'Invoice Status': item.invoiceStatus,
        'Invoice Due Date': item.invoiceDueDate,
        'Invoice Amount In Base Currency': item.invoiceAmountInBC,
      }))
    } else {
      Showdata = data.map(item => ({
        'Vessel Name': item.vesselName,
        'Purchase Number': item.poNumber,
        'Current Status': item.currentStatus,
        'Origin': item.originSite,
        'Assignee': item.assignee,
        'PO Create Date': item.poDate,
        'Description': item.description,
        'Priority': item.priority,
        'Type': item.type,
        'Category': item.category,
        'PO Amount and Currency': item.poAmountWithCurrency,
        'PO Amount in Base Currency': item.poAmountInBC,
        'Suppllier': item.suppllier,
        'Vendor Refference': item.vendorRefference,
        'Radiness Date': item.radinessDate,
        'Order Availability Location': item.orderAvailabilityLocation,
        'Airway Bill No': item.airwayBillNo,
        'Estimated Arrival Time': item.estimatedArrivlTime,
        'Order Origin': item.orderOrigin,
        'Order Delevery Location': item.orderDeleveryLocation,
        'Invoice No': item.invoiceNo,
        'Invoice Currency': item.invoiceCurrency,
        'Invoice Status': item.invoiceStatus,
        'Invoice Due Date': item.invoiceDueDate,
        'Invoice Amount In Base Currency': item.invoiceAmountInBC,
        'Account Code': item.accountCode,
      }))
    }

    const filteredShowdata = Showdata.map(item => {
      let newItem = {};
      Object.keys(item).forEach(key => {
        if (visibleColumnNames.includes(key)) {
          newItem[key] = item[key];
        }
      });
      return newItem;
    });
    this.exportExcelService.exportAsExcelFile(filteredShowdata, this.selectedTrack, this.selectedTrack);
  }
  downLoadExcel(status: number) {
    this.selectedReqTypes = [];
    if (localStorage.getItem('searchVessel')) {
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

    if (localStorage.getItem('Category')) {
      this.sfm.category.setValue(localStorage.getItem('Category'));
      this.categoryDisplay = `${localStorage.getItem('CategoryName')}`;
    }

    if (localStorage.getItem('AssigneeValue')) {
      this.sfm.roleId.setValue(localStorage.getItem('AssigneeValue'))
    }
    else {
      this.sfm.roleId.setValue(this.userId)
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

    if (this.assignee == "-1") {
      this.AssigneeDisplay = "Assignee To All"
    }
    else {
      this.AssigneeDisplay = "Assignee To Me"
    }

    this.sfm.pageNumber.setValue(this.pageNumber + 1);
    this.sfm.pageSize.setValue(this.pageSize);
    this.sfm.status.setValue(status);
    this.sfm.track.setValue(this.selectedTrack);
    this.sfm.stage.setValue(this.selectedStage);
    this.sfm.excel.setValue('Excel');
    this.requisitionService.purchaseTracksListsList(this.searchForm.getRawValue())
      .subscribe({
        next: (response) => {
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
        },
        error: err => {
          console.log(err)
        }
      });
  }

  LoadOrdertype() {

    this.purchaseService.getOrderTypes(0)
      .subscribe(response => {

        this.OrderType = response.data;
      })
  }

  //#region  Send Email to vendor for delivery instruction
  sendEmail() {
    this.emailDialog = true
  }
  showCcBcc() {
    this.showCcBccFields = true;
  }
  onSubmit(form) {

  }
  //#endregion

  //#region  New Filteration Options
  onPageChange(event: any) {
    this.pageNumber = event.page;
    this.pageSize = event.rows;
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
  onSearch(query: string) {
    this.searchKeyword = query.toLowerCase();
    this.sfm.keyword.setValue(query);
    if (this.columnName)
      localStorage.setItem('ColumnName', this.columnName);
    localStorage.setItem('searchKeyword', query);
    this.loadData(this.flag);
  }
}


