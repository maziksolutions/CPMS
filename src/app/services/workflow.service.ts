import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json'
  })
};

@Injectable({
  providedIn: 'root'
})
export class WorkflowService {

  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'WFEvent/';
  constructor(private httpClient: HttpClient) { }

  //#region WFEvent

  getWFEvent(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterWFEvent/${status}`, httpOptions);
  }
  getWFEventById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getWFEventId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getEventByCompanyByPaginator(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getEventByCompanyByPaginator?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&CompanyId=${formData.companyId}`, httpOptions);
  }

  getEventByCompany(status, companyId): Observable<any> {

    return this.httpClient.get<any[]>(`${this.linkurl}getEventByCompany/${status}/${companyId}`, httpOptions);
  }

  addWFEvent(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addWFEvent', formData)
      .pipe(catchError(this.handleError));
  }
  archiveWFEvent(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveWFEvent/`, jobType, httpOptions);
  }

  UnarchiveWFEvent(WFEvent: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveWFEvent/`, WFEvent, httpOptions);
  }

  deleteWFEvent(WFEvent: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}deleteWFEvent/`, WFEvent, httpOptions);
  }
  //#endregion

  //#region WFGroup

  getWFGroup(status): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterWFGroup/${status}`, { headers: updatedHeaders });
  }
  getWFGroupById(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getWFGroupId/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }
  getGroupByCompany(status, companyId): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getGroupByCompany/${status}/${companyId}`, { headers: updatedHeaders });
  }


  getGroupByCompanyByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getGroupByCompanyByPaginator?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&CompanyId=${formData.companyId}`, { headers: updatedHeaders });
  }




  addWFGroup(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addWFGroup', formData)
      .pipe(catchError(this.handleError));
  }
  // archiveWFGroup(jobType: any[]): Observable<string> {
  //   return this.httpClient.post<string>(`${this.linkurl}archiveWFGroup/`, jobType, httpOptions);
  // }


  UnarchiveWFGroup(WFGroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveWFGroup/`, WFGroup, httpOptions);
  }

  deleteWFGroup(WFGroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}deleteWFGroup/`, WFGroup, httpOptions);
  }


  //#endregion

  //#region EventGroupLinking

  getEventLinkByCompany(groupId, companyId): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filtertEGL/${groupId}/${companyId}`, { headers: updatedHeaders });
  }
  getEventLink(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterEventLink/${status}`, httpOptions);
  }
  getAllEventLink(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}allfilterEventLink/${status}`, httpOptions);
  }
  getEventLinkById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getEventLinkId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  addEventLink(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addEventLink', formData)
      .pipe(catchError(this.handleError));
  }
  archiveEventLink(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveEventLink/`, jobType, httpOptions);
  }

  //#endregion


  //#region WorkFlow

  getWorkFlow(status): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterWorkFlow/${status}`, { headers: updatedHeaders });
  }
  getWorkFlowById(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getWorkFlowId/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }
  addWorkFlow(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addWorkFlow', formData)
      .pipe(catchError(this.handleError));
  }
  archiveWorkFlow(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveWorkFlow/`, jobType, httpOptions);
  }

  //#endregion

  //#region WorkQueueState

  getWorkQueueState(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterWorkQueueState/${id}`, { headers: updatedHeaders });
  }
  getWorkQueueStatefull(status): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}WorkQueueState/${status}`, { headers: updatedHeaders });
  }
  getWorkQueueStateId(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getWorkQueueStateId/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }
  addWorkQueueState(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addWorkQueueState', formData)
      .pipe(catchError(this.handleError));
  }
  archiveWorkQueueState(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveWorkQueueState/`, jobType, httpOptions);
  }

  //#endregion

  //#region WorkQueueState
  getSelectedWorkQueueStateRole(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterSelectedWorkQueueStateRole/${id}`, { headers: updatedHeaders });
  }
  getWorkQueueStateRole(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterWorkQueueStateRole/${id}`, { headers: updatedHeaders });
  }
  FullWorkQueueStateRole(status): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}fullWorkQueueStateRole/${status}`, { headers: updatedHeaders });
  }

  getWorkQSRId(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getWorkQueueStateRoleId/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }
  addWorkQueueStateRole(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addWorkQueueStateRole', formData)
      .pipe(catchError(this.handleError));
  }
  archiveWorkQSR(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveWorkQueueStateRole/`, jobType, httpOptions);
  }

  multiAddUserRole(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}multiAddUserRole/`, jobType, httpOptions);
  }

  //#endregion

  //#region WorkQueueTransition

  getWorkQueueTransition(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterWorkQueueTransition/${id}`, { headers: updatedHeaders });
  }

  getWorkQueueTransitionId(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getWorkQueueTransitionId/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }
  addWorkQueueTransition(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addWorkQueueTransition', formData)
      .pipe(catchError(this.handleError));
  }
  archiveWorkQueueTransition(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveWorkQueueTransition/`, jobType, httpOptions);
  }

  getWorkQueueTransitionfull(status, tableName?: string): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}WorkQueueTransitions/${status}/${tableName}`, { headers: updatedHeaders });
  }

  //#endregion


  //#region WorkQueueTransitionRole
  GetWorkFlowTranisitions(id: number, url: string, state: string, page: string): Observable<any> {
    const params = new HttpParams()
      .set('Id', id)
      .set('Url', url)
      .set('State', state)
      .set('Page', page);

    return this.httpClient.get<any[]>(`${this.linkurl}GetWorkFlowTranisitions`, { params, headers: httpOptions.headers });
  }  

  getWorkQueueTransitionRole(id, reqId): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterWorkQueueTransitionRole/${id}/${reqId}`, { headers: updatedHeaders });
  }

  getSelectedWorkQueueTransitionRole(id, reqId): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterSelectedWorkQueueTransitionRole/${id}/${reqId}`, { headers: updatedHeaders });
  }

  getWQTransitionUserRole(id, reqId): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}WQTransitionUserRole/${id}/${reqId}`, { headers: updatedHeaders });
  }

  getWQStatus(): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(`${this.linkurl}WQStateStatus`, { headers: updatedHeaders });
  }

  getWTransitionQQRole(id, TotalFinalCost, reqId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterWQTRoleQC/${id}/${TotalFinalCost}/${reqId}`, httpOptions);
  }

  getWorkQTRId(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getWorkQueueTransitionRoleId/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }
  addWorkQueueTransitionRole(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addWorkQueueTransitionRole', formData)
      .pipe(catchError(this.handleError));
  }
  archiveWorkQTR(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveWorkQueueTransitionRole/`, jobType, httpOptions);
  }

  multiAddRoleinTransition(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}multiAddRoleinTransition/`, jobType, httpOptions);
  }
  //#endregion

  //#region  WFTarget
  GetWFTargetByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}GetWFTargetByPaginator?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  addWFTarget(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addWFTarget', formData)
      .pipe(catchError(this.handleError));
  }

  getWFTargetById(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getWFTargetById/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }

  UnarchiveWFTarget(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveWFTarget/`, jobType, httpOptions);
  }

  ArchiveWFTarget(jobType: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}ArchiveWFTarget/`, jobType, httpOptions);

  }

  GetWQTTargetFull(status): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}GetWQTTarget/${status}`, { headers: updatedHeaders });
  }
  //#endregion

  //#region  User Roles
  UsersByRole(url, state): Observable<any> {
    let params = new HttpParams()
      .set('url', url)
      .set('state', state);
    return this.httpClient.get<any[]>(`${this.linkurl}usersByRole`, { headers: httpOptions.headers, params: params });
  }
  //#endregion

  //#region  WorkFlowPurchase
  GetShowStage(data): Observable<any> {
    return this.httpClient.post<any[]>(`${this.linkurl}showstage`, data, httpOptions);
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
