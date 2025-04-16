import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  
  title = 'PMSPrime';


  constructor(private router: Router) {}

  ngOnInit(): void {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        // Call JS function from index.html on every route change
        let isHidden=false;
        let currentUrl= window.location.href;
        if(currentUrl.includes('addDefectManagement') || currentUrl.includes('addCounterUpdate')  || currentUrl.includes('addCounterUpdate') || currentUrl.includes('jobCompletion') || currentUrl.includes('certificateDetail') || currentUrl.includes('addSpareAssemblys') || currentUrl.includes('addShipPms')|| currentUrl.includes('addCounterMaster')|| currentUrl.includes('addMaintenanceMaster')|| currentUrl.includes('addShipSpareParts') || currentUrl.includes('addShipMaintenanceProcedure') || currentUrl.includes('addShipMaintenanceReference'))
        {
          isHidden=true;
        }
        const fleet = document.getElementById('headerFleet');
        const vessel = document.getElementById('headerVessel');
        const btnRefresh = document.getElementById('btnRefresh');
        
        if(isHidden==true)
        {
          if(fleet!=null)
            fleet.style.display = "none";
          if(vessel!=null)
            vessel.style.display = "none";
          if(btnRefresh!=null)
            btnRefresh.style.display = "none";
            
        }
        else
        {
          if(fleet!=null)
            fleet.style.display = "block";
          if(vessel!=null)
            vessel.style.display = "block";
          if(btnRefresh!=null)
            btnRefresh.style.display = "block";
        }
        
        
      }
    });
  }
}


