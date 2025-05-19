import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LoaderService } from './Loader.service';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LoaderInterceptorService implements HttpInterceptor {
  private requests: HttpRequest<any>[] = [];
  constructor(private loaderService: LoaderService, public router: Router) { }

  removeRequest(req: HttpRequest<any>) {
    const i = this.requests.indexOf(req);
    if (i >= 0) {
      this.requests.splice(i, 1);
    }
    this.loaderService.setLoadingStatus(this.requests.length > 0);   
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {    
    const skipLoader = req.headers.get('X-Skip-Loader')
    const shouldShowLoader = skipLoader || skipLoader === 'false';
    if (shouldShowLoader) {      
      this.requests.push(req);
      this.loaderService.setLoadingStatus(true);
    }
    return next.handle(req).pipe(
      tap({
        next: event => {          
          if (event instanceof HttpResponse && shouldShowLoader) {
            this.removeRequest(req);
          }
        },
        error: error => {
          console.error('Network error:', error);
          if (shouldShowLoader) this.removeRequest(req);
        }
      }),
      catchError((error: HttpErrorResponse) => {        
        if (shouldShowLoader) this.removeRequest(req);
        return throwError(() => error);
      }),
      finalize(() => {        
        if (shouldShowLoader) this.removeRequest(req);
      })
    );
  }
}
