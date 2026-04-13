import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, catchError, filter, of, switchMap, take, throwError } from 'rxjs';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { AuthService } from '../Auth/auth.service';
import { JwtHelperService } from '@auth0/angular-jwt';

@Injectable({
    providedIn: 'root'
})
export class AuthInterceptorService implements HttpInterceptor {

    private isRefreshing = false;
    private subject: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);
    private logoutTriggered = false;

    constructor(
        private router: Router,
        private authService: AuthService,
        private jwtHelper: JwtHelperService
    ) { }

    intercept(req: HttpRequest<any>, next: HttpHandler) {
        const token = localStorage.getItem(Keys.token);
        if (req.url.includes('/auth/refresh')) {
            return next.handle(req);
        }
        if (token && this.isTokenExpiringSoon(token)) {
            return this.handle401(req, next);
        }
        if (token) {
            req = this.addToken(req, token);
        }
        return next.handle(req).pipe(
            catchError(err => {
                if (err.status === 401) {
                    return this.handle401(req, next);
                }
                return throwError(() => err);
            })
        );
    }

    private addToken(req: HttpRequest<any>, token: string) {
        return req.clone({
            setHeaders: { Authorization: `Bearer ${token}` }
        });
    }

    private handle401(req: HttpRequest<any>, next: HttpHandler) {
        if (this.isRefreshing) {
            return this.subject.pipe(
                filter(token => token != null),
                take(1),
                switchMap(token =>
                    next.handle(this.addToken(req, token!))
                )
            );
        }
        this.isRefreshing = true;
        this.subject.next(null);
        return this.authService.refreshToken().pipe(
            switchMap((res: any) => {
                this.isRefreshing = false;
                localStorage.setItem(Keys.token, res.token);
                this.subject.next(res.token);
                return next.handle(
                    this.addToken(req, res.token)
                );
            }),
            catchError((err) => {
                this.isRefreshing = false;
                if (err.status === 401 || err.status === 403) {
                    this.logout();
                }
                return throwError(() => err);
            })
        );
    }

    private logout() {

        if (this.logoutTriggered) return;
        this.logoutTriggered = true;
        localStorage.removeItem(Keys.token);
        localStorage.removeItem(Keys.refreshtoken);
        this.router.navigate(['/login']);
    }

    private isTokenExpiringSoon(token: string): boolean {
        const exp = this.jwtHelper.getTokenExpirationDate(token);
        if (!exp) return true;
        const now = new Date();
        const diff = (exp.getTime() - now.getTime()) / 1000;
        return diff < 60;
    }
}
