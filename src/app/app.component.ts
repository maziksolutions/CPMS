import { Component, OnInit } from '@angular/core';
import { NavigationEnd, RouteConfigLoadEnd, RouteConfigLoadStart, Router } from '@angular/router';
import { LoaderService } from './services/Loader.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {

  title = 'PMSPrime'; isLoading: boolean = false;

  constructor(private router: Router, private loaderService: LoaderService) {
    this.router.events.subscribe((event: any): void => {
      if (event instanceof RouteConfigLoadStart) {
        this.isLoading = true;
      } else if (event instanceof RouteConfigLoadEnd) {
        this.isLoading = false;
      }
    });
    this.loaderService.isLoading.subscribe((value) => {
      this.isLoading = value;
    });
  }

  ngOnInit(): void {

  }

  ngAfterViewInit(): void {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        setTimeout(() => {
          this.toggleHeaderVisibility();
        }, 0);
      }
    });

    setTimeout(() => {
      this.toggleHeaderVisibility();
    }, 0);
  }

  toggleHeaderVisibility(): void {
    const currentUrl = window.location.href;
    const shouldHide = [
      'addDefectManagement', 'addCounterUpdate', 'jobCompletion', 'certificateDetail', 'addSpareAssemblys',
      'RequisitionsNew', 'MaterialReceiptNew', 'addShipPms', 'addCounterMaster', 'addMaintenanceMaster', 'addShipMaintenanceProcedure',
      'CreateDispatch', 'addShipSpareParts', 'addShipMaintenanceReference', 'vesselMaterial',
    ].some(path => currentUrl.includes(path));

    const elements = [
      document.getElementById('headerFleet'),
      document.getElementById('headerVessel'),
      document.getElementById('btnRefresh'),
      document.getElementById('headerLineId')
    ];

    elements.forEach(el => {
      if (el) {
        el.style.display = shouldHide ? 'none' : 'block';
      }
    });
  }
}


