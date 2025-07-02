import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json'
  })
};
@Injectable({
  providedIn: 'root'
})
export class PurchaseMasterService {

  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'pmPurchaseMaster/';
  constructor(private httpClient: HttpClient) { }

  //#region  ModifiyColumn
  GetOrCreateModifiedColumns(userId: string, tableName: string, headerList: { name: string; tooltip: string; index: number }[]):
    Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetOrCreateModifiedColumns/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(headerList)) });
  }

  GetOrUpdateModifyColumn(formData: any): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}GetOrUpdateModifyColumn/`, formData, httpOptions);
  }

  getModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }
  updateVendorModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateVendorModifyColumn/`, VendorColumn, httpOptions);
  }

  ReqModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRequisitionModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateReqModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateRequisitionModifyColumn/`, VendorColumn, httpOptions);
  }

  ReqItemModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetReqItemModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateReqItemModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateReqItemModifyColumn/`, VendorColumn, httpOptions);
  }

  RFQModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRFQModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateRFQModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateRFQModifyColumn/`, VendorColumn, httpOptions);
  }

  RFQVendorModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRFQVendorModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateRFQVendorModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateRFQVendorModifyColumn/`, VendorColumn, httpOptions);
  }

  RFQItemsModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRFQItemsModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateRFQItemsModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateRFQItemsModifyColumn/`, VendorColumn, httpOptions);
  }

  QCModifyRow(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetQCModifyRow/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateQCModifyRow(QCRow: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateQCModifyRow/`, QCRow, httpOptions);
  }

  QCModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetQCModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }
  updateQCModifyColumn(QCRow: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateQCModifyColumn/`, QCRow, httpOptions);
  }

  AddVandarModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetAddVandarModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateAddVandarModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateAddVandarModifyColumn/`, VendorColumn, httpOptions);
  }

  POModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetPOModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updatePOModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updatePOModifyColumn/`, VendorColumn, httpOptions);
  }

  POItemModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetPOItemModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateItemPOModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updatePOItemModifyColumn/`, VendorColumn, httpOptions);
  }

  PODispatchItemModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetPODispatchItemModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateDispatchItemPOModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updatePODispatchItemModifyColumn/`, VendorColumn, httpOptions);
  }

  RFQServiceModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRFQServiceModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateRFQServiceModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateRFQServiceModifyColumn/`, VendorColumn, httpOptions);
  }

  GetDispatchModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getDispatchModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateDispatchModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateDispatchModifyColumn/`, VendorColumn, httpOptions);
  }

  GetDispatchVandarModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetDispatchVandarModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateDispatchVandarModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateDispatchVandarModifyColumn/`, VendorColumn, httpOptions);
  }

  GetPackageForwardModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetPackageForwardModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdatePackageForwardModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updatePackageForwardModifyColumn/`, VendorColumn, httpOptions);
  }

  HCMModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetHCMModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateHCMModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateHCMModifyColumn/`, VendorColumn, httpOptions);
  }

  GetRfqDispatchVandarModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRfqDispatchVandarModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateRfqDispatchVandarModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateRfqDispatchVandarModifyColumn/`, VendorColumn, httpOptions);
  }

  GetRfqDispatchDeliveryModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRfqDispatchDeliveryModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateRfqDispatchDeliveryModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UpdateRfqDispatchDeliveryModifyColumn/`, VendorColumn, httpOptions);
  }

  RfqAddVandarModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRfqAddVandarModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateRfqAddVandarModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateRfqAddVandarModifyColumn/`, VendorColumn, httpOptions);
  }

  getRfqPackageInfoModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRfqPackageInfoModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }
  updateRfqPackageInfoModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UpdateRfqPackageInfoModifyColumn/`, VendorColumn, httpOptions);
  }


  RequisitionTrackModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRequisitionTrackModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateRequisitionTrackModifyColumn(track, VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateRequisitionTrackModifyColumn/${track}`, VendorColumn, httpOptions);
  }

  GetRfqQCModifyRow(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRfqQCModifyRow/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }
  UpdateRfqQCModifyRow(QCRow: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateRfqQCModifyRow/`, QCRow, httpOptions);
  }

  GetRfqQCModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetRfqQCModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }
  UpdateRfqQCModifyColumn(QCRow: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateRfqQCModifyColumn/`, QCRow, httpOptions);
  }

  GetPODispatchDeliveryModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetPODispatchDeliveryModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdatePODispatchDeliveryModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UpdatePODispatchDeliveryModifyColumn/`, VendorColumn, httpOptions);
  }

  GetMaterialListModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetMaterialRecListModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateMaterialListModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UpdateMaterialRecListModifyColumn/`, VendorColumn, httpOptions);
  }


  GetMaterialVesselListModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetVesselMaterialRecListModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateMaterialVesselListModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UpdateMaterialVesselRecListModifyColumn/`, VendorColumn, httpOptions);
  }

  GetMaterialDelInfoModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetMaterialDelInfoModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateMaterialDelInfoModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateMaterialDelInfoModifyColumn/`, VendorColumn, httpOptions);
  }

  GetVesselMaterialDelInfoModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetVesselMaterialDelInfoModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateVesselMaterialDelInfoModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateVesselMaterialDelInfoModifyColumn/`, VendorColumn, httpOptions);
  }

  MaterialVesselItemModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetVesselMaterialItemModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateVesselMaterialItemModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateVesselMaterialItemModifyColumn/`, VendorColumn, httpOptions);
  }


  MaterialItemModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetMaterialItemModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateMaterialItemModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateMaterialItemModifyColumn/`, VendorColumn, httpOptions);
  }

  POServiceModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetPOServiceModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updatePOServiceModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updatePOServiceModifyColumn/`, VendorColumn, httpOptions);
  }

  InvoiceModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetInvoiceModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  updateInvoiceModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateInvoiceModifyColumn/`, VendorColumn, httpOptions);
  }

  GetCreditAmountsListModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetCreditAmountsListModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateCreditListAmountsModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UpdateCreditAmountsListModifyColumn/`, VendorColumn, httpOptions);
  }


  GetCreditAmountsModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetCreditAmountsModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateCreditAmountsModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UpdateCreditAmountsModifyColumn/`, VendorColumn, httpOptions);
  }

  GetCreateCreditAmountsModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetCreateCreditAmountsModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateCreateCreditAmountsModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UpdateCreateCreditAmountsModifyColumn/`, VendorColumn, httpOptions);
  }

  GetInvoiceCreditNoteModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getInvoiceCreditNoteModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateInvoiceCreditNoteModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}updateInvoiceCreditNoteModifyColumn/`, VendorColumn, httpOptions);
  }

  GetServiceModifyColumn(userId, tableName, HeaderName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetServiceModifyColumn/${userId}/${tableName}`,
      { headers: new HttpHeaders().set('HeaderName', JSON.stringify(HeaderName)) });
  }

  UpdateServiceModifyColumn(VendorColumn: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UpdateServiceModifyColumn/`, VendorColumn, httpOptions);
  }

  //#endregion

  //#region Service Category Master
  getServiceCatByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterServiceCategoryList?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  getServiceCategories(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterServiceCategory/${status}`, httpOptions);
  }
  getSCategoryById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getSCategoryById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // Add New unit
  addServieCategory(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addServieCategory', formData)
      .pipe(catchError(this.handleError));
  }
  DeleteserviceCategory(jobType: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}deleteserviceCategory/`, jobType, httpOptions);
  }

  UnarchiveserviceCategory(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveserviceCategory/`, jobType, httpOptions);
  }
  //#endregion

  //#region Order Type
  getOrderTypeId(type): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getOrderTypeId/${type}`, httpOptions);
  }
  getOrderTypesByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}GetOrderTypesByPaginator?PageNumber=${formData.pageNumber}
      &PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  getOrderTypes(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterOrderType/${status}`, httpOptions);
  }
  getOrderTypeById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getOrderTypeById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  addOrderType(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addOrderType', formData)
      .pipe(catchError(this.handleError));
  }

  deleteOrderTypes(jobType: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}deleteOrderTypes/`, jobType, httpOptions);
  }

  UnarchivePMOrderType(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchivePMOrderType/`, jobType, httpOptions);
  }

  archiveOrderType(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveOrderType/`, jobType, httpOptions);
  }
  //#endregion

  //#region Service Type Master
  getServiceTypeByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}serviceTypePaginate?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  getServicetypes(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filtervendorServiceType/${status}`, httpOptions);
  }
  getServiceTypeById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getServiceTypebyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  addServiceType(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addvendorservicetype', formData)
      .pipe(catchError(this.handleError));
  }
  deleteServiceType(jobType: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}deleteServiceType/`, jobType, httpOptions);

  }
  UnarchiveServiceType(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}unarchiveServiceType/`, jobType, httpOptions);
  }
  //#endregion

  //#region Priority Master
  getPreferenceTypeByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}FilterPreference?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  GetPreferenceType(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterPreferenceType/${status}`, httpOptions);
  }
  GetPreferenceById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getPreferencebyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  AddPreference(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addPreference', formData).pipe(catchError(this.handleError));
  }
  deletePreference(jobType: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}deletePreference/`, jobType, httpOptions);
  }
  UnarchivePreference(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchivePreference/`, jobType, httpOptions);
  }
  //#endregion Priority Master

  //#region  Material Quality
  getMaterialByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}MaterialQualityPaginate?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  getmaterialquality(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterMaterialQuality/${status}`, httpOptions);
  }
  getmaterialqualityId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getMaterialQualitybyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  addmaterialquality(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addMaterialQuality', formData)
      .pipe(catchError(this.handleError));
  }
  Unarchivematerialquality(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveMaterialType/`, jobType, httpOptions);
  }
  deletematerialquality(user: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}deleteMaterialType/`, user, httpOptions);
  }
  //#endregion

  //#region Project Name / Code
  getProjectNameByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterProjectNameCodeList?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  getprojectname(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterprojectname/${status}`, httpOptions);
  }
  getProjectNCForReq(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getProjectNCForReq/${status}`, httpOptions);
  }
  getProjectnameById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getprojectnamebyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  addProjectname(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addprojectname', formData)
      .pipe(catchError(this.handleError));
  }
  deleteProjectname(Projectname: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}archiveProjectNameCodeGroup/`, Projectname, httpOptions);
  }
  UnarchiveProjectname(Projectname: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveProjectname/`, Projectname, httpOptions);
  }
  //#endregion Project Name / Code

  //#region  Email Master
  getWorkQueueByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getWorkQueueByPaginator?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  addEmailContent(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addEmail', formData)
      .pipe(catchError(this.handleError));
  }
  getEmails(status, id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterEmail/${status}/${id}`, httpOptions);
  }
  getEmailList(status, eventName): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getEmailList/${status}/${eventName}`, httpOptions);
  }
  getEmailById(id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getEmailbyid/${id}`, httpOptions);
  }
  getWorkQueue(): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getWorkQueue`, httpOptions);
  }
  //#endregion Email Master 

  //Get Attachment Type data
  getAttachmentTypes(status): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}filterPMAttachmentType/${status}`, { headers: updatedHeaders });
  }
  getPMAttachmentTypeById(id): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any>(this.linkurl + 'getPMAttachmentTypeById/' + id, { headers: updatedHeaders })
      .pipe(catchError(this.handleError));
  }
  addAttachmentTypes(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addPMAttachmentType', formData)
      .pipe(catchError(this.handleError));
  }
  archiveAttachmentType(attachmentType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archivePMAttachmentType/`, attachmentType, httpOptions);
  }
  //#endregion

  //#region Additional Cost
  getAdditionalCost(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterAddCost/${status}`, httpOptions);
  }
  getAdditionalCostId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getAddCostById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  addAdditionalCost(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addAddtionalCost', formData)
      .pipe(catchError(this.handleError));
  }
  getAdditionalCostByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}GetAddCostPaginator?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  ArchiveAddCost(jobType: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}deleteAddCost/`, jobType, httpOptions);

  }
  UnarchiveAddCost(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveAddCost/`, jobType, httpOptions);
  }
  //#endregion

  //#region Quality Master
  getQualityMasterByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}QualityMasterPaginate?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  getQualityMaster(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterQuality/${status}`, httpOptions);
  }
  getQualityMasterId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getQualityById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // Add New unit
  addQuality(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addQuality', formData)
      .pipe(catchError(this.handleError));
  }

  UnarchiveQualityMaster(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveQuality/`, jobType, httpOptions);
  }

  deleteQualityMaster(user: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}deleteQuality/`, user, httpOptions);
  }


  //#region  Purchase Attachment

  addattachment(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addattachment', formData).pipe(catchError(this.handleError));
  }

  getmattachment(status, pagename, mid, tableName): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getattachment/${status}/${pagename}/${mid}/${tableName}`, { headers: updatedHeaders });
  }

  GetattachmentById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getattachmentbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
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
