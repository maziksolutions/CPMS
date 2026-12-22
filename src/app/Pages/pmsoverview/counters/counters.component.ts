import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { DatePipe } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { PmsOverviewService } from 'src/app/services/pms-overview.service';
import { environment } from 'src/environments/environment';
import * as moment from 'moment';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { LazyLoadEvent } from 'primeng/api';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { RouteService } from 'src/app/services/route.service';

declare let $: any;

@Component({
  selector: 'app-counters',
  templateUrl: './counters.component.html',
  styleUrls: ['./counters.component.css'],
})
export class CountersComponent implements OnInit {
  VesselId: any;
  status: number = 0;
  ShipComponentId: any;
  countersss: any;
  vessels: any;
  counters: any;
  currentPage = 0;
  page: number = 1;
  Id: any;
  VesselGroupId: any;
  searchForm: FormGroup;
  fullVesselList: any;
  counterUpdateForm: FormGroup;
  pageSizeOptions: number[] = [200, 400, 600, 1000];
  pageTotal: number;
  dataSource: any[];
  manualHours: any;
  myFleet: any;
  shipComponentName: any;
  pageSize = 200;
  lastUpdateDate: any;
  defaultFleetId: any;
  currentCounter: any;
  lastCounter: any;
  vesselName: any;
  currentDate: any;
  rights: RightsModel;
  displayedColumnsCounter: string[] = [
    'vesselName',
    'shipComponentName',
    'counterUpdateDate',
    'currentCounter',
    'runningAverage',
    'edit',
  ];
  targetLoc: string;
  fleetVessel: any;
  SiteVesselName: string;
  lastUpdateDate2: any;
  pageNumber: number = 0;
  rows: number = 200;
  loadingScroll = false;
  FleetId: string | null;
  groupedCounters: any[] = [];
  displayedCounters: any[] = [];
  isScrollable: boolean = false;
  LongTimeNoEntry: any;
  MaximumPerDayAverageHrs: any;
  MaximumRHRCounterUpdate: any;
  sortField: string = '';
  sortOrder: number = 1;
  selection: never[];
  activeTab: string;
  constructor(
    private fb: FormBuilder,
    private userManagementService: UserManagementService,
    private exportExcelService: ExportExcelService,
    private router: Router,
    private route: ActivatedRoute,
    private vesselManagementService: VesselManagementService,
    private pmsOverviewService: PmsOverviewService,
    private datePipe: DatePipe,
    private authStatusService: AuthStatusService,
    private swal: SwalToastService,
    private loader: NgxUiLoaderService,
    private vesselLevelService: VesselLevelService,
    private activeRoute: RouteService,
  ) {}

  ngOnDestroy() {
    $('#counters').removeClass('active');
  }
  ngOnInit(): void {
    $('#counters').addClass('active');
    $('#maintenanceForecast').removeClass('active');
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp(
        'Your session has expired. please log in again to continue',
      );
      this.router.navigateByUrl('/login');
    }

    this.targetLoc = environment.location;
    if (environment.location == 'Vessel') {
      this.SiteVesselName = environment.vesselname;
    }

    this.currentDate = moment(new Date()).format('YYYY-MM-DD');
    this.ShipComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);

    // this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
    // this.VesselGroupId = atob(this.route.snapshot.paramMap.get('vesselGroupId')!);

    this.searchForm = this.fb.group({
      pageNumber: [''],
      status: ['0'],
      pageSize: [this.pageSize],
      shipComponentId: [this.ShipComponentId],
      keyword: [''],
      vesselId: ['0'],
      fleetId: [''],
      excel: [''],
      sortField: [''],
      sortOrder: [''],
      // 🔍 Filter fields
      filterVesselName: [''],
      filterShipComponentName: [''],
      filterUpdateDate: [''],
      filterCurrentCounter: [''],
      filterRunningAverage: [''],
      filterCumulativeAverage: [''],
    });
    this.counterUpdateForm = this.fb.group({
      counterLogId: [0],
      vesselId: [''],
      shipComponentId: [this.ShipComponentId],
      counterUpdateDate: ['', [Validators.required]],
      currentCounter: [''],
      runningHours: [''],
      runningAverage: [''],
      cumulativeAverage: [''],
      hour: [''],
      minute: [''],
    });

    // if (this.targetLoc == 'Vessel') {
    //   this.VesselId = environment.vesselId;
    //   this.searchForm.controls.vesselId.setValue(environment.vesselId);
    // }
    const initialEvent: LazyLoadEvent = {
      first: 0,
      rows: this.rows, // current default page size
      sortField: '',
      sortOrder: 1,
      filters: {},
    };

    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
      // this.loadLazyData(initialEvent);
    } else {
      this.searchForm.controls.fleetId.setValue(
        localStorage.getItem('searchFleet'),
      );
      this.activeRoute.getVessel().subscribe((vesselId) => {
        if (vesselId) {
          this.VesselId = vesselId;
          this.searchForm.controls.vesselId.setValue(vesselId);
          this.loadLazyData(initialEvent);
        }
      });
    }
    //this.loadFleetVessels();
    // this.loadUserFleetData();
    this.loadRights();

    //this.loadVessels();
    //this.loaddata(0);
    this.counterUpdateForm.controls.hour.setValue(0);
    this.counterUpdateForm.controls.minute.setValue(0);
    this.counterUpdateForm.controls.counterUpdateDate.setValue(
      this.currentDate,
    );
    // this.searchForm.controls.fleetId.setValue('0');
    // this.searchForm.controls.vesselId.setValue('0');
  }

  get sfm() {
    return this.searchForm.controls;
  }

  get cufm() {
    return this.counterUpdateForm.controls;
  }

  ngAfterViewInit() {
    if (this.ShipComponentId > 0) {
      $('.nav-tabs a[href="#tab2"]').tab('show');
      $('#tablink2').addClass('active');
      this.activeTab = 'tab2';
    }
  }

  loadRights() {
    this.userManagementService
      .checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.counterUpdate)
      .subscribe(
        (response) => {
          if (response.status) {
            this.rights = response.data;
          } else {
            this.rights = new RightsModel();
            this.rights.addRight =
              this.rights.ammendRight =
              this.rights.deleteRight =
              this.rights.importRight =
              this.rights.viewRight =
                false;
          }
          if (!this.rights.viewRight) {
            alert('you have no view right');
            this.router.navigate(['welcome']);
          }
        },
        (error) => {
          console.log(error);
        },
      );
  }

  loadVessels() {
    this.vesselManagementService.getVessels(0).subscribe(
      (response) => {
        if (response.status) {
          this.vessels = response.data;
        } else {
          this.vessels = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.filteredData();
  }
  onSort(event: any) {
    this.sortField = event.field;
    this.sortOrder = event.order;
    const initialEvent: LazyLoadEvent = {
      first: this.pageNumber,
      rows: this.rows, // current default page size
      sortField: event.field,
      sortOrder: event.order,
      filters: {},
    };
    this.loadLazyData(initialEvent);
  }

  loadLazyData(event: any) {
    //   if (event.first === 0) {
    //   this.pageNumber = 1;
    // }
    if (event.rows != 0) {
      this.pageNumber = Math.floor(event.first / event.rows); //+ 1;

      this.rows = event.rows;
      this.sortField = event.sortField || '';
      this.sortOrder = event.sortOrder || 1;
    }

    this.loaddata(0); // This will send correct PageNumber and PageSize
  }

  loaddata(status: number) {
    this.selection = [];
    this.isScrollable = true;
    if (this.Id != '0') {
      this.searchForm.patchValue(
        JSON.parse(localStorage.getItem('searchData') as string),
      );
      this.pageNumber = this.sfm.pageNumber.value;
      this.rows = this.sfm.pageSize.value;
      this.Id = '0';
    } else {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
    }

    // Add sort field and order explicitly
    this.sfm.sortField.setValue(this.sortField || '');
    this.sfm.sortOrder.setValue(this.sortOrder === 1 ? 'asc' : 'desc');

    // if (localStorage.getItem('searchVessel')) {
    //   this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
    //   this.VesselId = localStorage.getItem('searchVessel');
    // }
    // if (localStorage.getItem('searchFleet')) {

    //   this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    //   this.FleetId = localStorage.getItem('searchFleet');
    // }
    // if (this.targetLoc == 'Vessel') {
    //   this.VesselId = environment.vesselId;
    //   this.sfm.vesselId.setValue(environment.vesselId);
    //   this.sfm.fleetId.setValue(0);
    // }
    // else {
    //   this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    // }

    this.sfm.excel.setValue('False');
    this.loader.start();
    localStorage.setItem(
      'searchData',
      JSON.stringify(this.searchForm.getRawValue()),
    );
    this.pmsOverviewService
      .GetCounterDetail(this.searchForm.value)
      .subscribe((response) => {
        if (response.status) {
          this.dataSource = response.data;
          this.pageTotal = response.total;
          this.counters = response.data;

          setTimeout(() => {
            const el = document.getElementById('row' + this.ShipComponentId);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }, 500);

          // const missing = this.rows - this.dataSource.length;
          // for (let i = 0; i < missing; i++) {
          //   this.dataSource.push(null); // push nulls to fill the table
          // }

          // if(this.rows<200 && this.dataSource.length<200){
          //   this.rows=200;
          // }

          //  this.groupCounters();
          this.loader.stop();
        } else {
          this.dataSource = [];
          this.counters = [];
          this.loader.stop();
        }
      });
  }

  // loadFleetVessels() {
  //   this.vesselManagementService.getVessels(0)
  //     .subscribe((response) => {
  //       if (response.status) {
  //         this.fleetVessel = response.data;
  //         this.fullVesselList = response.data;
  //       } else {
  //         this.fleetVessel = []
  //         this.fullVesselList = [];
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }

  openModal(
    id,
    manualHours,
    shipComponentName,
    vesselName,
    vesselId,
    LongTimeNoEntry,
    MaximumPerDayAverageHrs,
    MaximumRHRCounterUpdate,
  ) {
    this.LongTimeNoEntry = LongTimeNoEntry;
    this.MaximumPerDayAverageHrs = MaximumPerDayAverageHrs;
    this.MaximumRHRCounterUpdate = MaximumRHRCounterUpdate;
    this.VesselId = vesselId;
    this.shipComponentName = shipComponentName;
    this.vesselName = vesselName;
    this.ShipComponentId = id;
    this.cufm.runningHours.setValue('');
    this.cufm.currentCounter.setValue('');
    if (manualHours == true) this.manualHours = true;
    else this.manualHours = false;

    if (this.ShipComponentId > 0) {
      $('.abcd').val('');
      $('#openModal').modal('show');
      this.UpdateCounterData(this.ShipComponentId);
    }
    this.cufm.counterUpdateDate.setValue(
      moment(new Date()).format('YYYY-MM-DD'),
    );
  }

  loadUserFleetData() {
    this.userManagementService
      .loadUserFleet(0, this.authStatusService.userId())
      .subscribe((response) => {
        this.myFleet = response.data;
        if (this.VesselGroupId > 0) {
          this.sfm.fleetId.setValue(this.VesselGroupId);
          this.VesselId = null;
          var vesselList = this.myFleet.filter(
            (x) => x.userFleetId == this.VesselGroupId,
          )[0]['vessels'];
          if (vesselList != null || vesselList != undefined) {
            this.fleetVessel = this.fullVesselList.filter((x) =>
              vesselList.split(',').includes(x.vesselId.toString()),
            );
            this.searchForm.controls.vesselId.setValue('');
          }
        } else {
          var defaultFleetId = response.data.filter(
            (x) => x.fleetName == 'Default Vessels',
          )[0]['userFleetId'];

          this.VesselGroupId = defaultFleetId;
          this.sfm.fleetId.setValue(defaultFleetId);
          this.VesselId = null;
          var vesselList = this.myFleet.filter(
            (x) => x.userFleetId == defaultFleetId,
          )[0]['vessels'];
          if (vesselList != null || vesselList != undefined) {
            this.fleetVessel = this.fullVesselList.filter((x) =>
              vesselList.split(',').includes(x.vesselId.toString()),
            );
            this.searchForm.controls.vesselId.setValue('');
          }
        }

        //   else{
        //   this.sfm.fleetId.setValue(this.VesselGroupId);
        //   this.filteredVessels(this.VesselGroupId);
        // }
      });
  }

  // filteredVessels(id) {
  //   this.VesselGroupId = id;
  //   this.sfm.fleetId.setValue(id);
  //   this.VesselId = null;
  //   var vesselList = this.myFleet.filter(x => x.userFleetId == id)[0]["vessels"];
  //   if (vesselList != null || vesselList != undefined) {
  //     this.fleetVessel = this.fullVesselList.filter(x => vesselList.split(",").includes(x.vesselId.toString()));
  //     this.searchForm.controls.vesselId.setValue('');
  //   }
  //   this.page = 1; this.pageNumber = 0;
  //   this.loaddata(0);
  //   //  this.pageChanged(this.pageEvent);

  // }

  UpdateCounterData(id) {
    this.vesselLevelService.GetCounterUpdateById(id).subscribe(
      (response) => {
        if (response.status) {
          this.lastCounter = response.data.currentCounter;
          this.lastUpdateDate = this.datePipe.transform(
            response.data.counterUpdateDate.split('T')[0],
            'dd-MM-yyyy',
          );
          this.lastUpdateDate2 = response.data.counterUpdateDate;
        } else {
          this.lastCounter = null;
          this.lastUpdateDate = null;
          this.lastUpdateDate2 = null;
        }
      },
      (error) => {},
    );
  }

  filteredData() {
    this.VesselId = this.sfm.vesselId.value;
    // localStorage.setItem('searchVessels', this.VesselId);
    this.page = 1;
    this.currentPage = 0;
    this.loaddata(0);
  }

  closeModal() {
    // this.counterUpdateForm.reset();
    this.cufm.counterLogId.setValue(0);

    this.counterUpdateForm.controls.hour.setValue(0);
    this.counterUpdateForm.controls.minute.setValue(0);
    this.shipComponentName = '';
    $('#openModal').modal('hide');
  }

  onSubmit() {
    var duration = moment.duration(
      moment(this.cufm.counterUpdateDate.value).diff(
        moment(this.lastUpdateDate2),
      ),
    );

    var days = duration.asDays();

    var daysAvg = (this.cufm.currentCounter.value - this.lastCounter) / days;

    if (this.lastCounter > this.cufm.currentCounter.value) {
      this.swal.error(
        'Current counter value cannot be less than previous counter value.',
      );
      return;
    }
    if (
      this.cufm.currentCounter.value - this.lastCounter >
      this.MaximumRHRCounterUpdate
    ) {
      this.swal.error(
        'The difference between the previous counter value and the current counter value cannot exceed maximum RHR counter update limit. Please enter valid data.',
      );
      return;
    }

    // if (this.cufm.currentCounter.value-this.lastCounter>50000 ) {
    //   this.swal.error('The difference between the previous counter value and the current counter value cannot exceed 800. Please enter the previous date value.');
    //   return;
    // }

    if (daysAvg > this.MaximumPerDayAverageHrs) {
      this.swal.error(
        'The average of the two counter values exceeds maximum per day average. Please enter a valid value.',
      );
      return;
    }

    if (this.lastUpdateDate2 >= this.cufm.counterUpdateDate.value) {
      this.swal.error(
        'Please enter the counter update date value greater then last update date',
      );
      return;
    }

    this.cufm.shipComponentId.setValue(this.ShipComponentId);
    this.cufm.vesselId.setValue(this.VesselId);
    this.cufm.counterLogId.setValue(0);

    const formData = new FormData();

    formData.append('data', JSON.stringify(this.counterUpdateForm.value));
    // this.counterMasterForm.controls.entriestoCalculateRunningAverage.setValue(this.fm.entriestoCalculateRunningAverage.value);
    this.loader.start();
    this.vesselLevelService.AddCounterUpdate(formData).subscribe((data) => {
      if (data.message == 'data added') {
        this.loaddata(0);
        this.swal.success('Added successfully.');
        this.loader.stop();
        this.closeModal();
      } else if (data.message == 'updated') {
        this.swal.success('Data has been updated successfully.');
        this.loader.stop();
        this.closeModal();
      } else if (data.message == 'duplicate') {
        this.swal.info('Data already exist. Please enter new data');
        this.loader.stop();
      } else if (data.message == 'not found') {
        this.swal.info('Data exist not exist');
        this.loader.stop();
      } else {
        this.swal.error('Error in data. Check dates & other data.');
        this.loader.stop();
      }
    });
    this.loader.stop();
  }

  //#region Excel

  generateExcel() {
    this.sfm.pageNumber.setValue(this.currentPage);
    this.sfm.pageSize.setValue(this.pageSize);
    this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    //this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.sfm.excel.setValue('True');
    this.pmsOverviewService
      .GetCounterMasterlist(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0) this.swal.info('No data to Export');
        else this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
      });
  }

  exportAsXLSX(data: any[]): void {
    data = data.map((item) => ({
      VesselName: item.vesselName,
      CounterName: item.shipComponentName,
      UpdateDate: (item.counterUpdateDate = moment(
        new Date(item.counterUpdateDate),
      ).format('DD-MMM-YYYY')),
      CurrentCounter: item.currentCounter,
      RunningAverage: item.runningAverage,
    }));

    data.forEach((item) => {
      // item.counterUpdateDate = moment(new Date(item.counterUpdateDate)).format("DD-MMM-YYYY");

      (delete item.counterLogId,
        delete item.shipComponentId,
        delete item.vesselId,
        delete item.cumulativeAverage,
        delete item.startupAverage,
        delete item.entriestoCalculateRunningAverage,
        delete item.runHours,
        delete item.recDate,
        delete item.isDeleted,
        delete item.modifiedBy,
        delete item.modifiedDate,
        delete item.createdBy);
    });
    this.exportExcelService.exportAsExcelFile(
      data,
      'Counter Update',
      'Counter Update',
    );
  }
  //#endregion

  onPageChange(event: any) {
    if (event == undefined) {
    } else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadLazyData(event);
    }
  }

  getLink(Id) {
    return `${btoa(Id)}`;
  }

}
