import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, debounce } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ComponentTemplateTree, GroupTemplateTree, } from '../Pages/Models/response-model';
import { ColumnConfiguration, defaultColumnConfiguration } from '../Pages/Models/req-column-configuration';
import { ReplaySubject } from 'rxjs';

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache', 'Pragma': 'no-cache',
    'Expires': 'Sat, 01 Jan 2000 00:00:00 GMT'
  })
};

@Injectable({
  providedIn: 'root'
})
export class RequisitionService {

  private HiteStatus = new ReplaySubject<any>(1);
  MaxRequested$ = this.HiteStatus.asObservable();

  private HiteQuery = new ReplaySubject<any>(1);
  QueryRequested$ = this.HiteQuery.asObservable();

  private HiteDelete = new ReplaySubject<any>(1);
  DeleteRequested$ = this.HiteDelete.asObservable();

  private selectedItemsSubject = new BehaviorSubject<{
    displayValue: string; saveValue: string, orderReferenceType: string,
    cartItems?: any[], defaultOrderType?: string
  }>
    ({ displayValue: '', saveValue: '', orderReferenceType: '', cartItems: [], defaultOrderType: '' });
  selectedItems$ = this.selectedItemsSubject.asObservable();

  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'PMRequisitionMaster/';
  private hierarchyurl = this.baseUrl + 'PMSHierarchy/';
  constructor(private httpClient: HttpClient) { }

  //#region  Defect Items
  GetDefectByIds(ids): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getDefectByIds/${ids}`, httpOptions);
  }
  //#endregion

  //Get Maintenance Type data
  GetDefects(vesselId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getDefects/${vesselId}`, httpOptions);
  }

  getRequisitionMaster(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterRequisitionMaster/${status}`, httpOptions);
  }

  filterRequisitionMasterwithvessel(vesselId, status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRequisitionMasterWithVessel/${vesselId}/${status}`, httpOptions);
  }

  archiveRequisitionMaster(Requisition: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveRequisitionMaster/`, Requisition, httpOptions);
  }

  unarchiveRequisitionMaster(Requisition: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveRequisitionMaster/`, Requisition, httpOptions);
  }

  GetRequisitionMasterList(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;

    return this.httpClient.get<any[]>(`${this.linkurl}RequisitionMasterLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&targetLoc=${formData.targetLoc}
      &category=${formData.category}&isOpen=${formData.isOpen}&fromDate=${formData.fromDate}&toDate=${formData.toDate}&hazCri=${formData.hazCri}
      &assignee=${formData.assignee}&excel=${formData.excel}&isTemp=${formData.isTemp}&ColumnName=${formData.columnName}
      &department=${formData.department}&categorySearch=${formData.categorySearch}`, { headers: updatedHeaders });
  }

  getOrderTypeById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getOrderTypeById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  // addRfqById(id): Observable<any> {
  //   return this.httpClient.post<any>(this.linkurl + 'addRFQ/' + id, httpOptions)
  //     .pipe(catchError(this.handleError))
  // }

  addRfqById(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addRFQ', formData)
      .pipe(catchError(this.handleError));
  }

  getRfqById(reqId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getRFQ/' + reqId, httpOptions)
      .pipe(catchError(this.handleError))
  }

  // Add New unit
  AddDefectLinkRequisition(id, reqId): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}addDefectLinkRequisition?DefectId=${id}&ReqId=${reqId}`,
      { headers: updatedHeaders });
  }
  getRequisitionByDefId(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.post<any>(`${this.linkurl}getRequisitionByDefId`, formData, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }
  getRequisitionByDefectId(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getRequisitionByDefectId/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }
  addRequisitionByDefect(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.post<any>(this.linkurl + 'AddRequisitionByDefect', formData, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }

  addRequisitionByCartItems(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.post<any>(this.linkurl + 'AddRequisitionByCartItems', formData, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }

  addRequisitionMaster(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.post<any>(this.linkurl + 'addRequisitionMaster', formData, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }

  archiveOrderType(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveOrderType/`, jobType, httpOptions);
  }
  //#endregion

  //#region   
  // Add New unit
  addComments(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addReqComments', formData)
      .pipe(catchError(this.handleError));
  }
  getComments(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterCommentsInfo/${status}`, httpOptions);
  }
  addDeliveryAddress(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addDeliveryInfo', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  Delivery Info
  GetPortList(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterPortInfo/${status}`, httpOptions);
  }
  //#endregion

  getRequisitionById(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getRequisitionMasterById/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }
  getTempNumber(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getTempHeaderNum/${status}`, httpOptions);
  }

  getDeliveryInfoByReqId(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getDeliveryInfoByReqId/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }

  getItemsInfo(data: string): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getItems/${data}`, { headers: updatedHeaders });
  }

  // getReqItemsInfo(data: string, vesselId: any,pageNumber: number,pageSize: number): Observable<any> {

  //   return this.httpClient.get<any[]>(`${this.linkurl}getItems/${data}/${vesselId}/${pageNumber}/${pageSize}`, httpOptions);
  // }

  // getGroupsInfo(data: string, vesselId: any): Observable<any> {

  //   return this.httpClient.get<any[]>(`${this.linkurl}getGroups/${data}/${vesselId}`, httpOptions);
  // }

  GetComponentDropdown(ids, type): Observable<any> {
    debugger
    const idsArray = ids.split(',').map(id => parseInt(id, 10));
    const body = { ids: idsArray, type: type };
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.post<any[]>(`${this.linkurl}GetComponentDropdown`, body, { headers: updatedHeaders });
  }


  getReqItemsInfo(formData, excludedItemIds: string = ''): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    const payload = {
      pageNumber: formData.pageNumber,
      pageSize: formData.pageSize,
      status: formData.status,
      keyword: formData.keyword,
      vesselId: formData.vesselId,
      ids: formData.ids,
      excludedItemIds: excludedItemIds,
      reqId: formData.reqId
    };

    return this.httpClient.post<any[]>(`${this.linkurl}getItemsPaginate`, payload, { headers: updatedHeaders });
  }

  getGroupsInfo(formData, excludedItemIds: string = ''): Observable<any> {

    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    const payload = {
      pageNumber: formData.pageNumber,
      pageSize: formData.pageSize,
      status: formData.status,
      keyword: formData.keyword,
      vesselId: formData.vesselId,
      ids: formData.ids,
      orderReferenceType: formData.orderReferenceType,
      excludedItemIds: excludedItemIds,
      reqId: formData.reqId
    };
    return this.httpClient.post<any[]>(`${this.linkurl}getGroupsPaginate`, payload, { headers: updatedHeaders });
  }


  RTOGetItems(id: number, status: any): Observable<any> {

    return this.httpClient.get<any[]>(`${this.linkurl}RTOGetItems/${id}/${status}`, httpOptions);
  }


  getItemInfoByGroups(data: string): Observable<any> {

    return this.httpClient.get<any[]>(`${this.linkurl}getItemsByGroups/${data}`, httpOptions);
  }

  getDisplayItems(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterItemsInfo/${status}`, httpOptions);
  }

  getSpareItemsById(ids): Observable<any> {

    const params = new HttpParams().set('ids', ids.join(','));
    return this.httpClient.get<any>(this.linkurl + 'getItems/', { params })
      .pipe(catchError(this.handleError));
  }

  UpdateItemField(data: any, field: number): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}UpdateItemField`, { data, field }, httpOptions);
  }


  GetReqActionData(ActionData: any, action: string): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}ReqActionData?action=${action}`, ActionData, httpOptions);
  }

  getAllSpareitems(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterItemsInfo/${status}`, httpOptions);
  }

  addItemsDataList(data: any, type: string): Observable<any> {
    const requestData = { data: data, type: type };
    return this.httpClient.post<any>(this.linkurl + 'addItemsDataList', requestData)
      .pipe(catchError(this.handleError));
  }

  deleteItemsInfo(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archivePMItemsMaster/`, jobType, httpOptions);
  }

  getTempItemsInfoByPaginator(form): Observable<any> {
    return this.httpClient.post<any[]>(`${this.linkurl}getTempItemsInfoByPaginator/`, form, httpOptions);
  }

  getItemsInfoByPaginator(form): Observable<any> {
    return this.httpClient.post<any[]>(`${this.linkurl}getItemsInfoByPaginator/`, form, httpOptions);
  }

  getItemsByReqId(id: number, status: any): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getItemsByReqId/${id}/${status}`, httpOptions);
  }

  getItemsCheckUnitAndQty(reqid: number, orderType: string): Observable<any> {

    return this.httpClient.get<any[]>(`${this.linkurl}getItemsCheckUnitAndQty/${reqid}/${orderType}`, httpOptions);
  }

  sendApprove(reqId: number): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}sendapprove/${reqId}`, httpOptions);
  }

  Finalapprove(ApprovelStatus: any, header: any, finalHeader: any): Observable<any> {

    return this.httpClient.post<any>(`${this.linkurl}Finalapprove/${ApprovelStatus}/${header}/${finalHeader}`, httpOptions);
  }

  NewFinalapprove(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'NewFinalapprove', formData)
      .pipe(catchError(this.handleError));
  }


  // DownloadReqAttach(filepath): Observable<any> {
  //   return this.httpClient.get<any>(this.linkurl + 'DownloadReqAttach/' + filepath, httpOptions)
  //     .pipe(catchError(this.handleError));
  // }
  DownloadReqAttach(fileName: any): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}downloadReqAttach/${fileName}`, { responseType: 'blob' as 'json' })
      .pipe(catchError(this.handleError));
  }
  updateSelectedItems(data: { displayValue: string; saveValue: string; orderReferenceType: string; cartItems?: any[]; defaultOrderType?: string }): void {
    this.selectedItemsSubject.next(data);
  }

  //#region Tree structure for Component and Groups
  getTemplateTreeBySP(vesselId): Observable<ComponentTemplateTree[]> {
    return this.httpClient.get<ComponentTemplateTree[]>(`${this.linkurl}componentTemplateTreeBySP/${vesselId}`, httpOptions);
  }

  getTemplateTree(vesselId): Observable<ComponentTemplateTree[]> {
    return this.httpClient.get<ComponentTemplateTree[]>(`${this.linkurl}componentTemplateTree/${vesselId}`, httpOptions);
  }

  getGroupTemplateTreeBySP(): Observable<GroupTemplateTree[]> {
    return this.httpClient.get<GroupTemplateTree[]>(this.linkurl + 'groupTemplateTreeBySP');
  }

  getGroupTemplateTree(): Observable<GroupTemplateTree[]> {
    return this.httpClient.get<GroupTemplateTree[]>(this.linkurl + 'groupTemplateTree');
  }

  GetStoreByShipId(request: any): Observable<any> {
    const params = new HttpParams()
      .set('ShipId', request.ShipId.toString())
      .set('KeyWord', request.KeyWord)
      .set('PageNumber', request.PageNumber.toString())
      .set('PageSize', request.PageSize.toString());
    return this.httpClient.get<any>(this.linkurl + 'StoreLinkedGroups/', { params })
      .pipe(catchError(this.handleError));
  }

  updateUnitinItem(unitvalue: string, id: number): Observable<any> {

    return this.httpClient.post<any>(`${this.linkurl}updateUnitinItem/${unitvalue}/${id}`, httpOptions);
  }
  //#endregion

  editRobData(data: any): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'editRobData', data)
      .pipe(catchError(this.handleError));
  }

  checkAccountCode(accountCode: number, orderTypeId: number): Observable<any> {

    return this.httpClient.post<any>(`${this.linkurl}checkAccountCode/${accountCode}/${orderTypeId}`, httpOptions);
  }

  //#region  Service Type
  addServiceType(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'AddServiceType', formData)
      .pipe(catchError(this.handleError));
  }

  getServiceType(status, reqId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'GetServiceTypeById/' + status + '/' + reqId, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getServiceTypefull(status): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}filterServiceType/${status}`, httpOptions)
      .pipe(catchError(this.handleError));
  }

  deleteService(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}DeleteServiceType/`, jobType, httpOptions);
  }

  unArchiveService(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveServiceType/`, jobType, httpOptions);
  }

  deleteJobByData(jobData: any[]): Observable<any> {
    return this.httpClient.post<string>(`${this.linkurl}DeleteJobByData/`, jobData, httpOptions);
  }

  //#endregion

  getInventoryType(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterInventoryType/${status}`, httpOptions);
  }

  getDisplayComponent(data: string, vesselId: number): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');  
    return this.httpClient.get<any[]>(`${this.linkurl}getDisplayCartItems?Ids=${data}&VesselId=${vesselId}`, { headers: updatedHeaders });
  } 

  getComponentItems(data: string, vesselId: number): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getComponentItems?Ids=${data}&VesselId=${vesselId}`, httpOptions);
  }
  
  getComponentDisplayIds(data: string): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getDisplayComponentItems?Ids=${data}`, { headers: updatedHeaders });
  }

    getGroupsIds(data: string): Observable<any> {
  // Convert string to array of numbers
  const idsArray = data.split(',').map(id => parseInt(id, 10));
  const body = { ids: idsArray };
  return this.httpClient.post<any>(`${this.linkurl}getGroupItemsIds`, body, httpOptions);
}

  getGroupIdsByCartItems(data: string): Observable<any> {

    return this.httpClient.get<any[]>(`${this.linkurl}getGroupIdByCartItems/${data}`, httpOptions);
  }

     getDisplayGroupsItems(data: string): Observable<any> {
  // Convert string to array of numbers
  const idsArray = data.split(',').map(id => parseInt(id, 10));
  const body = { ids: idsArray };
  return this.httpClient.post<any>(`${this.linkurl}getDisplayGroupItems`, body, httpOptions);
}

  getComIdBySpareIds(data: string): Observable<any> {

    return this.httpClient.get<any[]>(`${this.linkurl}getComIdBySpareCartIds/${data}`, httpOptions);
  }

  getDisplaySpareItems(data: string): Observable<any> {

    return this.httpClient.get<any[]>(`${this.linkurl}getDisplaySpareCartItems/${data}`, httpOptions);
  }

  // archive Maintenance Classification Society
  archiveAttachments(attachments: any[]): Observable<string> {

    return this.httpClient.post<string>(`${this.linkurl}archiveAttachment/`, attachments, httpOptions);
  }

  // archiveRFQAttachments(attachments: any[]): Observable<string> {
  //   return this.httpClient.post<string>(`${this.linkurl}archiveRFQAttachments/`, attachments, httpOptions);
  // }
  //#endregion

  getDefaultColumnConfiguration(userId: string): Observable<ColumnConfiguration[]> {
    // Adjust the userId for each configuration object
    const configurations = defaultColumnConfiguration.map(config => ({ ...config, userId }));
    return of(configurations);
  }

  //#region Work Flow Implememntation
  getWorkFlowRights(): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}workFlowRights`, httpOptions);
  }

  ReviewTransition(reqId: number, status: any): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}reviewTransition/${reqId}/${status}`, httpOptions);
  }

  addTransitionRequisition(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addTransitionRequisition', formData)
      .pipe(catchError(this.handleError));
  }

  userbyRole(): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}userbyRole`, httpOptions);
  }

  GetRequisitionLog(reqId: number): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRequisitionLog/${reqId}`, httpOptions);
  }

  GetReqwithPOLog(reqId: number, PoId: number): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetReqwithPOLog/${reqId}/${PoId}`, httpOptions);
  }

  AssigeenRight(reqId: number, userId: any, reqStatus: any): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}assignRight/${reqId}/${userId}/${reqStatus}`, httpOptions);
  }

  getRoleId(userId: number): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetuserRoleId/${userId}`, httpOptions);
  }

  getRoleList(userId: number): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}UserRoleListbyuserId/${userId}`, httpOptions);
  }

  GetAfterApproveTrans(workQueueStateCurrentId: any, reqId: number): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetAfterApproveTrans/${workQueueStateCurrentId}/${reqId}`, httpOptions);
  }
  //#endregion

  //#region TempItem

  multiAddTempItems(jobType: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}multiAddTempItem/`, jobType, httpOptions);
  }

  approveTempItems(items: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}approveItems/`, items, httpOptions);
  }

  RejectTempItems(items: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}rejectItems/`, items, httpOptions);
  }

  RoleBackTempdata(itemid, reqId, tempStatus): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}rolebackItems/${itemid}/${reqId}/${tempStatus}`, httpOptions);
  }
  FinalReview(reqId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}finalReview/${reqId}`, httpOptions);
  }
  //#endregion

  //#region  Create Dispatch Requisition
  createDO(id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}CreateDispatchReq/${id}`, httpOptions);
  }
  //#endregion


  //#region  Purchase Track

  purchaseTracksListsList(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');

    var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;

    return this.httpClient.get<any[]>(`${this.linkurl}purchaseTracksLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&targetLoc=${formData.targetLoc}
      &track=${formData.track}&stage=${formData.stage}&category=${formData.category}&IsOpen=${formData.isOpen}&fromDate=${formData.fromDate}
      &toDate=${formData.toDate}&hazCri=${formData.hazCri}&roleId=${formData.roleId}&excel=${formData.excel}&department=${formData.department}
      &ColumnName=${formData.columnName}`,
      { headers: updatedHeaders });
  }
  //#endregion

  getAllRemarks(pageId, page): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}getAllRemarks/${pageId}/${page}`, httpOptions)
      .pipe(catchError(this.handleError))
  }


  //#region  Export as excel file Details view
  ExportAsExcelDetailsView(reqsuition: any[]): Observable<Blob> {
    const apiUrl = `${this.linkurl}ExportAsExcel/`;
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + localStorage.getItem('token')
    });
    return this.httpClient.post(apiUrl, reqsuition, {
      headers: headers,
      responseType: 'blob'
    }).pipe(
      catchError((error) => {
        let errorMessage = 'An error occurred while sending the RFQ email.';
        if (error.error instanceof Blob) {
          return new Observable<Blob>((observer) => {
            const reader = new FileReader();
            // Read the Blob content as text and handle it asynchronously
            reader.onload = () => {
              try {
                // Attempt to parse the JSON from the Blob
                const jsonResponse = JSON.parse(reader.result as string);
                errorMessage = jsonResponse.message || 'Unknown error';
              } catch (e) {
                errorMessage = 'Error parsing the error message from the server.';
              }
              observer.error(new Error(errorMessage));
            }
            reader.readAsText(error.error);
          })
        } else {
          if (error.error && error.error.message) {
            errorMessage = error.error.message;
          } else if (error.message) {
            errorMessage = error.message;
          } else if (error.statusText) {
            errorMessage = `HTTP Error: ${error.statusText}`;
          }
          return throwError(() => new Error(errorMessage));
        }
      })
    );
  }
  //#endregion

  //#TEMP ITEM
  getExistingItems(reqId: number, data: any): Observable<any> {
    const cleanedData = { ...data };
    Object.keys(cleanedData).forEach(key => {
      if (
        cleanedData[key] === null ||
        cleanedData[key] === undefined ||
        cleanedData[key] === ''
      ) {
        delete cleanedData[key];
      }
    });
    const params = new HttpParams({
      fromObject: cleanedData
    });
    return this.httpClient.get<any>(`${this.linkurl}getExistingItems/${reqId}`, { params });
  }

  TempItemsExisting(reqId, Temp: any): Observable<{ message: string }> {
    const cleanedTemp = { ...Temp };
    if (
      cleanedTemp.tempItemsId === null ||
      cleanedTemp.tempItemsId === '' ||
      cleanedTemp.tempItemsId === undefined
    ) {
      delete cleanedTemp.tempItemsId;
      Temp.tempItemsId = 0;
    }
    return this.httpClient.post<{ message: string }>(`${this.linkurl}tempItemsExisting/${reqId}/`, Temp).pipe(catchError(this.handleError));;
  }

  ExistItemsStoreDirect(data: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}existItemsStoreDirect/`, data, httpOptions);
  }
  //#END TEMP ITEM

  //#region  Purchase Templates
  GetPurchaseTemplates(vesselId): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}getPurchaseTemplates/${vesselId}`, httpOptions)
      .pipe(catchError(this.handleError))
  }
  GetPurchaseTemplatePaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    const payload = {
      pageNumber: formData.pageNumber,
      pageSize: formData.pageSize,
      status: formData.status,
      keyword: formData.keyword,
      reqId: 0
    };

    return this.httpClient.post<any[]>(`${this.linkurl}getPurchaseTemplatePaginator`, payload, { headers: updatedHeaders });
  }
  addPurchaseTemplate(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addPurchaseTemplate', formData)
      .pipe(catchError(this.handleError));
  }
  getStoresByKeyword(formData): Observable<any> {
    return this.httpClient.post<any[]>(`${this.linkurl}getStoresByKeyword`, formData, httpOptions);
  }
  ArchivePurchaseTemplate(data: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}archivePurchaseTemplate/`, data, httpOptions);
  }
  //#endregion

  //#region  Purchase Templates Items
  GetPurchaseTemplateItemPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');

    return this.httpClient.post<any[]>(`${this.linkurl}getPurchaseTemplateItemPaginator`, formData, { headers: updatedHeaders });
  }
  AddPurchaseTemplateItem(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addPurchaseTemplateItem', formData)
      .pipe(catchError(this.handleError));
  }
  UpdatePurchaseTemplateItem(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'updatePurchaseTemplateItem', formData)
      .pipe(catchError(this.handleError));
  }
  ArchiveTemplateItems(data: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}archivePurchaseTemplateItems/`, data, httpOptions);
  }
  getGroupData(query: string) {
    return this.httpClient.get<any[]>(`${this.linkurl}searchGroupData/${query}`, httpOptions);
  }
  //#endregion

  MaxLoadDetail(status: any) {
    this.HiteStatus.next(status);
  }

  MaxSearchItem(query: string) {
    this.HiteQuery.next(query);
  }

  MaxDeleteItem(value: string) {
    this.HiteDelete.next(value);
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
