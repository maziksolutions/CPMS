import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RouteService {
  private currentRouteSubject = new BehaviorSubject<string>('');

  constructor(private route: Router) {
    this.route.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.currentRouteSubject.next(event.url);
      }
    });
  }

  getCurrentRoute() {
    return this.currentRouteSubject.asObservable();
  }

  private vesselSubject = new BehaviorSubject<any>(
  localStorage.getItem('searchVessel')
)

setVessel(vesselId: any) {
  localStorage.setItem('searchVessel', vesselId);
  this.vesselSubject.next(vesselId);
}

getVessel() {
  return this.vesselSubject.asObservable();
}

  getRedirectUrl(module: 'purchase' | 'accounts' | 'qhs' | 'technical'): string {
    const token = localStorage.getItem('jwtToken') || '';
    const userId = localStorage.getItem('userId') || '';
    const userName = localStorage.getItem('userName') || '';
    const refreshToken = localStorage.getItem('refreshToken') || '';

    let baseUrl = '';

    switch (module) {
      case 'purchase':
        baseUrl = 'http://localhost:4300/auth-redirect';
        break;
      case 'accounts':
        baseUrl = 'https://qaaccounts.maziksolutions.com/login';
        break;
      case 'qhs':
        baseUrl = 'https://stgqhse.maziksolutions.com/login';
        break;
      case 'technical':
        baseUrl = 'http://livetechnical.maziksolutions.com/login';
        break;
    }

    return `${baseUrl}?jwtToken=${encodeURIComponent(token)}&userId=${userId}&userName=${encodeURIComponent(userName)}
        &refreshToken=${encodeURIComponent(refreshToken)}`;
  }
}
