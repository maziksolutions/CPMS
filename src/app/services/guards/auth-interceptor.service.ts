import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { TokenRefreshService } from "../Auth/token-refresh.service";
import { catchError, Observable, switchMap, throwError } from "rxjs";
import { Keys } from "src/app/Pages/Shared/localKeys";

@Injectable()
export class AuthInterceptorService implements HttpInterceptor {

    private isRefreshing = false;

    constructor(
        private router: Router,
        private tokenRefreshService: TokenRefreshService
    ) { }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

        if (req.url.includes('/auth/refresh')) {
            return next.handle(req);
        }

        const token = localStorage.getItem(Keys.token);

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

    private handle401(req: HttpRequest<any>, next: HttpHandler) {

        return this.tokenRefreshService.refresh().pipe(
            switchMap(newToken => {
                return next.handle(this.addToken(req, newToken));
            }),
            catchError(err => {
                this.logout();
                return throwError(() => err);
            })
        );
    }

    private addToken(req: HttpRequest<any>, token: string): HttpRequest<any> {
        return req.clone({
            setHeaders: { Authorization: `Bearer ${token}` }
        });
    }

    private logout() {
        localStorage.removeItem(Keys.token);
        this.router.navigate(['/login']);
    }
}