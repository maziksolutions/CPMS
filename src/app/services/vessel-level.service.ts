import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
    'Cache-Control':  'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
    'Pragma': 'no-cache',
    'Expires': '0',
  })
};

@Injectable({
  providedIn: 'root'
})
export class VesselLevelService {
 baseUrl = environment.apiurl;
 private linkurl = this.baseUrl + 'vesselLevel/';  private linkurl1 = this.baseUrl + 'ImportExcel/';
 constructor(private httpClient: HttpClient) { }

//#region  Ship Component

getShipComponents(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getShipComponents/${status}`, httpOptions);
}
GetShipComponent(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterShipComponent?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
 ArchiveShipComponent(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveShipComponent/`, pmsgroup, httpOptions);
  }
  UnArchiveShipComponent(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveShipComponent/`, pmsgroup, httpOptions);
  }

//#endregion


}
