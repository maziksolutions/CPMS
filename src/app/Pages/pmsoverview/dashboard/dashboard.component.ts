import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { AppModule } from 'src/app/app.module';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { response, TemplateTree } from '../../Models/response-model';
import * as moment from 'moment';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { forkJoin } from 'rxjs';
declare let Swal, $: any;

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  providers: [DialogService],
})
export class DashboardComponent implements OnInit {
  monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  VesselId: any;

  sourceVessel: any;
  selectedComparisonVesselName: any;

  unplannedChartData: any;
  unplannedChartOptions: any;

  breakdownChartData: any;
  breakdownChartOptions: any;

  data: any;
  options: any;
  datasource: any;
  unplansource: any;
  breakdownsource: any;
  monthlyData: any;
  monthlyoptions: any;
  searchForm: FormGroup;
  searchOtherForm: FormGroup;
  selectVessel: string[] = [];
  selectedVessel: string[] = [];
  vesselss: any;
  vesselName: any;
  unplannedTrend: any;
  breakdownTrend: any;
  loading: boolean;
  myFleet: any;
  userId: any;
  allvessels: any;
  unplannedTotals = { months: 0, totalJobs: 0, jobs: 0, ratio: 0 };
  breakdownTotals = { months: 0, totalJobs: 0, jobs: 0, ratio: 0 };

  constructor(
    private authStatusService: AuthStatusService,
    private vesselManagementService: VesselManagementService,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private shipmasterService: ShipmasterService,
    private exportExcelService: ExportExcelService,
    private userManagementService: UserManagementService,
  ) {}

  ngOnDestroy() {
    $('#dashboard').removeClass('active');
  }
  ngOnInit(): void {
    this.userId = this.authStatusService.userId();

    this.searchForm = this.fb.group({
      vesselIds: [''],
      vesselId: [''],
      fleetId: [''],
      from: [''],
      to: [''],
    });

    this.searchOtherForm = this.fb.group({
      vesselIds: [''],
      from: [''],
      to: [''],
      fleetId: [''],
    });

    this.loadVessels();
  }

  ngAfterViewInit(): void {
    $('#to').val(moment(new Date()).format('YYYY-MM'));
    $('#from').val(moment(new Date()).add(-365, 'd').format('YYYY-MM'));

    this.searchForm.controls.vesselId.setValue('0');
  }

  get sfm() {
    return this.searchForm.controls;
  }
  get sofm() {
    return this.searchOtherForm.controls;
  }

  SearchData() {
    if (localStorage.getItem('searchVessel')) {
      this.selectVessel = (localStorage.getItem('searchVessel') || '')
        .split(',')
        .filter((id) => id.trim() !== '');
    }

    if (this.selectVessel.length > 0) {
      this.sfm.vesselIds.setValue(this.selectVessel.join(','));
    } else {
      this.sfm.vesselIds.setValue(localStorage.getItem('vesselList'));
    }
    console.log(this.vesselss);
    if (this.selectVessel.length === 1) {
      const vessel = this.vesselss.find(
        (x) => x.vesselId === this.selectVessel[0],
      );
      this.sourceVessel = vessel ? vessel.vesselName : 'All Vessels';
    } else {
      this.sourceVessel = 'All Vessels';
    }

    const selectedComparisonVesselNameId =
      this.searchForm.get('vesselId')?.value;
    if (selectedComparisonVesselNameId > 0)
      this.selectedComparisonVesselName = this.vesselss.find(
        (x) => x.vesselId == selectedComparisonVesselNameId,
      ).vesselName;

    if (
      this.searchForm.controls.to.value == '' ||
      this.searchForm.controls.to.value == undefined
    ) {
      this.searchForm.controls.to.setValue(
        moment(new Date()).format('YYYY-MM'),
      );
    }
    if (
      this.searchForm.controls.from.value == '' ||
      this.searchForm.controls.from.value == undefined
    ) {
      this.searchForm.controls.from.setValue(
        moment(new Date()).add(-365, 'd').format('YYYY-MM'),
      );
    }
    this.shipmasterService
      .KPIChartData(JSON.stringify(this.searchForm.value))
      .subscribe((response) => {
        this.datasource = response.data;
        this.LoadKPITrend(response.data);
        this.LoadMonthlyTrend(response.data);
      });
  }

  loadVessels() {
    this.vesselManagementService.getVessels(0).subscribe(
      (response) => {
        if (response.status) {
          this.vesselss = response.data;
          this.allvessels = response.data;
        } else {
          this.vesselss = [];
          this.allvessels = [];
        }

        // Call search methods after vessels are loaded
        this.SearchOtherData();
        this.SearchData();
      },
      (error) => {
        console.log(error);
        this.vesselss = [];
        this.allvessels = [];
      },
    );
  }

  LoadKPITrend(data: any[]) {
    this.data = {
      labels: data.map((x) => x.year + '-' + x.month),
      datasets: [],
    };

    // Current Vessel - All Equipment
    this.data.datasets.push({
      type: 'line',
      label: 'All Jobs-' + this.sourceVessel + ' (%)',
      data: data.map((x) => x.yearlyRatio),
      fill: false,
      tension: 0.4,
      borderColor: '#2563eb',
      borderWidth: 2,
      pointBackgroundColor: '#ffffff',
      pointBorderColor: '#2563eb',
      pointRadius: 4,
      pointHoverRadius: 7,
    });

    // Current Vessel - Critical
    this.data.datasets.push({
      type: 'line',
      label: 'Critical Jobs-' + this.sourceVessel + ' (%)',
      data: data.map((x) => x.critYearlyRatio),
      fill: false,
      tension: 0.4,
      borderColor: '#dc2626',
      borderWidth: 2,
      pointStyle: 'triangle',
      pointBackgroundColor: '#ffffff',
      pointBorderColor: '#dc2626',
      pointRadius: 5,
      pointHoverRadius: 7,
    });

    // Comparison Vessel
    if (this.searchForm.controls.vesselId.value > 0) {
      this.data.datasets.push(
        {
          type: 'line',
          label: 'All Jobs-' + this.selectedComparisonVesselName + ' (%)',
          data: data.map((x) => x.vesselYearlyRatio),
          fill: false,
          tension: 0.4,
          borderColor: '#f97316',
          borderWidth: 2,
          pointRadius: 4,
        },
        {
          type: 'line',
          label: 'Critical Jobs-' + this.selectedComparisonVesselName + ' (%)',
          data: data.map((x) => x.vesselCritYearlyRatio),
          fill: false,
          tension: 0.4,
          borderColor: '#ea580c',
          borderWidth: 2,
          pointStyle: 'triangle',
          pointRadius: 5,
        },
      );
    }

    // KPI Benchmark
    this.data.datasets.push(
      {
        type: 'line',
        label: 'TMSA KPI (%)',
        data: data.map((x) => x.tmsa),
        fill: false,
        tension: 0,
        borderColor: '#374151',
        borderWidth: 2,
        pointRadius: 0,
      },
      {
        type: 'line',
        label: 'Company KPI (%)',
        data: data.map((x) => x.companyTMSA),
        fill: false,
        tension: 0,
        borderColor: '#9ca3af',
        borderWidth: 2,
        pointRadius: 0,
      },
    );

    // KPI Critical Indicators
    this.data.datasets.push(
      {
        type: 'line',
        label: 'TMSA Critical KPI',
        data: data.map(() => 1),
        fill: false,
        tension: 0,
        borderColor: '#ff684d',
        borderWidth: 2,
        borderDash: [6, 4],
        pointRadius: 0,
      },
      {
        type: 'line',
        label: 'Company Critical KPI',
        data: data.map(() => 0),
        fill: false,
        tension: 0,
        borderColor: '#ffa927',
        borderWidth: 2,
        borderDash: [6, 4],
        pointRadius: 0,
      },
    );
    this.options = this.getKPIChartOptions();
  }
  LoadMonthlyTrend(data: any[]) {
    this.monthlyData = {
      labels: data.map((x) => x.year + '-' + x.month),
      datasets: [],
    };

    this.monthlyData.datasets.push(
      {
        type: 'line',
        label: 'All Jobs-' + this.sourceVessel + ' (%)',
        data: data.map((x) => x.monthlyRatio),
        fill: false,
        tension: 0.4,
        borderColor: '#2563eb',
        borderWidth: 2,
        pointRadius: 4,
      },
      {
        type: 'line',
        label: 'Critical Jobs-' + this.sourceVessel + ' (%)',
        data: data.map((x) => x.critMonthlyRatio),
        fill: false,
        tension: 0.4,
        borderColor: '#dc2626',
        borderWidth: 2,
        pointStyle: 'triangle',
        pointRadius: 5,
      },
    );

    if (this.searchForm.controls.vesselId.value > 0) {
      this.monthlyData.datasets.push(
        {
          type: 'line',
          label: 'All Jobs-' + this.selectedComparisonVesselName + ' (%)',
          data: data.map((x) => x.vesselMonthlyRatio),
          fill: false,
          tension: 0.4,
          borderColor: '#f97316',
          borderWidth: 2,
        },
        {
          type: 'line',
          label: 'Critical Jobs-' + this.selectedComparisonVesselName + ' (%)',
          data: data.map((x) => x.vesselCritMonthlyRatio),
          fill: false,
          tension: 0.4,
          borderColor: '#ea580c',
          borderWidth: 2,
          pointStyle: 'triangle',
          pointRadius: 5,
        },
      );
    }

    this.monthlyData.datasets.push(
      {
        type: 'line',
        label: 'TMSA KPI (%)',
        data: data.map((x) => x.tmsa),
        fill: false,
        borderColor: '#374151',
        borderWidth: 2,
        pointRadius: 0,
      },
      {
        type: 'line',
        label: 'Company KPI (%)',
        data: data.map((x) => x.companyTMSA),
        fill: false,
        borderColor: '#9ca3af',
        borderWidth: 2,
        pointRadius: 0,
      },
    );

    // KPI Critical Indicators
    this.monthlyData.datasets.push(
      {
        type: 'line',
        label: 'TMSA Critical KPI',
        data: data.map(() => 1),
        fill: false,
        tension: 0,
        borderColor: '#ff684d',
        borderWidth: 2,
        borderDash: [6, 4],
        pointRadius: 0,
      },
      {
        type: 'line',
        label: 'Company Critical KPI',
        data: data.map(() => 0),
        fill: false,
        tension: 0,
        borderColor: '#ffa927',
        borderWidth: 2,
        borderDash: [6, 4],
        pointRadius: 0,
      },
    );

    this.monthlyoptions = this.getKPIChartOptions();
  }

  getKPIChartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,

      interaction: {
        mode: 'index',
        intersect: false,
      },

      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 20,
          },
        },

        tooltip: {
          callbacks: {
            label: function (context) {
              return (
                context.dataset.label +
                ': ' +
                Number(context.raw).toFixed(2) +
                '%'
              );
            },
          },
        },
      },

      scales: {
        x: {
          ticks: {
            color: '#0c0c0c',
            maxRotation: 0,
            minRotation: 0,
            autoSkip: false,
            font: {
              size: 10,
            },
          },
          grid: {
            drawOnChartArea: false,
          },
        },

        y: {
          beginAtZero: true,
          ticks: {
            color: '#0c0c0c',
            callback: function (value) {
              return value + '%';
            },
          },
          grid: {
            color: '#d1d5db',
          },
        },
      },
    };
  }
  resetSearch() {
    this.searchForm.reset();
    this.sourceVessel = null;
    this.selectedComparisonVesselName = null;
    $('#to').val(moment(new Date()).format('YYYY-MM'));
    $('#from').val(moment(new Date()).add(-365, 'd').format('YYYY-MM'));
    this.searchForm.controls.vesselId.setValue('0');
    this.selectedVessel = [];
    this.selectVessel = [];
    this.SearchData();
  }

  // exportExcel(): void {
  //   var data = this.datasource;
  //   // data = data.map(item => ({
  //   //   VesselName: item.vesselName, DefectNumber: this.rights.showHiddenDefect == true ? item.defectNumber : item.externalCode, Description: item.defectDescription,
  //   //   ShipComponent: item.shipComponentName, Category: item.categoryName, DefectType: item.defectType,
  //   //   DefectSeverity: item.defectSeverity, IdentifiedDate: moment(new Date(item.identifiedDate)).format("DD-MMM-YYYY"), TargetDate: moment(new Date(item.targetDate)).format("DD-MMM-YYYY"),
  //   //   RectifiedDate: moment(new Date(item.rectifiedDate)).format("DD-MMM-YYYY"), JobAssignedOn: item.jobAssignedType, JobAssignedTo: item.roleName, ShoreAssistenceRequired: item.shoreAssistenceRequired, Status: item.defectStatus,

  //   // }))
  //   data.forEach((item) => {
  //     delete item.id, delete item.isDeleted, delete item.vesselId
  //   })
  //   this.exportExcelService.exportAsExcelFile(data, 'KPI Trend', 'KPI Trend');

  // }

  exportExcel(): void {
    console.log(this.selectVessel);
    // Determine source vessel name
    if (this.selectVessel.length === 0) {
      this.sourceVessel = 'All Vessels';
    } else if (this.selectVessel.length === 1) {
      const vessel = this.vesselss.find(
        (x) => x.vesselId === this.selectVessel[0],
      );
      this.sourceVessel = vessel ? vessel.vesselName : 'All Vessels';
    } else {
      this.sourceVessel = 'Vessels(Selected)';
    }

    const vesselName = this.selectedComparisonVesselName
      ? `${this.selectedComparisonVesselName}`
      : 'Comparison Vessel';

    const data = this.datasource.map((item) => {
      const row: any = {
        Month: this.monthNames[item.month - 1],
        Year: item.year,
        tmsa: item.tmsa,

        companyTmsa: item.companyTMSA,
        tmsaCritical: 1,

        companyTmsaCritical: 0,

        [`${this.sourceVessel}-Monthly Ratio (%)`]: item.monthlyRatio,
        [`${this.sourceVessel}-Year-to-Date Ratio (%)`]: item.yearlyRatio,
        [`${this.sourceVessel}-Critical Monthly Ratio (%)`]:
          item.critMonthlyRatio,
        [`${this.sourceVessel}-Critical Year-to-Date Ratio (%)`]:
          item.critYearlyRatio,

        [`${this.sourceVessel}-Jobs Count`]: item.groupJobsCount,
        [`${this.sourceVessel}-Overdue Jobs`]: item.groupOverDue,
        [`${this.sourceVessel}-Critical Overdue Jobs`]:
          item.groupCriticalOverDue,
      };

      // Add comparison vessel columns only when selected
      if (this.searchForm.controls.vesselId.value > 0) {
        row[`${vesselName}-Monthly Ratio (%)`] = item.vesselMonthlyRatio;
        row[`${vesselName}-Year-to-Date Ratio (%)`] = item.vesselYearlyRatio;
        row[`${vesselName}-Critical Monthly Ratio (%)`] =
          item.vesselCritMonthlyRatio;
        row[`${vesselName}-Critical Year-to-Date Ratio (%)`] =
          item.vesselCritYearlyRatio;

        row[`${vesselName}-Jobs Count`] = item.vesselJobsCount;
        row[`${vesselName}-Overdue Jobs`] = item.vesselOverDue;
        row[`${vesselName}-Critical Overdue Jobs`] = item.vesselCriticalOverDue;
      }

      return row;
    });

    // this.exportExcelService.exportAsExcelFile(
    //   data,
    //   'KPI Trend',
    //   'KPI Trend'
    // );

    this.exportExcelService.exportAsExcelFile(
      data,
      'KPI Trend' + moment(new Date()).format('DD-MMM-YYYY'),
      'KPI Trend (' + this.sfm.from.value + '  TO   ' + this.sfm.to.value + ')',
    );
  }

  SearchOtherDatass() {
    if (this.selectVessel.length > 0)
      this.sofm.vesselIds.setValue(this.selectVessel.join(','));
    else this.sofm.vesselIds.setValue(localStorage.getItem('vesselList'));

    if (!this.sofm.to.value) this.sofm.to.setValue(moment().format('YYYY-MM'));

    if (!this.sofm.from.value)
      this.sofm.from.setValue(moment().add(-365, 'd').format('YYYY-MM'));

    const request = { ...this.searchOtherForm.value };
    console.log(request);
    // Trend
    this.shipmasterService.getUnplannedJobTrend(request).subscribe((res) => {
      const data = res.data;

      this.unplannedTrend = data.filter((x) => x.orderType === 'Unplanned');

      this.breakdownTrend = data.filter((x) => x.orderType === 'Breakdown');
      console.log(data.filter((x) => x.orderType === 'Breakdown'));
      this.LoadUnplannedTrend(this.unplannedTrend);
      this.LoadBreakdownTrend(this.breakdownTrend);
    });

    // Details
    this.shipmasterService.getUnplannedJobDetails(request).subscribe((res) => {
      const data = res.data;

      this.unplansource = data.filter((x) =>
        x.orderType?.startsWith('Unplanned'),
      );
      this.breakdownsource = data.filter((x) =>
        x.orderType?.startsWith('Breakdown'),
      );
    });
  }
  resetOtherSearch() {
    this.searchOtherForm.reset();
    // $('#to').val(moment(new Date()).format('YYYY-MM'));
    // $('#from').val(moment(new Date()).add(-365, 'd').format('YYYY-MM'));
    this.searchOtherForm.controls.fleetId.setValue('0');
    this.selectedVessel = [];
    this.SearchOtherData();
  }
  GenerateExcelData(type: string): void {
    let data: any;

    if (type === 'Unplanned') {
      data = [...this.unplansource];
    } else {
      data = [...this.breakdownsource];
    }
    console.log(data);
    data = data.map((item) => ({
      CompletionDate: item.completionDate
        ? moment(item.completionDate).format('DD-MMM-YYYY')
        : '',
      Vessel: item.vesselName,
      ComponentCode: item.shipComponentCode,
      ComponentName: item.shipComponentName,
      JobName: item.jobName,
      CompletionRemarks: item.completionRemarks,
      MaintenanceCategory: item.orderType?.split('--')[0]?.trim() || '',
      MaintenanceCause: item.orderType?.split('--')[1]?.trim() || '',
    }));

    // this.exportExcelService.exportAsExcelFile(
    //   data,
    //   `${type} Job Details`,
    //   `${type} Job Details`
    // );

    this.exportExcelService.exportAsExcelFile(
      data,
      `${type} Job Details` + moment(new Date()).format('DD-MMM-YYYY'),
      `${type} Job Details` +
        ' (' +
        this.sofm.from.value +
        '  TO   ' +
        this.sofm.to.value +
        ')',
    );
  }

  // LoadUnplannedTrend(data: any[]) {

  //   this.unplannedChartData = {
  //     labels: data.map(x => x.monthName),
  //     datasets: [
  //       {
  //         type: 'line',
  //         label: 'Unplanned %',
  //         data: data.map(x => x.ratio),
  //         fill: false,
  //         tension: 0.4
  //       }
  //     ]
  //   };

  //   this.unplannedChartOptions = {
  //     responsive: true,
  //     maintainAspectRatio: false,
  //     plugins: {
  //       legend: {
  //         display: true
  //       }
  //     },
  //     scales: {
  //       y: {
  //         beginAtZero: true,
  //         title: {
  //           display: true,
  //           text: 'Percentage'
  //         }
  //       }
  //     }
  //   };
  // }
  LoadUnplannedTrend(data: any[]) {
    this.unplannedChartData = {
      labels: data.map((x) => x.monthName),
      datasets: [
        {
          type: 'line',
          label: 'Unplanned %',
          data: data.map((x) => x.ratio),
          fill: false,
          tension: 0.4,
          borderColor: '#3b82f6',
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#3b82f6',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };

    this.unplannedChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          ticks: {
            color: '#0c0c0c',
            maxRotation: 0,
            minRotation: 0,
            autoSkip: false,
            font: {
              size: 10,
            },
          },
          grid: {
            display: true,
            drawOnChartArea: false,
            drawTicks: true,
            tickLength: 6,
            color: '#a0aec0',
          },
        },
        y: {
          beginAtZero: true,
          ticks: { color: '#0c0c0c' },
          grid: { display: true, color: '#a1adca' },
        },
      },
    };
    this.unplannedTotals.months = data.length;
    this.unplannedTotals.totalJobs = data.reduce(
      (sum, item) => sum + (Number(item.totalJobs) || 0),
      0,
    );
    this.unplannedTotals.jobs = data.reduce(
      (sum, item) => sum + (Number(item.jobCount) || 0),
      0,
    );

    if (this.unplannedTotals.totalJobs > 0) {
      this.unplannedTotals.ratio = Number(
        (
          (this.unplannedTotals.jobs / this.unplannedTotals.totalJobs) *
          100
        ).toFixed(2),
      );
    } else {
      this.unplannedTotals.ratio = 0;
    }
  }

  // LoadBreakdownTrend(data: any[]) {

  //   this.breakdownChartData = {
  //     labels: data.map(x => x.monthName),
  //     datasets: [
  //       {
  //         type: 'line',
  //         label: 'Breakdown %',
  //         data: data.map(x => x.ratio),
  //         fill: false,
  //         tension: 0.4
  //       }
  //     ]
  //   };

  //   this.breakdownChartOptions = {
  //     responsive: true,
  //     maintainAspectRatio: false,
  //     plugins: {
  //       legend: {
  //         display: true
  //       }
  //     },
  //     scales: {
  //       y: {
  //         beginAtZero: true,
  //         title: {
  //           display: true,
  //           text: 'Percentage'
  //         }
  //       }
  //     }
  //   };
  // }
  LoadBreakdownTrend(data: any[]) {
    this.breakdownChartData = {
      labels: data.map((x) => x.monthName),
      datasets: [
        {
          type: 'line',
          label: 'Breakdown %',
          data: data.map((x) => x.ratio),
          fill: false,
          tension: 0.4,
          borderColor: '#F59E0B',
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#f5740b',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };

    this.breakdownChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          ticks: {
            color: '#0c0c0c',
            maxRotation: 0,
            minRotation: 0,
            autoSkip: false,
            font: {
              size: 10,
            },
          },
          grid: {
            display: true, // Grid ko on karna padega
            drawOnChartArea: false, // Lekin chart ke andar ki vertical lines hide kar denge
            drawTicks: true, // Ye property sirf labels ke upar ka (|) nishan dikhayegi
            tickLength: 6, // Nishan ki lambaai (thoda bada karna ho to 8 kar dena)
            color: '#a0aec0', // Nishan ka color label se match karne ke liye
          },
        },
        y: {
          beginAtZero: true,
          ticks: { color: '#0c0c0c' },
          grid: { display: true, color: '#a1adca' },
        },
      },
    };
    this.breakdownTotals.months = data.length;
    this.breakdownTotals.totalJobs = data.reduce(
      (sum, item) => sum + (Number(item.totalJobs) || 0),
      0,
    );
    this.breakdownTotals.jobs = data.reduce(
      (sum, item) => sum + (Number(item.jobCount) || 0),
      0,
    );

    if (this.breakdownTotals.totalJobs > 0) {
      this.breakdownTotals.ratio = Number(
        (
          (this.breakdownTotals.jobs / this.breakdownTotals.totalJobs) *
          100
        ).toFixed(2),
      );
    } else {
      this.breakdownTotals.ratio = 0;
    }
  }

  SearchOtherData() {
    if (this.selectVessel.length > 0)
      this.sofm.vesselIds.setValue(this.selectVessel.join(','));
    else this.sofm.vesselIds.setValue(localStorage.getItem('vesselList'));

    if (!this.sofm.to.value) this.sofm.to.setValue(moment().format('YYYY-MM'));

    if (!this.sofm.from.value)
      this.sofm.from.setValue(moment().add(-365, 'd').format('YYYY-MM'));

    const request = { ...this.searchOtherForm.value };

    this.loading = true; // Show Loader
    forkJoin({
     
      trend: this.shipmasterService.getUnplannedJobTrend(request),
      details: this.shipmasterService.getUnplannedJobDetails(request),
    }).subscribe({
      next: (res) => {
        // Trend
        const trendData = res.trend.data;
        this.unplannedTrend = trendData.filter(
          (x) => x.orderType === 'Unplanned',
        );
        this.breakdownTrend = trendData.filter(
          (x) => x.orderType === 'Breakdown',
        );

        this.LoadUnplannedTrend(this.unplannedTrend);
        this.LoadBreakdownTrend(this.breakdownTrend);

        // Details
        const detailData = res.details.data;
        this.unplansource = detailData.filter((x) =>
          x.orderType?.startsWith('Unplanned'),
        );
        this.breakdownsource = detailData.filter((x) =>
          x.orderType?.startsWith('Breakdown'),
        );
      },
      error: () => {
        this.loading = false;
      },
      complete: () => {
        this.loading = false; // Hide Loader
      },
    });
  }
}
