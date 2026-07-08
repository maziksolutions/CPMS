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
export class PmsOverviewService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'PmsOverview/';
  constructor(private httpClient: HttpClient) { }


//#region  Counter Master

// GetCounterMasterlist(formData): Observable<any> {
//   var vesselId=environment.location=='Vessel'?environment.vesselId:formData.vesselId;
//   return this.httpClient.get<any[]>(`${this.linkurl}filterCounterMastersss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}`, httpOptions);
// }
GetCounterMasterlist(formData): Observable<any> {  
  var vesselId=environment.location=='Vessel'?environment.vesselId:formData.vesselId;
  return this.httpClient.get<any[]>(`${this.linkurl}filterCounterMastersss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword.replace('#','%23')}&Excel=${formData.excel}&VesselId=${vesselId}&FleetId=${formData.fleetId}&SortOrder=${formData.sortOrder}&SortField=${formData.sortField}`, httpOptions);
}
//#endregion


//#region  Counter Master
GetCounterDetail(formData): Observable<any> {  
  var vesselId=environment.location=='Vessel'?environment.vesselId:formData.vesselId;
  return this.httpClient.get<any[]>(`${this.linkurl}getCounterDetail?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword.replace('#','%23')}&Excel=${formData.excel}&VesselId=${vesselId}&FleetId=${formData.fleetId}&SortOrder=${formData.sortOrder}&SortField=${formData.sortField}`, httpOptions);
}


}
