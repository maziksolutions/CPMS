import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
  ComponentTemplateTree,
  TemplateTree,
} from '../Pages/Models/response-model';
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
export class PMSHierarchyService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'PMSHierarchy/';
  constructor(private httpClient: HttpClient) {}

  //#region  PMSTemplate

  getTemplateList(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterTemplateList/${status}`,
      httpOptions,
    );
  }
  getTemplateLists(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterTemplateLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  deletePMSTemplate(user: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}deleteTemplate/`,
      user,
      httpOptions,
    );
  }
  UnarchivePMSTemplate(user: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnarchivePMSTemplate/`,
      user,
      httpOptions,
    );
  }
  addPMSTemplate(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addPMSTemplate', formData)
      .pipe(catchError(this.handleError));
  }

  getTemplateById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'Template/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getPMSGroup(): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}pmsGroup`, httpOptions);
  }

  /*Central Part*/

  linkedGroup(): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}linkedGroup`,
      httpOptions,
    );
  }

  getCentralGroup(templateId: number): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}pmsGroupCentral?templateId=${templateId}`,
      httpOptions,
    );
  }

  getPMSComponent(): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}pmsComponent`,
      httpOptions,
    );
  }
  //#endregion

  //#region  PMS Template New

  getTemplateByIdNew(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'TemplateNew/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  // getNewTemplateLists(formData): Observable<any> {
  //     return this.httpClient.get<any[]>(`${this.linkurl}filterNewTemplateLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  //   }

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

  addPMSTemplateNew(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addPMSTemplateNew', formData)
      .pipe(catchError(this.handleError));
  }

  getPMSComponentNew(TemplateId: number): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}pmsComponentNew?TemplateId=` + TemplateId,
      httpOptions,
    );
  }

  getTemplateTreeNew(TemplateId: number): Observable<TemplateTree[]> {
    return this.httpClient.get<TemplateTree[]>(
      this.linkurl + 'templateTreeNew?TemplateId=' + TemplateId,
    );
  }
  AddTemplateGroupNew(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addTemplateGroupNew', formData)
      .pipe(catchError(this.handleError));
  }

  AddTemplateComponentNew(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addTemplateComponentNew', formData)
      .pipe(catchError(this.handleError));
  }

  UnLinkHirarchyComponent(componentId): Observable<string> {
    return this.httpClient
      .post<any>(
        this.linkurl + 'UnLinkHirarchyComponent/' + componentId,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }

  moveComponent(model: any): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.linkurl}movecomponent`, model);
  }
  //#endregion

  //#region Pms set-uptime
  //Add PMS Groups

  AddTemplateGroup(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addTemplateGroup', formData)
      .pipe(catchError(this.handleError));
  }

  //Get tree
  // getTemplateTree() {
  //   return this.httpClient.get(this.linkurl + 'templateTree', httpOptions);
  // }

  getTemplateTree(): Observable<TemplateTree[]> {
    return this.httpClient.get<TemplateTree[]>(this.linkurl + 'templateTree');
  }
  getGroupTree(): Observable<TemplateTree[]> {
    return this.httpClient.get<TemplateTree[]>(this.linkurl + 'groupTree');
  }
  getTreeNoCode(): Observable<TemplateTree[]> {
    return this.httpClient.get<TemplateTree[]>(this.linkurl + 'templateNoCode');
  }
  getTreeData(): Observable<TemplateTree[]> {
    return this.httpClient.get<TemplateTree[]>(this.linkurl + 'templateTree');
  }

  //   getTemplateTreeBySP(vesselIds): Observable<TemplateTree[]> {
  //   const link = this.baseUrl + 'PMRequisitionMaster/';
  //   return this.httpClient.get<TemplateTree[]>(`${link}componentTemplateTreeBySP/${vesselIds}`, httpOptions);
  // }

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

  //Add PMS Groups
  AddTemplateComponent(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addTemplateComponent', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //Add New PMS
  AddShipComponents(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipComponents', formData)
      .pipe(catchError(this.handleError));
  }

  GetPMSFootPrint(componentId: any, ShipId: any): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}pmsFootPrint?ComponentId=${componentId}&ShipId=${ShipId}`,
      httpOptions,
    );
  }

  ShipLinkedJobs(shipComponentId: any): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipLinkedJobs?shipComponentId=${shipComponentId}`,
      httpOptions,
    );
  }

  ShipLinkedSpares(shipComponentId: any): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipLinkedSpares?shipComponentId=${shipComponentId}`,
      httpOptions,
    );
  }

  shipSparesById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'shipSparesById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  AddShipSpare(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipSpare', formData)
      .pipe(catchError(this.handleError));
  }

  //#region  PMS Set Up COnfig

  GetPMSSetUp(status, vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}flterPMSSetUp?status=${status}&vesselId=${vesselId}`,
      httpOptions,
    );
  }
  GetPMSSetUps(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}flterPMSSetUps?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  ArchiveSetUp(pmsSetUp: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveSetUp/`,
      pmsSetUp,
      httpOptions,
    );
  }
  UnArchiveSetUp(pmsSetUp: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveSetUp/`,
      pmsSetUp,
      httpOptions,
    );
  }
  GetSetUpById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getSetUpById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  AddPMSSetUp(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addPMSSetUp', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  Ship Pmsload in Overview

  GetShipPmslist(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipPmsMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&VesselId=${vesselId}&ComponentId=${formData.componentId}
      &FleetId=${formData.fleetId > 0 ? formData.fleetId : 0}&Type=${formData.type}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  GetShipPmslistByMaker(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipPmsMastersByMakerId?PageNumber=${formData.pageNumber}
      &PageSize=${formData.pageSize}&Status=${formData.status}&VesselId=${vesselId}&FleetId=${formData.fleetId > 0 ? formData.fleetId : 0}
      &Type=${formData.type}&Excel=${formData.excel}&MakerId=${formData.makerId}`,
      httpOptions,
    );
  }
  GetShipPmslistByMakerCentral(formData): Observable<any> {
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
  GetShipPmsComponentyId(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getShipPmsComponentId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  GetShipComponentById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getShipComponentId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region Postpone Config

  addPostponeConfig(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addPostponeConfig', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getPostponeConfigs(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}PostponeConfigs/${status}`,
      httpOptions,
    );
  }
  getPostponeConfigss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}PostponeConfigss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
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

  addJSA(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addJSA', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getJSAs(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}JSAs/${status}`,
      httpOptions,
    );
  }

  getJSAss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}JSAss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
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
  getJSAById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'JSA/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getJobJSAs(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}JobJSAs/${status}`,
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
