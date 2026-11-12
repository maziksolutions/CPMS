import { Component, OnInit } from '@angular/core';
import { Keys } from '../../Shared/localKeys';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { environment } from 'src/environments/environment';
import * as moment from 'moment';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { RouteService } from 'src/app/services/route.service';
@Component({
  selector: 'app-pmsdashboard',
  templateUrl: './pmsdashboard.component.html',
  styleUrls: ['./pmsdashboard.component.css'],
})
export class PMSDashboardComponent implements OnInit {
  //#region PMS
  pmsSearchForm: FormGroup;
  pmsRows: number = 200;
  pageNumberpms: number = 0;
  pagepms: number;
  dataSourcePMS: any[];
  PageTotalPMS: number = 0;
  //#endregion

  //#region  Certificate
  certificateSearchForm: FormGroup;
  pageCertificate: number;
  dataSourceCertificates: any[];
  pageNumberCertificate: number = 0;
  certificateRows: number = 200;
  PageTotalCertificate: number = 0;

  //#endregion

  //#region Defects
  defectSearchForm: FormGroup;
  defectRows: number = 200;
  targetLoc: string;
  VesselId: any;
  vesselName: any;
  activeTab: any;
  pageNumberDefect: number = 0;
  page: number;
  FleetId: any;
  dataSourceDefect: any[];
  PageTotalDefectList: number = 0;
  //#endregion

  first: number = 0;
  firstCertificate: number = 0;
  firstDefect: number = 0;

  constructor(
    private activeRoute: RouteService,
    private swal: SwalToastService,
    private router: Router,
    private fb: FormBuilder,
    private shipmasterService: ShipmasterService,
    private exportExcelService: ExportExcelService,
    private ngxUiLoaderService: NgxUiLoaderService,
  ) {}

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp(
        'Your session has expired. please log in again to continue',
      );
      this.router.navigateByUrl('/login');
    }
    this.targetLoc = environment.location;

    // this.loadRights();

    this.pmsSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.pmsRows],
      status: ['0'],
      keyword: [''],
      vesselId: ['0'],
      fleetId: [''],
      excel: [''],
      overDueStatus: ['OverDue'],
      postponeStatus: ['All'],
    });

    this.certificateSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.certificateRows],
      status: ['0'],
      keyword: [''],
      vesselId: ['0'],
      fleetId: [''],
      excel: [''],
      overDueStatus: ['OverDue'],
      type: ['All'],
    });

    this.defectSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.defectRows],
      status: ['0'],
      keyword: [''],
      vesselId: ['0'],
      fleetId: [''],
      excel: [''],
      dueStatus: ['OverDue'],
      postponeStatus: ['All'],
      defectStatus: ['Open'],
    });

    this.activeTab = 'tab1';

    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
      this.defectSearchForm.controls.vesselId.setValue(environment.vesselId);
      this.pmsSearchForm.controls.vesselId.setValue(environment.vesselId);
    }
    this.tabSelect('tab1');
    // this.loadPMSData();

    this.activeRoute.getVessel().subscribe((vesselId) => {
      if (vesselId) {
        this.VesselId = vesselId;
        if (this.activeTab == 'tab1') {
          this.loadPMSData();
        }
        if (this.activeTab == 'tab2') {
          this.loadCertificateData();
        }
        if (this.activeTab == 'tab3') {
          this.loadDefectData();
        }
      }
    });
  }

  get dsfm() {
    return this.defectSearchForm.controls;
  }
  get csfm() {
    return this.certificateSearchForm.controls;
  }
  get psfm() {
    return this.pmsSearchForm.controls;
  }

  tabSelect(tab) {
    this.activeTab = tab;

    if (tab == 'tab1') {
      this.psfm.keyword.setValue('');
      this.csfm.keyword.setValue('');
      this.dsfm.keyword.setValue('');
      this.psfm.overDueStatus.setValue('OverDue');
      this.psfm.postponeStatus.setValue('All');
      this.loadPMSData();
    }
    if (tab == 'tab2') {
      this.psfm.keyword.setValue('');
      this.csfm.keyword.setValue('');
      this.dsfm.keyword.setValue('');
      this.csfm.overDueStatus.setValue('OverDue');
      this.csfm.type.setValue('All');
      this.loadCertificateData();
    }
    if (tab == 'tab3') {
      this.psfm.keyword.setValue('');
      this.csfm.keyword.setValue('');
      this.dsfm.keyword.setValue('');
      this.dsfm.dueStatus.setValue('OverDue');
      this.dsfm.postponeStatus.setValue('All');
      this.dsfm.defectStatus.setValue('Open');
      this.loadDefectData();
    }
  }

  //#region  PMS

  loadPMSData() {
    if (localStorage.getItem('searchVessel')) {
      this.psfm.vesselId.setValue(
        localStorage.getItem('searchVessel') as string,
      );
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.psfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    this.psfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.psfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.psfm.excel.setValue('False');
    this.psfm.pageNumber.setValue(this.pageNumberpms);
    this.psfm.pageSize.setValue(this.pmsRows);
    this.ngxUiLoaderService.start();
    this.shipmasterService
      .GetPMSdata(this.pmsSearchForm.value)
      .subscribe((response) => {
        if (response.status == true) {
          this.dataSourcePMS = response.data;
          this.PageTotalPMS = response.total;

          if (response.total == 0) {
            this.first = -1;
          }
          this.ngxUiLoaderService.stop();
        } else {
          this.dataSourcePMS = [];
          this.PageTotalPMS = 0;
          this.ngxUiLoaderService.stop();
        }
        this.ngxUiLoaderService.stop();
      });
  }

  getCode(str) {
    if (str != null && str != undefined) {
      let newString = str.substring(str.length - 3);
      return newString;
    } else return '';
  }

  onPageChangePMS(event: any) {
    if (event == undefined) {
    } else {
      this.pmsRows = event.rows;
      this.pageNumberpms = event.page;
      this.loadPMSData();
    }
  }

  applyFilterPMS() {
    //  this.pagepms = 1;
    this.pageNumberpms = 0;
    this.first = 0;
    this.loadPMSData();
  }

  //#region Pagination 24.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }

  clearSearchInputPMS() {
    this.psfm.keyword.setValue('');
    this.psfm.overDueStatus.setValue('OverDue');
    this.psfm.postponeStatus.setValue('All');
    this.applyFilterPMS();
  }

  setDue(next, est, afreq, freq) {
    if (afreq > 0 && freq > 0) {
      if (next != null && est != null) {
        if (next > est) return est;
        else return next;
      } else if (next != null && est == null) {
        return next;
      } else if (next == null && est != null) {
        return est;
      }
      return '';
    } else if (afreq > 0 && freq <= 0) {
      return est;
    } else if (afreq <= 0 && freq > 0) {
      return next;
    } else return '';
  }

  checkDueOld(next, est, start, end) {
    if (start != null) {
      var dateBefore;
      var dateAfter;

      if (next != null && est != null) {
        if (next > est) {
          dateBefore = moment(new Date(est)).add(-start, 'd');
          dateAfter = moment(new Date(est)).add(end, 'd');
          if (
            new Date(dateAfter) >= new Date() &&
            new Date(dateBefore) <= new Date()
          )
            return new Array(
              'Due',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
          else if (new Date(dateAfter) < new Date())
            return new Array(
              'OverDue',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
          else
            return new Array(
              'Not Due',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
        } else {
          dateBefore = moment(new Date(next)).add(-start, 'd');
          dateAfter = moment(new Date(next)).add(end, 'd');

          if (
            new Date(dateAfter) >= new Date() &&
            new Date(dateBefore) <= new Date()
          )
            return new Array(
              'Due',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
          else if (new Date(dateAfter) < new Date())
            return new Array(
              'OverDue',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
          else
            return new Array(
              'Not Due',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
        }
      } else if (next != null && est == null) {
        dateBefore = moment(new Date(next)).add(-start, 'd');
        dateAfter = moment(new Date(next)).add(end, 'd');

        if (
          new Date(dateAfter) >= new Date() &&
          new Date(dateBefore) <= new Date()
        )
          return new Array(
            'Due',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
        else if (new Date(dateAfter) < new Date()) {
          // this.OverDueCount = dateBefore;
          return new Array(
            'OverDue',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
        } else {
          return new Array(
            'Not Due',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
        }
      } else if (next == null && est != null) {
        dateBefore = moment(new Date(est)).add(-start, 'd');
        dateAfter = moment(new Date(est)).add(end, 'd');

        if (
          new Date(dateAfter) >= new Date() &&
          new Date(dateBefore) <= new Date()
        )
          return new Array(
            'Due',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
        else if (new Date(dateAfter) < new Date())
          return new Array(
            'OverDue',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
        else
          return new Array(
            'Not Due',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
      }
    }
  }

  checkDue(nextDue, estDue, start, end, applyWindowAfter) {
    const today = new Date();
    const dateOnly = today.toLocaleDateString('en-CA');
    var next =
      nextDue == null ? null : new Date(nextDue).toLocaleDateString('en-CA');
    var est =
      estDue == null ? null : new Date(estDue).toLocaleDateString('en-CA');

    end = applyWindowAfter ? end || 0 : 0;

    if (start != null) {
      var dateBefore;
      var dateAfter;

      if (next != null && est != null) {
        if (next > est) {
          dateBefore = moment(new Date(est)).add(-start, 'd');
          dateAfter = moment(new Date(est)).add(end, 'd');
          if (
            new Date(dateAfter) >= new Date(dateOnly) &&
            new Date(dateBefore) <= new Date(dateOnly)
          )
            return new Array(
              'Due',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
          else if (new Date(dateAfter) < new Date(dateOnly))
            return new Array(
              'OverDue',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
          else
            return new Array(
              'Not Due',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
        } else {
          dateBefore = moment(new Date(next)).add(-start, 'd');
          dateAfter = moment(new Date(next)).add(end, 'd');

          if (
            new Date(dateAfter) >= new Date(dateOnly) &&
            new Date(dateBefore) <= new Date(dateOnly)
          )
            return new Array(
              'Due',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
          else if (new Date(dateAfter) < new Date(dateOnly))
            return new Array(
              'OverDue',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
          else
            return new Array(
              'Not Due',
              dateBefore.format('DD.MMM.YYYY') +
                ' - ' +
                dateAfter.format('DD.MMM.YYYY'),
            );
        }
      } else if (next != null && est == null) {
        dateBefore = moment(new Date(next)).add(-start, 'd');
        dateAfter = moment(new Date(next)).add(end, 'd');

        if (
          new Date(dateAfter) >= new Date(dateOnly) &&
          new Date(dateBefore) <= new Date(dateOnly)
        )
          return new Array(
            'Due',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
        else if (new Date(dateAfter) < new Date(dateOnly)) {
          return new Array(
            'OverDue',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
        } else {
          return new Array(
            'Not Due',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
        }
      } else if (next == null && est != null) {
        dateBefore = moment(new Date(est)).add(-start, 'd');
        dateAfter = moment(new Date(est)).add(end, 'd');

        if (
          new Date(dateAfter) >= new Date(dateOnly) &&
          new Date(dateBefore) <= new Date(dateOnly)
        )
          return new Array(
            'Due',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
        else if (new Date(dateAfter) < new Date(dateOnly))
          return new Array(
            'OverDue',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
        else
          return new Array(
            'Not Due',
            dateBefore.format('DD.MMM.YYYY') +
              ' - ' +
              dateAfter.format('DD.MMM.YYYY'),
          );
      }
    }
    // return new Array('Not Due', dateBefore.format('DD.MM.YYYY') + ' - ' + dateAfter.format('DD.MM.YYYY'));
  }

  generateExcelPMS() {
    if (localStorage.getItem('searchVessel')) {
      this.psfm.vesselId.setValue(
        localStorage.getItem('searchVessel') as string,
      );
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.psfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    this.psfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.psfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.psfm.excel.setValue('True');
    this.psfm.pageNumber.setValue(this.pageNumberpms);
    this.psfm.pageSize.setValue(this.pmsRows);
    this.ngxUiLoaderService.start();
    this.shipmasterService
      .GetPMSdata(this.pmsSearchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0) {
          this.swal.info('No data to Export');
          this.ngxUiLoaderService.stop();
        } else {
          this.exportAsXLSXPMS(JSON.parse(JSON.stringify(response.data)));
          this.ngxUiLoaderService.stop();
        }
      });
    this.ngxUiLoaderService.stop();
  }
  exportAsXLSXPMS(data: any[]): void {
    data = data.map((item) => ({
      VesselName: item.vesselName,
      Maintenance: item.jobName,
      JobCategory: item.jobCategory,
      JobType: item.jobType,
      JobGroup: item.jobGroup,
      JobCritical: item.jobCritical == 1 ? 'Yes' : 'No',
      ParentComponent: item.parentComponentName,
      Component: item.shipComponentName + ' - ' + item.shipComponentCode,
      PostponeStatus:
        item.jobPostponeStatus == 'Waiting For First Approval' ||
        item.jobPostponeStatus == 'Requested'
          ? 'Postpone Requested'
          : item.jobPostponeStatus == 'Approved'
            ? 'Postpone Approved'
            : item.jobPostponeStatus == 'Rejected'
              ? 'Postpone Rejected'
              : '',

      Responsibility: item.userPosition,
      Frequency: item.frequency,
      NextDueDate: item.dueDate
        ? moment(new Date(item.dueDate)).format('DD-MMM-YYYY')
        : 'NA',
      LastDoneDate: item.lastDoneDate
        ? moment(new Date(item.lastDoneDate)).format('DD-MMM-YYYY')
        : 'NA',
      // NextDueDate: moment(new Date(item.dueDate)).format("DD-MMM-YYYY"),
      // LastDoneDate: moment(new Date(item.lastDoneDate)).format("DD-MMM-YYYY")
    }));
    data.forEach((item) => {});

    this.exportExcelService.exportAsExcelFile(
      data,
      'PMS Dashboard',
      'PMS Dashboard',
    );
  }

  //#endregion

  //#region  Certificate

  loadCertificateData() {
    this.csfm.pageNumber.setValue(this.pageNumberCertificate);
    this.csfm.pageSize.setValue(this.certificateRows);
    this.csfm.excel.setValue('False');
    this.csfm.status.setValue(0);
    if (localStorage.getItem('searchVessel')) {
      this.csfm.vesselId.setValue(
        localStorage.getItem('searchVessel') as string,
      );
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.csfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.csfm.vesselId.setValue(environment.vesselId);
    } else {
      this.csfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    }
    this.csfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    localStorage.setItem(
      'searchData',
      JSON.stringify(this.certificateSearchForm.getRawValue()),
    );
    const formData = this.certificateSearchForm.value;
    this.ngxUiLoaderService.start();
    this.shipmasterService
      .getOverdueCertificates(formData)
      .subscribe((response) => {
        if (response.status) {
          this.dataSourceCertificates = response.data;
          this.PageTotalCertificate = response.total;

          if (response.total == 0) {
            this.firstCertificate = -1;
          }
          this.ngxUiLoaderService.stop();
        } else {
          this.dataSourceCertificates = [];
          this.PageTotalCertificate = 0;
          this.ngxUiLoaderService.stop();
        }
      });
    this.ngxUiLoaderService.stop();
  }

  applyFilterCertificate() {
    //  this.pageCertificate = 1;
    this.pageNumberCertificate = 0;
    this.firstCertificate = 0;
    this.loadCertificateData();
  }

  onPageChangeCertificate(event: any) {
    if (event == undefined) {
    } else {
      this.certificateRows = event.rows;
      this.pageNumberCertificate = event.page;
      this.loadCertificateData();
    }
  }

  clearSearchInputCertificate() {
    this.csfm.keyword.setValue('');
    this.csfm.overDueStatus.setValue('OverDue');
    this.csfm.type.setValue('All');
    this.applyFilterCertificate();
  }

  //#region Pagination 24.07.2025

  onChangePageCertificateNew(event: PaginatorState) {
    this.firstCertificate = event.first ?? 0;
  }

  generateExcelCertificate() {
    this.csfm.pageNumber.setValue(this.pageNumberCertificate);
    this.csfm.pageSize.setValue(this.certificateRows);
    this.csfm.excel.setValue('True');
    this.csfm.status.setValue(0);
    if (localStorage.getItem('searchVessel')) {
      this.csfm.vesselId.setValue(
        localStorage.getItem('searchVessel') as string,
      );
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.csfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.csfm.vesselId.setValue(environment.vesselId);
    } else {
      this.csfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    }
    this.csfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    localStorage.setItem(
      'searchData',
      JSON.stringify(this.certificateSearchForm.getRawValue()),
    );
    const formData = this.certificateSearchForm.value;
    this.shipmasterService
      .getOverdueCertificates(formData)
      .subscribe((response) => {
        if (response.data.length == 0) this.swal.info('No data to Export');
        else
          this.exportAsXLSXCertificate(
            JSON.parse(JSON.stringify(response.data)),
          );
      });
  }

  exportAsXLSXCertificate(data: any[]): void {
    data = data.map((item) => ({
      'Vessel Name': item.vesselName,
      GroupName: item.groupName,
      CertificateName: item.certificateName,
      Type: item.type,
      CertificateNumber: item.certificateNumber,
      OverdueStatus: item.expiryStatus,
      DoneDate: moment(new Date(item.issueDate)).format('DD-MMM-YYYY'),
      DueDate: moment(new Date(item.expiryDate)).format('DD-MMM-YYYY'),
      DuePeriod:
        moment(new Date(item.dueStart)).format('DD-MMM-YYYY') +
        '-' +
        moment(new Date(item.dueEnd)).format('DD-MMM-YYYY'),
      Location: item.location,
      Remarks: item.remarks,
    }));
    data.forEach((item) => {
      (delete item.vesselCertificateId,
        delete item.isDeleted,
        delete item.certificateGroupId,
        delete item.vesselCertificateHistoryId);
    });
    this.exportExcelService.exportAsExcelFile(
      data,
      'Certificate Dashboard',
      'Certificate Dashboard',
    );
  }

  //#endregion

  //#region  Defects
  loadDefectData() {
    this.dsfm.pageNumber.setValue(this.pageNumberDefect);
    this.dsfm.pageSize.setValue(this.defectRows);
    this.dsfm.excel.setValue('False');
    this.dsfm.status.setValue(0);
    if (localStorage.getItem('searchVessel')) {
      this.dsfm.vesselId.setValue(
        localStorage.getItem('searchVessel') as string,
      );
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.dsfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.dsfm.vesselId.setValue(environment.vesselId);
    } else {
      this.dsfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    }
    this.dsfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    localStorage.setItem(
      'searchData',
      JSON.stringify(this.defectSearchForm.getRawValue()),
    );
    const formData = this.defectSearchForm.value;
    this.ngxUiLoaderService.start();
    this.shipmasterService
      .getOverdueDefectList(formData)
      .subscribe((response) => {
        if (response.status) {
          this.dataSourceDefect = response.data;
          this.PageTotalDefectList = response.total;

          if (response.total == 0) {
            this.firstDefect = -1;
          }
          this.ngxUiLoaderService.stop();
        } else {
          this.dataSourceDefect = [];
          this.PageTotalDefectList = 0;
          this.ngxUiLoaderService.stop();
        }
      });
    this.ngxUiLoaderService.stop();
  }

  onPageChangeDefect(event: any) {
    if (event == undefined) {
    } else {
      this.defectRows = event.rows;
      this.pageNumberDefect = event.page;
      this.loadDefectData();
    }
  }

  applyFilterDefect() {
    //this.page = 1;
    this.pageNumberDefect = 0;
    this.firstDefect = 0;
    this.loadDefectData();
  }

  clearSearchInputDefect() {
    this.dsfm.keyword.setValue('');
    this.dsfm.dueStatus.setValue('OverDue');
    this.dsfm.postponeStatus.setValue('All');
    this.dsfm.defectStatus.setValue('All');
    this.applyFilterDefect();
  }

  //#region Pagination 24.07.2025

  onChangePageDefect(event: PaginatorState) {
    this.firstDefect = event.first ?? 0;
  }

  generateExcelDefect() {
    this.dsfm.pageNumber.setValue(this.pageNumberDefect);
    this.dsfm.pageSize.setValue(this.defectRows);
    this.dsfm.status.setValue(0);
    if (localStorage.getItem('searchVessel')) {
      this.dsfm.vesselId.setValue(
        localStorage.getItem('searchVessel') as string,
      );
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.dsfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.dsfm.vesselId.setValue(environment.vesselId);
    } else {
      this.dsfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    }
    this.dsfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    this.dsfm.excel.setValue('True');
    localStorage.setItem(
      'searchData',
      JSON.stringify(this.defectSearchForm.getRawValue()),
    );
    const formData = this.defectSearchForm.value;

    this.shipmasterService
      .getOverdueDefectList(formData)
      .subscribe((response) => {
        if (response.data.length == 0) this.swal.info('No data to Export');
        else this.exportAsXLSXDefect(JSON.parse(JSON.stringify(response.data)));
      });
  }
  exportAsXLSXDefect(data: any[]): void {
    data = data.map((item) => ({
      'Vessel Name': item.vesselName,
      Reference: item.defectNumber,
      Status: item.defectStatus,
      'Due Status': item.overdue == true ? 'Overdue' : 'Not Overdue',
      'Postpone Status': item.postponeStatus,
      'Defect Category': item.categoryName,
      'Defect Classification': item.defectClassification,
      'Reason/Cause': item.reasonName,
      'Ship Component': item.shipComponentName,
      BDD: item.defectDescription,
      'Identified Date': moment(new Date(item.identifiedDate)).format(
        'DD-MMM-YYYY',
      ),
      'Target Date': moment(new Date(item.targetDate)).format('DD-MMM-YYYY'),
      //  'Rectified Date': moment(new Date(item.rectifiedDate)).format("DD-MMM-YYYY"),
      'Rectified Date':
        moment(new Date(item.rectifiedDate)).format('DD-MMM-YYYY') !==
        '01-Jan-1970'
          ? moment(new Date(item.rectifiedDate)).format('DD-MMM-YYYY')
          : '',
      'Assigned To': item.roleName,
      'Shore Assistence Required': item.shoreAssistenceRequired,
    }));
    data.forEach((item) => {
      (delete item.defectId,
        delete item.isDeleted,
        delete item.vesselId,
        delete item.overdueStatus,
        delete item.critical,
        delete item.jobAssignedType);
    });
    this.exportExcelService.exportAsExcelFile(
      data,
      'Defect Dashboard',
      'Defect Dashboard',
    );
  }

  //#endregion
}
