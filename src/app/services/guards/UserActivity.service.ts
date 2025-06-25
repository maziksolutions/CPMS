import { Injectable, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { debounceTime } from 'rxjs/operators';
import { fromEvent, merge, Subscription, timer } from 'rxjs';
import { SwalToastService } from '../swal-toast.service';
import { Keys } from 'src/app/Pages/Shared/localKeys';

@Injectable({
  providedIn: 'root'
})
export class UserActivityService {
  private activityEvents$: Subscription | undefined;
  private inactivityTimer$: Subscription | undefined;
  private readonly timeoutDuration = 30 * 60 * 1000; // 30 minutes

  constructor(private router: Router, private ngZone: NgZone, private swal: SwalToastService) { }

  startMonitoring() {
    const events = [
      fromEvent(window, 'mousemove'),
      fromEvent(window, 'keydown'),
      fromEvent(window, 'click'),
      fromEvent(window, 'scroll'),
      fromEvent(window, 'touchstart')
    ];

    this.ngZone.runOutsideAngular(() => {
      this.activityEvents$ = merge(...events).pipe(debounceTime(500)).subscribe(() => {
        this.resetTimer();
      });
    });

    this.resetTimer(); // Start the timer initially
  }

  stopMonitoring() {
    this.activityEvents$?.unsubscribe();
    this.inactivityTimer$?.unsubscribe();
  }

  private resetTimer(): void {
    this.inactivityTimer$?.unsubscribe();
    this.inactivityTimer$ = timer(this.timeoutDuration).subscribe(() => {
      this.ngZone.run(() => {
        this.logout();
      });
    });
  }

  private logout() {
    localStorage.clear();
    this.stopMonitoring();
    this.swal.infoPopUp('Session expired due to inactivity. Please log in again.');
    this.router.navigate(['/login']);
  }

  public processUrlParams(): void {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('jwtToken');
    const refreshToken = params.get('refreshToken');
    const userId = params.get('userId');
    const userName = params.get('userName');

    if (token && refreshToken) {
      localStorage.setItem(Keys.token, decodeURIComponent(token));
      localStorage.setItem(Keys.refreshtoken, decodeURIComponent(refreshToken));
      localStorage.setItem('userId', userId || '');
      localStorage.setItem('userName', userName || '');
    }
  }

}
