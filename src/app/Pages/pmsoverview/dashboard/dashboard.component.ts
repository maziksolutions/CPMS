import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { AppModule } from 'src/app/app.module';
import { ShipmasterService } from 'src/app/services/shipmaster.service';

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
 


  constructor(private route: ActivatedRoute,private shipmasterService: ShipmasterService,) { }

  ngOnInit(): void {
    
    //this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
if(localStorage.getItem('searchVessel')){
this.VesselId=localStorage.getItem('searchVessel');
    this.LoadKPITrend(this.VesselId);
  }else{
    this.LoadKPITrend(158);
  }  
  }


  LoadKPITrend(id: number) {    
    this.shipmasterService.KPIChart(id)
      .subscribe((response) => {

        this.datasource=response.data;
       const documentStyle = getComputedStyle(document.documentElement);
       const textColor = documentStyle.getPropertyValue('--text-color');
       const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
       const surfaceBorder = documentStyle.getPropertyValue('--surface-border');
     
       this.data = {
           labels: response.data.map(x=>(x.year+'-'+x.month)),
           datasets: [
               {
                   label: 'All equipments (%)',
                   data: response.data.map(x=>x.yearlyRatio),
                   fill: false,
                   borderColor: documentStyle.getPropertyValue('--blue-500'),                   
                   tension: 0.4
               },
               {
                   label: 'Critical equipments (%)',
                   data: response.data.map(x=>x.critYearlyRatio),
                   fill: false,
                   borderColor: documentStyle.getPropertyValue('--pink-500'),
                   tension: 0.4
               },
               {
                label: 'Maximum TMSA KPI level 1 (%)',
                data: response.data.map(x=>x.tmsa),
                fill: false,
                borderColor: documentStyle.getPropertyValue('--red-500'),
                tension: 0.4
            },
            {
             label: 'Company Maximum TMSA KPI level (%)',
             data: response.data.map(x=>x.companyTMSA),
             fill: false,
             borderColor: documentStyle.getPropertyValue('--green-500'),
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
   




 });
  }
  
}
