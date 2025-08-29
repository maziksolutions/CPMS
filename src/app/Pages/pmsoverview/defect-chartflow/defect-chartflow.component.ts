import { Component, inject, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import * as Highcharts from 'highcharts';
import 'highcharts/modules/exporting';           // <-- Just import the module
import 'highcharts/modules/export-data';          // (Optional: if you need CSV/XLS)
import 'highcharts/modules/accessibility';        // (Optional: for accessibility features)
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Keys } from '../../Shared/localKeys';
import { environment } from 'src/environments/environment';
declare let Swal, $: any;

@Component({
  selector: 'app-defect-chartflow',
  templateUrl: './defect-chartflow.component.html',
  styleUrls: ['./defect-chartflow.component.css']
})
export class DefectChartflowComponent implements OnInit {
Highcharts1 : typeof Highcharts = Highcharts;
  VesselId: any;
barOptions: Highcharts.Options = {
  chart: {
    type: 'column'
  },
  title: {
    text: 'Defect Type'
  },
  xAxis: {
    categories: [],
    crosshair: true
  },
  yAxis: {
    min: 0,
    title: {
      text: 'Total Defects'
    },
    stackLabels: {
      enabled: true,
      style: {
        // fontWeight: 'bold',
        color: 'gray'
      }
    }
  },
  tooltip: {
    shared: true,
    formatter: function () {
      let s = `<b>${this.x}</b><br/>`;
      this.points?.forEach((point) => {
        s += `<span style="color:${point.color}">\u25CF</span> ${point.series.name}: <b>${point.y}</b><br/>`;
      });
      return s;
    }
  },
  plotOptions: {
    column: {
      stacking: 'normal',
      borderRadius: 4,
      pointPadding: 0.1,
      borderWidth: 0
    }
  },
  exporting: {
    enabled: true,
    buttons: {
      contextButton: {
        menuItems: ['downloadPNG', 'downloadJPEG', 'separator', 'downloadSVG', 'downloadCSV']
      }
    }
  },
  series: [{
    // Placeholder dummy series to allow chart to render initially
    type: 'column',
    name: 'Loading',
    data: [0]
  }]
};




  data: any;
  
  
  
  options: any;
  datasource: any;
  datasource1: any;
  monthlyData: any;
  monthlyoptions: any;
  searchForm: FormGroup;
  searchForm1: FormGroup;
  dropdownVesselSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  selectVessel: string[] = [];
  selectedVessel: string[] = [];
  vesselss: any;
  vesselName: any;
  defectss: any;
  reasonss: any;
  categories: any;
  flag = 0;
  dataArray: string[] = []; 
columns:any;
  grandTotal: any = {};
barChartSearchForm:FormGroup;
  // data: any = { labels: [], datasets: [] };   // pehle se empty init

  datasourceBar: any;
updateFlag: boolean = false;
//#region  Pie Chart

  Highcharts = Highcharts;
  textCategoryName:string;
  chartOptions: Highcharts.Options = {
    chart: {
      type: 'pie'
    },
    title: {
      text: 'Donut Chart Example'
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true
        }
      }
    },
    exporting: {
    enabled: true , // <-- this enables the context menu
     buttons: {
    contextButton: {
      menuItems: ['downloadPNG', 'downloadJPEG', 'separator', 'downloadSVG','downloadCSV']
    }
  }
  },
    series: [
      {
        name: 'Data',
        type: 'pie',
        data: [
          ['A', 30],
          ['B', 50],
          ['C', 20]
        ]
      }
    ]
  };
   reasonChartOptions: Highcharts.Options = {
    chart: {
      type: 'pie'
    },
    title: {
      text: 'Donut Chart Example'
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true
        }
      }
    },
    exporting: {
    enabled: true , // <-- this enables the context menu
     buttons: {
    contextButton: {
      menuItems: ['downloadPNG', 'downloadJPEG', 'separator', 'downloadSVG','downloadCSV']
    }
  }
  },
    series: [
      {
        name: 'Data',
        type: 'pie',
        data: [
          ['A', 30],
          ['B', 50],
          ['C', 20]
        ]
      }
    ]
  };
  severityChartOptions: Highcharts.Options = {
    chart: {
      type: 'pie'
    },
    title: {
      text: 'Donut Chart Example'
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true
        }
      }
    },
    exporting: {
    enabled: true , // <-- this enables the context menu
     buttons: {
    contextButton: {
      menuItems: ['downloadPNG', 'downloadJPEG', 'separator', 'downloadSVG','downloadCSV']
    }
  }
  },
    series: [
      {
        name: 'Data',
        type: 'pie',
        data: [
          ['A', 30],
          ['B', 50],
          ['C', 20]
        ]
      }
    ]
  };

 significantChartOptions: Highcharts.Options = {
    chart: {
      type: 'pie'
    },
    title: {
      text: 'Donut Chart Example'
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true
        }
      }
    },
    exporting: {
    enabled: true , // <-- this enables the context menu
     buttons: {
    contextButton: {
      menuItems: ['downloadPNG', 'downloadJPEG', 'separator', 'downloadSVG','downloadCSV']
    }
  }
  },
    series: [
      {
        name: 'Data',
        type: 'pie',
        data: [
          ['A', 30],
          ['B', 50],
          ['C', 20]
        ]
      }
    ]
  };
criticalChartOptions: Highcharts.Options = {
    chart: {
      type: 'pie'
    },
    title: {
      text: 'Donut Chart Example'
    },
    plotOptions: {
      pie: {
        innerSize: '50%',
        dataLabels: {
          enabled: true
        }
      }
    },
    exporting: {
    enabled: true , // <-- this enables the context menu
     buttons: {
    contextButton: {
      menuItems: ['downloadPNG', 'downloadJPEG', 'separator', 'downloadSVG','downloadCSV']
    }
  }
  },
    series: [
      {
        name: 'Data',
        type: 'pie',
        data: [
          ['A', 30],
          ['B', 50],
          ['C', 20]
        ]
      }
    ]
  };

  dataSource:any;
dataSourceReason:any;dataSourceSeverity:any;dataSourceSignificant:any;dataSourceCritical:any;
pieChartSearchForm:FormGroup;platformId = inject(PLATFORM_ID);
@ViewChild('myChart') chartComponent: any;
targetLoc: string;FleetId:any;
//#endregion


  constructor(
    private vesselManagementService: VesselManagementService, private router: Router, private route: ActivatedRoute, private shipmasterService: ShipmasterService, private fb: FormBuilder, private exportExcelService: ExportExcelService, private unitmaster: UnitmasterService, private typemasterService: TypemasterService,private swal: SwalToastService) { }

  ngOnInit(): void {
      const today = new Date();    
    const sixMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 6, today.getDate());
    const formattedSixMonthsAgo = sixMonthsAgo.toISOString().split('T')[0]; 
    const formattedToday = today.toISOString().split('T')[0];   

const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

this.targetLoc = environment.location;
    this.searchForm = this.fb.group({
      vesselIds: [''],
      vesselId: [''],
      fleetId: [''],
      from: [''],
      to: ['']    
    });

    this.searchForm1 = this.fb.group({   
      reasonId: [''],
      categoryId: [''],
      defectTypeId: [''],

    });

    this.dropdownVesselSetting = {
      singleSelection: false,
      idField: 'vesselId',
      textField: 'vesselName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };


this.pieChartSearchForm = this.fb.group({
      status: [0],
      type:['Defect Category'],
      fromDate:[formattedSixMonthsAgo],
      toDate:[formattedToday],
      fleetId:[''],
      vesselId:['']
    });
 this.barChartSearchForm = this.fb.group({   
      sourceType: ['Category'],
      columnType: ['Reason'],     
      fromDate: [formattedSixMonthsAgo],
      toDate: [formattedToday]    

    });



if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
      this.pieChartSearchForm.controls.vesselId.setValue(environment.vesselId);
      // this.loadData(0);
    }
    else {
      if (localStorage.getItem('searchVessel')) {
        this.pieChartSearchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
        this.VesselId = localStorage.getItem('searchVessel');
        // this.loadData(0);
      } else {
        this.VesselId = null;
      }
      if (localStorage.getItem('searchFleet')) {
        this.pieChartSearchForm.controls.fleetId.patchValue(JSON.parse(localStorage.getItem('searchFleet') as string));
        this.FleetId = localStorage.getItem('searchFleet');
        // this.loadData(0);
      }
      else {
        this.FleetId = null;
      }
    }

    // this.VesselId = localStorage.getItem('searchVessel');  
    this.SearchData();
    this.loadCategory();
    
    //#region  pieChart
this.loadPieChartDataByDefectType('Defect Category');
this.loadPieChartDataByTrend();
this.loadPieChartDataBySeverity();
this.loadPieChartDataBySignificant();
this.loadPieChartDataByCritical();


//#endregion
  }

  get sfm() { return this.searchForm.controls };
  get sfm1() { return this.searchForm1.controls };
get sfmpc() { return this.pieChartSearchForm.controls };
get bfm() { return this.barChartSearchForm.controls };

  
  
  SearchData1(status: number) {
    this.shipmasterService.getDefectChartData(status).subscribe((response: any) => {

      let rows = response.data;

      // agar response nested array ke form me ho
      const flatRows = Array.isArray(rows[0]) ? rows[0] : rows;
      this.datasource = flatRows;

      const jsonParsed = JSON.parse(response.data);
      this.columns =  Object.keys(jsonParsed[0]) ;

      if (this.datasource.length) {
        this.buildChart(this.datasource);
      } else {
        this.data = { labels: [], datasets: [] };
      }
    });
  }

    
  getColor(index: number, documentStyle: CSSStyleDeclaration): string {
    const colors = [
      '--blue-500', '--pink-500', '--green-500',
      '--yellow-500', '--purple-500', '--orange-500',
      '--teal-500', '--cyan-500', '--red-500'
    ];
    return documentStyle.getPropertyValue(colors[index % colors.length]);
  }


  loadCategory() {
    this.typemasterService.getCategories(0)
      .subscribe((response) => {
        if (response.status) {
          
          this.categories = response.data;
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  LoadKPITrend(data: any[]) {
  

  if (!data || data.length === 0) {
    console.warn("Empty data passed to LoadKPITrend");
    this.data = null;
    return;
  }

  const documentStyle = getComputedStyle(document.documentElement);
  const textColor = documentStyle.getPropertyValue('--text-color');
  const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
  const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

  // Condition check properly
  if (this.VesselId > 0 || (this.searchForm.controls.vesselId?.value ?? 0) <= 0) {
    this.data = {
      labels: data.map(x => `${x.year}-${x.month}`),
      datasets: [
        {
          label: 'All equipments (%)',
          data: data.map(x => x.yearlyRatio ?? 0),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--blue-500'),
          tension: 0.4,
        },
        {
          label: 'Critical equipments (%)',
          data: data.map(x => x.critYearlyRatio ?? 0),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--pink-500'),
          tension: 0.4
        },
        {
          label: 'Max. TMSA KPI level 1 (%)',
          data: data.map(x => x.tmsa ?? 0),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--black-500'),
          tension: 0.4
        },
        {
          label: 'Company Max. TMSA KPI level (%)',
          data: data.map(x => x.companyTMSA ?? 0),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--green-500'),
          tension: 0.4
        }
      ]
    };
  } else {
    this.data = {
      labels: data.map(x => `${x.year}-${x.month}`),
      datasets: [
        {
          label: 'All equipments (%)',
          data: data.map(x => x.yearlyRatio ?? 0),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--blue-500'),
          tension: 0.4,
        },
        {
          label: 'Critical equipments (%)',
          data: data.map(x => x.critYearlyRatio ?? 0),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--pink-500'),
          tension: 0.4
        },
        {
          label: 'All equipments(vessel) (%)',
          data: data.map(x => x.vesselYearlyRatio ?? 0),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--yellow-500'),
          tension: 0.4
        },
        {
          label: 'Critical equipments(vessel) (%)',
          data: data.map(x => x.vesselCritYearlyRatio ?? 0),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--red-500'),
          tension: 0.4
        },
        {
          label: 'Max. TMSA KPI level 1 (%)',
          data: data.map(x => x.tmsa ?? 0),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--black-500'),
          tension: 0.4
        },
        {
          label: 'Company Max. TMSA KPI level (%)',
          data: data.map(x => x.companyTMSA ?? 0),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--green-500'),
          tension: 0.4
        }
      ]
    };
  }

  this.options = {
    maintainAspectRatio: false,
    aspectRatio: 0.6,
    plugins: {
      legend: {
        labels: { color: textColor }
      }
    },
    scales: {
      x: {
        ticks: { color: textColorSecondary },
        grid: { color: surfaceBorder, drawBorder: false }
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: textColorSecondary,
          stepSize: 0.7,
          callback: (value: number) => value + " %"
        },
        grid: { color: surfaceBorder, drawBorder: false }
      }
    }
  };
  }

  resetSearch() {
    this.searchForm.reset();
    // $('#to').val(moment(new Date()).format('YYYY-MM'));
    // $('#from').val(moment(new Date()).add(-365, 'd').format('YYYY-MM'));
    this.searchForm.controls.vesselId.setValue('0');
    this.selectedVessel = [];

  }

  exportExcel(): void {
    var data = this.datasource;
    // data = data.map(item => ({
    //   VesselName: item.vesselName, DefectNumber: this.rights.showHiddenDefect == true ? item.defectNumber : item.externalCode, Description: item.defectDescription,
    //   ShipComponent: item.shipComponentName, Category: item.categoryName, DefectType: item.defectType,
    //   DefectSeverity: item.defectSeverity, IdentifiedDate: moment(new Date(item.identifiedDate)).format("DD-MMM-YYYY"), TargetDate: moment(new Date(item.targetDate)).format("DD-MMM-YYYY"),
    //   RectifiedDate: moment(new Date(item.rectifiedDate)).format("DD-MMM-YYYY"), JobAssignedOn: item.jobAssignedType, JobAssignedTo: item.roleName, ShoreAssistenceRequired: item.shoreAssistenceRequired, Status: item.defectStatus,


    // }))
    data.forEach((item) => {
      delete item.id, delete item.isDeleted, delete item.vesselId
    })
    this.exportExcelService.exportAsExcelFile(data, 'Defect Chartflow', 'Defect Chartflow');

  }

  SearchData() {
    if(this.bfm.sourceType.value=="Reason" && this.bfm.columnType.value=="Reason"){
      this.swal.error("Do not select the same value in both SourceType and ColumnType.");
      return;
    }

    if(this.bfm.sourceType.value == "" || this.bfm.sourceType.value == null || this.bfm.sourceType.value == "0")
    {
      this.swal.error("Please select the SourceType");
      return;
    }

    if(this.bfm.columnType.value == "" || this.bfm.columnType.value == null || this.bfm.columnType.value == "0")
    {
      this.swal.error("Please select the Reason");
      return;
    }

    if(this.bfm.fromDate.value == "" || this.bfm.fromDate.value == null)
    {
      this.swal.error("Please select the from date");
      return;
    }

    if(this.bfm.toDate.value == "" || this.bfm.toDate.value == null)
    {
      this.swal.error("Please select the to date");
      return;
    }

    this.shipmasterService.getDefectChartData(this.barChartSearchForm.value).subscribe((response: any) => {

  let rows = response.data;
 
  const parsed = typeof rows[0] === 'string' ? JSON.parse(rows[0]) : rows;

  this.datasourceBar = parsed;
  this.columns = this.datasourceBar.length ? Object.keys(this.datasourceBar[0]) : [];

   const hasData = this.datasourceBar.some(row => {
        return Object.keys(row)
          .filter(k => k !== 'CategoryName')
          .some(key => (row[key] ?? 0) > 0);
      });

  if (hasData) {
        this.buildChart(this.datasourceBar); 
      } 
      else {        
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

  const labels = parsedData.map((x: any) => x.CategoryName ?? x.DefectType?? x.ReasonName?? x.Equipment);
  const allKeys = Object.keys(parsedData[0]).filter(
    k => k !== 'CategoryName' && k !== 'DefectType' && k !== 'ReasonName'&& k !== 'Equipment'
  );
  const documentStyle = getComputedStyle(document.documentElement);
  // const cssColorVars = [
  //   '--blue-500', '--pink-500', '--green-500', '--yellow-500',
  //   '--purple-500', '--orange-500', '--cyan-500', '--teal-500',
  //   '--red-500', '--indigo-500', '--black-500'
  // ];

  const seriesData: Highcharts.SeriesOptionsType[] = allKeys.map((key, idx) => ({
    type: 'column',
    name: key,
    data: parsedData.map((x: any) => typeof x[key] === 'number' ? x[key] : 0),
    // color: documentStyle.getPropertyValue(cssColorVars[idx % cssColorVars.length]).trim(),
    stack: 'defects'
  }));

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
  allKeys.forEach(key => {
    this.grandTotal[key] = parsedData.reduce((sum, x) => sum + (x[key] ?? 0), 0);
  });
  this.grandTotal.Total = this.datasource1.reduce((sum, r) => sum + (r.Total ?? 0), 0);
  this.grandTotal.CategoryName = 'Grand Total';
  this.grandTotal.DefectType = 'Grand Total';

  this.datasource1.push(this.grandTotal);
}

 getChartWidth() {
  const labelsCount = this.datasourceBar?.labels?.length || 0;
  return (labelsCount * 75) + 'px';
}

//#region  Pie Chart

loadPieChartDataByDefectType(type) {
  if(type=='Defect Category'){
    this.textCategoryName ='Category';
  }
  if(type=='Defect SubCategory'){
    this.textCategoryName ='SubCategory';
  }

this.VesselId = localStorage.getItem('searchVessel');
      this.sfmpc.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfmpc.fleetId.setValue((this.FleetId == null || this.FleetId == '') ? 0 : this.FleetId);


    this.shipmasterService.GetDefectPieChartByCategory(this.pieChartSearchForm.value).subscribe(response => {
      const rawData = response.data;
      this.dataSource  = response.data;
      const chartData = rawData
        .filter(item => item.categoryName !== 'Total')
        .map(item => ({
          name: item.categoryName || 'Unknown',
          y: item.percentage
        }));

      this.chartOptions = {
        chart: {
          type: 'pie'
        },
        title: {
          text: 'Defects by '+this.textCategoryName
        },
        plotOptions: {
          pie: {
            innerSize: '50%',
            dataLabels: {
              enabled: true,
              format: '{point.name}: {point.y:.2f}%'
            }
          }
        },
        tooltip: {
          pointFormat: '{series.name}: <b>{point.y:.2f}%</b>'
        },
        series: [{
          type: 'pie',
          // name: 'Defect Share',
          data: chartData
        }]
      };
    });
  }

loadPieChartDataByTrend() {
  this.pieChartSearchForm.controls.type.setValue('Reason');
  this.VesselId = localStorage.getItem('searchVessel');
      this.sfmpc.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfmpc.fleetId.setValue((this.FleetId == null || this.FleetId == '') ? 0 : this.FleetId);
    this.shipmasterService.GetDefectPieChartByCategory(this.pieChartSearchForm.value).subscribe(response => {
      const rawData = response.data;
      this.dataSourceReason  = response.data;
      this.pieChartSearchForm.controls.type.setValue('Defect Category');
      const chartData = rawData
        .filter(item => item.categoryName !== 'Total')
        .map(item => ({
          name: item.categoryName || 'Unknown',
          y: item.percentage
        }));

      this.reasonChartOptions = {
        chart: {
          type: 'pie'
        },
        title: {
          text: 'Defects by Trend'
        },
        plotOptions: {
          pie: {
            innerSize: '50%',
            dataLabels: {
              enabled: true,
              format: '{point.name}: {point.y:.2f}%'
            }
          }
        },
        tooltip: {
          pointFormat: '{series.name}: <b>{point.y:.2f}%</b>'
        },
        series: [{
          type: 'pie',
          // name: 'Defect Share',
          data: chartData
        }]
      };
    });
    
  }



 loadPieChartDataBySeverity() {
  this.pieChartSearchForm.controls.type.setValue('Severity');
  this.VesselId = localStorage.getItem('searchVessel');
      this.sfmpc.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfmpc.fleetId.setValue((this.FleetId == null || this.FleetId == '') ? 0 : this.FleetId);
    this.shipmasterService.GetDefectPieChartByCategory(this.pieChartSearchForm.value).subscribe(response => {
      const rawData = response.data;
      this.dataSourceSeverity  = response.data;
       this.pieChartSearchForm.controls.type.setValue('Defect Category');
      const chartData = rawData
        .filter(item => item.categoryName !== 'Total')
        .map(item => ({
          name: item.categoryName || 'Unknown',
          y: item.percentage
        }));

      this.severityChartOptions = {
        chart: {
          type: 'pie'
        },
        title: {
          text: 'Defects by Classification'
        },
        plotOptions: {
          pie: {
            innerSize: '50%',
            dataLabels: {
              enabled: true,
              format: '{point.name}: {point.y:.2f}%'
            }
          }
        },
        tooltip: {
          pointFormat: '{series.name}: <b>{point.y:.2f}%</b>'
        },
        series: [{
          type: 'pie',
          // name: 'Defect Share',
          data: chartData
        }]
      };
    });
  }


loadPieChartDataBySignificant() {
  this.pieChartSearchForm.controls.type.setValue('Significant');
  this.VesselId = localStorage.getItem('searchVessel');
      this.sfmpc.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfmpc.fleetId.setValue((this.FleetId == null || this.FleetId == '') ? 0 : this.FleetId);
    this.shipmasterService.GetDefectPieChartByCategory(this.pieChartSearchForm.value).subscribe(response => {
      const rawData = response.data;
      this.dataSourceSignificant  = response.data;
       this.pieChartSearchForm.controls.type.setValue('Defect Category');
      const chartData = rawData
        .filter(item => item.categoryName !== 'Total')
        .map(item => ({
          name: item.categoryName || 'Unknown',
          y: item.percentage
        }));

      this.significantChartOptions = {
        chart: {
          type: 'pie'
        },
        title: {
          text: 'Defects by Significant'
        },
        plotOptions: {
          pie: {
            innerSize: '50%',
            dataLabels: {
              enabled: true,
              format: '{point.name}: {point.y:.2f}%'
            }
          }
        },
        tooltip: {
          pointFormat: '{series.name}: <b>{point.y:.2f}%</b>'
        },
        series: [{
          type: 'pie',
          // name: 'Defect Share',
          data: chartData
        }]
      };
    });
  }

  loadPieChartDataByCritical() {
  this.pieChartSearchForm.controls.type.setValue('Critical');
  this.VesselId = localStorage.getItem('searchVessel');
      this.sfmpc.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfmpc.fleetId.setValue((this.FleetId == null || this.FleetId == '') ? 0 : this.FleetId);
    this.shipmasterService.GetDefectPieChartByCategory(this.pieChartSearchForm.value).subscribe(response => {
      const rawData = response.data;
      this.dataSourceCritical  = response.data;
       this.pieChartSearchForm.controls.type.setValue('Defect Category');
      const chartData = rawData
        .filter(item => item.categoryName !== 'Total')
        .map(item => ({
          name: item.categoryName || 'Unknown',
          y: item.percentage
        }));

      this.criticalChartOptions = {
        chart: {
          type: 'pie'
        },
        title: {
          text: 'Defects by Critical'
        },
        plotOptions: {
          pie: {
            innerSize: '50%',
            dataLabels: {
              enabled: true,
              format: '{point.name}: {point.y:.2f}%'
            }
          }
        },
        tooltip: {
          pointFormat: '{series.name}: <b>{point.y:.2f}%</b>'
        },
        series: [{
          type: 'pie',
          // name: 'Defect Share',
          data: chartData
        }]
      };
    });
  }

applyFilterPieChart(){
  this.loadPieChartDataByDefectType(this.sfmpc.type.value);
  this.loadPieChartDataByTrend();
  this.loadPieChartDataBySeverity();
}

clearSearchInputPieChart(){
this.sfmpc.type.setValue('Defect Category');
this.sfmpc.fromDate.setValue(null);
this.sfmpc.toDate.setValue(null);
this.loadPieChartDataByDefectType(this.sfmpc.type.value);
  this.loadPieChartDataByTrend();
  this.loadPieChartDataBySeverity();
  this.sfmpc.type.setValue('Defect Category');
}

//#endregion


}
