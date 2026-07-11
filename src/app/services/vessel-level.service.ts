import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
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

getSourceCounter(vesselId): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getSourceCounter/${vesselId}`, httpOptions);
}


GetShipComponent(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterShipComponent?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&VesselId=${formData.vesselId}`, httpOptions);
  }
 ArchiveShipComponent(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveShipComponent/`, pmsgroup, httpOptions);
  }
  UnArchiveShipComponent(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveShipComponent/`, pmsgroup, httpOptions);
  }

GetShipComponentById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getShipComponentById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
AddShipComponent(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addShipComponent', formData)
      .pipe(catchError(this.handleError));
  }

  loadautoMachineryComponents(query:string) {  
  return this.httpClient.get<any[]>(`${this.linkurl}searchMachineryComponents/${query}`, httpOptions);
}

 GetComponentLibCode(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getComponentLibCode/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

//#endregion


//#region  Ship Component Job Link

  GetComponentJobLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}shipComponentJobLinks?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ShipComponentId=${formData.shipComponentId}`, httpOptions);
  }

ArchiveComponentJobLink(pmsgroup: any): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveShipComponentJobLink/`, pmsgroup, httpOptions);
  }
  UnArchiveComponentJobLink(pmsgroup: any): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveComponentJobLink/`, pmsgroup, httpOptions);
  }

GetComponentJobLinkById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getShipComponentJobLinkById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

AddComponentJobLink(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addShipComponentJobLink', formData)
      .pipe(catchError(this.handleError));
  }

//#endregion


//#region  Ship Component Spare Link

 GetComponentSpareLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}shipComponentSpareLinks?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ShipComponentId=${formData.shipComponentId}`, httpOptions);
  }

ArchiveComponentSpareLink(pmsgroup: any): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveShipComponentSpareLink/`, pmsgroup, httpOptions);
  }
  UnArchiveComponentSpareLink(pmsgroup: any): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveComponentSpareLink/`, pmsgroup, httpOptions);
  }

GetComponentSpareLinkById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getShipComponentSpareLinkById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

AddComponentSpareLink(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addShipComponentSpareLink', formData)
      .pipe(catchError(this.handleError));
  }
//#endregion

//#Region counters
  GetCounterUpdateById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getCounterData/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  AddCounterUpdate(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addCounterValue', formData)
      .pipe(catchError(this.handleError));
  }

 LoadCountersBySID(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'loadCountersBySID/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  GetCounterDetails(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getCounterDetails/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }


//get Components i.e. Linked to counter or Sourcse counter
   GetLinkedCounters(formData): Observable<any> {
      return this.httpClient.get<any[]>(`${this.linkurl}getLinkedCounters?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&CounterId=${formData.shipComponentId}`, httpOptions);
    }

 //#endregion 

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
