import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { CopyComponentsResponse } from '../Pages/Models/user-model';
import { LocationTree } from '../Pages/Models/response-model';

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
export class VesselLevelService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'vesselLevel/';
  private linkurl1 = this.baseUrl + 'ImportExcel/';
  constructor(private httpClient: HttpClient) {}

  //#region  Ship Component

  getShipComponents(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipComponents/${status}`,
      httpOptions,
    );
  }

  getSourceCounter(vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getSourceCounter/${vesselId}`,
      httpOptions,
    );
  }

  GetShipComponent(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipComponent?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&VesselId=${formData.vesselId}&Type=${formData.type}&ComponentId=${formData.componentId}`,
      httpOptions,
    );
  }
  ArchiveShipComponent(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipComponent/`,
      pmsgroup,
      httpOptions,
    );
  }
  UnArchiveShipComponent(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveShipComponent/`,
      pmsgroup,
      httpOptions,
    );
  }

  GetShipComponentById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getShipComponentById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  AddShipComponent(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipComponent', formData)
      .pipe(catchError(this.handleError));
  }

  loadautoMachineryComponents(query: string) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}searchMachineryComponents/${query}`,
      httpOptions,
    );
  }

  GetComponentLibCode(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getComponentLibCode/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  GetShipChildComponentss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipChildComponentss?PageNumber=${formData.pageNumber}
      &PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}
      &FleetId=${formData.fleetId}&ShipComponentId=${formData.shipComponentId}`,
      httpOptions,
    );
  }

  // Ship Component side-filter search
  ShipComponentSearch(filter: any): Observable<any> {
    let params = new HttpParams();
    Object.keys(filter).forEach((key) => {
      const value = filter[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value);
      }
    });
    return this.httpClient
      .get<any>(`${this.linkurl}filterShipComponentSearch`, {
        params,
        headers: httpOptions.headers,
      })
      .pipe(catchError(this.handleError));
  }

  // Names for the Name dropdown
  getShipComponentNames(status, vesselId): Observable<any> {
    const v = encodeURIComponent(vesselId ?? '');
    return this.httpClient.get<any>(
      `${this.linkurl}shipComponentNames/${status}?vesselId=${v}`,
      httpOptions,
    );
  }

  getMachineryComponentOptions(status): Observable<any> {
    return this.httpClient.get<any>(
      `${this.linkurl}machineryComponentOptions/${status}`,
      httpOptions,
    );
  }

  //#endregion

  //#region  Ship Maintenance

  getShipMaintenances(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipMaintenances/${status}`,
      httpOptions,
    );
  }

  GetShipMaintenance(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipMaintenance?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }
  ArchiveShipMaintenance(jobs: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipMaintenance/`,
      jobs,
      httpOptions,
    );
  }
  UnArchiveShipMaintenance(jobs: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveShipMaintenance/`,
      jobs,
      httpOptions,
    );
  }

  getmaintenancebyid(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getmaintenancebyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  AddShipMaintenanceMaster(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipMaintenanceMaster', formData)
      .pipe(catchError(this.handleError));
  }
  getShipcomponentlinkss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getmcomponentlinkss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
        &Status=${formData.status}&KeyWord=${formData.keyword}&ShipMaintenanceId=${formData.shipMaintenanceId} `,
      httpOptions,
    );
  }
  addShipMainenanceChecks(formData): Observable<any> {
    return this.httpClient
      .post(this.linkurl + 'addchecks', formData)
      .pipe(catchError(this.handleError));
  }

  // Ship Maintenance side-filter search
  ShipMaintenanceSearch(filter: any): Observable<any> {
    let params = new HttpParams();
    Object.keys(filter).forEach((key) => {
      const value = filter[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value);
      }
    });
    return this.httpClient
      .get<any>(`${this.linkurl}filterShipMaintenanceSearch`, {
        params,
        headers: httpOptions.headers,
      })
      .pipe(catchError(this.handleError));
  }

  getShipMaintenanceNames(status, vesselId): Observable<any> {
    const v = encodeURIComponent(vesselId ?? '');
    return this.httpClient.get<any>(
      `${this.linkurl}shipMaintenanceNames/${status}?vesselId=${v}`,
      httpOptions,
    );
  }
  //#endregion

  //#region  Ship Spare

  getShipSpares(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipSpares/${status}`,
      httpOptions,
    );
  }

  GetShipSpare(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipSparess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }
  ArchiveShipSpare(jobs: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipSpare/`,
      jobs,
      httpOptions,
    );
  }
  UnArchiveShipSpare(jobs: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveShipSpare/`,
      jobs,
      httpOptions,
    );
  }
  GetShipSparebyid(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getShipSparebyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  AddShipSpare(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipSpare', formData)
      .pipe(catchError(this.handleError));
  }

  AddShipSpareOther(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipSpareOther', formData)
      .pipe(catchError(this.handleError));
  }

  // Ship Spare side-filter search
  ShipSpareSearch(filter: any): Observable<any> {
    let params = new HttpParams();
    Object.keys(filter).forEach((key) => {
      const value = filter[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value);
      }
    });
    return this.httpClient
      .get<any>(`${this.linkurl}filterShipSparessSearch`, {
        params,
        headers: httpOptions.headers,
      })
      .pipe(catchError(this.handleError));
  }

  // Names for the Name dropdown
  getShipSpareNames(status, vesselId): Observable<any> {
    const v = encodeURIComponent(vesselId ?? '');
    return this.httpClient.get<any>(
      `${this.linkurl}shipSpareNames/${status}?vesselId=${v}`,
      httpOptions,
    );
  }

  // // Options for the Spare Assembly dropdown
  // getSpareAssemblyOptions(status): Observable<any> {
  //   return this.httpClient.get<any>(`${this.linkurl}spareAssemblyOptions/${status}`, httpOptions);
  // }

  //#endregion

  //#region  ShipSpareROB
  GetShipSpareRob(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipSpare?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }
  ArchiveShipSpareRob(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipSpare/`,
      pmsgroup,
      httpOptions,
    );
  }
  UnArchiveShipSpareRob(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveShipSpare/`,
      pmsgroup,
      httpOptions,
    );
  }
  updateShipSpareROB(formData: any): Observable<any> {
    return this.httpClient.put(`${this.linkurl}UpdateROB`, formData);
  }
  //#endregion

  //#region  Ship Component Job Link

  GetComponentJobLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipComponentJobLinks?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ShipComponentId=${formData.shipComponentId}`,
      httpOptions,
    );
  }

  ArchiveComponentJobLink(pmsgroup: any): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipComponentJobLink/`,
      pmsgroup,
      httpOptions,
    );
  }
  UnArchiveComponentJobLink(pmsgroup: any): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveComponentJobLink/`,
      pmsgroup,
      httpOptions,
    );
  }

  GetComponentJobLinkById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getShipComponentJobLinkById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  AddComponentJobLink(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipComponentJobLink', formData)
      .pipe(catchError(this.handleError));
  }

  GetComponentJobLink(status, componentId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipComponentJobLinks/${status}/${componentId}`,
      httpOptions,
    );
  }

  //#endregion

  //#region  Ship Component Spare Link

  GetComponentSpareLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipComponentSpareLinks?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ShipComponentId=${formData.shipComponentId}`,
      httpOptions,
    );
  }

  ArchiveComponentSpareLink(pmsgroup: any): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipComponentSpareLink/`,
      pmsgroup,
      httpOptions,
    );
  }
  UnArchiveComponentSpareLink(pmsgroup: any): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveComponentSpareLink/`,
      pmsgroup,
      httpOptions,
    );
  }

  GetComponentSpareLinkById(id): Observable<any> {
    return this.httpClient
      .get<any>(
        this.linkurl + 'getShipComponentSpareLinkById/' + id,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }

  AddComponentSpareLink(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipComponentSpareLink', formData)
      .pipe(catchError(this.handleError));
  }
  GetShipComponentSpareLink(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipComponentSpareLink?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword.replace('#', '%23')}&ShipSpareId=${formData.shipSpareId}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }

  GetComponentSpares(status, componentId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}componentSpares/${status}/${componentId}`,
      httpOptions,
    );
  }
  GetCompletedjobs(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}completedjobs?id=${id}`,
      httpOptions,
    );
  }
  getSEPListByComp(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getSEPListByComp/${id}`,
      httpOptions,
    );
  }

  //#endregion

  //#region  Maintenance Forecast DirectComplete

  GetmaintenanceDirectComplete(formData): Observable<any> {
    // var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;
    // return this.httpClient.get<any[]>(`${this.linkurl}shipMaintenanceDirectCompleteBySP?PageNumber=${formData.pageNumber}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}&Type=${formData.type}&Site=${formData.site}`, httpOptions);
    return this.httpClient.post<any>(
      `${this.linkurl}shipMaintenanceDirectCompleteBySP`,
      formData,
      httpOptions,
    );
  }

  MFCompleteSearchBySP(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselDirect;
    formData.vesselIds = vesselId;
    return this.httpClient.post<any>(
      `${this.linkurl}DirectCompleteSearchBySP`,
      formData,
      httpOptions,
    );
  }

  GetmaintenanceDirectByCalender(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;

    return this.httpClient.get<any[]>(
      `${this.linkurl}GetmaintenanceDirectByCalender?PageNumber=${formData.pageNumber}
      &PageSize=${formData.pageSize}&VesselId=${vesselId}&SelectedDate=${formData.selectedDate}
      &Type=${formData.type}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  GetmaintenanceForecastBySP(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    // return this.httpClient.get<any[]>(`${this.linkurl}shipMaintenanceDirectCompleteBySP?PageNumber=${formData.pageNumber}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&Excel=${formData.excel}&Type=${formData.type}&Site=${formData.site}`, httpOptions);

    const request = {
      PageNumber: formData.pageNumber,
      FromDate: formData.fromDate,
      ToDate: formData.toDate,
      PageSize: formData.pageSize,
      Status: formData.status,
      KeyWord: formData.keyword,
      VesselId: vesselId,
      Excel: formData.excel,
      Type: formData.type,
      Site: formData.site,
    };

    return this.httpClient.post<any>(
      `${this.linkurl}shipMaintenanceDirectCompleteBySP`,
      request,
      httpOptions,
    );
  }

  GetmaintenanceForecastById(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipMaintenanceForecastById/${id}`,
      httpOptions,
    );
  }

  JobPlanDirectSubmit(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}jobPlanDirectSubmit`,
      formData,
    );
  }

  JobPlanSubmit(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}jobPlansSubmit`, formData);
  }

  JobPlanPostpone(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}postponeJob`, formData);
  }

  GetPostPoneJobs(formData): Observable<any> {
    // return this.httpClient.get<any[]>(`${this.linkurl}postponeJobs?PageNumber=${formData.pageNumber}&FromDate=${formData.fromDate}
    //   &ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}&Excel=${formData.excel}`, httpOptions);

    //Gurmani
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;

    const request = {
      PageNumber: formData.pageNumber,
      FromDate: formData.fromDate,
      ToDate: formData.toDate,
      PageSize: formData.pageSize,
      Status: formData.status,
      KeyWord: formData.keyword,
      VesselId: vesselId,
      Excel: formData.excel,
    };

    return this.httpClient.post<any>(
      `${this.linkurl}postponeJobs`,
      request,
      httpOptions,
    );
  }

  ApprovePostpone(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}approvePostpone`,
      formData,
    );
  }

  GetEstimatedDate(jobForcastId, frequency, pNo, type) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getEstimationDate/${jobForcastId}/${pNo}/${frequency}/${type}`,
      httpOptions,
    );
  }

  GetJobPostponeDetailById(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}jobPostponeDetailById/${id}`,
      httpOptions,
    );
  }

  GetCompletedjobsByJobForcastId(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}completedjobsByJobForcastId?id=${id}`,
      httpOptions,
    );
  }

  sideNavSearchMtoP(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselPlan;
    formData.vesselIds = vesselId;
    return this.httpClient.post<any>(
      `${this.linkurl}DirectCompleteSearchBySP`,
      formData,
      httpOptions,
    );
  }

  PostponeSearch(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselPO;

    return this.httpClient.get<any[]>(
      `${this.linkurl}PostponeSearch?PoVesselIds=${vesselId}&PoComponentIds=${formData.poComponentIds}&FleetId=${formData.fleetId}&ResponsibilityPostpone=${formData.responsibilityPostpone}&GroupPostpone=${formData.groupPostpone}&JobTypeId=${formData.jobTypeId}&JobGroupId=${formData.jobGroupId}&JobStatus=${formData.jobStatus}&FrequencyType=${formData.frequencyType}&PriorityId=${formData.priorityId}&ComponentCritical=${formData.componentCritical}&MaintenanceCritical=${formData.maintenanceCritical}&OwnerEssential=${formData.ownerEssential}&DryDock=${formData.dryDock}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&DateType=${formData.dateType}&FilterType=${formData.filterType}&PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&DateTypeInput=${formData.dateTypeInput}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  GetattachmentByOperationalProcedure(tablePkeyIds: string): Observable<any> {
    return this.httpClient.get<any>(
      `${this.linkurl}GetAttachmentsByTablePkeyIds?tablePkeyIds=${tablePkeyIds}`,
    );
  }

  loadMaintenanceDirectCMSIddata(vesselId: number, query: string) {
    return this.httpClient.get<string[]>(
      `${this.linkurl}searchMaintenanceDirectCMSID/${vesselId}/${query}`,
      httpOptions,
    );
  }

  //#endregion

  //#region  Maintenance Forecast Calendar View

  LoadDueCountsCalender(id: string, today: string): Observable<any> {
    var vesselId =
      environment.location == 'Vessel' ? environment.vesselId.toString() : id;

    const request = { id: vesselId, today: today };

    return this.httpClient.post<any>(
      `${this.linkurl}LoadDueCountsCalender`,
      request,
      httpOptions,
    );
  }

  LoadDueCountsCalenderMtoP(id, today, fleetId): Observable<any> {
    var vesselId = environment.location == 'Vessel' ? environment.vesselId : id;

    return this.httpClient.get<any[]>(
      `${this.linkurl}LoadDueCountsCalenderMtoP/${vesselId}/${today}/${fleetId}`,
      httpOptions,
    );
  }
  LoadDueCountsCalenderWO(id, today, fleetId): Observable<any> {
    var vesselId = environment.location == 'Vessel' ? environment.vesselId : id;
    return this.httpClient.get<any[]>(
      `${this.linkurl}LoadDueCountsCalenderWO/${vesselId}/${today}/${fleetId}`,
      httpOptions,
    );
  }

  LoadDueCountsCalenderPostpone(id, today, fleetId): Observable<any> {
    var vesselId = environment.location == 'Vessel' ? environment.vesselId : id;
    return this.httpClient.get<any[]>(
      `${this.linkurl}LoadDueCountsCalenderPostpone/${vesselId}/${today}/${fleetId}`,
      httpOptions,
    );
  }
  GetMtoPByCalender(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetMtoPByCalender?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselId=${vesselId}&FleetId=${formData.fleetId}&SelectedDate=${formData.selectedDate}&Type=${formData.type}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  GetPostponeByCalender(formData): Observable<any> {
    const vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;

    const requestBody = { ...formData, vesselId: vesselId };

    return this.httpClient.post<any>(
      `${this.linkurl}GetPostponeByCalender`,
      requestBody,
      httpOptions,
    );

    // return this.httpClient.get<any[]>(`${this.linkurl}GetPostponeByCalender?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
    //   &VesselId=${vesselId}&FleetId=${formData.fleetId}&SelectedDate=${formData.selectedDate}&Type=${formData.type}
    //   &Excel=${formData.excel}`, httpOptions);
  }
  //#endregion

  //#region Maintenance Forecast Work Order
  GetWorkOrderList(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;

    return this.httpClient.get<any[]>(
      `${this.linkurl}WorkOrderLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}&SortField=${formData.sortField}&SortOrder=${formData.sortOrder}`,
      httpOptions,
    );
  }
  submitCancelJob(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}submitCancelJob`,
      formData,
    );
  }
  getJSADataJoin(status, workOrderId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getJSAByJoin/${status}/${workOrderId}`,
      httpOptions,
    );
  }

  JSASubmit(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}JSASubmit`, formData);
  }

  WorkOrderCompleteSearch(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselWO;

    return this.httpClient.get<any[]>(
      `${this.linkurl}WorkOrderCompleteSearch?WoVesselIds=${vesselId}&FleetId=${formData.fleetId}&WoComponentIds=${formData.woComponentIds}&ResponsibilityWorkOrder=${formData.responsibilityWorkOrder}&GroupWorkOrder=${formData.groupWorkOrder}&JobTypeId=${formData.jobTypeId}&JobGroupId=${formData.jobGroupId}&FrequencyType=${formData.frequencyType}&PriorityId=${formData.priorityId}&ComponentCritical=${formData.componentCritical}&MaintenanceCritical=${formData.maintenanceCritical}&OwnerEssential=${formData.ownerEssential}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&DateType=${formData.dateType}&FilterType=${formData.filterType}&PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&DateTypeInput=${formData.dateTypeInput}&Excel=${formData.excel}&Frequency=${formData.frequency}`,
      httpOptions,
    );
  }
  GetWOByCalender(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetWOByCalender?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &VesselId=${vesselId}&FleetId=${formData.fleetId}&SelectedDate=${formData.selectedDate}&Type=${formData.type}
      &Excel=${formData.excel}`,
      httpOptions,
    );
  }

  CompleteJob(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}completeJob`, formData);
  }
  GetjobsHistoryByJFId(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}jobsHistoryByJobId?id=${id}`,
      httpOptions,
    );
  }
  GetWorkOrderSparesList(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}workOrderSparesList?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword}&ShipCompoId=${formData.shipCompoId}&WorkOrderId=${formData.workOrderId}`,
      httpOptions,
    );
  }
  GetWorkOrderSpares(status, WorkOrderId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}WorkOrderSpares/${status}/${WorkOrderId}`,
      httpOptions,
    );
  }
  WorkOrderSpareSubmit(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}workOrderSpareSubmit`,
      formData,
    );
  }
  //#endregion

  //#region Counters

  GetCounterUpdateById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getCounterData/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  AddCounterUpdate(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addCounterValue', formData)
      .pipe(catchError(this.handleError));
  }

  LoadCountersBySID(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'loadCountersBySID/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  GetCounterDetails(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getCounterDetails/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  //get Components i.e. Linked to counter or Sourcse counter
  GetLinkedCounters(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getLinkedCounters?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&CounterId=${formData.shipComponentId}`,
      httpOptions,
    );
  }

  //#endregion

  //#region Job Completion

  getjobCompletionbyid(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getjobCompletionbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  //#endregion

  //#region  Completed Jobs

  GetCompletedWorkOrderList(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}CompletedWorkOrderListBySP?PageNumber=${formData.pageNumber}
      &FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&Type=${formData.type}&KeyWord=${formData.keyword}&VesselId=${vesselId}&Excel=${formData.excel}&SortField=${formData.sortField}&SortOrder=${formData.sortOrder}`,
      httpOptions,
    );
  }

  getWorkOrderdetail(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getWorkOrderdetail/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  EditWorkOrder(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}editWorkOrder`, formData);
  }
  getWorkOrder(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getWorkOrder/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  MaintenanceHistorySearch(formData): Observable<any> {
    var vesselIds =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselIds;
    return this.httpClient.get<any[]>(
      `${this.linkurl}MaintenanceHistorySearchBySP?VesselIds=${vesselIds}&ComponentIds=${formData.componentIds}&ResponsibilitySearch=${formData.responsibilitySearch}&JobTypeId=${formData.jobTypeId}&JobGroupId=${formData.jobGroupId}&FrequencyType=${formData.frequencyType}&Frequency=${formData.frequency}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&ComponentCritical=${formData.componentCritical}&MaintenanceCritical=${formData.maintenanceCritical}&ClosedAsOverdue=${formData.closedAsOverdue}&FilterType=${formData.filterType}&PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&ColumnName=${formData.columnName}&SearchText=${formData.searchText}&Excel=${formData.excel}&UnPlanned=${formData.unPlanned}&Breakdown=${formData.breakdown}&HistoryAttachments=${formData.historyAttachments}`,
      httpOptions,
    );
  }

  //#endregion

  //#region  Inventory Explorer

  SpareAssemblyExplorer(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}spareAssemblyExplorer?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword}`,
      httpOptions,
    );
  }
  Getspareassemblylist(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}sparebyAssembly?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Keyword=${formData.keyword}&ShipId=${formData.shipId}&SpareId=${formData.spareId}&VesselId=${formData.vesselId}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  GetInventoryexploreHierarchy(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterInventoryExplorer?PageNumber=${formData.pageNumber}
      &PageSize=${formData.pageSize}&Status=${'0'}&VesselId=${formData.vesselId}&ComponentId=${formData.componentId}&type=${formData.type}&Keyword=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  getLocationTree(
    ShipId,
    Site,
    location,
    departmentId,
  ): Observable<LocationTree[]> {
    return this.httpClient.get<LocationTree[]>(
      `${this.linkurl}locationTree/${ShipId}/${Site}/${location}/${departmentId}`,
    );
  }

  getItemsByLocation(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getItemsByLocation?VesselId=${formData.shipId}&LocationId=${formData.locationId}
        &PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Excel=${formData.excel}&Keyword=${formData.keyword}`,
      httpOptions,
    );
  }

  getStoresByKeyword(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getStoresByKeyword?ShipId=${formData.shipId}&GroupId=${formData.groupId}
          &PageSize=${formData.pageSize}&PageNumber=${formData.pageNumber}&Excel=${formData.excel}&Keyword=${formData.keyword}`,
      httpOptions,
    );
  }
  //#endregion

  getMachineryComponentsByMacId(macId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getMachineryComponentsByMacId/${macId}`,
      httpOptions,
    );
  }

  GetShipPmslist(formData): Observable<any> {
    // var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipPmsMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&VesselId=${formData.vesselId}&ComponentId=${formData.componentId}
      &FleetId=${formData.fleetId > 0 ? formData.fleetId : 0}&Type=${formData.type}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  ComponentSearch(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}ComponentSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&CMSId=${formData.cmsId}
      &VesselId=${formData.vesselId}&ComponentIds=${formData.component}&PriorityId=${formData.priorityId}
      &ComponentTypeIds=${formData.componentTypes}&Critical=${formData.critical}&FilterType=${formData.filterType}
      &ComponentFilterType=${formData.componentFilterType}&type=${formData.type}&ComponentCategoryIds=${formData.componentCategoryIds}
      &MakerId=${formData.makerId}&KeyWord=${formData.textSearch}&FleetId=${formData.fleetId}&CMS=${formData.cms}`,
      httpOptions,
    );

    // return this.httpClient.post<any>(`${this.linkurl}ComponentSearch`, formData, httpOptions)
  }

  copyCounterComponents(
    fromVessel: number,
    toVessel: number,
    copyOption: string,
    serial: boolean,
    drawing: boolean,
  ): Observable<CopyComponentsResponse> {
    const serialVal = serial ?? false;
    const drawingVal = drawing ?? false;
    return this.httpClient.post<CopyComponentsResponse>(
      `${this.linkurl}copyCounterComponents/${fromVessel}/${toVessel}/${copyOption}/${serialVal}/${drawingVal}`,
      {}, // ✅ empty body
      httpOptions, // ✅ correct place
    );
  }

  getGuaranteeDefectClaimList(formData: any): Observable<any> {
    formData.vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient
      .get<any>(this.linkurl + 'GuaranteeDefectClaimPaginate', {
        params: formData,
      })
      .pipe(catchError(this.handleError));
  }

  downloadWorkorderReport(WorkOrderId: number): Observable<Blob> {
    return this.httpClient.get(
      `${this.linkurl}download-workorder-report/${WorkOrderId}`,
      {
        responseType: 'blob',
      },
    );
  }

  downloadJobReport(ShipComponentJobLinkId: number): Observable<Blob> {
    return this.httpClient.get(
      `${this.linkurl}download-job-report/${ShipComponentJobLinkId}`,
      {
        responseType: 'blob',
      },
    );
  }

  //#region PMS Change Register

  getDashboard(filter: any): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}getDashboard`,
      filter,
      httpOptions,
    );
  }

  getDetailHistory(id: number): Observable<any> {
    return this.httpClient.get<any>(
      `${this.linkurl}getDetailHistory/${id}`,
      httpOptions,
    );
  }

  toggleFlag(payload: {
    changeRegisterId: number;
    isOverrideFlagOn: boolean;
    userId: number;
    userName: string;
  }): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}toggleFlag`,
      payload,
      httpOptions,
    );
  }

  updateReviewStatus(payload: {
    changeRegisterIds: number[];
    targetStatus: string;
    userId: number;
    userName: string;
  }): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}updateReviewStatus`,
      payload,
      httpOptions,
    );
  }

  syncDrift(
    vesselIds: string,
    userId: number,
    userName: string,
  ): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}syncDrift?vesselIds=${vesselIds}&userId=${userId}&userName=${encodeURIComponent(userName)}`,
      {},
      httpOptions,
    );
  }

  //#endregion

  //#region  PMS Overview

  GetCounterName(status, componentId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetCounterName/${status}/${componentId}`,
      httpOptions,
    );
  }

  getmattachment(status, pagename, mid): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getattachment/${status}/${pagename}/${mid}`,
      httpOptions,
    );
  }

  getMaintenanceProcedures(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}maintenanceProcedures/${status}`,
      httpOptions,
    );
  }

  rptOverDue(): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'rptOverDue', httpOptions)
      .pipe(catchError(this.handleError));
  }

  GetCrticalSpare(vesselId, type = 'critical'): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}CriticalSparePDF/${vesselId}/${type}`,
      httpOptions,
    );
  }

  Getexceldata(seletedvesselidexcel, exceltype): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetexceldataCriticalSpare/${seletedvesselidexcel}/${exceltype}`,
      httpOptions,
    );
  }

  copyShipComponents(vesselIds: string, type: string): Observable<Blob> {
    const body = {
      vesselIds,
      type,
    };

    return this.httpClient.post<Blob>(
      `${this.linkurl}copyShipComponents`,
      body,
      { responseType: 'blob' as 'json' },
    );
  }

  getActiveVesselsWithComponentsandWithoutComponents(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}activeVesselsWithComponents/${status}`,
      httpOptions,
    );
  }

  loadCMSIddata(vesselId: string, query: string) {
    return this.httpClient.get<string[]>(
      `${this.linkurl}searchCMSID/${vesselId}/${query}`,
      httpOptions,
    );
  }

  //#endregion

  //#region Maintenance Forecast

  archiveattachments(attachments: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveattachment/`,
      attachments,
      httpOptions,
    );
  }

  UnArchiveattachments(attachments: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveattachment/`,
      attachments,
      httpOptions,
    );
  }

  addattachment(formData): Observable<any> {
    return this.httpClient
      .post(this.linkurl + 'addattachment', formData)
      .pipe(catchError(this.handleError));
  }

  GetattachmentById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getattachmentbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  sideNavSearch(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselPlan;

    return this.httpClient.get<any[]>(
      `${this.linkurl}sideNavSearch?Vessel=${vesselId}&FleetId=${formData.fleetId}&Components=${formData.componentMTIds}&ResponsibilityPlan=${formData.responsibilityPlan}&GroupPlan=${formData.groupPlan}&JobTypeId=${formData.jobTypeId}&JobGroupId=${formData.jobGroupId}&JobStatus=${formData.jobStatus}&FrequencyType=${formData.frequencyType}&PriorityId=${formData.priorityId}&ComponentCritical=${formData.componentCritical}&MaintenanceCritical=${formData.maintenanceCritical}&OwnerEssential=${formData.ownerEssential}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&DateType=${formData.dateType}&FilterType=${formData.filterType}&PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&DateTypeInput=${formData.dateTypeInput}&Excel=${formData.excel}&Frequency=${formData.frequency} `,
      httpOptions,
    );
  }

  getSuggestedRemark(
    component: string,
    jobName: string,
    cause: string,
  ): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}GetSuggestedRemark`, {
      params: { component, jobName, cause },
    });
  }

  //#endregion

  //#region Maintenances History

  getMaintenanceProcedureById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'maintenanceProcedure/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  MaintenanceHistoryModifyColumn(
    userId,
    tableName,
    HeaderName,
  ): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetMaintenanceHistoryModifyColumn/${userId}/${tableName}`,
      {
        headers: new HttpHeaders().set(
          'HeaderName',
          JSON.stringify(HeaderName),
        ),
      },
    );
  }

  updateMaintenanceHistoryModifyColumn(
    VendorColumn: any[],
  ): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}updateMaintenanceHistoryModifyColumn/`,
      VendorColumn,
      httpOptions,
    );
  }

  //#endregion

  //#region Inventory Explorer

  getUserRoleMap(site: string): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getRoleMap/${site}`,
      httpOptions,
    );
  }

  GetspareassemblylistByKeyword(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}sparebyAssemblyByKeyword?PageNumber=${formData.pageNumber}
          &PageSize=${formData.pageSize}&Keyword=${formData.keyword}&ShipId=${formData.shipId}&VesselId=${formData.vesselId}
          &Excel=${formData.excel}`,
      httpOptions,
    );
  }

  getStockReconciliation(type, shipSpareId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getStockReconciliations/${type}/${shipSpareId}`,
      httpOptions,
    );
  }

  GetComponentBySpareId1(
    shipSpareId: number,
    pageNumber: number,
    pageSize: number,
    inventoryName: any,
    vesselId: any,
  ) {
    const params = new HttpParams()
      .set('ShipSpareId', shipSpareId.toString())
      .set('InventoryName', inventoryName)
      .set('PageNumber', pageNumber.toString())
      .set('VesselId', vesselId.toString())
      .set('PageSize', pageSize.toString());
    return this.httpClient
      .get<any>(this.linkurl + 'componentBySpareId1/', { params })
      .pipe(catchError(this.handleError));
  }

  getRequisitionCarts(status, vesselId): Observable<any> {
    return this.httpClient
      .get<
        any[]
      >(`${this.linkurl}requisitionCarts/${status}/${vesselId}`, httpOptions)
      .pipe(catchError(this.handleError));
  }

  StockReconciliation(isStore, formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}stockReconciliation/${isStore}`,
      formData,
    );
  }

  SubmitAddToCakt(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}addToCart`, formData);
  }

  viewCardDelete(requisitionCartIds): Observable<any> {
    return this.httpClient.post<any[]>(
      `${this.linkurl}viewCardDelete/${requisitionCartIds}`,
      httpOptions,
    );
  }

  ViewCartlistsPagination(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}ViewCartlistsPagination?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
          &KeyWord=${formData.keyword}&ShipId=${formData.shipId}&RoleId=${formData.roleId}&Type=${formData.type}`,
      httpOptions,
    );
  }

  InventorySpareSearch(formData): Observable<any> {
    // var vesselId=environment.location=='Vessel'?null:formData.vessel;
    return this.httpClient.get<any[]>(
      `${this.linkurl}InventorySpareSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselIds=${formData.vesselId}&FilterType=${formData.filterType}&InventoryCode=${formData.inventoryCode}&InventoryName=${formData.inventoryName}&PartNumber=${formData.partNumber}&ShipSpareAssemblyId=${formData.shipSpareAssemblyId}&PriorityId=${formData.priorityId}&CategoryId=${formData.categoryId}&PositionId=${formData.positionId}&ShipComponentId=${formData.shipComponentId}&Critical=${formData.critical}&Hazardous=${formData.hazardous}&Excel=${formData.excel}&RobFilter=${formData.robFilter}&IsOwnerEssential=${formData.isOwnerEssential}`,
      httpOptions,
    );
  }

  InventoryStoreSearch(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}InventoryStoreSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselIds=${formData.vesselId}&Critical=${formData.critical}&FilterType=${formData.filterType}&PartNumber=${formData.partNo}&InventoryName=${formData.inventoryName}&InventoryTypeId=${formData.inventoryTypeId}&GroupId=${formData.groupId}`,
      httpOptions,
    );
  }

  shipSpareAssemblyByVessel(vesselIds: string): Observable<any> {
    var selectedVesselIds =
      environment.location == 'Vessel'
        ? String(environment.vesselId)
        : vesselIds;
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipSpareAssemblyByVessel/${selectedVesselIds}`,
      httpOptions,
    );
  }

  getVesselPositions(vesselIds: string | null): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}storagePostion/${vesselIds}`,
      httpOptions,
    );
  }

  GetComponentListByVessel(vesselIds: string | null): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getComponentListByVessel/${vesselIds}`,
      httpOptions,
    );
  }

  RequiredQuantitySubmit(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}requiredQuantitySubmit`,
      formData,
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
