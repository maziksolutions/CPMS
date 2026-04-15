import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConfigServiceService } from '../config-service.service';

@Injectable()
export class ApiBaseUrlInterceptor implements HttpInterceptor {

  constructor(private configService: ConfigServiceService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Skip external APIs
    if (req.url.startsWith('http')) {
      return next.handle(req);
    }
    //Safety check (very important)
    const apiUrl = this.configService.apiUrl;
    if (!apiUrl) {
     // console.error('API URL not loaded yet!');
      return next.handle(req);
    }
    //Build full URL
    const apiReq = req.clone({
      url: `${apiUrl}${req.url}`
    });
    //console.log('API CALL:', req.url, '→', apiReq.url);
    return next.handle(apiReq);
  }
}