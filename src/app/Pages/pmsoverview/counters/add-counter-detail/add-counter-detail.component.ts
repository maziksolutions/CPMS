import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import * as Highcharts from 'highcharts';
declare let $: any, Swal;
import * as moment from 'moment';
import { VesselLevelService } from 'src/app/services/vessel-level.service';




@Component({
  selector: 'app-add-counter-detail',
  templateUrl: './add-counter-detail.component.html',
  styleUrls: ['./add-counter-detail.component.css']
})
export class AddCounterDetailComponent {

  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {
chart: {
      type: 'line',
      backgroundColor: 'transparent',
    },
    title: {
      text: 'Cumulative vs Running Average',
      style: { color: 'var(--text-color)' }
    },
    xAxis: {
      labels: {
        style: { color: 'var(--text-color-secondary)' }
      },
      gridLineColor: 'var(--surface-border)',
    },
      yAxis: {title: undefined,
  min: 0,
  labels: {
    style: { color: 'var(--text-color-secondary)' }
  },
  gridLineColor: 'var(--surface-border)'
},
    legend: {
      itemStyle: { color: 'var(--text-color)' }
    },
    series: [
      {
        name: 'Cumulative avg',
        type: 'line',
        color: getComputedStyle(document.documentElement).getPropertyValue('--blue-500'),
      },
      {
        name: 'Running avg',
        type: 'line',
        color: getComputedStyle(document.documentElement).getPropertyValue('--pink-500'),
      }
    ] as Highcharts.SeriesOptionsType[],
    credits: { enabled: false },
    tooltip: {
      // shared: true,
      crosshairs: [true, true]
    } as Highcharts.TooltipOptions,
    plotOptions: {
      line: {
        marker: { enabled: false },
        lineWidth: 2
      }
    }



  };
   VesselId: any; counterMasterForm: FormGroup; counterName: any; RunningHours: any;
  dataSourceComp: any[]; display = "none"; CounterUpdateId: any; VesselGroupId: any;
  dataSource: any[]; counterUpdateForm: FormGroup; vesselName: any; dataJobSource: any[];
  lastCounter: any;  data: any;
  lastUpdateDate: any; PageTotal: any; PageTotalComp: any;
  manualHours: boolean;   options: any;
  topRow: any; searchForm: FormGroup; pageTotalJob: any;
  pageNumber: number = 0;
  rows: number = 200; rowss: number = 200; rowsss: number = 200;
  newdata: any;
  shipComponentId: any;
  selectedShipcomponent: any;
  constructor(private swal: SwalToastService, private datePipe: DatePipe, private vesselManagementService: VesselManagementService,
    private fb: FormBuilder, private route: ActivatedRoute, private shipmasterService: ShipmasterService, private ngxUiLoaderService: NgxUiLoaderService, private vesselLevelService:VesselLevelService) { }
  ngOnDestroy() {
    $('#counterUpdate').removeClass('active');
  }

  ngOnInit(): void {
    $('#counterUpdate').addClass('active');

    this.shipComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
    this.VesselGroupId = atob(this.route.snapshot.paramMap.get('vesselGroupId')!);

    this.counterMasterForm = this.fb.group({
      shipComponentId: [0],
      vesselId: [this.VesselId],
      shipComponentName: ['', [Validators.required]],
      shipComponentCode: ['', [Validators.required]],
      startupAverage: ['', [Validators.required]],
      entriestoCalculateRunningAverage: [''],
      runningHours: [''],
      benchMarkAverage: [''],
      longTimeNoEntry: [''],
      maximumPerDayAverageHrs: [''],
      maximumRHRCounterUpdate: [''],
      counterUpdateDate: [''],
      currentCounter: ['']
    });
    this.counterUpdateForm = this.fb.group({
      counterUpdateId: [0],
      vesselId: [this.VesselId],
      shipComponentId: [this.shipComponentId],
      counterUpdateDate: [''],
      currentCounter: [''],
      runningHours: [''],
      runningAverage: [''],
      cumulativeAverage: [''],
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      shipComponentId: ['']
    });
    this.UpdateComponentData(this.shipComponentId);
    this.loadCounters(this.shipComponentId);
    this.loadComponentList(this.VesselId);
   // this.loadComponentJobLink();
    this.getVesselDetails();

  }
  get cufm() { return this.counterUpdateForm.controls };
  get fm() { return this.counterMasterForm.controls };
  get sfm() { return this.searchForm.controls };

  UpdateComponentData(id) {
    this.vesselLevelService.GetCounterDetails(id)
      .subscribe((response) => {
        if (response.status) {

          this.counterMasterForm.patchValue(response.data);
          this.fm.counterUpdateDate.setValue(this.datePipe.transform(response.data.counterUpdateDate.split('T')[0], 'dd-MM-yyyy'));
          this.counterName = response.data.counterName;

        }
        else {
          this.dataSource = [];
        }
      },
        (error) => {

        });
  }

  openModal(id, manualHours, counterName, vesselName) {
    this.counterName = counterName;
    this.vesselName = vesselName;
    this.CounterUpdateId = id;
    if (manualHours == true)
      this.manualHours = true;
    else
      this.manualHours = false;

    if (this.CounterUpdateId > 0) {
      $("#openModal").modal('show');
      this.UpdateCounterData(this.CounterUpdateId);
    }
  }

  UpdateCounterData(id) {
    this.shipmasterService.GetCounterUpdateByUpdateId(id)
      .subscribe((response) => {
        if (response.status) {
          this.counterUpdateForm.patchValue(response.data);
          this.lastCounter = response.data.counterMaster?.runningHours;
          this.lastUpdateDate = this.datePipe.transform(response.data.counterUpdateDate.split('T')[0], 'dd-MM-yyyy');
        }
        else {
          this.lastCounter = null;
          this.lastUpdateDate = null;
        }
      },
        (error) => {

        });
  }

  onSubmit() {
    this.cufm.shipComponentId.setValue(this.shipComponentId);
    this.cufm.vesselId.setValue(this.VesselId);
    this.cufm.counterUpdateId.setValue(this.CounterUpdateId)

    this.ngxUiLoaderService.start();
    const formData = new FormData();

    formData.append('data', JSON.stringify(this.counterUpdateForm.value));
    // this.counterMasterForm.controls.entriestoCalculateRunningAverage.setValue(this.fm.entriestoCalculateRunningAverage.value);
    this.shipmasterService.AddCounterUpdate(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.closeModal();
          this.loadCounters(this.shipComponentId);
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.closeModal();
          this.loadCounters(this.shipComponentId);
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
           this.ngxUiLoaderService.stop();
        }
      });
      this.ngxUiLoaderService.stop();
  }

  closeModal() {
    this.counterUpdateForm.reset();
    this.cufm.counterUpdateId.setValue(0);
    this.counterName = '';
    $("#openModal").modal('hide');
  }

  loadCounters(id) {
    this.vesselLevelService.LoadCountersBySID(id)
      .subscribe((response) => {
        if (response.status) {         
          this.PageTotal = response.total;
          this.topRow = response.data[0]['counterUpdateId'];
         this.LoadCounterChart(response.data);
         this.dataSource = response.data.sort(this.compareDesc) ;
         this.ngxUiLoaderService.stop();
        }
        else {
          this.dataSource = [];
          this.topRow = null;
          this.ngxUiLoaderService.stop();
        }
        this.ngxUiLoaderService.stop();
      },
        (error) => {

        });
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadCounters(this.shipComponentId);
    }
  }
  onPageChangeComp(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadComponentList(this.VesselId);
    }
  }
  loadComponentList(vesselId) {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.shipComponentId.setValue(this.shipComponentId);
    this.vesselLevelService.GetLinkedCounters(this.searchForm.value)
      .subscribe((response) => {
        if (response.status) {
          this.dataSourceComp = response.data;
          this.PageTotalComp = response.total;
        }
        else {
          this.dataSourceComp = [];
        }
      },
        (error) => {

        });
  }
  getVesselDetails() {
    this.vesselManagementService.getVesselById(atob(this.route.snapshot.paramMap.get('vesselId')!))
      .subscribe((response) => {
        if (response.status) {
          this.vesselName = response.data["vesselName"];
        } else {
          this.vesselName = "";
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadComponentJobLink(shipComponentId:any, name:any) {
    this.shipComponentId=shipComponentId;
    this.selectedShipcomponent=name;
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rowsss);
    this.sfm.shipComponentId.setValue(this.shipComponentId);
    this.vesselLevelService.GetComponentJobLinks(this.searchForm.value)
      .subscribe((response) => {
        this.dataJobSource = response.data;
        this.pageTotalJob = response.total;
      },
        (error) => {
          console.log(error);
        })
  }

  onPageChangeJob(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsss = event.rows;
      this.pageNumber = event.page;
      // this.loadComponentJobLink();
    }
  }
  getDue(nextScheduleDate, estScheduleDate, freq, alternateFreq) {
    if (freq <= 0) {
      return estScheduleDate;
    }
    else if (alternateFreq <= 0) {
      return nextScheduleDate;
    }
    else if (freq <= 0 && alternateFreq <= 0) {
      return null;
    }
    else if (nextScheduleDate != '1970-01-01T00:00:00' && nextScheduleDate != null && estScheduleDate != null && estScheduleDate != '1970-01-01T00:00:00' && (nextScheduleDate < estScheduleDate)) {
      return nextScheduleDate;
    }
    else if ((nextScheduleDate == '1970-01-01T00:00:00' || nextScheduleDate == null) && (estScheduleDate != null && estScheduleDate != '1970-01-01T00:00:00'))
      return estScheduleDate;
    else if ((estScheduleDate == '1970-01-01T00:00:00' || estScheduleDate == null) && (nextScheduleDate != null && nextScheduleDate != '1970-01-01T00:00:00'))
      return nextScheduleDate;
    else
      return null;
  }
  reverseCounter(counterUpdateId) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to reverse this counter update.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        this.ngxUiLoaderService.start();
        this.shipmasterService.reverseCounter(counterUpdateId)
          .subscribe((response) => {
            this.loadCounters(this.shipComponentId);
            this.ngxUiLoaderService.stop();
          });
      }
    })
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

  compareDesc( a, b ) {
  return  new Date(b.counterUpdateDate).getTime() - new Date(a.counterUpdateDate).getTime()
    return b.counterUpdateDate - a.counterUpdateDate
  }


compare( a, b ) {
  return a.counterUpdateDate - b.counterUpdateDate
}
//   LoadCounterChart(x: any) {     
//      this.newdata = x.sort((a, b) =>
//     new Date(a.counterUpdateDate).getTime() - new Date(b.counterUpdateDate).getTime()
//   );
//     // this.newdata= x.sort(this.compare);
//     const documentStyle = getComputedStyle(document.documentElement);
//     const textColor = documentStyle.getPropertyValue('--text-color');
//     const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
//     const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

//     this.data = {
//         labels: this.newdata.map(x=>moment(new Date(x.counterUpdateDate)).format('DD-MMM-YYYY')),
//         datasets: [         
         
//             {
//                 label: 'Cumulative avg',
//                 data: this.newdata.map(x=>x.cumulativeAverage),
//                 fill: false,
//                 borderColor: documentStyle.getPropertyValue('--blue-500'),                   
//                 tension: 0.4,
                
//             },
//             {
//                 label: 'Running avg',
//                 data: this.newdata.map(x=>x.runningAverage),
//                 fill: false,
//                 borderColor: documentStyle.getPropertyValue('--pink-500'),
//                 tension: 0.4
//             }         
        
//         ]
//     }; 
//     this.options = {
//         maintainAspectRatio: false,
//         aspectRatio: 0.6,
//         plugins: {
//             legend: {
//                 labels: {
//                  color: textColor
//                 }
//             }
//         },
//         scales: {
//             x: {
//               reverse: false, 
//                 ticks: {
//                     color: textColorSecondary
//                 },
//                 grid: {
//                     color: surfaceBorder,
//                     drawBorder: false
//                 }
//             },
//             y: {             
//              beginAtZero: true,
//                 ticks: {
//                     color: textColorSecondary,
//                      stepSize: 0.7,
//                     callback: function(value, index, values) {
//                     return value;
//          }  
//                 },
//                 grid: {
//                     color: surfaceBorder,
//                     drawBorder: false
//                 }
//             }
//         }
//     }; 
// }

LoadCounterChart(x: any) {
  this.newdata = x.sort((a, b) =>
    new Date(a.counterUpdateDate).getTime() - new Date(b.counterUpdateDate).getTime()
  );

  const documentStyle = getComputedStyle(document.documentElement);
  const textColor = documentStyle.getPropertyValue('--text-color').trim();
  const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary').trim();
  const surfaceBorder = documentStyle.getPropertyValue('--surface-border').trim();
  const blue500 = documentStyle.getPropertyValue('--blue-500').trim();
  const pink500 = documentStyle.getPropertyValue('--pink-500').trim();

  // Calculate max for yAxis max option
  const maxYValue = Math.max(
    ...this.newdata.map(d => Math.max(d.cumulativeAverage, d.runningAverage))
  );
  this.Highcharts = Highcharts;


  const yAxisOptions: Highcharts.YAxisOptions = {
    title: undefined,
    min: 0,
    max: maxYValue + 2, // thoda extra space
    labels: {
      style: { color: 'var(--text-color-secondary)' }
    },
    gridLineColor: 'var(--surface-border)'
  };

this.chartOptions = {
    chart: {
      type: 'line',
      backgroundColor: 'transparent',
    },
    title: {
      text: 'Cumulative vs Running Average',
      style: { color: textColor }
    },
    xAxis: {
      categories: this.newdata.map(d => moment(new Date(d.counterUpdateDate)).format('DD-MMM-YYYY')),
      labels: {
        style: { color: textColorSecondary }
      },
      gridLineColor: surfaceBorder,
    },
    yAxis: {
      min: 0,
      max: maxYValue + 2,  // optional padding
      labels: {
        style: { color: textColorSecondary }
      },
      gridLineColor: surfaceBorder,
      title: undefined,
    },
    legend: {
      itemStyle: {
        color: textColor
      }
    },
    series: [
      {
        name: 'Cumulative avg',
        type: 'line',
        data: this.newdata.map(d => d.cumulativeAverage),
        color: blue500,
        // smooth line equivalent in Highcharts is 'spline' type or use plotOptions.line.smoothing (limited)
        // To approximate tension: change type to 'spline' or keep 'line'
      },
      {
        name: 'Running avg',
        type: 'line',
        data: this.newdata.map(d => d.runningAverage),
        color: pink500,
      }
    ],
    credits: {
      enabled: false
    },
    tooltip: {
      crosshairs: [true, true],
      shared: true
    } as Highcharts.TooltipOptions,
    plotOptions: {
      line: {
        marker: { enabled: false },
        lineWidth: 2,
        // Highcharts does not have direct tension option, use spline type if you want smoothing
      }
    }
  };


}

}

