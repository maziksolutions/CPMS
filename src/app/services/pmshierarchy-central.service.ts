import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { TemplateTree } from '../Pages/Models/response-model';
import { catchError, Observable, throwError } from 'rxjs';
const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
    'Cache-Control':
      'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
    Pragma: 'no-cache',
    Expires: '0',
  }),
};
@Injectable({
  providedIn: 'root',
})
export class PMSHierarchyCentralService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'PMSHierarchyCentral/';
  constructor(private httpClient: HttpClient) {}

  //#region  PMS Overview Page

  getTemplateTreeBySP(
    vesselId: number | string | number[],
  ): Observable<TemplateTree[]> {
    const ids: number[] = Array.isArray(vesselId)
      ? vesselId
      : String(vesselId)
          .split(',')
          .map((x) => Number(x.trim()))
          .filter((x) => !isNaN(x));

    return this.httpClient.post<TemplateTree[]>(
      `${this.linkurl}componentTemplateTreeBySP`,
      ids,
      httpOptions,
    );
  }

  GetShipComponentById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getShipComponentId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getTemplateTreeNew(TemplateId: number): Observable<TemplateTree[]> {
    return this.httpClient.get<TemplateTree[]>(
      this.linkurl + 'templateTreeNew?TemplateId=' + TemplateId,
    );
  }

  getTreeData(): Observable<TemplateTree[]> {
    return this.httpClient.get<TemplateTree[]>(this.linkurl + 'templateTree');
  }

  GetShipPmslistByMaker(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipPmsCentralByMakerId?PageNumber=${formData.pageNumber}
        &PageSize=${formData.pageSize}&Status=${formData.status}&VesselId=${vesselId}&FleetId=${formData.fleetId > 0 ? formData.fleetId : 0}
        &Type=${formData.type}&Excel=${formData.excel}&MakerId=${formData.makerId}`,
      httpOptions,
    );
  }

  //#endregion

  //#region  PMS Set Up Page

  getNewTemplateListsCentral(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterNewTemplateListsCentral?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  deletePMSTemplateNew(user: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}deleteTemplateNew/`,
      user,
      httpOptions,
    );
  }

  UnarchivePMSTemplateNew(user: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnarchivePMSTemplateNew/`,
      user,
      httpOptions,
    );
  }

  getTemplateByIdNew(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'TemplateNew/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  addPMSTemplateNew(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addPMSTemplateNew', formData)
      .pipe(catchError(this.handleError));
  }

  GetPMSSetUps(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}flterPMSSetUps?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  AddPMSSetUp(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addPMSSetUp', formData)
      .pipe(catchError(this.handleError));
  }

  ArchiveSetUp(pmsSetUp: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveSetUp/`,
      pmsSetUp,
      httpOptions,
    );
  }

  GetSetUpById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getSetUpById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  UnArchiveSetUp(pmsSetUp: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveSetUp/`,
      pmsSetUp,
      httpOptions,
    );
  }

  //#endregion

  //#region Postpone Config

  getPostponeConfigss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}PostponeConfigss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  addPostponeConfig(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addPostponeConfig', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archivePostponeConfig(attachmentType: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archivePostponeConfig/`,
      attachmentType,
      httpOptions,
    );
  }

  UnArchivePostponeConfig(attachmentType: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchivePostponeConfig/`,
      attachmentType,
      httpOptions,
    );
  }

  getPostponeConfigById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'PostponeConfig/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  //#endregion

  //#region  JSA Master

  getJSAss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}JSAss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  getJSAById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'JSA/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  addJSA(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addJSA', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveJSA(attachmentType: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveJSA/`,
      attachmentType,
      httpOptions,
    );
  }

  UnArchiveJSA(attachmentType: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveJSA/`,
      attachmentType,
      httpOptions,
    );
  }

  //#endregion

  //#region  Maintenance Forecast

  getJSAs(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}JSAs/${status}`,
      httpOptions,
    );
  }

  getJobJSAs(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}JobJSAs/${status}`,
      httpOptions,
    );
  }

  //#endregion

  //#region Inventory Explorer

  getTemplateTreeBySPCentral(vesselIds: string): Observable<TemplateTree[]> {
    return this.httpClient.get<TemplateTree[]>(
      `${this.linkurl}componentTemplateTreeBySP/${vesselIds}`,
      httpOptions,
    );
  }

  getGroupTreeBySP(): Observable<TemplateTree[]> {
    const link = this.baseUrl + 'PMRequisitionMaster/';
    return this.httpClient.get<TemplateTree[]>(
      `${link}groupTemplateTreeBySP`,
      httpOptions,
    );
  }

  //#endregion

  private handleError(error: HttpErrorResponse) {
    if (error.error instanceof ErrorEvent) {
      console.error('An error occurred:', error.error.message);
    } else {
      console.error(
        `Backend returned code ${error.status}, ` + `body was: ${error.error}`,
      );
    }
    return throwError('Some thing went wrong.Please check with administrator.');
  }
}
