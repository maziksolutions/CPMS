import {
  Component,
  inject,
  OnInit,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import * as Highcharts from 'highcharts';
import 'highcharts/modules/exporting'; // <-- Just import the module
import 'highcharts/modules/export-data'; // (Optional: if you need CSV/XLS)
import 'highcharts/modules/accessibility'; // (Optional: for accessibility features)
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Keys } from '../../Shared/localKeys';
import { environment } from 'src/environments/environment';
import { RightsModel } from '../../Models/page-rights';
import { UserManagementService } from 'src/app/services/user-management.service';
import {
  moduleEnum,
  pmsOverviewEnum,
  registerNavEnum,
} from '../../Shared/rights-enum';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import autoTable from 'jspdf-autotable';
import { RouteService } from 'src/app/services/route.service';
import { DatePipe } from '@angular/common';
declare let Swal, $: any;

@Component({
  selector: 'app-defect-chartflow',
  templateUrl: './defect-chartflow.component.html',
  styleUrls: ['./defect-chartflow.component.css'],
})
export class DefectChartflowComponent implements OnInit {
  Highcharts1: typeof Highcharts = Highcharts;
  VesselId: any;
  barOptions: Highcharts.Options = {
    chart: {
      type: 'column',
    },
    title: {
      text: 'Defect Trend',
    },
    xAxis: {
      categories: [],
      crosshair: true,
    },
    yAxis: {
      min: 0,
      title: {
        text: 'Total Defects',
      },
      stackLabels: {
        enabled: true,
        style: {
          // fontWeight: 'bold',
          // color: 'gray'
        },
      },
    },
    credits: {
      enabled: false,
    },
    tooltip: {
      shared: true,
      // formatter: function () {
      //   let s = `<b>${this.x}</b><br/>`;
      //   this.points?.forEach((point) => {
      //     s += `<span style="color:${point.color}">\u25CF</span> ${point.series.name}: <b>${point.y}</b><br/>`;
      //   });
      //   return s;
      // }
    },
    plotOptions: {
      column: {
        stacking: 'normal',
        borderRadius: 4,
        pointPadding: 0.1,
        borderWidth: 0,
      },
    },
    exporting: {
      enabled: true,
      buttons: {
        contextButton: {
          menuItems: [
            'downloadPNG',
            'downloadJPEG',
            'separator',
            'downloadCSV',
          ],
        },
      },
    },
    series: [
      {
        // Placeholder dummy series to allow chart to render initially
        type: 'column',
        name: 'Loading',
        data: [0],
      },
    ],
  };

  data: any;
  options: any;
  datasource: any;
  datasource1: any;
  monthlyData: any;
  monthlyoptions: any;
  searchForm: FormGroup;
  searchForm1: FormGroup;
  dropdownVesselSetting: {
    singleSelection: boolean;
    idField: string;
    textField: string;
    selectAllText: string;
    unSelectAllText: string;
    itemsShowLimit: number;
    allowSearchFilter: boolean;
  };
  selectVessel: string[] = [];
  selectedVessel: string[] = [];
  vesselss: any;
  vesselName: any;
  defectss: any;
  reasonss: any;
  categories: any;
  flag = 0;
  dataArray: string[] = [];
  columns: any;
  grandTotal: any = {};
  barChartSearchForm: FormGroup;

  datasourceBar: any;
  updateFlag: boolean = false;

  categoryrights: RightsModel = new RightsModel();

  reasonrights: RightsModel = new RightsModel();
  trendrights: RightsModel = new RightsModel();

  //#region  Pie Chart

  Highcharts = Highcharts;
  textCategoryName: string;
  chartOptions: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'Donut Chart Example',
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true,
        },
      },
    },
    credits: {
      enabled: false,
    },
    exporting: {
      enabled: true, // <-- this enables the context menu
      buttons: {
        contextButton: {
          menuItems: [
            'downloadPNG',
            'downloadJPEG',
            'separator',
            'downloadCSV',
          ],
        },
      },
    },
    series: [
      {
        name: 'Data',
        type: 'pie',
        data: [
          ['A', 30],
          ['B', 50],
          ['C', 20],
        ],
      },
    ],
  };
  reasonChartOptions: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'Donut Chart Example',
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true,
        },
      },
    },
    credits: {
      enabled: false,
    },
    exporting: {
      enabled: true, // <-- this enables the context menu
      buttons: {
        contextButton: {
          menuItems: [
            'downloadPNG',
            'downloadJPEG',
            'separator',
            'downloadCSV',
          ],
        },
      },
    },
    series: [
      {
        name: 'Data',
        type: 'pie',
        data: [
          ['A', 30],
          ['B', 50],
          ['C', 20],
        ],
      },
    ],
  };
  severityChartOptions: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'Donut Chart Example',
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true,
        },
      },
    },
    exporting: {
      enabled: true, // <-- this enables the context menu
      buttons: {
        contextButton: {
          menuItems: [
            'downloadPNG',
            'downloadJPEG',
            'separator',
            'downloadCSV',
          ],
        },
      },
    },
    credits: {
      enabled: false,
    },
    series: [
      {
        name: 'Data',
        type: 'pie',
        data: [
          ['A', 30],
          ['B', 50],
          ['C', 20],
        ],
      },
    ],
  };

  significantChartOptions: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'Donut Chart Example',
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true,
        },
      },
    },
    credits: {
      enabled: false,
    },
    exporting: {
      enabled: true, // <-- this enables the context menu
      buttons: {
        contextButton: {
          menuItems: [
            'downloadPNG',
            'downloadJPEG',
            'separator',
            'downloadCSV',
          ],
        },
      },
    },
    series: [
      {
        name: 'Data',
        type: 'pie',
        data: [
          ['A', 30],
          ['B', 50],
          ['C', 20],
        ],
      },
    ],
  };
  criticalChartOptions: Highcharts.Options = {
    chart: {
      type: 'pie',
    },
    title: {
      text: 'Donut Chart Example',
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true,
        },
      },
    },
    credits: {
      enabled: false,
    },
    exporting: {
      enabled: true, // <-- this enables the context menu
      buttons: {
        contextButton: {
          menuItems: [
            'downloadPNG',
            'downloadJPEG',
            'separator',
            'downloadCSV',
          ],
        },
      },
    },
    series: [
      {
        name: 'Data',
        type: 'pie',
        data: [
          ['A', 30],
          ['B', 50],
          ['C', 20],
        ],
      },
    ],
  };

  dataSource: any;
  dataSourceReason: any;
  dataSourceSeverity: any;
  dataSourceSignificant: any;
  dataSourceCritical: any;
  pieChartSearchForm: FormGroup;
  platformId = inject(PLATFORM_ID);
  @ViewChild('myChart') chartComponent: any;
  targetLoc: string;
  FleetId: any;

  pieChartSearchForm1: FormGroup;
  pieChartReasonSearchForm: FormGroup;

  //#endregion

  today: any;
  sixMonthsAgo: any;
  formattedSixMonthsAgo: any;
  formattedToday: any;

  activeTab: string = ''; // default tab
  sepValid: boolean = false;
  isPopupVisible: boolean = false;
  popupDefectData: any[] = [];
  selectedCategory: string = '';
  totalDefectCount: number = 0;
  constructor(
    private activeRoute: RouteService,
    private router: Router,
    private shipmasterService: ShipmasterService,
    private loader: NgxUiLoaderService,
    private fb: FormBuilder,
    private exportExcelService: ExportExcelService,
    private typemasterService: TypemasterService,
    private swal: SwalToastService,
    private userManagementService: UserManagementService,
    private datePipe: DatePipe,
  ) {}

  ngOnInit(): void {
    this.today = new Date();
    this.sixMonthsAgo = new Date(
      this.today.getFullYear(),
      this.today.getMonth() - 6,
      this.today.getDate(),
    );
    this.formattedSixMonthsAgo = this.sixMonthsAgo.toISOString().split('T')[0];
    this.formattedToday = this.today.toISOString().split('T')[0];

    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp(
        'Your session has expired. please log in again to continue',
      );
      this.router.navigateByUrl('/login');
    }
    this.sepValid = Boolean(localStorage.getItem('sepValid'));
    this.targetLoc = environment.location;
    this.searchForm = this.fb.group({
      vesselIds: [''],
      vesselId: [''],
      fleetId: [''],
      from: [''],
      to: [''],
    });

    this.dropdownVesselSetting = {
      singleSelection: false,
      idField: 'vesselId',
      textField: 'vesselName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true,
    };

    this.pieChartReasonSearchForm = this.fb.group({
      status: [0],
      type: ['Defect Category'],
      fromDate: [this.formattedSixMonthsAgo],
      toDate: [this.formattedToday],
      fleetId: [''],
      vesselId: [''],
      dataType: ['Defect'],
    });

    this.pieChartSearchForm = this.fb.group({
      status: [0],
      type: ['Defect Category'],
      fromDate: [this.formattedSixMonthsAgo],
      toDate: [this.formattedToday],
      fleetId: [''],
      vesselId: [''],
      dataType: ['Defect'],
    });

    this.pieChartSearchForm1 = this.fb.group({
      status: [0],
      type: ['Defect Category'],
      fromDate: [this.formattedSixMonthsAgo],
      toDate: [this.formattedToday],
      fleetId: [''],
      vesselId: [''],
      dataType: ['Defect'],
    });

    this.barChartSearchForm = this.fb.group({
      sourceType: ['Category'],
      columnType: ['Reason'],
      fromDate: [this.formattedSixMonthsAgo],
      toDate: [this.formattedToday],
      fleetId: [''],
      vesselId: [''],
      dataType: ['Defect'],
    });

    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
      this.pieChartSearchForm.controls.vesselId.setValue(environment.vesselId);
      this.pieChartSearchForm1.controls.vesselId.setValue(environment.vesselId);
      this.pieChartReasonSearchForm.controls.vesselId.setValue(
        environment.vesselId,
      );
      this.barChartSearchForm.controls.vesselId.setValue(environment.vesselId);

      // this.loadData(0);
    } else {
      const searchVessel = localStorage.getItem('searchVessel');

      if (searchVessel && searchVessel.trim() !== '') {
        this.VesselId = searchVessel;

        this.pieChartSearchForm.controls.vesselId.setValue(searchVessel);
        this.pieChartReasonSearchForm.controls.vesselId.setValue(searchVessel);
        this.pieChartSearchForm1.controls.vesselId.setValue(searchVessel);
        this.barChartSearchForm.controls.vesselId.setValue(searchVessel);
      } else {
        this.VesselId = null;
      }
      if (localStorage.getItem('searchFleet')) {
        this.pieChartSearchForm.controls.fleetId.patchValue(
          JSON.parse(localStorage.getItem('searchFleet') as string),
        );
        this.pieChartReasonSearchForm.controls.fleetId.patchValue(
          JSON.parse(localStorage.getItem('searchFleet') as string),
        );
        this.pieChartSearchForm1.controls.fleetId.patchValue(
          JSON.parse(localStorage.getItem('searchFleet') as string),
        );
        this.barChartSearchForm.controls.fleetId.patchValue(
          JSON.parse(localStorage.getItem('searchFleet') as string),
        );
        this.FleetId = localStorage.getItem('searchFleet');
        // this.loadData(0);
      } else {
        this.FleetId = null;
      }
    }

    // this.VesselId = localStorage.getItem('searchVessel');
    this.SearchData();
    this.loadRights();

    //#region  pieChart
    this.loadPieChartDataByDefectType('Defect Category');
    this.loadPieChartDataByTrend();
    this.loadPieChartDataBySeverity();
    this.loadPieChartDataBySignificant();
    this.loadPieChartDataByCritical();
    this.setDefaultActiveTab('tab1');

    this.activeRoute.getVessel().subscribe((vesselId) => {
      if (this.targetLoc == 'Vessel' || !vesselId) {
        return;
      }

      this.VesselId = vesselId;

      // Update vessel in all forms
      this.searchForm.controls.vesselId.setValue(vesselId);
      this.pieChartSearchForm.controls.vesselId.setValue(vesselId);
      this.pieChartSearchForm1.controls.vesselId.setValue(vesselId);
      this.pieChartReasonSearchForm.controls.vesselId.setValue(vesselId);
      this.barChartSearchForm.controls.vesselId.setValue(vesselId);

      // Clear old data immediately
      this.clearChartData();

      this.SearchData();
      this.loadPieChartDataByTrend();
      this.loadPieChartDataBySeverity();
      this.loadPieChartDataBySignificant();
      this.loadPieChartDataByCritical();
    });

    //#endregion
  }

  clearChartData() {
    // Bar chart
    this.datasourceBar = [];
    this.datasource1 = [];
    this.columns = [];
    this.grandTotal = {};
    this.data = {
      labels: [],
      datasets: [],
    };

    // Pie charts
    this.dataSource = [];
    this.dataSourceReason = [];
    this.dataSourceSeverity = [];
    this.dataSourceSignificant = [];
    this.dataSourceCritical = [];

    // Reset chart series
    this.barOptions.series = [];

    this.chartOptions.series = [
      {
        type: 'pie',
        data: [],
      },
    ];

    this.reasonChartOptions.series = [
      {
        type: 'pie',
        data: [],
      },
    ];

    this.severityChartOptions.series = [
      {
        type: 'pie',
        data: [],
      },
    ];

    this.significantChartOptions.series = [
      {
        type: 'pie',
        data: [],
      },
    ];

    this.criticalChartOptions.series = [
      {
        type: 'pie',
        data: [],
      },
    ];

    // Force Highcharts refresh
    this.updateFlag = false;

    setTimeout(() => {
      this.updateFlag = true;
    }, 0);
  }
  get sfm() {
    return this.searchForm.controls;
  }
  get sfmpc() {
    return this.pieChartSearchForm.controls;
  }
  get sfmdpc() {
    return this.pieChartReasonSearchForm.controls;
  }
  get sfmpc1() {
    return this.pieChartSearchForm1.controls;
  }
  get bfm() {
    return this.barChartSearchForm.controls;
  }

  loadRights() {
    // Category Chart Rights
    this.userManagementService
      .checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.categoryDefectChart)
      .subscribe((response) => {
        this.categoryrights = response.status
          ? response.data
          : new RightsModel();
        if (!response.status) this.categoryrights.viewRight = false;

        if (this.categoryrights.viewRight) {
          this.datasource1 = response.data;
          // this.setDefaultActiveTab('tab1');
        }
      });

    // Reason Chart Rights
    this.userManagementService
      .checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.reasonDefectChart)
      .subscribe((response) => {
        this.reasonrights = response.status ? response.data : new RightsModel();
        if (!response.status) this.reasonrights.viewRight = false;

        if (this.reasonrights.viewRight) {
          this.dataSourceReason = response.data;
          // this.setDefaultActiveTab('tab2');
        }
      });

    // Trend Chart Rights
    this.userManagementService
      .checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.trendDefectChart)
      .subscribe((response) => {
        this.trendrights = response.status ? response.data : new RightsModel();
        if (!response.status) this.trendrights.viewRight = false;

        if (this.trendrights.viewRight) {
          this.dataSourceSeverity = response.data;
          this.dataSourceSignificant = response.data;
          this.dataSourceCritical = response.data;

          // this.setDefaultActiveTab('tab3');
        }
      });
  }

  setDefaultActiveTab(tabId: string) {
    if (!this.activeTab) {
      this.activeTab = tabId;
    }
  }

  //#region  Bar Chart

  resetSearch() {
    this.barChartSearchForm.reset();
    this.barChartSearchForm.controls.sourceType.setValue('Category');
    this.barChartSearchForm.controls.columnType.setValue('Reason');
    this.barChartSearchForm.controls.fromDate.setValue(
      this.formattedSixMonthsAgo,
    );
    this.barChartSearchForm.controls.toDate.setValue(this.formattedToday);
  }

  exportExcel(): void {
    var data = this.datasourceBar;

    const parsedData = Array.isArray(data) ? data : [data];
    if (!parsedData.length) return;

    let allKeys = Object.keys(parsedData[0]).filter(
      (k) =>
        k !== 'CategoryName' &&
        k !== 'DefectType' &&
        k !== 'ReasonName' &&
        k !== 'Equipment',
    );

    const useDefectType = 'DefectType' in parsedData[0];
    const useCategoryName = 'CategoryName' in parsedData[0];
    const useReasonName = 'ReasonName' in parsedData[0];
    const useEquipment = 'Equipment' in parsedData[0];

    this.datasource1 = parsedData.map((x: any) => {
      const row: any = {};

      if (useDefectType) {
        row.DefectType = x.DefectType ?? '';
      }
      if (useCategoryName) {
        row.CategoryName = x.CategoryName ?? '';
      }
      if (useReasonName) {
        row.ReasonName = x.ReasonName ?? '';
      }
      if (useEquipment) {
        row.Equipment = x.Equipment ?? '';
      }

      allKeys.forEach((key) => {
        row[key] = x[key] ?? 0;
      });

      row.Total = allKeys.reduce((sum, key) => sum + (x[key] ?? 0), 0);

      return row;
    });

    this.grandTotal = {};

    if (useDefectType) this.grandTotal.DefectType = 'Grand Total';
    if (useCategoryName) this.grandTotal.CategoryName = 'Grand Total';
    if (useReasonName) this.grandTotal.ReasonName = 'Grand Total';
    if (useEquipment) this.grandTotal.Equipment = 'Grand Total';

    allKeys.forEach((key) => {
      this.grandTotal[key] = parsedData.reduce(
        (sum, x) => sum + (x[key] ?? 0),
        0,
      );
    });

    this.grandTotal.Total = this.datasource1.reduce(
      (sum, r) => sum + (r.Total ?? 0),
      0,
    );

    this.datasource1.push(this.grandTotal);

    data.forEach((item) => {
      delete item.id;
      delete item.isDeleted;
      delete item.vesselId;
    });

    this.exportExcelService.exportAsExcelFile(
      this.datasource1,
      'DefectType Chart',
      'DefectType Chart',
    );
  }

  SearchData() {
    if (
      this.bfm.sourceType.value == 'Reason' &&
      this.bfm.columnType.value == 'Reason'
    ) {
      this.swal.error(
        'Do not select the same value in both SourceType and ColumnType.',
      );
      return;
    }

    if (
      this.bfm.sourceType.value == '' ||
      this.bfm.sourceType.value == null ||
      this.bfm.sourceType.value == '0'
    ) {
      this.swal.error('Please select the SourceType');
      return;
    }

    if (
      this.bfm.columnType.value == '' ||
      this.bfm.columnType.value == null ||
      this.bfm.columnType.value == '0'
    ) {
      this.swal.error('Please select the Reason');
      return;
    }

    if (this.bfm.fromDate.value == '' || this.bfm.fromDate.value == null) {
      this.swal.error('Please select the from date');
      return;
    }

    if (this.bfm.toDate.value == '' || this.bfm.toDate.value == null) {
      this.swal.error('Please select the to date');
      return;
    }

    if (this.sepValid == true) {
      this.bfm.dataType.setValue('SEP');
      this.sfmdpc.dataType.setValue('SEP');
    } else {
      this.bfm.dataType.setValue('Defect');
      this.sfmdpc.dataType.setValue('Defect');
    }

    this.sfmdpc.type.setValue(this.bfm.sourceType.value);
    this.sfmdpc.fromDate.setValue(this.bfm.fromDate.value);
    this.sfmdpc.toDate.setValue(this.bfm.toDate.value);

    this.VesselId = localStorage.getItem('searchVessel');
    this.bfm.vesselId.setValue(
      this.VesselId == null || this.VesselId.trim() === ''
        ? '0'
        : this.VesselId,
    );
    this.bfm.fleetId.setValue(
      this.FleetId == null || this.FleetId == '' ? 0 : this.FleetId,
    );

    this.shipmasterService
      .getDefectChartData(this.barChartSearchForm.value)
      .subscribe((response: any) => {
        let rows = response.data;
        this.loadPieChartDataByDefectType(this.sfmdpc.type.value);
        if (response.data.length > 0) {
          const parsed =
            typeof rows[0] === 'string' ? JSON.parse(rows[0]) : rows;

          this.datasourceBar = parsed;

          this.columns = this.datasourceBar.length
            ? Object.keys(this.datasourceBar[0])
            : [];

          const hasData = this.datasourceBar.some((row) => {
            return Object.keys(row)
              .filter((k) => k !== 'CategoryName')
              .some((key) => (row[key] ?? 0) > 0);
          });

          if (response.data.length > 0 && hasData) {
            this.buildChart(this.datasourceBar);
          } else {
            this.datasource1 = [];
            this.columns = [];
            this.grandTotal = [];
            this.datasourceBar = [];
            this.data = { labels: [], datasets: [] };
          }
        } else {
          this.datasource1 = [];
          this.columns = [];
          this.grandTotal = [];
          this.datasourceBar = [];
          this.data = { labels: [], datasets: [] };
        }
      });
  }

  buildChart(rows: any[]) {
    const parsedData = Array.isArray(rows) ? rows : [rows];
    if (!parsedData.length) return;

    const labels = parsedData.map(
      (x: any) => x.CategoryName ?? x.DefectType ?? x.ReasonName ?? x.Equipment,
    );
    const allKeys = Object.keys(parsedData[0]).filter(
      (k) =>
        k !== 'CategoryName' &&
        k !== 'DefectType' &&
        k !== 'ReasonName' &&
        k !== 'Equipment',
    );
    const documentStyle = getComputedStyle(document.documentElement);

    const balancedColors = [
      '#7cb5ec', // Soft Blue
      '#90ed7d', // Light Green
      '#f7a35c', // Soft Orange
      '#8085e9', // Light Purple
      '#f15c80', // Coral Pink
      '#e4d354', // Mustard Yellow
      '#2b908f', // Teal Blue
      '#657B79', // Slate Green‑Gray
      '#91e8e1', // Aqua Blue
      '#8d4654', // Rose Brown
      '#7798BF', // Steel Blue
      '#55BF3B', // Apple Green
      '#DF5353', // Soft Red
      '#24CBE5', // Cyan
      '#637B5B', // Forest Moss
      '#FF9655', // Light Peach
      '#BC8F8F', // Rosy Brown
      '#6F8C7B', // Oak Moss Green
      '#A9A9A9', // Dark Gray
      '#66CDAA', // Medium Aqua
      '#D2B48C', // Tan
      '#FFA07A', // Light Salmon
      '#B0E0E6', // Powder Blue
      '#BA55D3', // Medium Orchid
      '#98FB98', // Pale Green
      '#20B2AA', // Light Sea Green
      '#87CEFA', // Light Sky Blue
      '#807248', // Khaki Earth
      '#FFDEAD', // Navajo White
      '#40E0D0', // Turquoise
      '#DB7093', // Pale Violet Red
      '#5F9EA0', // Cadet Blue
      '#FFD700', // Gold
      '#C71585', // Medium Violet Red
      '#66B2FF', // Sky Blue
      '#228B22', // Forest Green
      '#FF7F50', // Coral
      '#4682B4', // Steel Blue (Darker)
      '#9ACD32', // Yellow Green
      '#DA70D6', // Orchid
      '#E9967A', // Dark Salmon
      '#6A5ACD', // Slate Blue
      '#00CED1', // Dark Turquoise
      '#BDB76B', // Dark Khaki
      '#FF8C00', // Dark Orange
      '#3CB371', // Medium Sea Green
      '#1E90FF', // Dodger Blue
      '#F08080', // Light Coral
      '#8FBC8F', // Dark Sea Green
      '#D18F5D', // Warm Tan
    ];

    const seriesData: Highcharts.SeriesOptionsType[] = allKeys.map(
      (key, idx) => ({
        type: 'column',
        name: key,
        color: balancedColors[idx % balancedColors.length],
        data: parsedData.map((x: any) =>
          typeof x[key] === 'number' ? x[key] : 0,
        ),

        stack: 'defects',
      }),
    );

    // Replace categories and series
    (this.barOptions.xAxis as Highcharts.XAxisOptions).categories = labels;
    this.barOptions.series = [...seriesData];
    // Trigger chart update
    this.updateFlag = false;
    setTimeout(() => {
      this.updateFlag = true;
    }, 0);

    // Table datasource
    this.datasource1 = parsedData.map((x: any) => {
      const rowTotal = allKeys.reduce((sum, key) => sum + (x[key] ?? 0), 0);
      return { ...x, Total: rowTotal };
    });

    // Grand Total row
    this.grandTotal = {};
    allKeys.forEach((key) => {
      this.grandTotal[key] = parsedData.reduce(
        (sum, x) => sum + (x[key] ?? 0),
        0,
      );
    });
    this.grandTotal.Total = this.datasource1.reduce(
      (sum, r) => sum + (r.Total ?? 0),
      0,
    );
    this.grandTotal.CategoryName = 'Grand Total';
    this.grandTotal.DefectType = 'Grand Total';

    this.datasource1.push(this.grandTotal);
  }

  //#endregion

  //#region  Pie Chart

  loadPieChartDataByDefectType(type) {
    if (type == 'Category' || type == 'Defect Category') {
      this.textCategoryName = 'Category';
      this.sfmdpc.type.setValue('Defect Category');
    }
    if (type == 'SubCategory') {
      this.textCategoryName = 'SubCategory';
      this.sfmdpc.type.setValue('Defect SubCategory');
    }
    if (type == 'Reason') {
      this.textCategoryName = 'Reason';
      this.sfmdpc.type.setValue('Reason');
    }

    if (this.sepValid == true) {
      // this.bfm.dataType.setValue('SEP');
      this.sfmdpc.dataType.setValue('SEP');
    } else {
      // this.bfm.dataType.setValue('Defect');
      this.sfmdpc.dataType.setValue('Defect');
    }

    this.VesselId = localStorage.getItem('searchVessel');
    this.sfmdpc.vesselId.setValue(
      this.VesselId == null || this.VesselId.trim() === ''
        ? '0'
        : this.VesselId,
    );

    this.sfmdpc.fleetId.setValue(
      this.FleetId == null || this.FleetId == '' ? 0 : this.FleetId,
    );

    this.shipmasterService
      .GetDefectPieChartByCategory(this.pieChartReasonSearchForm.value)
      .subscribe((response) => {
        const rawData = response.data;
        this.dataSource = response.data;
        const chartData = rawData
          .filter((item) => item.categoryName !== 'Total')
          .map((item) => ({
            name: item.categoryName || 'Unknown',
            y: item.percentage,
          }));
        const balancedColors = [
          '#7cb5ec', // Soft Blue
          '#90ed7d', // Light Green
          '#f7a35c', // Soft Orange
          '#8085e9', // Light Purple
          '#f15c80', // Coral Pink
          '#e4d354', // Mustard Yellow
          '#2b908f', // Teal Blue
          '#657B79', // Slate Green‑Gray
          '#91e8e1', // Aqua Blue
          '#8d4654', // Rose Brown
          '#7798BF', // Steel Blue
          '#55BF3B', // Apple Green
          '#DF5353', // Soft Red
          '#24CBE5', // Cyan
          '#637B5B', // Forest Moss
          '#FF9655', // Light Peach
          '#BC8F8F', // Rosy Brown
          '#6F8C7B', // Oak Moss Green
          '#A9A9A9', // Dark Gray
          '#66CDAA', // Medium Aqua
          '#D2B48C', // Tan
          '#FFA07A', // Light Salmon
          '#B0E0E6', // Powder Blue
          '#BA55D3', // Medium Orchid
          '#98FB98', // Pale Green
          '#20B2AA', // Light Sea Green
          '#87CEFA', // Light Sky Blue
          '#807248', // Khaki Earth
          '#FFDEAD', // Navajo White
          '#40E0D0', // Turquoise
          '#DB7093', // Pale Violet Red
          '#5F9EA0', // Cadet Blue
          '#FFD700', // Gold
          '#C71585', // Medium Violet Red
          '#66B2FF', // Sky Blue
          '#228B22', // Forest Green
          '#FF7F50', // Coral
          '#4682B4', // Steel Blue (Darker)
          '#9ACD32', // Yellow Green
          '#DA70D6', // Orchid
          '#E9967A', // Dark Salmon
          '#6A5ACD', // Slate Blue
          '#00CED1', // Dark Turquoise
          '#BDB76B', // Dark Khaki
          '#FF8C00', // Dark Orange
          '#3CB371', // Medium Sea Green
          '#1E90FF', // Dodger Blue
          '#F08080', // Light Coral
          '#8FBC8F', // Dark Sea Green
          '#D18F5D', // Warm Tan
        ];
        this.chartOptions = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'Defects by ' + this.textCategoryName,
          },
          colors: balancedColors,
          plotOptions: {
            pie: {
              innerSize: '50%',
              dataLabels: {
                enabled: true,
                format: '{point.name}: {point.y:.2f}%',
              },
            },
            series: {
              cursor: 'pointer',
              point: {
                events: {
                  click: (event: any) => {
                    this.onPieSliceClick(
                      event.point.name,
                      this.sfmdpc.type.value,
                    );
                  },
                },
              },
            },
          },
          tooltip: {
            pointFormat: '{series.name}: <b>{point.y:.2f}%</b>',
          },
          series: [
            {
              type: 'pie',
              // name: 'Defect Share',
              data: chartData,
            },
          ],
        };
      });
  }

  onPieSliceClick(categoryName: string, chartClickedType: string) {
    this.selectedCategory = categoryName;
    // const formData = { ...this.pieChartSearchForm.value };
    // formData.type = chartClickedType;
    let formData: any = {};

    if (this.activeTab === 'tab1') {
      formData = { ...this.barChartSearchForm.value };
    } else if (this.activeTab === 'tab2') {
      formData = { ...this.pieChartSearchForm.value };
    } else if (this.activeTab === 'tab3') {
      formData = { ...this.pieChartSearchForm1.value };
    } else {
      formData = { ...this.barChartSearchForm.value };
    }
    formData.type = chartClickedType;
    this.shipmasterService
      .GetDefectDetailsByCategory(formData, categoryName)
      .subscribe(
        (response: any) => {
          if (response && response.data) {
            this.popupDefectData = response.data.sort((a: any, b: any) =>
              a.status.localeCompare(b.status),
            );
            this.totalDefectCount = response.total || response.data.length;
            this.isPopupVisible = true;
            document.body.style.overflow = 'hidden';
          }
        },
        (error) => {
          console.error('Popup data load error:', error);
        },
      );
  }

  closePopup() {
    this.isPopupVisible = false;
    document.body.style.overflow = 'auto';
  }

  loadPieChartDataByTrend() {
    this.pieChartSearchForm.controls.type.setValue('Reason');
    this.VesselId = localStorage.getItem('searchVessel');
    if (this.sepValid == true) {
      // this.bfm.dataType.setValue('SEP');
      this.sfmpc.dataType.setValue('SEP');
    } else {
      // this.bfm.dataType.setValue('Defect');
      this.sfmpc.dataType.setValue('Defect');
    }

    this.sfmpc.vesselId.setValue(
      this.VesselId == null || this.VesselId.trim() === ''
        ? '0'
        : this.VesselId,
    );

    this.sfmpc.fleetId.setValue(
      this.FleetId == null || this.FleetId == '' ? 0 : this.FleetId,
    );
    this.shipmasterService
      .GetDefectPieChartByCategory(this.pieChartSearchForm.value)
      .subscribe((response) => {
        const rawData = response.data;
        this.dataSourceReason = response.data;
        this.pieChartSearchForm.controls.type.setValue('Defect Category');
        const chartData = rawData
          .filter((item) => item.categoryName !== 'Total')
          .map((item) => ({
            name: item.categoryName || 'Unknown',
            y: item.percentage,
          }));
        const balancedColors = [
          '#7cb5ec', // Soft Blue
          '#90ed7d', // Light Green
          '#f7a35c', // Soft Orange
          '#8085e9', // Light Purple
          '#f15c80', // Coral Pink
          '#e4d354', // Mustard Yellow
          '#2b908f', // Teal Blue
          '#657B79', // Slate Green‑Gray
          '#91e8e1', // Aqua Blue
          '#8d4654', // Rose Brown
          '#7798BF', // Steel Blue
          '#55BF3B', // Apple Green
          '#DF5353', // Soft Red
          '#24CBE5', // Cyan
          '#637B5B', // Forest Moss
          '#FF9655', // Light Peach
          '#BC8F8F', // Rosy Brown
          '#6F8C7B', // Oak Moss Green
          '#A9A9A9', // Dark Gray
          '#66CDAA', // Medium Aqua
          '#D2B48C', // Tan
          '#FFA07A', // Light Salmon
          '#B0E0E6', // Powder Blue
          '#BA55D3', // Medium Orchid
          '#98FB98', // Pale Green
          '#20B2AA', // Light Sea Green
          '#87CEFA', // Light Sky Blue
          '#807248', // Khaki Earth
          '#FFDEAD', // Navajo White
          '#40E0D0', // Turquoise
          '#DB7093', // Pale Violet Red
          '#5F9EA0', // Cadet Blue
          '#FFD700', // Gold
          '#C71585', // Medium Violet Red
          '#66B2FF', // Sky Blue
          '#228B22', // Forest Green
          '#FF7F50', // Coral
          '#4682B4', // Steel Blue (Darker)
          '#9ACD32', // Yellow Green
          '#DA70D6', // Orchid
          '#E9967A', // Dark Salmon
          '#6A5ACD', // Slate Blue
          '#00CED1', // Dark Turquoise
          '#BDB76B', // Dark Khaki
          '#FF8C00', // Dark Orange
          '#3CB371', // Medium Sea Green
          '#1E90FF', // Dodger Blue
          '#F08080', // Light Coral
          '#8FBC8F', // Dark Sea Green
          '#D18F5D', // Warm Tan
        ];
        this.reasonChartOptions = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'Defects by Reason',
          },
          colors: balancedColors,
          plotOptions: {
            pie: {
              innerSize: '50%',
              dataLabels: {
                enabled: true,
                format: '{point.name}: {point.y:.2f}%',
              },
            },
            series: {
              cursor: 'pointer',
              point: {
                events: {
                  click: (event: any) => {
                    this.onPieSliceClick(event.point.name, 'Reason');
                  },
                },
              },
            },
          },
          tooltip: {
            pointFormat: '{series.name}: <b>{point.y:.2f}%</b>',
          },
          series: [
            {
              type: 'pie',
              // name: 'Defect Share',
              data: chartData,
            },
          ],
        };
      });
  }

  loadPieChartDataBySeverity() {
    if (this.sepValid == true) {
      // this.bfm.dataType.setValue('SEP');
      this.sfmpc1.dataType.setValue('SEP');
    } else {
      // this.bfm.dataType.setValue('Defect');
      this.sfmpc1.dataType.setValue('Defect');
    }
    this.pieChartSearchForm1.controls.type.setValue('Severity');
    this.VesselId = localStorage.getItem('searchVessel');

    this.sfmpc1.vesselId.setValue(
      this.VesselId == null || this.VesselId.trim() === ''
        ? '0'
        : this.VesselId,
    );

    this.sfmpc1.fleetId.setValue(
      this.FleetId == null || this.FleetId == '' ? 0 : this.FleetId,
    );
    this.shipmasterService
      .GetDefectPieChartByCategory(this.pieChartSearchForm1.value)
      .subscribe((response) => {
        const rawData = response.data;
        this.dataSourceSeverity = response.data;
        this.pieChartSearchForm1.controls.type.setValue('Defect Category');
        const chartData = rawData
          .filter((item) => item.categoryName !== 'Total')
          .map((item) => ({
            name: item.categoryName || 'Unknown',
            y: item.percentage,
          }));
        const balancedColors = [
          '#7cb5ec', // Soft Blue
          '#90ed7d', // Light Green
          '#f7a35c', // Soft Orange
          '#8085e9', // Light Purple
          '#f15c80', // Coral Pink
          '#e4d354', // Mustard Yellow
          '#2b908f', // Teal Blue
          '#657B79', // Slate Green‑Gray
          '#91e8e1', // Aqua Blue
          '#8d4654', // Rose Brown
          '#7798BF', // Steel Blue
          '#55BF3B', // Apple Green
          '#DF5353', // Soft Red
          '#24CBE5', // Cyan
          '#637B5B', // Forest Moss
          '#FF9655', // Light Peach
          '#BC8F8F', // Rosy Brown
          '#6F8C7B', // Oak Moss Green
          '#A9A9A9', // Dark Gray
          '#66CDAA', // Medium Aqua
          '#D2B48C', // Tan
          '#FFA07A', // Light Salmon
          '#B0E0E6', // Powder Blue
          '#BA55D3', // Medium Orchid
          '#98FB98', // Pale Green
          '#20B2AA', // Light Sea Green
          '#87CEFA', // Light Sky Blue
          '#807248', // Khaki Earth
          '#FFDEAD', // Navajo White
          '#40E0D0', // Turquoise
          '#DB7093', // Pale Violet Red
          '#5F9EA0', // Cadet Blue
          '#FFD700', // Gold
          '#C71585', // Medium Violet Red
          '#66B2FF', // Sky Blue
          '#228B22', // Forest Green
          '#FF7F50', // Coral
          '#4682B4', // Steel Blue (Darker)
          '#9ACD32', // Yellow Green
          '#DA70D6', // Orchid
          '#E9967A', // Dark Salmon
          '#6A5ACD', // Slate Blue
          '#00CED1', // Dark Turquoise
          '#BDB76B', // Dark Khaki
          '#FF8C00', // Dark Orange
          '#3CB371', // Medium Sea Green
          '#1E90FF', // Dodger Blue
          '#F08080', // Light Coral
          '#8FBC8F', // Dark Sea Green
          '#D18F5D', // Warm Tan
        ];
        this.severityChartOptions = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'Defects by Classification',
          },
          colors: balancedColors,
          plotOptions: {
            pie: {
              innerSize: '50%',
              dataLabels: {
                enabled: true,
                format: '{point.name}: {point.y:.2f}%',
              },
            },
            series: {
              cursor: 'pointer',
              point: {
                events: {
                  click: (event: any) => {
                    this.onPieSliceClick(
                      event.point.name,
                      'Defect Classification',
                    );
                  },
                },
              },
            },
          },
          tooltip: {
            pointFormat: '{series.name}: <b>{point.y:.2f}%</b>',
          },
          series: [
            {
              type: 'pie',
              // name: 'Defect Share',
              data: chartData,
            },
          ],
        };
      });
  }

  loadPieChartDataBySignificant() {
    this.pieChartSearchForm1.controls.type.setValue('Significant');
    this.VesselId = localStorage.getItem('searchVessel');
    if (this.sepValid == true) {
      // this.bfm.dataType.setValue('SEP');
      this.sfmpc1.dataType.setValue('SEP');
    } else {
      // this.bfm.dataType.setValue('Defect');
      this.sfmpc1.dataType.setValue('Defect');
    }

    this.sfmpc1.vesselId.setValue(
      this.VesselId == null || this.VesselId.trim() === ''
        ? '0'
        : this.VesselId,
    );

    this.sfmpc1.fleetId.setValue(
      this.FleetId == null || this.FleetId == '' ? 0 : this.FleetId,
    );
    this.shipmasterService
      .GetDefectPieChartByCategory(this.pieChartSearchForm1.value)
      .subscribe((response) => {
        const rawData = response.data;
        this.dataSourceSignificant = response.data;

        this.pieChartSearchForm1.controls.type.setValue('Defect Category');
        const chartData = rawData
          .filter((item) => item.categoryName !== 'Total')
          .map((item) => ({
            name: item.categoryName || 'Unknown',
            y: item.percentage,
          }));
        const balancedColors = [
          '#7cb5ec', // Soft Blue
          '#90ed7d', // Light Green
          '#f7a35c', // Soft Orange
          '#8085e9', // Light Purple
          '#f15c80', // Coral Pink
          '#e4d354', // Mustard Yellow
          '#2b908f', // Teal Blue
          '#657B79', // Slate Green‑Gray
          '#91e8e1', // Aqua Blue
          '#8d4654', // Rose Brown
          '#7798BF', // Steel Blue
          '#55BF3B', // Apple Green
          '#DF5353', // Soft Red
          '#24CBE5', // Cyan
          '#637B5B', // Forest Moss
          '#FF9655', // Light Peach
          '#BC8F8F', // Rosy Brown
          '#6F8C7B', // Oak Moss Green
          '#A9A9A9', // Dark Gray
          '#66CDAA', // Medium Aqua
          '#D2B48C', // Tan
          '#FFA07A', // Light Salmon
          '#B0E0E6', // Powder Blue
          '#BA55D3', // Medium Orchid
          '#98FB98', // Pale Green
          '#20B2AA', // Light Sea Green
          '#87CEFA', // Light Sky Blue
          '#807248', // Khaki Earth
          '#FFDEAD', // Navajo White
          '#40E0D0', // Turquoise
          '#DB7093', // Pale Violet Red
          '#5F9EA0', // Cadet Blue
          '#FFD700', // Gold
          '#C71585', // Medium Violet Red
          '#66B2FF', // Sky Blue
          '#228B22', // Forest Green
          '#FF7F50', // Coral
          '#4682B4', // Steel Blue (Darker)
          '#9ACD32', // Yellow Green
          '#DA70D6', // Orchid
          '#E9967A', // Dark Salmon
          '#6A5ACD', // Slate Blue
          '#00CED1', // Dark Turquoise
          '#BDB76B', // Dark Khaki
          '#FF8C00', // Dark Orange
          '#3CB371', // Medium Sea Green
          '#1E90FF', // Dodger Blue
          '#F08080', // Light Coral
          '#8FBC8F', // Dark Sea Green
          '#D18F5D', // Warm Tan
        ];
        this.significantChartOptions = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'Significant Defect',
          },
          colors: balancedColors,
          plotOptions: {
            pie: {
              innerSize: '50%',
              dataLabels: {
                enabled: true,
                format: '{point.name}: {point.y:.2f}%',
              },
            },
            series: {
              cursor: 'pointer',
              point: {
                events: {
                  click: (event: any) => {
                    this.onPieSliceClick(
                      event.point.name,
                      'Significant Defect',
                    );
                  },
                },
              },
            },
          },
          tooltip: {
            pointFormat: '{series.name}: <b>{point.y:.2f}%</b>',
          },
          series: [
            {
              type: 'pie',
              // name: 'Defect Share',
              data: chartData,
            },
          ],
        };
      });
  }

  loadPieChartDataByCritical() {
    this.pieChartSearchForm1.controls.type.setValue('Critical');
    this.VesselId = localStorage.getItem('searchVessel');
    if (this.sepValid == true) {
      // this.bfm.dataType.setValue('SEP');
      this.sfmpc1.dataType.setValue('SEP');
    } else {
      // this.bfm.dataType.setValue('Defect');
      this.sfmpc1.dataType.setValue('Defect');
    }

    this.sfmpc1.vesselId.setValue(
      this.VesselId == null || this.VesselId.trim() === ''
        ? '0'
        : this.VesselId,
    );

    this.sfmpc1.fleetId.setValue(
      this.FleetId == null || this.FleetId == '' ? 0 : this.FleetId,
    );
    this.shipmasterService
      .GetDefectPieChartByCategory(this.pieChartSearchForm1.value)
      .subscribe((response) => {
        console.log(response.data);
        const rawData = response.data;
        this.dataSourceCritical = response.data;

        this.pieChartSearchForm1.controls.type.setValue('Defect Category');
        const chartData = rawData
          .filter((item) => item.categoryName !== 'Total')
          .map((item) => ({
            name: item.categoryName || 'Unknown',
            y: item.percentage,
          }));
        const balancedColors = [
          '#7cb5ec', // Soft Blue
          '#90ed7d', // Light Green
          '#f7a35c', // Soft Orange
          '#8085e9', // Light Purple
          '#f15c80', // Coral Pink
          '#e4d354', // Mustard Yellow
          '#2b908f', // Teal Blue
          '#657B79', // Slate Green‑Gray
          '#91e8e1', // Aqua Blue
          '#8d4654', // Rose Brown
          '#7798BF', // Steel Blue
          '#55BF3B', // Apple Green
          '#DF5353', // Soft Red
          '#24CBE5', // Cyan
          '#637B5B', // Forest Moss
          '#FF9655', // Light Peach
          '#BC8F8F', // Rosy Brown
          '#6F8C7B', // Oak Moss Green
          '#A9A9A9', // Dark Gray
          '#66CDAA', // Medium Aqua
          '#D2B48C', // Tan
          '#FFA07A', // Light Salmon
          '#B0E0E6', // Powder Blue
          '#BA55D3', // Medium Orchid
          '#98FB98', // Pale Green
          '#20B2AA', // Light Sea Green
          '#87CEFA', // Light Sky Blue
          '#807248', // Khaki Earth
          '#FFDEAD', // Navajo White
          '#40E0D0', // Turquoise
          '#DB7093', // Pale Violet Red
          '#5F9EA0', // Cadet Blue
          '#FFD700', // Gold
          '#C71585', // Medium Violet Red
          '#66B2FF', // Sky Blue
          '#228B22', // Forest Green
          '#FF7F50', // Coral
          '#4682B4', // Steel Blue (Darker)
          '#9ACD32', // Yellow Green
          '#DA70D6', // Orchid
          '#E9967A', // Dark Salmon
          '#6A5ACD', // Slate Blue
          '#00CED1', // Dark Turquoise
          '#BDB76B', // Dark Khaki
          '#FF8C00', // Dark Orange
          '#3CB371', // Medium Sea Green
          '#1E90FF', // Dodger Blue
          '#F08080', // Light Coral
          '#8FBC8F', // Dark Sea Green
          '#D18F5D', // Warm Tan
        ];
        this.criticalChartOptions = {
          chart: {
            type: 'pie',
          },
          title: {
            text: 'Critical Defect',
          },
          colors: balancedColors,
          plotOptions: {
            pie: {
              innerSize: '50%',
              dataLabels: {
                enabled: true,
                format: '{point.name}: {point.y:.2f}%',
              },
            },
            series: {
              cursor: 'pointer',
              point: {
                events: {
                  click: (event: any) => {
                    this.onPieSliceClick(event.point.name, 'Critical defect');
                  },
                },
              },
            },
          },
          tooltip: {
            pointFormat: '{series.name}: <b>{point.y:.2f}%</b>',
          },
          series: [
            {
              type: 'pie',
              // name: 'Defect Share',
              data: chartData,
            },
          ],
        };
      });
  }

  applyFilterPieChart() {
    this.loadPieChartDataByTrend();
    // this.loadPieChartDataByDefectType(this.sfmpc.type.value);
    // this.loadPieChartDataByTrend();
    // this.loadPieChartDataBySeverity();
  }

  applyFilterPieChart1() {
    //this.loadPieChartDataByTrend();
    this.loadPieChartDataBySignificant();
    this.loadPieChartDataByCritical();
    this.loadPieChartDataBySeverity();
  }

  clearSearchInputPieChart() {
    this.sfmpc.type.setValue('Defect Category');
    this.sfmpc.fromDate.setValue(this.formattedSixMonthsAgo);
    this.sfmpc.toDate.setValue(this.formattedToday);
    //this.loadPieChartDataByDefectType(this.sfmpc.type.value);
    this.loadPieChartDataByTrend();
    // this.loadPieChartDataBySeverity();
    this.sfmpc.type.setValue('Defect Category');
  }

  clearSearchInputPieChart1() {
    this.sfmpc1.type.setValue('Defect Category');
    this.sfmpc1.fromDate.setValue(this.formattedSixMonthsAgo);
    this.sfmpc1.toDate.setValue(this.formattedToday);
    this.loadPieChartDataBySignificant();
    this.loadPieChartDataByCritical();
    this.loadPieChartDataBySeverity();
    this.sfmpc1.type.setValue('Defect Category');
  }

  //#endregion

  loadBySep(type) {
    if (type == 'SEP' && this.sepValid == true) {
      this.bfm.dataType.setValue('SEP');
      this.sfmdpc.dataType.setValue('SEP');
    } else {
      this.bfm.dataType.setValue('Defect');
      this.sfmdpc.dataType.setValue('Defect');
    }
    this.SearchData();
  }

  async generateCategoryChartPdf() {
    this.loader.start();
    setTimeout(async () => {
      try {
        const pdf = new jsPDF('l', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const margin = 10;
        const imgWidth = pageWidth - 2 * margin;
        let currentY = 15;
        pdf.setFontSize(18);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(0, 102, 204);
        pdf.text('Defect Chart', pageWidth / 2, currentY, { align: 'center' });
        currentY += 10;

        autoTable(pdf, {
          html: '#tab1 p-table table',
          startY: currentY,
          margin: { horizontal: margin },
          styles: { fontSize: 8, cellPadding: 2 },

          showHead: 'firstPage',
          showFoot: 'lastPage',
          headStyles: {
            fillColor: [230, 242, 255],
            textColor: [0, 102, 204],
            fontStyle: 'bold',
          },
          footStyles: {
            fillColor: [240, 240, 240],
            textColor: [0, 0, 0],
            fontStyle: 'bold',
          },
          theme: 'grid',
          didDrawPage: (data) => {
            currentY = data.cursor?.y ?? currentY;
          },
        });
        currentY = (pdf as any).lastAutoTable.finalY + 10;

        const trendChart = document.querySelector(
          '.card.h-lg-100.mt-2',
        ) as HTMLElement;
        if (trendChart) {
          const canvasTrend = await html2canvas(trendChart, { scale: 1.5 });
          const tHeight = (canvasTrend.height * imgWidth) / canvasTrend.width;

          if (currentY + tHeight > 195) {
            pdf.addPage();
            currentY = 20;
          }
          pdf.addImage(
            canvasTrend.toDataURL('image/jpeg', 0.8),
            'JPEG',
            margin,
            currentY,
            imgWidth,
            tHeight,
          );
        }

        const page2Element = document.getElementById('page2');
        if (page2Element) {
          pdf.addPage();

          const pieChartElement = page2Element.querySelector(
            'highcharts-chart',
          ) as HTMLElement;
          let chartImgData = '';
          let chartWidth = 160;
          let chartHeight = 0;

          if (pieChartElement) {
            const canvasPie = await html2canvas(pieChartElement, {
              scale: 1.5,
              useCORS: true,
            });
            chartImgData = canvasPie.toDataURL('image/jpeg', 0.8);
            chartHeight = (canvasPie.height * chartWidth) / canvasPie.width;
          }

          let chartAddedForThisSection = false;
          autoTable(pdf, {
            html: '#summaryTable',
            startY: 20,
            margin: { left: 10 },
            tableWidth: 90,
            showHead: 'firstPage',
            styles: { fontSize: 7, cellPadding: 1.5 },
            headStyles: {
              fillColor: [230, 242, 255],
              textColor: [0, 102, 204],
            },
            theme: 'grid',

            didDrawPage: (data) => {
              if (chartImgData && !chartAddedForThisSection) {
                pdf.addImage(
                  chartImgData,
                  'JPEG',
                  100,
                  20,
                  chartWidth,
                  chartHeight,
                );
                chartAddedForThisSection = true;
              }
            },
          });
        }
        pdf.save('Defect_Report.pdf');
      } catch (error) {
        console.error('PDF Export Error:', error);
      } finally {
        this.loader.stop();
      }
    }, 100);
  }

  async generateReasonChartPdf() {
    this.loader.start();

    setTimeout(async () => {
      try {
        const dataElement = document.getElementById('tab2');
        if (!dataElement) return;

        const clone = dataElement.cloneNode(true) as HTMLElement;
        clone.style.position = 'fixed';
        clone.style.left = '-9999px';
        clone.style.width = dataElement.offsetWidth + 'px';
        document.body.appendChild(clone);
        const headerToRemove = clone.querySelector('.d-flex.mb-3');
        if (headerToRemove) headerToRemove.remove();

        const filterToRemove = clone.querySelector('.p-3.mb-1.border');
        if (filterToRemove) filterToRemove.remove();

        const scrollContainers = clone.querySelectorAll(
          '.table-responsive.scrollbar',
        ) as NodeListOf<HTMLElement>;
        scrollContainers.forEach((c) => (c.style.height = 'auto'));

        const canvas = await html2canvas(clone, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
        });

        const pdf = new jsPDF('l', 'mm', 'a4');
        const padding = 10;
        const pageWidth = 297;
        const imgWidth = pageWidth - padding * 2;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Defect Chart', pageWidth / 2, 15, { align: 'center' });
        pdf.addImage(
          canvas.toDataURL('image/png'),
          'PNG',
          padding,
          25,
          imgWidth,
          imgHeight,
        );

        pdf.save('Defect_Reason_Report.pdf');

        document.body.removeChild(clone);
      } catch (error) {
        console.error('Reason PDF Error:', error);
      } finally {
        this.loader.stop();
      }
    }, 100);
  }

  async generateTrendChartPdf() {
    this.loader.start();

    setTimeout(async () => {
      try {
        const dataElement = document.getElementById('tab3');
        if (!dataElement) return;

        const clone = dataElement.cloneNode(true) as HTMLElement;
        clone.style.position = 'fixed';
        clone.style.left = '-9999px';
        clone.style.width = dataElement.offsetWidth + 'px';
        document.body.appendChild(clone);
        const headerToRemove = clone.querySelector('.d-flex.mb-3');
        if (headerToRemove) headerToRemove.remove();

        const filterToRemove = clone.querySelector('.p-3.mb-1.border');
        if (filterToRemove) filterToRemove.remove();

        const scrollContainers = clone.querySelectorAll(
          '.table-responsive.scrollbar',
        ) as NodeListOf<HTMLElement>;
        scrollContainers.forEach((c) => (c.style.height = 'auto'));

        const canvas = await html2canvas(clone, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
        });

        const pdf = new jsPDF('l', 'mm', 'a4');
        const padding = 10;
        const pageWidth = 297;
        const imgWidth = pageWidth - padding * 2;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Defect Chart', pageWidth / 2, 15, { align: 'center' });
        pdf.addImage(
          canvas.toDataURL('image/png'),
          'PNG',
          padding,
          25,
          imgWidth,
          imgHeight,
        );

        pdf.save('Defect_Trend_Report.pdf');

        document.body.removeChild(clone);
      } catch (error) {
        console.error('Trend PDF Error:', error);
      } finally {
        this.loader.stop();
      }
    }, 100);
  }

  exportToExcel(): void {
    const data = this.popupDefectData.map((x) => ({
      'Vessel Name': x.vesselName,
      'Defect Number': x.reference,
      Status: x.status,
      'Defect Category': x.defectCategory,
      'Defect Classification': x.defectClassification,
      'Reason/Cause': x.reasonCause,
      'Ship Component': x.shipComponent,
      Description: x.bdd,
      'Identified Date': this.datePipe.transform(
        x.identifiedDate,
        'dd-MMM-yyyy',
      ),
      'Target Date': this.datePipe.transform(x.targetDate, 'dd-MMM-yyyy'),
      'Rectified Date': this.datePipe.transform(x.rectifiedDate, 'dd-MMM-yyyy'),
    }));

    this.exportExcelService.exportAsExcelFile(
      data,
      'Defect data',
      'Defect data',
    );
  }
}
