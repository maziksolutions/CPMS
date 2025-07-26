import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';

declare let $: any, Swal;
import * as moment from 'moment';
@Component({
  selector: 'app-add-counter-update',
  templateUrl: './add-counter-update.component.html',
  styleUrls: ['./add-counter-update.component.css']
})
export class AddCounterUpdateComponent {
  CounterId: any; VesselId: any; counterMasterForm: FormGroup; counterName: any; RunningHours: any;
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
    private fb: FormBuilder, private route: ActivatedRoute, private shipmasterService: ShipmasterService, private ngxUiLoaderService: NgxUiLoaderService) { }
  ngOnDestroy() {
    $('#counterUpdate').removeClass('active');
  }

  ngOnInit(): void {
    $('#counterUpdate').addClass('active');

    this.CounterId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
    this.VesselGroupId = atob(this.route.snapshot.paramMap.get('vesselGroupId')!);

    this.counterMasterForm = this.fb.group({
      counterId: [0],
      vesselId: [this.VesselId],
      counterName: ['', [Validators.required]],
      counterCode: ['', [Validators.required]],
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
      counterId: [this.CounterId],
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
      counterId: ['']
    });
    this.UpdateComponentData(this.CounterId);
    this.loadCounters(this.CounterId);
    this.loadComponentList(this.VesselId);
   // this.loadComponentJobLink();
    this.getVesselDetails();

  }
  get cufm() { return this.counterUpdateForm.controls };
  get fm() { return this.counterMasterForm.controls };
  get sfm() { return this.searchForm.controls };

  UpdateComponentData(id) {
    this.shipmasterService.getCounterDetails(id)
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
    this.cufm.counterId.setValue(this.CounterId);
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
          this.loadCounters(this.CounterId);
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.closeModal();
          this.loadCounters(this.CounterId);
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
    this.shipmasterService.LoadCounters(id)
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
      this.loadCounters(this.CounterId);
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
    this.sfm.counterId.setValue(this.CounterId);
    this.shipmasterService.GetComponentCounterLinkss(this.searchForm.value)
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
    this.sfm.counterId.setValue(this.shipComponentId);
    this.shipmasterService.GetCounterCompJobLinks(this.searchForm.value)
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
            this.loadCounters(this.CounterId);
            this.ngxUiLoaderService.stop();
          });
      }
    })
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

  compareDesc( a, b ) {
    return b.counterUpdateDate - a.counterUpdateDate
  }


compare( a, b ) {
  return a.counterUpdateDate - b.counterUpdateDate
}
  LoadCounterChart(x: any) {       
    this.newdata= x.sort(this.compare);
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color');
    const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
    const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

    this.data = {
        labels: this.newdata.map(x=>moment(new Date(x.counterUpdateDate)).format('DD-MMM-YYYY')),
        datasets: [         
         
            {
                label: 'Cumulative avg',
                data: this.newdata.map(x=>x.cumulativeAverage),
                fill: false,
                borderColor: documentStyle.getPropertyValue('--blue-500'),                   
                tension: 0.4,
                
            },
            {
                label: 'Running avg',
                data: this.newdata.map(x=>x.runningAverage),
                fill: false,
                borderColor: documentStyle.getPropertyValue('--pink-500'),
                tension: 0.4
            }         
        
        ]
    }; 
    this.options = {
        maintainAspectRatio: false,
        aspectRatio: 0.6,
        plugins: {
            legend: {
                labels: {
                 color: textColor
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: textColorSecondary
                },
                grid: {
                    color: surfaceBorder,
                    drawBorder: false
                }
            },
            y: {             
             beginAtZero: true,
                ticks: {
                    color: textColorSecondary,
                     stepSize: 0.7,
                    callback: function(value, index, values) {
                    return value;
         }  
                },
                grid: {
                    color: surfaceBorder,
                    drawBorder: false
                }
            }
        }
    }; 
}
}
