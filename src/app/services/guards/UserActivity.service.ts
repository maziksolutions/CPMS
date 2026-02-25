import { Injectable, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { debounceTime } from 'rxjs/operators';
import { fromEvent, merge, Subscription, timer } from 'rxjs';
import { SwalToastService } from '../swal-toast.service';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { JwtHelperService } from '@auth0/angular-jwt';

@Injectable({
  providedIn: 'root'
})
export class UserActivityService {
  private activityEvents$: Subscription | undefined;
  private inactivityTimer$: Subscription | undefined;
  private readonly timeoutDuration = 30 * 60 * 1000; // 30 minutes

  constructor(
    private router: Router,
    private ngZone: NgZone,
    private swal: SwalToastService,
    private jwtHelper: JwtHelperService
  ) { }

  /** Start monitoring user activity */
  startMonitoring() {
    const events = [
      fromEvent(window, 'mousemove'),
      fromEvent(window, 'keydown'),
      fromEvent(window, 'click'),
      fromEvent(window, 'scroll'),
      fromEvent(window, 'touchstart')
    ];

    this.ngZone.runOutsideAngular(() => {
      this.activityEvents$ = merge(...events)
        .pipe(debounceTime(500))
        .subscribe(() => this.resetTimer());
    });

    this.resetTimer(); // Start the inactivity timer initially
  }

  /** Stop monitoring */
  stopMonitoring() {
    this.activityEvents$?.unsubscribe();
    this.inactivityTimer$?.unsubscribe();
  }

  /** Reset inactivity timer */
  private resetTimer(): void {
    this.inactivityTimer$?.unsubscribe();
    this.inactivityTimer$ = timer(this.timeoutDuration).subscribe(() => {
      this.ngZone.run(() => this.logout());
    });
  }

  /** Logout user safely */
  private logout() {
    localStorage.clear();
    this.stopMonitoring();
    this.swal.infoPopUp('Session expired due to inactivity. Please log in again.');
    this.router.navigate(['/login']);
  }

  /** Process JWT and query params safely */
  public processUrlParams(): void {
    const params = new URLSearchParams(window.location.search);
    const rawToken = params.get('jwtToken');
    const rawRefresh = params.get('refreshToken');
    const userId = params.get('userId') || '';
    const userName = params.get('userName') || '';

    try {
      if (rawToken && rawRefresh) {
        const token = decodeURIComponent(rawToken);
        const refreshToken = decodeURIComponent(rawRefresh);

        // ✅ Validate token structure before saving
        if (token.split('.').length === 3) {
          localStorage.setItem(Keys.token, token);
          localStorage.setItem(Keys.refreshtoken, refreshToken);
          localStorage.setItem(Keys.userId, userId);
          localStorage.setItem(Keys.userName, userName);
        } else {
          console.warn('Invalid JWT detected in query params. Ignoring.');
        }
      }
    } catch (ex) {
      console.error('Error processing JWT from URL params', ex);
    }
  }

  /** Check if current token is valid */
  public isTokenValid(): boolean {
    const token = localStorage.getItem(Keys.token);
    if (!token) return false;
    try {
      return this.jwtHelper.isTokenExpired(token) === false;
    } catch {
      localStorage.clear();
      return false;
    }
  }
}