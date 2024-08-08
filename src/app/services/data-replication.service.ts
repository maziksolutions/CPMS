import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': "application/json",
    'Accept': 'application/json',
    'Cache-Control':  'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
        'Pragma': 'no-cache',
        'Expires': '0',
  })
};
@Injectable({
  providedIn: 'root'
})
export class DataReplicationService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'Replication/';
  constructor(private httpClient: HttpClient) { }

  addemail(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addemail', formData, httpOptions)
    .pipe(catchError(this.handleError));
  }
  getemaildata(): Observable<any> {  
    return this.httpClient.get<any[]>(`${this.linkurl}getemaildata`, httpOptions);
  }
  private handleError(error: HttpErrorResponse) {
    if (error.error instanceof ErrorEvent) {
      console.error('An error occurred:', error.error.message);
    } else {
      console.error(
        `Backend returned code ${error.status}, ` +
        `body was: ${error.error}`);
    }
    return throwError("Some thing went wrong.Please check with administrator.");
  }
}
