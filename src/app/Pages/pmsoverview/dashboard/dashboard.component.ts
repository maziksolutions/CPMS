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
declare let Swal, $: any;
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  providers: [DialogService] 
})
export class DashboardComponent implements OnInit{
  VesselId:any;
  
  data: any;
  options: any;
    datasource: any;
    monthlyData: any;
    monthlyoptions: any;
    searchForm: FormGroup; 
    dropdownVesselSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
    selectVessel: string[] = [];
    selectedVessel: string[] = [];
    vesselss: any;
  vesselName: any;



  constructor(
    private vesselManagementService: VesselManagementService,private route: ActivatedRoute,private shipmasterService: ShipmasterService,private fb: FormBuilder, private exportExcelService: ExportExcelService,) { }

  ngOnInit(): void {
    this.searchForm = this.fb.group({       
        vesselIds: [''],
        vesselId: [''],
        fleetId: [''],
        from: [''],
        to: ['']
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
    
      this.loadVessels();
    this.VesselId = localStorage.getItem('searchVessel');
    this.SearchData();

  }



  get sfm() { return this.searchForm.controls };
ngAfterViewInit()
{
  $('#to').val(moment(new Date()).format('YYYY-MM'));
  $('#from').val(moment(new Date()).add(-365, 'd').format('YYYY-MM'));
  this.searchForm.controls.vesselId.setValue('0');
}

SearchData()
{   
    
    if(localStorage.getItem('searchVessel'))
    {
     this.sfm.vesselId.setValue(localStorage.getItem('searchVessel'));
     this.vesselName= '';
    }    
    
    if(this.selectVessel.length>0)
    {
       this.sfm.vesselIds.setValue(this.selectVessel.join(','));
    }
    else
    { 
        this.sfm.vesselIds.setValue(localStorage.getItem('vesselList'));
    }    
    if(this.searchForm.controls.to.value=='' || this.searchForm.controls.to.value==undefined)
    {
      this.searchForm.controls.to.setValue(moment(new Date()).format('YYYY-MM')); 
  
    }
    if(this.searchForm.controls.from.value=='' || this.searchForm.controls.from.value==undefined)
      {
        this.searchForm.controls.from.setValue(moment(new Date()).add(-365, 'd').format('YYYY-MM'));
      }
    this.shipmasterService.KPIChartData( JSON.stringify(this.searchForm.value))
  .subscribe(response => {
    this.datasource=response.data;
this.LoadKPITrend(response.data);
this.LoadMonthlyTrend(response.data);

});
}
//#region  Vessle Multi-Select-Dropdown
onvesselSelect(event: any) {
    let isSelect = event.vesselId;
    if (isSelect) {
      this.selectVessel.push(event.vesselId);
    }
  }
  onVesselSelectAll(event: any) {
    if (event)
      this.selectVessel = event.map((x: { vesselId: any; }) => x.vesselId);
  }
  onVesselDeSelect(event: any) {
    let rindex = this.selectVessel.findIndex(vesselId => vesselId == event.vesselId);
    if (rindex != -1) {
      this.selectVessel.splice(rindex, 1)
    }
  }
  onVesselDeSelectAll(event: any) {
    this.selectVessel.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  
 
  //#endregion

  loadVessels() {
    var vesselList=localStorage.getItem('vesselList')?.split(',');
    this.vesselManagementService.getVessels(0)
      .subscribe((response) => {
        if (response.status) {         
          this.vesselss= response.data.filter(
            function(e) {
              return this.indexOf(e) <0;
            },
            vesselList
        );
        } else {
          this.vesselss = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  LoadKPITrend(data: any) {       
       
       const documentStyle = getComputedStyle(document.documentElement);
       const textColor = documentStyle.getPropertyValue('--text-color');
       const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
       const surfaceBorder = documentStyle.getPropertyValue('--surface-border');
     if(this.VesselId>0 || this.searchForm.controls.vesselId.value<=0)
     {
      this.data = {
        labels: data.map(x=>(x.year+'-'+x.month)),
        datasets: [         
         
            {
                label: 'All equipments (%)',
                data: data.map(x=>x.yearlyRatio),
                fill: false,
                borderColor: documentStyle.getPropertyValue('--blue-500'),                   
                tension: 0.4,
                
            },
            {
                label: 'Critical equipments (%)',
                data: data.map(x=>x.critYearlyRatio),
                fill: false,
                borderColor: documentStyle.getPropertyValue('--pink-500'),
                tension: 0.4
            },            

            {
             label: 'Max. TMSA KPI level 1 (%)',
             data: data.map(x=>x.tmsa),
             fill: false,
             borderColor: documentStyle.getPropertyValue('--black-500'),
             tension: 0.4
           },
           {
          label: 'Company Max. TMSA KPI level (%)',
          data: data.map(x=>x.companyTMSA),
          fill: false,
          borderColor: documentStyle.getPropertyValue('--green-500'),
          tension: 0.4
            }
        ]
    };
     }
     else if(this.searchForm.controls.vesselId.value>0)
     {
       this.data = {
           labels: data.map(x=>(x.year+'-'+x.month)),
           datasets: [         
            
               {
                   label: 'All equipments (%)',
                   data: data.map(x=>x.yearlyRatio),
                   fill: false,
                   borderColor: documentStyle.getPropertyValue('--blue-500'),                   
                   tension: 0.4,
                   
               },
               {
                   label: 'Critical equipments (%)',
                   data: data.map(x=>x.critYearlyRatio),
                   fill: false,
                   borderColor: documentStyle.getPropertyValue('--pink-500'),
                   tension: 0.4
               },
               {
                label: 'All equipments(vessel) (%)',
                data: data.map(x=>x.vesselYearlyRatio),
                fill: false,
                borderColor: documentStyle.getPropertyValue('--yellow-500'),                   
                tension: 0.4
            },
            {
                label: 'Critical equipments(vessel) (%)',
                data: data.map(x=>x.vesselCritYearlyRatio),
                fill: false,
                borderColor: documentStyle.getPropertyValue('--red-500'),
                tension: 0.4
            },

               {
                label: 'Max. TMSA KPI level 1 (%)',
                data: data.map(x=>x.tmsa),
                fill: false,
                borderColor: documentStyle.getPropertyValue('--black-500'),
                tension: 0.4
              },
            {
             label: 'Company Max. TMSA KPI level (%)',
             data: data.map(x=>x.companyTMSA),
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
                       return value + " %";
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
  LoadMonthlyTrend(data:any) {  
       const documentStyle = getComputedStyle(document.documentElement);
       const textColor = documentStyle.getPropertyValue('--text-color');
       const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
       const surfaceBorder = documentStyle.getPropertyValue('--surface-border');
       if(this.VesselId>0 || this.searchForm.controls.vesselId.value<=0)
        {
       this.monthlyData = {
           labels: data.map(x=>(x.year+'-'+x.month)),
           datasets: [
               {
                   label: 'All equipments (%)',
                   data: data.map(x=>x.monthlyRatio),
                   fill: false,
                   borderColor: documentStyle.getPropertyValue('--blue-500'),                   
                   tension: 0.4
               },
               {
                   label: 'Critical equipments (%)',
                   data: data.map(x=>x.critMonthlyRatio),
                   fill: false,
                   borderColor: documentStyle.getPropertyValue('--pink-500'),
                   tension: 0.4
               },
               
               {
                label: 'Max TMSA KPI level 1 (%)',
                data: data.map(x=>x.tmsa),
                fill: false,
                borderColor: documentStyle.getPropertyValue('--red-500'),
                tension: 0.4
            },
            {
             label: 'Company Max TMSA KPI level (%)',
             data: data.map(x=>x.companyTMSA),
             fill: false,
             borderColor: documentStyle.getPropertyValue('--green-500'),
             tension: 0.4
         }
           ]
       };
      }
      else if(this.searchForm.controls.vesselId.value>0)
        {
          this.monthlyData = {
            labels: data.map(x=>(x.year+'-'+x.month)),
            datasets: [
                {
                    label: 'All equipments (%)',
                    data: data.map(x=>x.monthlyRatio),
                    fill: false,
                    borderColor: documentStyle.getPropertyValue('--blue-500'),                   
                    tension: 0.4
                },
                {
                    label: 'Critical equipments (%)',
                    data: data.map(x=>x.critMonthlyRatio),
                    fill: false,
                    borderColor: documentStyle.getPropertyValue('--pink-500'),
                    tension: 0.4
                },
                {
                 label: 'All equipments(vessel) (%)',
                 data: data.map(x=>x.vesselMonthlyRatio),
                 fill: false,
                 borderColor: documentStyle.getPropertyValue('--blue-500'),                   
                 tension: 0.4
             },
             {
                 label: 'Critical equipments(vessel) (%)',
                 data: data.map(x=>x.vesselCritMonthlyRatio),
                 fill: false,
                 borderColor: documentStyle.getPropertyValue('--pink-500'),
                 tension: 0.4
             },
 
                {
                 label: 'Max TMSA KPI level 1 (%)',
                 data: data.map(x=>x.tmsa),
                 fill: false,
                 borderColor: documentStyle.getPropertyValue('--red-500'),
                 tension: 0.4
             },
             {
              label: 'Company Max TMSA KPI level (%)',
              data: data.map(x=>x.companyTMSA),
              fill: false,
              borderColor: documentStyle.getPropertyValue('--green-500'),
              tension: 0.4
          }
            ]
        };
        }
       this.monthlyoptions = {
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
                       return value + " %";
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
  resetSearch()
  {
    this.searchForm.reset(); 
    $('#to').val(moment(new Date()).format('YYYY-MM'));
    $('#from').val(moment(new Date()).add(-365, 'd').format('YYYY-MM'));
    this.searchForm.controls.vesselId.setValue('0');
    this.selectedVessel=[];
   
  }

  exportExcel(): void {
    var data=this.datasource;
    // data = data.map(item => ({
    //   VesselName: item.vesselName, DefectNumber: this.rights.showHiddenDefect == true ? item.defectNumber : item.externalCode, Description: item.defectDescription,
    //   ShipComponent: item.shipComponentName, Category: item.categoryName, DefectType: item.defectType,
    //   DefectSeverity: item.defectSeverity, IdentifiedDate: moment(new Date(item.identifiedDate)).format("DD-MMM-YYYY"), TargetDate: moment(new Date(item.targetDate)).format("DD-MMM-YYYY"),
    //   RectifiedDate: moment(new Date(item.rectifiedDate)).format("DD-MMM-YYYY"), JobAssignedOn: item.jobAssignedType, JobAssignedTo: item.roleName, ShoreAssistenceRequired: item.shoreAssistenceRequired, Status: item.defectStatus,


    // }))
    data.forEach((item) => {
      delete item.id, delete item.isDeleted, delete item.vesselId
    })
    this.exportExcelService.exportAsExcelFile(data, 'KPI Trend', 'KPI Trend');
   
  }
}
