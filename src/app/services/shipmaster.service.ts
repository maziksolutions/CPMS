import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { LocationTree } from '../Pages/Models/response-model';
import { CopyComponentsResponse } from '../Pages/Models/user-model';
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
export class ShipmasterService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'ShipMaster/';
  constructor(private httpClient: HttpClient) {}

  //#region Maintenance Type Master

  //Get Maintenance Type data
  getPositions(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}positions/${status}`,
      httpOptions,
    );
  }
  getVesselPositions(vesselIds: string | null): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}storagePostion/${vesselIds}`,
      httpOptions,
    );
  }
  getPositionss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}positionss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&VesselId=${formData.vesselId}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  getPositionById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'position/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  // Add New position
  addPosition(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addPosition', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  archivePosition(position: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archivePosition/`,
      position,
      httpOptions,
    );
  }
  UnArchivePosition(position: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchivePosition/`,
      position,
      httpOptions,
    );
  }
  //#endregion

  //#region  location Group Master
  addLocationGroup(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addLocationGroup', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getParentGroups(shipId, site): Observable<any> {
    return this.httpClient
      .get<any>(`${this.linkurl}parentGroups/${shipId}/${site}`, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  Ship PMS Master

  GetShipPmslist(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipPmsMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${(formData.keyword.replace('#', '%23'), formData.keyword.replace('&', '%26'))}&VesselId=${formData.vesselId}&Excel=${formData.excel}&CriticalStatus=${formData.criticalStatus}`,
      httpOptions,
    );
  }

  ShipPmslistSearch(formData): Observable<any> {
    var vesselIds =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}ShipComponentMasterSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselId=${vesselIds}&ComponentTypeId=${formData.componentTypeId}&DepartmentId=${formData.departmentId}&PriorityId=${formData.priorityId}&CategoryId=${formData.categoryId}&Critical=${formData.critical}&IsOwnerEssential=${formData.isOwnerEssential}&FilterType=${formData.filterType}&FleetId=${formData.fleetId}&MakerId=${formData.makerId}&Excel=${formData.excel}&ModelNo=${formData.modelNo}`,
      httpOptions,
    );
  }

  ExcelShipPmslist(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}excelShipPmsMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword.replace('#', '%23')}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }

  archiveShipPms(shipComponentMasters: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipPmsmaster/`,
      shipComponentMasters,
      httpOptions,
    );
  }
  UnArchiveShipPms(shipComponentMasters: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveShipPmsmaster/`,
      shipComponentMasters,
      httpOptions,
    );
  }
  GetShipPmsComponentyId(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getShipPmsComponentId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  AddShipPmsComponentMaster(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipPmsComponentMaster', formData)
      .pipe(catchError(this.handleError));
  }

  getworkingPositions(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}workingPositions/${status}`,
      httpOptions,
    );
  }
  getworkingPositionByVessel(status, vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}workingPositionsByVesselId/${status}/${vesselId}`,
      httpOptions,
    );
  }
  getStoragePositions(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}storagePositions/${status}`,
      httpOptions,
    );
  }
  getStoragePositionByVessel(status, vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}storagePositionByVessel/${status}/${vesselId}`,
      httpOptions,
    );
  }

  GetComponentSpares(status, componentId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}componentSpares/${status}/${componentId}`,
      httpOptions,
    );
  }

  GetComponentSparess(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}componentSparess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ShipComponentId=${formData.shipComponentId}`,
      httpOptions,
    );
  }

  // New Code 03.09.2025
  // GetComponentBySpareId1(shipSpareId: number, pageNumber: number, pageSize: number, inventoryName: any, vesselId: any) {
  //   return this.httpClient.get<any[]>(`${this.linkurl}componentBySpareId1/${shipSpareId}/${pageNumber}/${pageSize}/${inventoryName}/${vesselId}`, httpOptions);
  // }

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

  // OLD Code 03.09.2025
  GetComponentBySpareId(shipSpareId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}componentBySpareId/${shipSpareId}`,
      httpOptions,
    );
  }

  ArchiveComponentSpare(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveComponentSpare/`,
      pmsgroup,
      httpOptions,
    );
  }
  UnArchiveComponentSpare(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveComponentSpare/`,
      pmsgroup,
      httpOptions,
    );
  }
  AddComponentSpare(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addComponentSpare', formData)
      .pipe(catchError(this.handleError));
  }

  GetComponentSpareById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getComponentSpareById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  GetSpareList(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getSpareList/${status}`,
      httpOptions,
    );
  }
  GetComponentList(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getComponentList/${status}`,
      httpOptions,
    );
  }
  GetComponentListByVessel(vesselIds: string | null): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getComponentListByVessel/${vesselIds}`,
      httpOptions,
    );
  }
  GetSpareCompList(componentId, vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getSpareCompList/${componentId}/${vesselId}`,
      httpOptions,
    );
  }

  getSpareComponents(componentId, vesselId, spareAssembly): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getSpareComponents/${componentId}/${vesselId}/${spareAssembly}`,
      httpOptions,
    );
  }

  //#endregion

  //#region  Counter Master

  GetCounterMasterlist(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterCounterMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }

  ExcelCounterMasterlist(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}excelCounterMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }

  GetCounterMasterlists(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}CounterMasterlists/${status}`,
      httpOptions,
    );
  }
  archiveCounterMaster(shipComponentMasters: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveCounterMaster/`,
      shipComponentMasters,
      httpOptions,
    );
  }
  UnArchiveCounterMaster(shipComponentMasters: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveCounterMaster/`,
      shipComponentMasters,
      httpOptions,
    );
  }
  GetCounterById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getCounterById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getCounterDetails(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getCounterDetails/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  GetCounterUpdateById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getCounterUpdateById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetCounterUpdateByUpdateId(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getCounterUpdateByUpdateId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  LoadCounters(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'LoadCountersById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  AddCounterMaster(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addCounterMaster', formData)
      .pipe(catchError(this.handleError));
  }
  AddCounterUpdate(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addCounterUpdate', formData)
      .pipe(catchError(this.handleError));
  }
  reverseCounter(counterUpdateId): Observable<any> {
    return this.httpClient.get<any>(
      this.linkurl + 'reverseCounter/' + counterUpdateId,
      httpOptions,
    );
  }
  //#endregion

  //#region Ship Maintenance Procedure
  getMaintenanceProcedures(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}maintenanceProcedures/${status}`,
      httpOptions,
    );
  }
  getMaintenanceProceduresByVessel(status, vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}maintenanceProceduresByVessel/${status}/${vesselId}`,
      httpOptions,
    );
  }
  GetShipMaintenanceProcedure(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipMaintenanceProcedure?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  addShipMaintenanceProcedure(formData): Observable<any> {
    return this.httpClient
      .post<any>(
        this.linkurl + 'addMaintenanceProcedure',
        formData,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }
  getMaintenanceProcedureById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'maintenanceProcedure/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  archiveMaintenanceProcedure(
    shipMaintenanceProcedures: any[],
  ): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipMaintenanceProcedure/`,
      shipMaintenanceProcedures,
      httpOptions,
    );
  }
  UnArchiveMaintenanceProcedure(
    shipMaintenanceProcedures: any[],
  ): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveMaintenanceProcedure/`,
      shipMaintenanceProcedures,
      httpOptions,
    );
  }

  loadOperationalProceduredata(query: string) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}searchOperationalProcedure/${query}`,
      httpOptions,
    );
  }

  getMaintenanceProcedureByIds(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}maintenanceProcedureByIds/${id}`,
      httpOptions,
    );
  }

  getOperatioalProceduresByVessel(status, vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}operatioalProceduresByVessel/${status}/${vesselId}`,
      httpOptions,
    );
  }
  //#endregion

  //#region  Ship Maintenance References
  getMaintenanceReferences(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}maintenanceReferences/${status}`,
      httpOptions,
    );
  }
  getMaintenanceReferencesByVessel(status, vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}maintenanceReferencesByVesselId/${status}/${vesselId}`,
      httpOptions,
    );
  }
  getMaintenanceReferencess(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}maintenanceReferencess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&VesselId=${formData.vesselId}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  archiveMaintenanceReference(
    shipMaintenanceReferences: any[],
  ): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipMaintenanceReference/`,
      shipMaintenanceReferences,
      httpOptions,
    );
  }
  UnArchiveMaintenanceReference(
    shipMaintenanceReferences: any[],
  ): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveMaintenanceReference/`,
      shipMaintenanceReferences,
      httpOptions,
    );
  }
  getMaintenanceReferenceById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'maintenanceReference/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  addShipMaintenanceReference(formData): Observable<any> {
    return this.httpClient
      .post<any>(
        this.linkurl + 'addMaintenanceReference',
        formData,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  Ship Maintenance Master

  GetShipMaintenancelist(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipMaintenanceMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}&Excel=${formData.excel}&CriticalStatus=${formData.criticalStatus}`,
      httpOptions,
    );
  }
  ShipMaintenancelistSearch(formData): Observable<any> {
    var vesselIds =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}ShipMaintenancelistSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselId=${vesselIds}&CategoryId=${formData.categoryId}&JobTypeId=${formData.jobTypeId}&JobGroupId=${formData.jobGroupId}&ResponsibilityId=${formData.responsibilityId}&Critical=${formData.critical}&Inactive=${formData.inactive}&FilterType=${formData.filterType}&FleetId=${formData.fleetId}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  ExcelShipMaintenancelist(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}excelShipMaintenanceMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }

  archiveShipMaintenance(shipMaintenanceMasters: any[]): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}archiveShipMaintenance/`,
      shipMaintenanceMasters,
      httpOptions,
    );
  }
  UnarchiveShipMaintenance(shipMaintenanceMasters: any[]): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}UnarchiveShipMaintenance/`,
      shipMaintenanceMasters,
      httpOptions,
    );
  }
  GetShipMaintenanceId(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getShipMaintenanceId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  AddShipMaintenanceMaster(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipMaintenanceMaster', formData)
      .pipe(catchError(this.handleError));
  }

  addShipMainenanceChecks(formData): Observable<any> {
    return this.httpClient
      .post(this.linkurl + 'addchecks', formData)
      .pipe(catchError(this.handleError));
  }

  archiveShipMaintenanceClassification(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipmaintenanceClassification/`,
      pmsgroup,
      httpOptions,
    );
  }
  UnArchiveShipMaintenanceClassification(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveShipMaintenanceClassification/`,
      pmsgroup,
      httpOptions,
    );
  }
  getShipmclassification(status, mid): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipmclassification/${status}/${mid}`,
      httpOptions,
    );
  }

  addclassification(formData): Observable<any> {
    return this.httpClient
      .post(this.linkurl + 'addclassification', formData)
      .pipe(catchError(this.handleError));
  }

  GetMaintenanceClassById(id): Observable<any> {
    const newurl = `${this.linkurl}getbyid/${id}`;
    return this.httpClient
      .get<any>(this.linkurl + 'GetMaintenanceClassById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getShipMaintenancesparesLink(status, mid): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipMaintenancesparesLink/${status}/${mid}`,
      httpOptions,
    );
  }
  getmaintenancebyid(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getmaintenancebyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  archiveShipMaintenancespares(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveShipMaintenancespares/`,
      pmsgroup,
      httpOptions,
    );
  }
  UnArchiveShipMaintenancespares(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveShipMaintenancespares/`,
      pmsgroup,
      httpOptions,
    );
  }
  addmaintenancespares(formData): Observable<any> {
    return this.httpClient
      .post(this.linkurl + 'addShipMaintenancespares', formData)
      .pipe(catchError(this.handleError));
  }

  getMsparesbyid(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getMsparesbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  GetJobSpareList(shipMaintenanceId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getJobSpareList/${shipMaintenanceId}`,
      httpOptions,
    );
  }

  getShipcomponentlinks(status, maintenanceid): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getmcomponentlinks/${status}/${maintenanceid}`,
      httpOptions,
    );
  }
  getShipcomponentlinkss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getmcomponentlinkss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&ShipMaintenanceId=${formData.shipMaintenanceId} `,
      httpOptions,
    );
  }
  GetShipStoreById(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}ShipStoreById/${id}`,
      httpOptions,
    );
  }
  loadShipStoreItemCode(query: string, vesselId) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}SearchShipStoreItemandCode/${query}/${vesselId}`,
      httpOptions,
    );
  }
  loadShipSpareAssemblywithCompIds(
    query: string,
    vesselId,
    ShipComponentId: any,
  ) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}searchShipSpareAssembly/${query}/${vesselId}/${ShipComponentId}`,
      httpOptions,
    );
  }
  loadShipSparewithIds(
    query: string,
    vesselId,
    ShipComponentId: any,
    ShipSpareAssemblyId: any,
  ) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}searchShipSpare/${query}/${vesselId}/${ShipComponentId}/${ShipSpareAssemblyId}`,
      httpOptions,
    );
  }
  getPositioninMaterial(type, vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetPositioninMaterial/${type}/${vesselId}`,
      httpOptions,
    );
  }
  getShipSpareData(shipSpareId: number, vesselId) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipSpareData?shipSpareId=${shipSpareId}&vesselId=${vesselId}`,
      httpOptions,
    );
  }
  //#endregion

  //#region  Ship Spare Parts Master

  GetShipSpareslist(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterShipSparesPartsMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}&Excel=${formData.excel}&CriticalStatus=${formData.criticalStatus}`,
      httpOptions,
    );
  }

  ShipComponentSearch(formData): Observable<any> {
    var vesselIds =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipComponentSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselId=${vesselIds}&InventoryCode=${formData.inventoryCode}&FilterType=${formData.filterType}&InventoryName=${formData.inventoryName}&PartNo=${formData.partNo}&PriorityId=${formData.priorityId}&CategoryId=${formData.categoryId}&Critical=${formData.critical}&Hazardous=${formData.hazardous}&IsOwnerEssential=${formData.isOwnerEssential}&FleetId=${formData.fleetId}`,
      httpOptions,
    );
  }

  ExcelShipSpareslist(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}excelShipSparesPartsMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }

  archiveShipSpareParts(shipSparePartsMasters: any[]): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}archiveSpareParts/`,
      shipSparePartsMasters,
      httpOptions,
    );
  }
  UnArchiveShipSpareParts(shipSparePartsMasters: any[]): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}UnArchiveShipSpareParts/`,
      shipSparePartsMasters,
      httpOptions,
    );
  }
  AddShipSpareParts(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipSpareParts', formData)
      .pipe(catchError(this.handleError));
  }

  AddShipSparePartsOther(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipSparePartsOther', formData)
      .pipe(catchError(this.handleError));
  }

  getSparePartsbyid(id): Observable<any> {
    const newurl = `${this.linkurl}getbyid/${id}`;
    return this.httpClient
      .get<any>(this.linkurl + 'getSparePartsbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  // GetComponentSpareList(ShipSpareId): Observable<any> {
  //   return this.httpClient.get<any[]>(`${this.linkurl}getComponentSpare/${ShipSpareId}`, httpOptions);
  // }
  GetComponentSpareList(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getComponentSpare?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword.replace('#', '%23')}&ShipSpareId=${formData.shipSpareId}`,
      httpOptions,
    );
  }

  //#endregion

  //#region  Ship Attachmets

  getmattachment(status, pagename, mid): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getattachment/${status}/${pagename}/${mid}`,
      httpOptions,
    );
  }

  // getfiles(id): Observable<any> {
  //   return this.httpClient.get<any[]>(`${this.linkurl}getfiles/${id}`, httpOptions);
  // }
  getfiles(id: number): Observable<Blob> {
    return this.httpClient.get(`${this.linkurl}getfiles/${id}`, {
      responseType: 'blob',
    });
  }

  loadAllCommentsattachment(status, pagename, mid): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getAllCommentsattachment/${status}/${pagename}/${mid}`,
      httpOptions,
    );
  }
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
    // return null;
    return this.httpClient
      .post(this.linkurl + 'addattachment', formData)
      .pipe(catchError(this.handleError));
  }

  GetattachmentById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getattachmentbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getSpareAssemblyById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'spareAssembly/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region Spare Parts Master
  //Get PMS Group data
  GetComponentCounterLinks(status, componentId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}componentCounterLinks/${status}/${componentId}`,
      httpOptions,
    );
  }
  GetComponentCounterLinkss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}componentCounterLinksss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&CounterId=${formData.counterId}`,
      httpOptions,
    );
  }
  GetCounterName(status, componentId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetCounterName/${status}/${componentId}`,
      httpOptions,
    );
  }

  GetCurrentCounter(status, counterId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetCurrentCounter/${status}/${counterId}`,
      httpOptions,
    );
  }
  GetDuedate(status, ShipComponentJobLinkId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetDuedate/${status}/${ShipComponentJobLinkId}`,
      httpOptions,
    );
  }
  GetCounterData(status, counterId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetCounterData/${status}/${counterId}`,
      httpOptions,
    );
  }

  GetCounterCompJobLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}jobCounterCompLinks?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&CounterId=${formData.counterId}`,
      httpOptions,
    );
  }

  GetCounterJobLink(counterId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}jobCounterLinks/${counterId}`,
      httpOptions,
    );
  }
  GetCounterJobLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}jobCounterLinkss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&CounterId=${formData.counterId}`,
      httpOptions,
    );
  }

  //Get PMS by id
  GetComponentCounterById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getComponentCounterById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive PMS data
  ArchiveComponentCounter(formData): Observable<string> {
    return this.httpClient
      .post<string>(`${this.linkurl}archiveComponentCounter/`, formData)
      .pipe(catchError(this.handleError));
  }
  //Add New PMS
  AddComponentCounter(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addComponentCounter', formData)
      .pipe(catchError(this.handleError));
  }

  loadGroupsautodata(query: string) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}searchGroups/${query}`,
      httpOptions,
    );
  }
  getShipComponentwithvessel(vesselId, compIds: string): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipComponentwithvessel/${vesselId}/${compIds}`,
      httpOptions,
    );
  }

  //Get PMS by id
  GetShipComponentList(vesselId, counterId): Observable<any> {
    return this.httpClient
      .get<any>(
        `${this.linkurl}shipComponentList/${vesselId}/${counterId}`,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }
  GetShipComponentLists(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}ShipComponentLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword?.replace('#', '%23')}&VesselId=${formData.vesselId}&CounterId=${formData.counterId}`,
      httpOptions,
    );
  }
  //#endregion

  //#region Ship-Component-Maintenance Liniking

  //Get PMS by id
  GetJobList(vesselId, componentId): Observable<any> {
    return this.httpClient
      .get<any>(
        this.linkurl + 'shipJobList/' + vesselId + '/' + componentId,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }
  GetJobListss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipJobListss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword.replace('&', '%26')}&ShipComponentId=${formData.shipComponentId}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }

  GetComponentJobLink(status, componentId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipComponentJobLinks/${status}/${componentId}`,
      httpOptions,
    );
  }
  GetComponentJobLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipComponentJobLinkss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ShipComponentId=${formData.shipComponentId}`,
      httpOptions,
    );
  }
  GetmaintenanceForecast(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipMaintenanceForecast?PageNumber=${formData.pageNumber}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  GetmaintenanceForecastBySP(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipMaintenanceDirectCompleteBySP?PageNumber=${formData.pageNumber}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}&Type=${formData.type}&Site=${formData.site}`,
      httpOptions,
    );
  }
  GetmaintenanceForecastByTiles(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipMaintenanceForecastByTiles?PageNumber=${formData.pageNumber}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&JobType=${formData.jobType}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  GetmaintenanceForecastCalender(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipMaintenanceForecastCalender?PageNumber=${formData.pageNumber}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}&SelectDueDate=${formData.selectDueDate}`,
      httpOptions,
    );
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
  DirectCompleteSearch(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselDirect;
    return this.httpClient.get<any[]>(
      `${this.linkurl}DirectCompleteSearch?VesselIds=${vesselId}&FleetId=${formData.fleetId}
      &ComponentIds=${formData.componentIds}&ResponsibilityDirect=${formData.responsibilityDirect}&GroupDirect=${formData.groupDirect}
      &JobTypeId=${formData.jobTypeId}&JobGroupId=${formData.jobGroupId}&JobStatus=${formData.jobStatus}&FrequencyType=${formData.frequencyType}
      &PriorityId=${formData.priorityId}&ComponentCritical=${formData.componentCritical}&OwnerEssential=${formData.ownerEssential}
      &MaintenanceCritical=${formData.maintenanceCritical}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}
      &DateType=${formData.dateType}&FilterType=${formData.filterType}&PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &DateTypeInput=${formData.dateTypeInput}&Excel=${formData.excel}&Frequency=${formData.frequency}`,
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
  GetPostPoneJobs(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}postponeJobs?PageNumber=${formData.pageNumber}&FromDate=${formData.fromDate}
      &ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}
      &VesselId=${formData.vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  //#region  Defect Management

  // getDefectList(formData): Observable<any> {
  //   var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;
  //   return this.httpClient.get<any[]>(`${this.linkurl}DefectPaginate?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
  //     &Status=${formData.status}&KeyWord=${formData.keyword}&Type=${formData.type}&VesselId=${vesselId}&FleetId=${formData.fleetId}
  //     &Excel=${formData.excel}&DefectStatus=${formData.defectStatus}&DueStatus=${formData.dueStatus}`, httpOptions);
  // }

  getDefectList(formData: any): Observable<any> {
    formData.vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient
      .get<any>(this.linkurl + 'DefectPaginate', { params: formData })
      .pipe(catchError(this.handleError));
  }

  DefectModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetDefectModifyColumn/${userId}/${tableName}`,
      {
        headers: new HttpHeaders().set(
          'HeaderName',
          JSON.stringify(HeaderName),
        ),
      },
    );
  }
  updateDefectModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}updateDefectModifyColumn/`,
      VendorColumn,
      httpOptions,
    );
  }

  getOverdueDefectList(formData: any): Observable<any> {
    formData.vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient
      .get<any>(this.linkurl + 'overdueDefectList', { params: formData })
      .pipe(catchError(this.handleError));
  }

  ReverseDefectStatus(defectId: any): Observable<string> {
    return this.httpClient.post<string>(
      this.linkurl + 'reverseDefectStatus/' + defectId,
      httpOptions,
    );
  }
  // getSEPDefectList(formData): Observable<any> {
  //   var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;
  //   return this.httpClient.get<any[]>(`${this.linkurl}SepDefectPaginate?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
  //     &Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}
  //     &isChanged=${formData.isChanged}&Type=${formData.type}`, httpOptions);
  // }

  getSEPDefectList(formData: any): Observable<any> {
    formData.vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient
      .get<any>(this.linkurl + 'SepDefectPaginate', { params: formData })
      .pipe(catchError(this.handleError));
  }

  getSEPListByComp(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getSEPListByComp/${id}`,
      httpOptions,
    );
  }
  UnArchiveDefectData(defect: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveDefect/`,
      defect,
      httpOptions,
    );
  }
  archiveDefect(defect: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveDefect/`,
      defect,
      httpOptions,
    );
  }

  defectToSEP(defectId: any): Observable<string> {
    return this.httpClient.post<string>(
      this.linkurl + 'defectToSEP/' + defectId,
      httpOptions,
    );
  }

  sepToDefect(defectId: any): Observable<string> {
    return this.httpClient.post<string>(
      this.linkurl + 'sepToDefects/' + defectId,
      httpOptions,
    );
  }

  AddDefectData(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addDefect', formData)
      .pipe(catchError(this.handleError));
  }

  AddSEPDefectData(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addSEPDefect', formData)
      .pipe(catchError(this.handleError));
  }

  GetDefectDataId(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'GetDefectyById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  CancelDefectPostpone(defectId): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'CancelDefectPostpone/' + defectId, httpOptions)
      .pipe(catchError(this.handleError));
  }

  loadComponentautodata(query: string, vesselId) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}searchShipComponents/${query}/${vesselId}`,
      httpOptions,
    );
  }
  loadComponentautodataWithoutVessel(query: string) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}SearchShipComponentsWithoutVessel/${query}`,
      httpOptions,
    );
  }
  getDefectNumber(defectId, status): Observable<any> {
    return this.httpClient
      .get<any>(
        this.linkurl + 'getDefectNumber/' + defectId + '/' + status,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }

  // defectPostpone(formData): Observable < any > {
  //   return this.httpClient.post<any> (`${this.linkurl}defectPostpone`, formData);
  // }
  defectPostpone(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'defectPostpone', formData)
      .pipe(catchError(this.handleError));
  }
  editDefectPostpone(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'editDefectPostpone', formData)
      .pipe(catchError(this.handleError));
  }
  GetDefectPostponeList(defectId): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'GetDefectPostponeList/' + defectId, httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetDefectPostponeListByDefectId(defectId): Observable<any> {
    return this.httpClient
      .get<any>(
        this.linkurl + 'GetDefectPostponeListByDefectId/' + defectId,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }

  HideDefects(hideDefects: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}hideDefect/`,
      hideDefects,
      httpOptions,
    );
  }
  UnHideDefects(hideDefects: any[]): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}unHideDefects/`,
      hideDefects,
      httpOptions,
    );
  }

  loadShipSpareAssemblyautodata(query: string, vesselId) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}searchShipSpareAssembly/${query}/${vesselId}`,
      httpOptions,
    );
  }
  //#endregion

  //#region  Defect Postpone

  GetPostPoneDefects(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}postponeDefects?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}&FleetId=${formData.fleetId}
      &Excel=${formData.excel}`,
      httpOptions,
    );
  }

  GetSEPPostPoneDefects(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}postponeSEPDefects?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}&FleetId=${formData.fleetId}
      &Excel=${formData.excel}`,
      httpOptions,
    );
  }

  DefectStatusOpen(id): Observable<any> {
    return this.httpClient
      .post<any>(`${this.linkurl}addDefectStatusOpen/${id}`, httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetDefectPostPoneById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'GetDefectPostPoneById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region Defect Comments

  AddDefectComments(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addDefectComments', formData)
      .pipe(catchError(this.handleError));
  }
  // AddCloseDefectSubmit(formData): Observable<any> {
  //   return this.httpClient.post<any>(this.linkurl + 'addDefectComments', formData)
  //   .pipe(catchError(this.handleError));
  // }

  AddCloseDefectSubmit(formData): Observable<any> {
    return this.httpClient.post<any[]>(
      `${this.linkurl}CloseDefectSubmit?DefectId=${formData.defectId}
      &RectifiedDate=${formData.rectifiedDate}&Remarks=${formData.remarks}&Site=${formData.site}`,
      httpOptions,
    );
  }

  GetDefectComments(vesselId, defectId): Observable<any> {
    return this.httpClient
      .get<any>(
        this.linkurl + 'GetDefectComments/' + vesselId + '/' + defectId,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }
  // AcknowledgeAll(defectId): Observable<any> {
  //   return this.httpClient.post<any[]>(`${this.linkurl}AcknowledgeAll/`, httpOptions);
  // }
  AcknowledgeAll(defectId): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'AcknowledgeAll/' + defectId, httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetMyDefectComments(vesselId, defectId): Observable<any> {
    return this.httpClient
      .get<any>(
        this.linkurl + 'GetMyDefectComments/' + vesselId + '/' + defectId,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  PMS Overview Search

  ComponentSearch(formData): Observable<any> {
    var vesselIds =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}ComponentSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &VesselId=${vesselIds}&ComponentIds=${formData.component}&PriorityId=${formData.priorityId}
      &ComponentTypeIds=${formData.componentTypes}&Critical=${formData.critical}&FilterType=${formData.filterType}
      &ComponentFilterType=${formData.componentFilterType}&type=${formData.type}&ComponentCategoryIds=${formData.componentCategoryIds}
      &MakerId=${formData.makerId}&KeyWord=${formData.textSearch}&FleetId=${formData.fleetId}`,
      httpOptions,
    );
  }
  //#endregion

  //#region  Inventory Side Search
  InventorySpareSearch(formData): Observable<any> {
    // var vesselId=environment.location=='Vessel'?null:formData.vessel;
    return this.httpClient.get<any[]>(
      `${this.linkurl}InventorySpareSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselIds=${formData.vesselId}&FilterType=${formData.filterType}&InventoryCode=${formData.inventoryCode}&InventoryName=${formData.inventoryName}&PartNumber=${formData.partNumber}&ShipSpareAssemblyId=${formData.shipSpareAssemblyId}&PriorityId=${formData.priorityId}&CategoryId=${formData.categoryId}&PositionId=${formData.positionId}&ShipComponentId=${formData.shipComponentId}&Critical=${formData.critical}&Hazardous=${formData.hazardous}&Excel=${formData.excel}&RobFilter=${formData.robFilter}&IsOwnerEssential=${formData.isOwnerEssential}`,
      httpOptions,
    );
  }

  InventoryStoreSearch(formData): Observable<any> {
    // var vesselId=environment.location=='Vessel'?null:formData.vessel;
    return this.httpClient.get<any[]>(
      `${this.linkurl}InventoryStoreSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselIds=${formData.vesselId}&Critical=${formData.critical}&FilterType=${formData.filterType}&PartNumber=${formData.partNo}&InventoryName=${formData.inventoryName}&InventoryTypeId=${formData.inventoryTypeId}&GroupId=${formData.groupId}`,
      httpOptions,
    );
  }

  //#endregion

  GetmaintenanceForecastSideNav(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipMaintenanceForecastSideNav?PageNumber=${formData.pageNumber}
      &PageSize=${formData.pageSize}&Status=${formData.status}&jobTypeId=${formData.jobTypeId}&jobGroupId=${formData.jobGroupId}
      &critical=${formData.critical}`,
      httpOptions,
    );
  }
  GetmaintenanceDirectComplete(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;

    return this.httpClient.get<any[]>(
      `${this.linkurl}shipMaintenanceDirectCompleteBySP?PageNumber=${formData.pageNumber}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}&Type=${formData.type}&Site=${formData.site}`,
      httpOptions,
    );
  }

  GetPMSdata(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}getPMSdata?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}&OverDueStatus=${formData.overDueStatus}&PostponeStatus=${formData.postponeStatus}`,
      httpOptions,
    );
  }

  GetmaintenanceDirectCompleteCard(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;

    return this.httpClient.get<any[]>(
      `${this.linkurl}shipMaintenanceDirectCompleteCard?PageNumber=${formData.pageNumber}
      &FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}
      &KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&JobType=${formData.jobType}
      &Excel=${formData.excel}`,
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
      &PageSize=${formData.pageSize}&VesselId=${vesselId}&FleetId=${formData.fleetId}&SelectedDate=${formData.selectedDate}
      &Type=${formData.type}&Excel=${formData.excel}`,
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
  GetPostponeByCalender(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetPostponeByCalender?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &VesselId=${vesselId}&FleetId=${formData.fleetId}&SelectedDate=${formData.selectedDate}&Type=${formData.type}
      &Excel=${formData.excel}`,
      httpOptions,
    );
  }
  GetmaintenanceDirectCalender(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId == null || formData.vesselId == undefined
          ? 0
          : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipMaintenanceDirectCalender?PageNumber=${formData.pageNumber}
      &FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}
      &KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}
      &SelectDueDate=${formData.selectDueDate}`,
      httpOptions,
    );
  }
  LoadDueCountsCalender(id, today, fleetId): Observable<any> {
    var vesselId = environment.location == 'Vessel' ? environment.vesselId : id;
    return this.httpClient.get<any[]>(
      `${this.linkurl}LoadDueCountsCalender/${vesselId}/${today}/${fleetId}`,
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
  GetDueCount(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}getDueCount?PageNumber=${formData.pageNumber}&FromDate=${formData.fromDate}
      &ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}
      &VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}&CurrentDate=${formData.currentDate}`,
      httpOptions,
    );
  }

  submitCancelJob(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}submitCancelJob`,
      formData,
    );
  }
  CompleteJob(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}completeJob`, formData);
  }
  EditWorkOrder(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}editWorkOrder`, formData);
  }
  DraftJob(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}draftJob`, formData);
  }
  JobPlanSubmit(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}jobPlansSubmit`, formData);
  }
  JobPlanDirectSubmit(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}jobPlanDirectSubmit`,
      formData,
    );
  }
  JobPlanPostpone(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}postponeJob`, formData);
  }

  ApprovePostpone(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}approvePostpone`,
      formData,
    );
  }
  ApproveDefectPostpone(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}approveDefectPostpone`,
      formData,
    );
  }
  GetEstimatedDate(jobForcastId, frequency, pNo, type) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getEstimationDate/${jobForcastId}/${pNo}/${frequency}/${type}`,
      httpOptions,
    );
  }

  GetmaintenanceForecastById(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}shipMaintenanceForecastById/${id}`,
      httpOptions,
    );
  }
  GetShipChildComponent(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipChildComponent/${id}`,
      httpOptions,
    );
  }
  GetShipChildComponentss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getShipChildComponentss?PageNumber=${formData.pageNumber}
      &PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}
      &FleetId=${formData.fleetId}&ShipComponentId=${formData.shipComponentId}`,
      httpOptions,
    );
  }

  //#region  Work Order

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
  GetWorkOrderListCalender(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}WorkOrderListsCalender?PageNumber=${formData.pageNumber}
      &PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}
      &FleetId=${formData.fleetId}&Excel=${formData.excel}&SelectDueDate=${formData.selectDueDate}`,
      httpOptions,
    );
  }
  // GetWorkOrderList(formData): Observable<any> {
  //   return this.httpClient.get<any[]>(`${this.linkurl}WorkOrderLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}`, httpOptions);
  //  }
  // GetCompletedWorkOrderList(formData): Observable<any> {
  //   var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;

  //   return this.httpClient.get<any[]>(`${this.linkurl}CompletedWorkOrderLists?PageNumber=${formData.pageNumber}
  //     &FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&Type=${formData.type}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}`, httpOptions);
  // }
  GetCompletedWorkOrderList(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;

    return this.httpClient.get<any[]>(
      `${this.linkurl}CompletedWorkOrderListBySP?PageNumber=${formData.pageNumber}
      &FromDate=${formData.fromDate}&ToDate=${formData.toDate}&PageSize=${formData.pageSize}&Status=${formData.status}&Type=${formData.type}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&Excel=${formData.excel}&SortField=${formData.sortField}&SortOrder=${formData.sortOrder}`,
      httpOptions,
    );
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

  MaintenanceHistorySearch(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}MaintenanceHistorySearchBySP?VesselIds=${vesselId}&FleetId=${formData.fleetId}&ComponentIds=${formData.componentIds}&ResponsibilitySearch=${formData.responsibilitySearch}&JobTypeId=${formData.jobTypeId}&JobGroupId=${formData.jobGroupId}&FrequencyType=${formData.frequencyType}&Frequency=${formData.frequency}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&ComponentCritical=${formData.componentCritical}&MaintenanceCritical=${formData.maintenanceCritical}&ClosedAsOverdue=${formData.closedAsOverdue}&FilterType=${formData.filterType}&PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&ColumnName=${formData.columnName}&SearchText=${formData.searchText}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  CompletedJobsSearch(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel' ? environment.vesselId : formData.vessel;
    return this.httpClient.get<any[]>(
      `${this.linkurl}CompletedWorkOrderSearch?VesselIds=${vesselId}&FleetId=${formData.fleetId}&WoComponentIds=${formData.componentIds}&ResponsibilityWorkOrder=${formData.responsibility}&JobTypeId=${formData.jobTypeId}&JobGroupId=${formData.jobGroupId}&FrequencyType=${formData.frequencyType}&PriorityId=${formData.priorityId}&ComponentCritical=${formData.componentCritical}&MaintenanceCritical=${formData.maintenanceCritical}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&DateType=${formData.dateType}&FilterType=${formData.filterType}&PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&DateTypeInput=${formData.dateTypeInput}`,
      httpOptions,
    );
  }

  getjobCompletionbyid(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getjobCompletionbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getComponentJob(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getComponentJob/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getWorkOrder(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getWorkOrder/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getWorkOrderdetail(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getWorkOrderdetail/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  WorkOrderSpareSubmit(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}workOrderSpareSubmit`,
      formData,
    );
  }

  GetCompletedjobs(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}completedjobs?id=${id}`,
      httpOptions,
    );
  }

  GetCompletedjobsByJobForcastId(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}completedjobsByJobForcastId?id=${id}`,
      httpOptions,
    );
  }
  GetjobsHistoryByJFId(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}jobsHistoryByJobId?id=${id}`,
      httpOptions,
    );
  }
  //#endregion

  GetDefectPostponeDetailById(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}defectPostponeDetailById/${id}`,
      httpOptions,
    );
  }
  GetJobPostponeDetailById(id): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}jobPostponeDetailById/${id}`,
      httpOptions,
    );
  }
  //Get PMS by id
  GetComponentJobLinkById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getShipComponentJobLinkById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive PMS data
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
  //Add New PMS
  AddComponentJobLink(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addShipComponentJobLink', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  Ship Spare Assemblys
  getspareAssemblys(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}spareAssemblys?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${(formData.keyword.replace('#', '%23'), formData.keyword.replace('&', '%26'))}&VesselId=${formData.vesselId}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  ExcelspareAssemblys(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}excelspareAssemblys?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${formData.vesselId}`,
      httpOptions,
    );
  }
  getspareAssembly(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}spareAssemblies/${status}`,
      httpOptions,
    );
  }
  getspareAssemblyByVessel(status, vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}spareAssembliesByVessel/${status}/${vesselId}`,
      httpOptions,
    );
  }
  archiveSpareAssembly(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveSpareAssembly/`,
      jobType,
      httpOptions,
    );
  }
  UnArchiveSpareAssembly(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnArchiveSpareAssembly/`,
      jobType,
      httpOptions,
    );
  }
  addSpareAssembly(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addSpareAssembly', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetAssemblySpares(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}assemblySpare?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&ShipSpareAssemblyId=${formData.shipSpareAssemblyId}`,
      httpOptions,
    );

    //test
  }
  //#region  Inventoryexplore
  Getspareassemblylist(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}sparebyAssembly?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Keyword=${formData.keyword}&ShipId=${formData.shipId}&SpareId=${formData.spareId}&VesselId=${formData.vesselId}
      &Excel=${formData.excel}`,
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
  getStores(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getStores?ShipId=${formData.shipId}&GroupId=${formData.groupId}
      &PageSize=${formData.pageSize}&PageNumber=${formData.pageNumber}&Excel=${formData.excel}&Keyword=${formData.keyword}`,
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
  // getStores(shipId,groupId,formData): Observable<any> {
  //   return this.httpClient.get<any[]>(`${this.linkurl}getStores/${shipId}/${groupId}/${formData.pageNumber}/${formData.pageSize}/${formData.excel}`, httpOptions);
  // }

  getItemsByLocation(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getItemsByLocation?ShipId=${formData.shipId}&LocationId=${formData.locationId}
      &PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Excel=${formData.excel}&Keyword=${formData.keyword}`,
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
  GetInventoryexploreHierarchyByKeyword(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterInventoryExplorer?PageNumber=${formData.pageNumber}
      &PageSize=${formData.pageSize}&Status=${'0'}&VesselId=${formData.vesselId}&ComponentId=${formData.componentId}
      &type=${formData.type}&Keyword=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  Getexceldata(seletedvesselidexcel, exceltype): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetexceldataCriticalSpare/${seletedvesselidexcel}/${exceltype}`,
      httpOptions,
    );
  }

  GetCrticalSpare(vesselId, type = 'critical'): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}CriticalSparePDF/${vesselId}/${type}`,
      httpOptions,
    );
  }

  //#endregion

  //#endregion

  GetWorkOrderSpares(status, WorkOrderId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}WorkOrderSpares/${status}/${WorkOrderId}`,
      httpOptions,
    );
  }

  deleteSparePartsConsumption(user: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}deleteSparePartsConsumption/`,
      user,
      httpOptions,
    );
  }

  // GetWorkOrderSparesList(componentId,workOrderId,currentPage,pageSize): Observable<any> {
  //   return this.httpClient.get<any[]>(`${this.linkurl}workOrderSparesList/${componentId}/${workOrderId}/${currentPage}/${pageSize}`, httpOptions);
  // }

  GetWorkOrderSparesList(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}workOrderSparesList?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword}&ShipCompoId=${formData.shipCompoId}&WorkOrderId=${formData.workOrderId}`,
      httpOptions,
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

  //#region Location Group Tree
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
  //#region Location Group Tree
  getLocationPositions(locationGroupId): Observable<any> {
    return this.httpClient.get<any>(
      `${this.linkurl}getLocationPositions/${locationGroupId}`,
    );
  }

  AddLocationPosition(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addLocationPosition', formData)
      .pipe(catchError(this.handleError));
  }

  ComponentsPosition(PositionId, VesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}componentsPosition/${PositionId}/${VesselId}`,
      httpOptions,
    );
  }
  ComponentsPositions(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}componentsPositions?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${'0'}&VesselId=${formData.vesselId}&PositionId=${formData.positionId}&Keyword=${formData.keyword}`,
      httpOptions,
    );
  }
  SparesByPosition(PositionId, VesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}sparesByPosition/${PositionId}/${VesselId}`,
      httpOptions,
    );
  }
  SparesByPositions(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}sparesByPositions?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${'0'}&VesselId=${formData.vesselId}&PositionId=${formData.positionId}&Keyword=${formData.keyword}`,
      httpOptions,
    );
  }
  ComponentsLocation(locationGroupId, VesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}componentsLocation/${locationGroupId}/${VesselId}`,
      httpOptions,
    );
  }

  SparesByLocation(locationGroupId, VesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}sparesByLocation/${locationGroupId}/${VesselId}`,
      httpOptions,
    );
  }

  RemovePositionLink(LocationPositionId): Observable<any> {
    return this.httpClient.delete<any[]>(
      `${this.linkurl}removePositionLink/${LocationPositionId}`,
      httpOptions,
    );
  }
  RemoveLocationGroup(LocationGroupId): Observable<any> {
    return this.httpClient.delete<any[]>(
      `${this.linkurl}removeLocationGroup/${LocationGroupId}`,
      httpOptions,
    );
  }

  getPositionsLink(shipId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}positionsLink/${shipId}`,
      httpOptions,
    );
  }

  //#endregion

  AddStoreitems(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'AddStoreitems', formData)
      .pipe(catchError(this.handleError));
  }

  //#region Inventory Explorer

  // SpareAssemblyExplorer(vesselId): Observable<any> {
  //   return this.httpClient.get<any[]>(`${this.linkurl}spareAssemblyExplorer/${vesselId}`, httpOptions);
  // }
  SpareAssemblyExplorer(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}spareAssemblyExplorer?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselId=${vesselId}&KeyWord=${formData.keyword}`,
      httpOptions,
    );
  }
  // SpareAssemblyExplorer(vesselId): Observable<any> {
  //   return this.httpClient.get<any[]>(`${this.linkurl}spareAssemblyExplorer/${vesselId}`, httpOptions);
  // }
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

  //#endregion
  StockReconciliation(isStore, formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}stockReconciliation/${isStore}`,
      formData,
    );
  }

  getStockReconciliation(type, shipSpareId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getStockReconciliations/${type}/${shipSpareId}`,
      httpOptions,
    );
  }

  //#region  Add to cart
  getUserRoleMap(site: string): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getRoleMap/${site}`,
      httpOptions,
    );
  }

  SubmitAddToCakt(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}addToCart`, formData);
  }

  ViewCartlist(shipId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}ViewCartlist/${shipId}`,
      httpOptions,
    );
  }
  ViewCartlists(shipId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}ViewCartlists/${shipId}`,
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

  RequiredQuantitySubmit(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}requiredQuantitySubmit`,
      formData,
    );
  }

  viewCardDelete(requisitionCartIds): Observable<any> {
    return this.httpClient.post<any[]>(
      `${this.linkurl}viewCardDelete/${requisitionCartIds}`,
      httpOptions,
    );
  }
  getCartItemBySpareId(shipSpareId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getCartItemBySpareId/${shipSpareId}`,
      httpOptions,
    );
  }
  getRequisitionCarts(status, vesselId): Observable<any> {
    return this.httpClient
      .get<
        any[]
      >(`${this.linkurl}requisitionCarts/${status}/${vesselId}`, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  // pms overfiew file explorer attchmet deatail data

  getattachmenttype(attachmenttypeId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getAttachmentType/${attachmenttypeId}`,
      httpOptions,
    );
  }

  getFile(attachmenttypeId): Observable<any> {
    return this.httpClient
      .get<any[]>(`${this.linkurl}getFile/${attachmenttypeId}`, httpOptions)
      .pipe(catchError(this.handleError));
  }

  removeComponent(counterComponentLinkId): Observable<any> {
    return this.httpClient.post<any[]>(
      `${this.linkurl}removeComponent/${counterComponentLinkId}`,
      httpOptions,
    );
  }

  //#region Get Similar Components
  getSimilarComps(ShipComponentId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getSimilarComps/${ShipComponentId}`,
      httpOptions,
    );
  }
  //#region
  GetCartItemsInfo(Type, vesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterCartItemsInfo/${Type}/${vesselId}`,
      httpOptions,
    );
  }

  //#region  Certificate Management

  //#region  IssuedBy

  getIssuedBy(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}IssuedBys/${status}`,
      httpOptions,
    );
  }
  getIssuedByPagination(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}issuedByPagination?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  addIssuedBy(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addIssuedBy', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getIssuedById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'IssuedBy/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  UnarchiveIssuedBy(issuedBys: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnarchiveIssuedBy/`,
      issuedBys,
      httpOptions,
    );
  }
  archiveIssuedBy(issuedBys: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveIssuedBy/`,
      issuedBys,
      httpOptions,
    );
  }
  //#endregion

  //#region  Flag-State

  getFlagStates(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}flagStates/${status}`,
      httpOptions,
    );
  }
  getFlagStatePagination(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}flagStatePagination?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  addFlageState(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addFlagState', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getFlagStateById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'flagState/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  UnarchiveFlagState(flagStates: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnarchiveFlagState/`,
      flagStates,
      httpOptions,
    );
  }
  archiveFlagState(flagStates: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveFlagState/`,
      flagStates,
      httpOptions,
    );
  }
  //#endregion

  //#region  Vessel-Certificate
  getCertificates(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificates/${status}`,
      httpOptions,
    );
  }
  certificateSearch(): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificateSearch`,
      httpOptions,
    );
  }
  certificateExplorers(): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificateExplorersss`,
      httpOptions,
    );
  }

  getCertificatePagination(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}CertificatePagination?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  addCertificate(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addCertificate', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getCertificateById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'certificate/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  UnarchiveCertificate(certificates: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}unarchiveCertificate/`,
      certificates,
      httpOptions,
    );
  }
  archiveCertificate(flagStates: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveCertificate/`,
      flagStates,
      httpOptions,
    );
  }
  //#endregion

  //#region  Certificate Groups

  getCertificateGroups(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificateGroups/${status}`,
      httpOptions,
    );
  }

  getCertificateGroupsPagination(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificateGroupsPagination?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }
  addCertificateGroups(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addCertificateGroup', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getCertificateGroupById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'certificateGroup/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  UnarchiveCertificateGroup(flagStates: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnarchiveCertificateGroup/`,
      flagStates,
      httpOptions,
    );
  }
  archiveCertificateGroup(flagStates: any[]): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}archiveCertificateGroup/`,
      flagStates,
      httpOptions,
    );
  }

  //#endregion

  //#region  Certificate Linking

  getLinkingCertificates(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}linkingCertificates/${status}`,
      httpOptions,
    );
  }

  AddGroupCertificateLinking(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addGroupCertificateLinking', formData)
      .pipe(catchError(this.handleError));
  }

  getLinkingCertificatesById(groupId, keyword): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}linkingCertificatesById/${groupId}/${keyword}`,
      httpOptions,
    );
  }
  DelinkGroupCertificate(certificateGroupLinkId): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}delinkGroupCertificate/${certificateGroupLinkId}`,
      httpOptions,
    );
  }
  //#endregion

  //#region  Certificate Schedule
  getCertificateSchedule(certificateGroupLinkId): Observable<any> {
    return this.httpClient.get<any>(
      this.linkurl + 'certificateSchedule/' + certificateGroupLinkId,
      httpOptions,
    );
  }

  getScheduleData(certificateGroupLinkId): Observable<any> {
    return this.httpClient
      .get<any>(
        this.linkurl + 'getScheduleData/' + certificateGroupLinkId,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }
  addCertificateSchedule(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addCertificateSchedule', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  loadPortsautodata(query: string) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}searchPorts/${query}`,
      httpOptions,
    );
  }
  //#endregion

  //#region  Certificate Link Vessels

  LinkVesselCertificate(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'linkVesselCertificate', formData)
      .pipe(catchError(this.handleError));
  }

  getVesselsforCertificateLink(certificateGroupLinkId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}vessels/${certificateGroupLinkId}`,
      httpOptions,
    );
  }
  getCertificateLinkedVessels(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificateLinkedVessels?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&CertificateGroupLinkId=${formData.certificateGroupLinkId}`,
      httpOptions,
    );
  }

  ArchiveLinkedVessels(vesselCertificateId): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}archiveLinkedVessel/${vesselCertificateId}`,
      httpOptions,
    );
  }
  UnArchiveLinkedVessels(vesselCertificateId): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}unArchiveLinkedVessel/${vesselCertificateId}`,
      httpOptions,
    );
  }
  //#endregion

  //#region  Certificate Explorer
  getCertificateExplorers(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificateExplorers?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&Type=${formData.type}&KeyWord=${formData.keyword}&Excel=${formData.excel}&VesselIds=${vesselId}&PdfType=${formData.pdfType}&CertType=${formData.certType}`,
      httpOptions,
    );
  }
  getCertificateExplorersNew(formData): Observable<any> {
    // certificateExplorersNew
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificateExplorers?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&Type=${formData.type}&KeyWord=${formData.keyword}&Excel=${formData.excel}&VesselIds=${vesselId}&PdfType=${formData.pdfType}&CertType=${formData.certType}`,
      httpOptions,
    );
  }

  getCertificateExplorersNewSP(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificateExplorersSP?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&Type=${formData.type}&KeyWord=${formData.keyword}&Excel=${formData.excel}&VesselId=${vesselId}&FleetId=${formData.fleetId}&PdfType=${formData.pdfType}&CertType=${formData.certType}`,
      httpOptions,
    );
  }

  getOverdueCertificates(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}overdueCertificates?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&VesselId=${vesselId}&FleetId=${formData.fleetId}&OverDueStatus=${formData.overDueStatus}&Type=${formData.type}`,
      httpOptions,
    );
  }
  CertificatePDF(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}CertificatePDF?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&Type=${formData.type}&KeyWord=${formData.keyword}&Excel=${formData.excel}&VesselId=${vesselId}&FleetId=${formData.fleetId}&PdfType=${formData.pdfType}&CertType=${formData.certType}`,
      httpOptions,
    );
  }

  getCertificateExplorersStatus(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificateExplorersStatus/${status}`,
      httpOptions,
    );
  }
  archiveCertificateExplorer(attachmentType: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveCertificateExplorer/`,
      attachmentType,
      httpOptions,
    );
  }
  UnarchiveCertificateExplorer(attachmentType: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnarchiveCertificateExplorer/`,
      attachmentType,
      httpOptions,
    );
  }

  CertificateSearchPDF(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}CertificateSearchPDF?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselIds=${formData.vessel}&FilterType=${formData.filterType}&type=${formData.type}&Location=${formData.location}&FleetId=${formData.fleetId}&DateType=${formData.dateType}&DateTypeInput=${formData.dateTypeInput}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&CertificateGroups=${formData.certificateGroups}&CertificateExplorers=${formData.certificateExplorers}&Types=${formData.types}&PdfType=${formData.pdfType}`,
      httpOptions,
    );
  }

  CertificateExplorerSearch(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}CertificateExplorerSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&VesselIds=${formData.vesselIds}&FilterType=${formData.filterType}&type=${formData.type}&Location=${formData.location}&DateType=${formData.dateType}&DateTypeInput=${formData.dateTypeInput}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&CertificateGroups=${formData.certificateGroups}&CertificateExplorers=${formData.certificateExplorers}&Types=${formData.types}&PdfType=${formData.pdfType}&PortId=${formData.portId}&ShipComponentId=${formData.shipComponentId}&FlagStates=${formData.flagStates}&CertType=${formData.certType}`,
      httpOptions,
    );
  }

  GetattachmentByVesselCertificateId(id, type): Observable<any> {
    return this.httpClient
      .get<any>(
        this.linkurl + 'getattachmentByVesselCertificateId/' + id + '/' + type,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }

  CertificateExplorerModifyColumn(
    userId,
    tableName,
    HeaderName,
  ): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetCertificateExplorerModifyColumn/${userId}/${tableName}`,
      {
        headers: new HttpHeaders().set(
          'HeaderName',
          JSON.stringify(HeaderName),
        ),
      },
    );
  }

  updateCertificateExplorerModifyColumn(
    VendorColumn: any[],
  ): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}updateCertificateExplorerModifyColumn/`,
      VendorColumn,
      httpOptions,
    );
  }

  //#endregion

  //#region Certificate Detail

  GetCertificateId(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getCertificateId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  AddVesselCertificate(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addVesselCertificate', formData)
      .pipe(catchError(this.handleError));
  }
  getRenewaldataById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getRenewaldataById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  RenewalCertificate(formData): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}renewVesselCertificate`,
      formData,
    );
  }
  getRenewalHistoryById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'renewalHistoryById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getRenewalHistory(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'getCertHistory/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  EditCertificateHistory(
    formData,
    VesselCertificateHistoryId,
  ): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}editCertificateHistory/` + VesselCertificateHistoryId,
      formData,
    );
  }

  //#endregion

  //#region  Certificate Notification

  AddCertificateNotification(formData): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'addCertificateNotification', formData)
      .pipe(catchError(this.handleError));
  }
  loadNotifications(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}certificateNotifications?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&CertificateGroupLinkId=${formData.certificateGroupLinkId}`,
      httpOptions,
    );
  }

  getNotificationById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'notification/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  RemoveNotification(certificateAlertId): Observable<any> {
    return this.httpClient.post<any[]>(
      `${this.linkurl}removeNotification/${certificateAlertId}`,
      httpOptions,
    );
  }
  removeRenewalHistory(vesselCertificateHistoryId): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}removeRenewalHistory/${vesselCertificateHistoryId}`,
      httpOptions,
    );
  }
  removeCertAttachment(shipAttachmentId): Observable<any> {
    return this.httpClient.post<any>(
      `${this.linkurl}removeCertAttachment/${shipAttachmentId}`,
      httpOptions,
    );
  }
  //#endregion

  //#endregion

  //#region OverdueActivityRatio
  getOverdueActivityRatios(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}overdueActivityRatios/${status}`,
      httpOptions,
    );
  }
  getOverdueActivityRatioss(formData): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}OverdueActivityRatioss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions,
    );
  }

  addOverdueActivityRatio(formData): Observable<any> {
    return this.httpClient
      .post<any>(
        this.linkurl + 'addOverdueActivityRatio',
        formData,
        httpOptions,
      )
      .pipe(catchError(this.handleError));
  }

  getOverdueActivityRatioById(id): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'OverdueActivityRatio/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  UnarchiveOverdueActivityRatio(
    overdueActivityRatios: any[],
  ): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}UnarchiveOverdueActivityRatio/`,
      overdueActivityRatios,
      httpOptions,
    );
  }
  archiveOverdueActivityRatio(attachmentType: any[]): Observable<string> {
    return this.httpClient.post<string>(
      `${this.linkurl}archiveOverdueActivityRatio/`,
      attachmentType,
      httpOptions,
    );
  }

  //#endregion

  GetPortList(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}filterPortInfo/${status}`,
      httpOptions,
    );
  }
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
  // loadautodata(query:string,VesselId) {
  //   return this.httpClient.get<any[]>(`${this.linkurl}searchSpareAssemblyPC/${query.replace('/','%2F')}/${VesselId}`, httpOptions);
  // }
  loadautodata(query: string, VesselId): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}searchSpareAssemblyPC?Query=${query}&VesselId=${VesselId}`,
      httpOptions,
    );
  }

  //#region  Defect Pie Chart

  GetDefectPieChartByCategory(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}defectPieChartByCategory?Status=${formData.status}&Type=${formData.type}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&VesselId=${vesselId}&FleetId=${formData.fleetId}&DataType=${formData.dataType}`,
      httpOptions,
    );
  }

  GetDefectDetailsByCategory(
    formData: any,
    categoryName: string,
  ): Observable<any> {
    const vesselId =
      environment.location === 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    const encodedCategory = encodeURIComponent(categoryName);

    return this.httpClient.get<any>(
      `${this.linkurl}defectDetailsByCategory?Type=${formData.dataType}&ChartType=${formData.type}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&VesselId=${vesselId}&CategoryName=${encodedCategory}`,
      httpOptions,
    );
  }

  //#endregion

  //#region Dashboard KPI Tend
  KPIChart(vesselId): Observable<any> {
    return this.httpClient
      .get<any>(this.linkurl + 'KPIChart/' + vesselId, httpOptions)
      .pipe(catchError(this.handleError));
  }
  KPIChartData(form): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'KPIChartData', form, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getUnplannedJobTrend(filter: any) {
    return this.httpClient.get<any>(`${this.linkurl}UnplannedJobTrendBySP`, {
      params: filter,
    });
  }

  getUnplannedJobDetails(filter: any) {
    return this.httpClient.get<any>(`${this.linkurl}UnplannedJobDetailsBySP`, {
      params: filter,
    });
  }

  rptOverDue(): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'rptOverDue', httpOptions)
      .pipe(catchError(this.handleError));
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

  //#region Defect ChartFlow

  //   getDefectChartData(formData): Observable<any> {
  //   return this.httpClient.get<any>(this.linkurl + 'defectChartData/' + vesselId, httpOptions)
  //     .pipe(catchError(this.handleError));
  // }

  getDefectChartData(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}defectChartData?SourceType=${formData.sourceType}&ColumnType=${formData.columnType}&FleetId=${formData.fleetId}&VesselId=${vesselId}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&DataType=${formData.dataType}`,
      httpOptions,
    );
  }

  getActiveVessels(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}activeVessels/${status}`,
      httpOptions,
    );
  }

  getActiveVesselsWithComponentsandWithoutComponents(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}activeVesselsWithComponents/${status}`,
      httpOptions,
    );
  }

  copyComponents(
    fromVessel: number,
    selectedComponents: any[],
    vesselId: number,
    copyOption: string,
  ): Observable<CopyComponentsResponse> {
    return this.httpClient.post<CopyComponentsResponse>(
      `${this.linkurl}copyComponents/${fromVessel}/${vesselId}/${copyOption}`,
      selectedComponents,
      httpOptions,
    );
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

  copySpares(
    fromVessel: number,
    selectedSpares: any[],
    vesselId: number,
  ): Observable<CopyComponentsResponse> {
    return this.httpClient.post<CopyComponentsResponse>(
      `${this.linkurl}copySpares/${fromVessel}/${vesselId}`,
      selectedSpares,
      httpOptions,
    );
  }

  copyJobs(
    fromVessel: number,
    selectedSpares: any[],
    vesselId: number,
  ): Observable<CopyComponentsResponse> {
    return this.httpClient.post<CopyComponentsResponse>(
      `${this.linkurl}copyJobs/${fromVessel}/${vesselId}`,
      selectedSpares,
      httpOptions,
    );
  }

  copyCounters(
    fromVessel: number,
    selectedCounters: any[],
    vesselId: number,
  ): Observable<CopyComponentsResponse> {
    return this.httpClient.post<CopyComponentsResponse>(
      `${this.linkurl}copyCounters/${fromVessel}/${vesselId}`,
      selectedCounters,
      httpOptions,
    );
  }
  // copyShipComponents(vesselIds: string, type: string): Observable<any> {
  //   return this.httpClient.post(
  //     `${this.linkurl}copyShipComponents?vesselIds=${vesselIds}&type=${type}`,
  //    { responseType: 'blob' }
  //   );
  // }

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
  ExportLastDoneDate(vesselId: number) {
    return this.httpClient.get<any[]>(
      `${this.linkurl}GetLastDoneDateData?vesselId=${vesselId}`,
    );
  }

  loadCMSIddata(vesselId: string, query: string) {
    return this.httpClient.get<string[]>(
      `${this.linkurl}searchCMSID/${vesselId}/${query}`,
      httpOptions,
    );
  }

  saveReleaseNote(payload: any): Observable<any> {
    return this.httpClient.post(`${this.linkurl}SaveReleaseNote`, payload);
  }
  getReleaseNotes(): Observable<any> {
    return this.httpClient.get(
      `${this.linkurl}GetAllReleaseNotes`,
      httpOptions,
    );
  }
  getReleaseNoteById(id: number): Observable<any> {
    return this.httpClient.get(`${this.linkurl}GetReleaseNoteById/${id}`);
  }
  publishReleaseNote(id: number): Observable<any> {
    return this.httpClient.post(`${this.linkurl}PublishReleaseNote/${id}`, {});
  }
  exportPdf(releaseId: number): Observable<Blob> {
    return this.httpClient.get(`${this.linkurl}ExportPdf/${releaseId}`, {
      responseType: 'blob',
    });
  }
  importExcelPreview(formData: FormData): Observable<any> {
    return this.httpClient.post(`${this.linkurl}ImportExcelPreview`, formData);
  }
  getFleetaccess(status): Observable<any> {
    return this.httpClient.get<any[]>(
      `${this.linkurl}getFleetaccess/${status}`,
      httpOptions,
    );
  }

  MaintenanceHistorySearchV1(formData): Observable<any> {
    var vesselId =
      environment.location == 'Vessel'
        ? environment.vesselId
        : formData.vesselId;
    return this.httpClient.get<any[]>(
      `${this.linkurl}MaintenanceHistorySearchBySPV1?VesselIds=${vesselId}&ComponentIds=${formData.componentIds}&ResponsibilitySearch=${formData.responsibilitySearch}&JobTypeId=${formData.jobTypeId}&JobGroupId=${formData.jobGroupId}&FrequencyType=${formData.frequencyType}&Frequency=${formData.frequency}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&ComponentCritical=${formData.componentCritical}&MaintenanceCritical=${formData.maintenanceCritical}&ClosedAsOverdue=${formData.closedAsOverdue}&FilterType=${formData.filterType}&PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&ColumnName=${formData.columnName}&SearchText=${formData.searchText}&Excel=${formData.excel}&UnPlanned=${formData.unPlanned}&Breakdown=${formData.breakdown}&historyAttachments=${formData.historyAttachments}`,
      httpOptions,
    );
  }

  GetattachmentByOperationalProcedure(tablePkeyIds: string): Observable<any> {
    return this.httpClient.get<any>(
      `${this.linkurl}GetAttachmentsByTablePkeyIds?tablePkeyIds=${tablePkeyIds}`,
    );
  }

  GetJobMaintenanceHistory(filter: any): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}GetJobMaintenanceHistory`, {
      ...httpOptions,
      params: filter,
    });
  }

  downloadWorkorderReport(WorkOrderId: number): Observable<Blob> {
    return this.httpClient.get(
      `${this.linkurl}download-workorder-report/${WorkOrderId}`,
      {
        responseType: 'blob',
      },
    );
  }

  archivePostponeDefect(defectPostponeId: number) {
    return this.httpClient.post(
      `${this.linkurl}archivePostponeDefect?defectPostponeId=${defectPostponeId}`,
      httpOptions,
    );
  }

  extendDefectPostponeDate(data: any): Observable<any> {
    return this.httpClient
      .post<any>(this.linkurl + 'extendDefectPostponeDate', data)
      .pipe(catchError(this.handleError));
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
  DefectSideSearch(filterData: any): Observable<any> {
    const vesselId =
      environment.location === 'Vessel'
        ? environment.vesselId
        : (filterData.vesselId ?? '');

    let params = new HttpParams()
      .set('VesselIds', vesselId)
      .set('FleetId', filterData.fleetId ?? '')
      .set('DefectClassificationId', filterData.defectClassificationId ?? '')
      .set('ReasonId', filterData.reasonId ?? '')
      .set('DefectCategoryId', filterData.defectCategoryId ?? '')
      .set('DefectTypeId', filterData.defectTypeId ?? '')
      .set('PageNumber', filterData.pageNumber ?? 1)
      .set('PageSize', filterData.pageSize ?? 10)
      .set('Excel', filterData.excel ?? 'False')
      .set('DefectStatus', filterData.defectStatus ?? '')
      .set('DueStatus', filterData.dueStatus ?? '')
      .set('Type', filterData.type ?? 'Defect')
      .set('Significant', filterData.significant ?? '')
      .set('Status', filterData.status ?? filterData.Status ?? '')
      .set('KeyWord', filterData.keyword ?? filterData.KeyWord ?? '')
      .set('FilterType', filterData.filterType ?? filterData.FilterType ?? '')
      .set('IsGC', filterData.IsGC ?? 'False')
      .set(
        'IsVIRLinked',
        filterData.isVIRLinked == null
          ? 'False'
          : filterData.isVIRLinked.toString(),
      )
      .set('TemplateId', filterData.templateId ?? '');

    if (filterData.fromDate) {
      params = params.set('FromDate', filterData.fromDate);
    }

    if (filterData.toDate) {
      params = params.set('ToDate', filterData.toDate);
    }

    return this.httpClient.get<any>(`${this.linkurl}DefectSideSearch`, {
      ...httpOptions,
      params: params,
    });
  }
  GetCompletedWorkOrderListV1(formData): Observable<any> {
    const vesselId =
      environment.location === 'Vessel'
        ? environment.vesselId
        : formData.vesselId;

    const params = new HttpParams()
      .set('PageNumber', String(formData.pageNumber).trim())
      .set('FromDate', formData.fromDate || '')
      .set('ToDate', formData.toDate || '')
      .set('PageSize', String(formData.pageSize))
      .set('Status', String(formData.status))
      .set('Type', formData.type || 'All')
      .set('KeyWord', formData.keyword || '')
      .set('VesselId', vesselId || '0')
      .set('FleetId', String(formData.fleetId))
      .set('Excel', String(formData.excel))
      .set('SortField', formData.sortField || '')
      .set('SortOrder', formData.sortOrder || 'asc');

    return this.httpClient.get<any>(
      `${this.linkurl}CompletedWorkOrderListBySPV1`,
      {
        ...httpOptions,
        params: params,
      },
    );
  }
  //#endregion
}
