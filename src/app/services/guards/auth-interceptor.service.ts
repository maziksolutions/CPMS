import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { TokenRefreshService } from '../Auth/token-refresh.service';


@Injectable()
export class AuthInterceptorService implements HttpInterceptor {

    private logoutTriggered = false;

    constructor(
        private router: Router,
        private jwtHelper: JwtHelperService,
        private tokenRefreshService: TokenRefreshService
    ) { }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

        if (req.url.includes('/auth/refresh')) {
            return next.handle(req);
        }

        const token = localStorage.getItem(Keys.token);


        if (token && this.isTokenExpiringSoon(token)) {
            return this.refreshAndRetry(req, next);
        }


        if (token) {
            req = this.addToken(req, token);
        }

        return next.handle(req).pipe(
            catchError(err => {

                if (err.status === 401) {
                    return this.refreshAndRetry(req, next);
                }
                return throwError(() => err);
            })
        );
    }



    private refreshAndRetry(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return this.tokenRefreshService.refresh().pipe(
            switchMap(token => next.handle(this.addToken(req, token))),
            catchError(err => {
                if (err.status === 401 || err.status === 403) {
                    this.logout();
                }
                return throwError(() => err);
            })
        );
    }

    private addToken(req: HttpRequest<any>, token: string): HttpRequest<any> {
        return req.clone({
            setHeaders: { Authorization: `Bearer ${token}` }
        });
    }

    private logout(): void {
        if (this.logoutTriggered) return;
        this.logoutTriggered = true;
        localStorage.removeItem(Keys.token);
        this.router.navigate(['/login']);
    }

    private isTokenExpiringSoon(token: string): boolean {
        const exp = this.jwtHelper.getTokenExpirationDate(token);
        if (!exp) return true;
        const diffSeconds = (exp.getTime() - Date.now()) / 1000;
        return diffSeconds < 10;
    }
}