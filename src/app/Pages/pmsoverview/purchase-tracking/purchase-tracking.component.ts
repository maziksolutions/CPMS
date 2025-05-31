import { ChangeDetectorRef, Component, ElementRef, HostListener, OnInit } from '@angular/core';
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

@Component({
  selector: 'app-purchase-tracking',
  templateUrl: './purchase-tracking.component.html',
  styleUrls: ['./purchase-tracking.component.css']
})
export class PurchaseTrackingComponent implements OnInit {
  targetLoc: any; vesselName: string; AssigneeDisplay: string; categoryDisplay: string; fromDateDisplay: string | null; flag;
  ToDateDisplay: string | null; HazCriDisplay: string | null; searchForm: FormGroup; maxDate: string = ''; pageSize: number = 200;
  emailDialog: boolean = false; assignee: string = '0'; workflow: number; userId: any; selecteCategory: string = "0"; OrderType: any;
  pageNumber: number = 0; isMenuOpen: boolean = false; stages: any[] = []; openStages: Set<string> = new Set(); selectedStage: string = "0";
  tracks = [{ value: 'Requisition Track', label: 'Requisition Track' }]; selectedTrack: string = 'Requisition Track';
  dataSource: any[] = []; selectedReqTypes: any[] = []; modifiycolumnList: any; PageTotal: number = 0; selectedPO: string = "0";
  rowsPerPageOptions: number[] = [200, 400, 600, 1000]; selectedMaterialReceipt: string = "0"; displayDialog: boolean = false; page: number;
  VesselGroupId: string | null; VesselId: any; emailForm: FormGroup; fleetVessel: any; fullVesselList: any; FleetId: any; Vessels: any;
  AssigneeValue: number; showCcBccFields = false;
  fullDatasource: any[] = []; filterData: any[] = []; filterPageTotal: number = 0;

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

  constructor(private fb: FormBuilder, private swal: SwalToastService, private cdr: ChangeDetectorRef, private route: Router,
    private purchaseService: PurchaseMasterService, private authStatusService: AuthStatusService, private activeroute: ActivatedRoute,
    private vesselService: VesselManagementService, private workflowservice: WorkflowService, private requisitionService: RequisitionService,
    private exportExcelService: ExportExcelService, private elRef: ElementRef, private sideNavService: SideNavService,
  ) { }

  ngOnInit() {
    this.targetLoc = environment.location;
    this.userId = this.authStatusService.userId();
    const userSession = localStorage.getItem(Keys.token);
    if (userSession === null || userSession === '' || userSession === undefined || this.userId === 'userId') {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.route.navigateByUrl('/login');
    }

    this.workflow = environment.workflow;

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
      pageSize: [this.pageSize],
      keyword: [''],
      excel: [''],
      vesselId: ['0'],
      roleId: [''],
      fleetId: [''],
      track: [''],
      stage: [''],
      category: [''],
      targetLoc: [environment.location],
      hazCri: ['0'],
    });

    this.emailForm = this.fb.group({
      emailId: [0],
      toEmail: ['', [Validators.required, Validators.email]],
      cc: ['', Validators.email],
      bcc: ['', Validators.email],
      subject: ['', Validators.required],
      emailContent: ['', Validators.required],
    });

    this.loadRequisitionTrackModifyColumn();
    this.loadFleetVessels();
    this.LoadShowStage();
    this.LoadOrdertype();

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
  LoadShowStage() {
    this.workflowservice.Getshowstage(0)
      .subscribe(response => {
        this.stages = response;
        console.log(this.stages)
      });
  }
  LoadOrdertype() {
    this.purchaseService.getOrderTypes(0)
      .subscribe(response => {
        this.OrderType = response.data;
      })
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
  ngAfterViewInit() {
    if (this.targetLoc == 'Vessel') {
      if (this.workflow === 1)
        this.searchForm.controls.roleId.setValue(this.userId);
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
      this.searchForm.controls.fleetId.setValue(this.VesselGroupId);
      this.loadData(0);
    } else {
      if (localStorage.getItem('searchVessels')) {
        this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessels') as string));
        this.VesselId = localStorage.getItem('searchVessels');
        this.filteredVessels(localStorage.getItem('searchFleet'));
      }
      else {
        this.filteredVessels(localStorage.getItem('searchFleet'));
      }
      this.loadData(0);
    }
  }
  Assignee(userId) {
    this.requisitionService.getRoleList(userId)
      .subscribe(response => {
        let roleIdList = response.data.map(x => x.roleId)
        this.dataSource = this.dataSource?.filter(x => roleIdList.includes(x.roleId));
        localStorage.setItem('AssigneeValue', userId.toString());
        this.loadData(0);
      })
  }

  onFilter(event: any) {
    const filters = event.filters;

    this.filterData = this.sideNavService.filterData(this.fullDatasource, filters);

    if (this.filterData.length >= this.fullDatasource.length) {
      this.dataSource = this.fullDatasource
      this.PageTotal = this.filterPageTotal;
    } else {
      this.dataSource = this.filterData
      this.PageTotal = this.filterData.length;
    }
  }

  loadData(status: number) {
    debugger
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
      this.Assignee(this.userId);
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
    this.sfm.excel.setValue('');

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
        this.dataSource = response.data;
        this.fullDatasource = response.data;
        this.PageTotal = response.total;
        this.filterPageTotal = response.total;
        // this.pageSize = response.pageSize; 
        // this.pageNumber = response.page || 0;
      });
  }
  ClearSearch(searchInput: HTMLInputElement) {
    searchInput.value = '';
    this.sfm.keyword.setValue('');
    this.loadData(0);
  }
  EditRequisition(data) {

    if (data.category !== 'Dispatch') {
      this.route.navigate(['/pmsOverview/RequisitionsNew', data.requisitionId]);
    } else {
      this.route.navigate(['/pmsOverview/CreateDispatch', data.requisitionId]);
    }
  }
  loadMaterialReceipt(event) {

    const MaterialRecId = (event.target as HTMLSelectElement).value;
    if (MaterialRecId != null)
      this.route.navigate(['/Requisition/MaterialReceiptNew', MaterialRecId]);

  }

  FilterSearch(form) {
    this.sfm.toDate.setValue(form.value.toDate);
    this.sfm.fromDate.setValue(form.value.fromDate);
    this.sfm.category.setValue(form.value.category);
    this.sfm.hazCri.setValue(form.value.hazCri)
    localStorage.setItem('Category', form.value.category);
    localStorage.setItem('hazCri', form.value.hazCri);
    const cat = this.OrderType.filter(x => x.orderTypeId == form.value.category);
    if (cat.length > 0) {
      localStorage.setItem('CategoryName', cat[0].orderTypes);
    }

    if (parseInt(form.value.roleId) != -1) {
      this.Assignee(form.value.roleId);
    }
    else {
      localStorage.setItem('AssigneeValue', form.value.roleId.toString());
    }
    this.loadData(0);
  }
  clearFilter() {
    const today = new Date();
    const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
    this.maxDate = this.formatDate(today);

    this.selectedReqTypes = []

    localStorage.removeItem('AssigneeValue');
    localStorage.removeItem('Category');
    localStorage.removeItem('CategoryName');
    localStorage.removeItem('isOpen');
    localStorage.removeItem('hazCri');
    this.selectedStage = '0';
    this.sfm.stage.setValue(this.selectedStage);
    this.sfm.fromDate.setValue(this.formatDate(firstDayOfYear))
    this.sfm.toDate.setValue(this.formatDate(today))
    this.sfm.hazCri.setValue('0');

    this.AssigneeValue = 0;
    this.assignee = this.userId;
    this.selecteCategory = "0";
    this.categoryDisplay = "";
    this.HazCriDisplay = "";

    this.selectedTrack = 'Requisition Track';
    this.sfm.track.setValue(this.selectedTrack);
    this.loadRequisitionTrackModifyColumn();
    this.loadData(0);
  }
  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }
  isStageOpen(stage: any): boolean {
    const data = this.openStages.has(stage.eventId);
    return data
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
  SelectStageItem(item: any) {
    this.selectedStage = item.stateName;
    this.sfm.stage.setValue(this.selectedStage);
    this.loadRequisitionTrackModifyColumn();
    this.loadData(0);
    this.openStages.clear();
    this.isMenuOpen = false
  }
  loadRequisitionTrackModifyColumn() {
    let tableName = this.selectedTrack;
    let HeaderName = this.RequisitionHeaderName;

    this.purchaseService.RequisitionTrackModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });
  }
  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }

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
    this.sfm.keyword.setValue(query);
    this.loadData(this.flag);
  }
  //#endregion End Here

  //#region  Modify Columns Start Here
  showDialog() {
    debugger
    let tableName = this.selectedTrack;
    const HeaderName = this.RequisitionHeaderName;
    this.purchaseService.POModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        debugger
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
  //#endregion End Here

  //#region  Generate Excel file Start Here ---
  generateExcel() {
    if (this.dataSource.length == 0)
      this.swal.info('No data to Export');
    else
      this.downLoadExcel(this.flag)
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
      this.Assignee(this.userId);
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
  exportAsXLSX(data: any[]): void {

    const visibleColumnNames = this.modifiycolumnList.filter(x => x.visible == true).map(x => x.columnName);

    if (this.selectedTrack == 'Requisition Track' && this.targetLoc == 'Office') {
      data.forEach(item => {

        let referenceDocuments: string[] = [];

        if (item.poData && item.poData.length > 0) {
          referenceDocuments.push(...item.poData.map(po => po.poHeader).filter(poHeader => poHeader));
        }
        item.referenceDocument = referenceDocuments.join(', ');
      });
    }
    let Showdata = data.map(item => ({
      'Vessel Name': item.vesselName,
      'Requisition Number': item.requisitionNumber,
      'Purchase Number': item.poNumber,
      'RFQ Number': item.rfqHeader,
      'PO Number': item.referenceDocument,
      'Material Receipt': item.materialReceipt.length == 0 ? '-' : item.materialReceipt.map(po => po.poHeader).join(', '),
      'Current Status': item.status,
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
  //#endregion End Here

  //#region  Send Email to vendor for delivery instruction
  sendEmail() {
    this.emailDialog = true
  }
  showCcBcc() {
    this.showCcBccFields = true;
  }
  onSubmit(form) {

  }
  //#endregion End Here
}
