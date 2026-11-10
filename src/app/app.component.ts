import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd, RouteConfigLoadStart, RouteConfigLoadEnd, ActivatedRoute } from '@angular/router';
import { LoaderService } from './services/Loader.service';
import { UserActivityService } from './services/guards/UserActivity.service';
import { TokenMonitorService } from './services/guards/token-monitor.service';
import { Keys } from './Pages/Shared/localKeys';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'PMSPrime';
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private loaderService: LoaderService,
    private route: ActivatedRoute,
    private userActivityService: UserActivityService,
    private tokenMonitor: TokenMonitorService
  ) {
    // Loader on route load
    this.router.events.subscribe((event: any) => {
      if (event instanceof RouteConfigLoadStart) this.isLoading = true;
      if (event instanceof RouteConfigLoadEnd) this.isLoading = false;
    });

    this.loaderService.isLoading.subscribe(value => (this.isLoading = value));
  }

  ngOnInit(): void {
    // Start monitoring token expiry immediately
    //this.tokenMonitor.startMonitoring();

    // Handle PMS redirect params if any
    this.route.queryParams.subscribe(params => {
      const token = params['jwtToken'];
      const userId = params['userId'];
      const userName = params['userName'];
      const refreshToken = params['refreshToken'];

      if (token && userId && refreshToken) {
        localStorage.clear();
        localStorage.setItem(Keys.token, token);
        localStorage.setItem(Keys.userId, userId);
        localStorage.setItem(Keys.userName, userName);
        localStorage.setItem(Keys.refreshtoken, refreshToken);
      }
    });

    this.userActivityService.processUrlParams();
    this.userActivityService.startMonitoring();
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
      'RequisitionsNew', 'MaterialReceiptNew', 'addShipPms', 'addCounterMaster', 'addMaintenanceMaster',
      'addShipMaintenanceProcedure',
      'CreateDispatch', 'addShipSpareParts', 'addShipMaintenanceReference', 'vesselMaterial', '/master/', '/PMSmaster/', '/pmsHierarchy/','/library/','/machinery/'
    ].some(path => currentUrl.includes(path));

  //   const elements = [
  //     document.getElementById('headerFleet'),
  //     document.getElementById('headerVessel'),
  //     document.getElementById('btnRefresh'),
  //     document.getElementById('headerLineId')
  //   ];

  //   elements.forEach(el => {
  //     if (el) {
  //       el.style.display = shouldHide ? 'none' : 'block';
  //     }
  //   });
  // }
  const elements = [
    'headerCompany',
    'headerFleet',
    'headerVessel',
    'btnRefresh'
  ];

  elements.forEach(id => {
    const el = document.getElementById(id);

    if (el) {
      el.style.display = shouldHide ? 'none' : '';
    }
  });
}
}




