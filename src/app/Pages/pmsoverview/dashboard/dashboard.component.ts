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
       const documentStyle = getComputedStyle(document.documentElement);
       const textColor = documentStyle.getPropertyValue('--text-color');
       const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
       const surfaceBorder = documentStyle.getPropertyValue('--surface-border');
     
       this.data = {
           labels: response.data.map(x=>x.month),
           datasets: [
               {
                   label: 'Monthly Ratio',
                   data: response.data.map(x=>x.monthlyRatio),
                   fill: false,
                   borderColor: documentStyle.getPropertyValue('--blue-500'),
                   tension: 0.4
               },
               {
                   label: 'yearly Ratio',
                   data: response.data.map(x=>x.yearlyRatio),
                   fill: false,
                   borderColor: documentStyle.getPropertyValue('--pink-500'),
                   tension: 0.4
               },
               {
                label: 'Critial Monthly Ratio',
                data: response.data.map(x=>x.critMonthlyRatio),
                fill: false,
                borderColor: documentStyle.getPropertyValue('--pink-500'),
                tension: 0.4
            },
            {
             label: 'Critical Yearly Ratio',
             data: response.data.map(x=>x.critYearlyRatio),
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
                   ticks: {
                       color: textColorSecondary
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
