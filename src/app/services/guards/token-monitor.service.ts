import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Keys } from 'src/app/Pages/Shared/localKeys';

@Injectable({
  providedIn: 'root'
})
export class TokenMonitorService {

  private intervalId: any;

  constructor(private router: Router, private jwtHelper: JwtHelperService) { }

  startMonitoring() {
    this.intervalId = setInterval(() => {
      try {
        const token = localStorage.getItem(Keys.token);

        // ✅ Only check expiry if token exists and is valid JWT format
        const isInvalidToken = !token || token.split('.').length !== 3;

        if (isInvalidToken || this.jwtHelper.isTokenExpired(token)) {
          console.warn('Token expired or invalid. Logging out.');

          localStorage.clear();
          clearInterval(this.intervalId);

          // Redirect safely
          this.router.navigate(['/login']).then(() => {
            console.log('Redirected to login');
          });
        }
      } catch (err) {
        console.error('Token monitor error', err);
        localStorage.clear();
        clearInterval(this.intervalId);
        this.router.navigate(['/login']);
      }
    }, 1000); // check every second
  }

  stopMonitoring() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}