import { inject, Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map, shareReplay, tap } from 'rxjs/operators';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { AuthService } from '../Auth/auth.service';

@Injectable({ providedIn: 'root' })
export class TokenRefreshService {

  private refreshInProgress$: Observable<string> | null = null;
  constructor(private authService: AuthService) { }

  refresh(): Observable<string> {
    if (!this.refreshInProgress$) {
      this.refreshInProgress$ = this.authService.refreshToken().pipe(
        map((res: any) => res.token as string),
        tap(token => {
          localStorage.setItem(Keys.token, token);
        }),
        shareReplay(1),
        catchError(err => {
          this.refreshInProgress$ = null;
          return throwError(() => err);
        })
      );
      this.refreshInProgress$
        .subscribe({
          complete: () => setTimeout(() => this.refreshInProgress$ = null, 100),
          error: () => setTimeout(() => this.refreshInProgress$ = null, 100)
        });
    }
    return this.refreshInProgress$;
  }
}