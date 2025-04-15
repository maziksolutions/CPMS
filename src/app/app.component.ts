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
        if(currentUrl.includes('addDefectManagement') || currentUrl.includes('addDefectManagement') )
        {
          isHidden=true;
        }
        const fleet = document.getElementById('headerFleet');
        const vessel = document.getElementById('headerVessel');
        
        if(isHidden==true)
        {
          if(fleet!=null)
            fleet.style.display = "none";
          if(vessel!=null)
            vessel.style.display = "none";
        }
        else
        {
          if(fleet!=null)
            fleet.style.display = "block";
          if(vessel!=null)
            vessel.style.display = "block";
        }
        
        
      }
    });
  }
}


