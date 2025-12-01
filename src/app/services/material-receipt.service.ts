import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json'
  })
};

@Injectable({
  providedIn: 'root'
})
export class MaterialReceiptService {

  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'MaterialReceipt/';
  private invLinkUrl = this.baseUrl + 'InvoiceMaster/';
  constructor(private httpClient: HttpClient) { }

  //#region  materialReceiptList

  GetMaterialReceiptList(formData): Observable<any> {
    var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');

    return this.httpClient.get<any[]>(`${this.linkurl}MaterialReceiptLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&targetLoc=${formData.targetLoc}`,
      { headers: updatedHeaders });
  }
  //#endregion

  //#region MaterialReceipt
  getDispatchPoList(poId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getDispatchPoList/${poId}`, httpOptions);
  }

  getDispatchPoMR(mrId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getDispatchPoMR/${mrId}`, httpOptions);
  }

  addDispatchPoMR(id): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addDispatchPoMR', id)
      .pipe(catchError(this.handleError));
  }

  addMaterialReceipt(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'AddMaterialReceipt', formData)
      .pipe(catchError(this.handleError));
  }

  getMaterialReceiptById(mrId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getMaterialReceiptById/${mrId}`, httpOptions);
  }

  getDeliveryInfoByMaterialRecId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getDeliveryInfoByMaterialRecId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getVendorInfoByMaterialId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getVendorInfoByMaterialRecId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getMaterialItems(matRecId, delInfoId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getMaterialRecItem/' + matRecId + "/" + delInfoId, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getMaterialserviceJob(matRecId, delInfoId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getMaterialRecServiceJob/' + matRecId + "/" + delInfoId, httpOptions)
      .pipe(catchError(this.handleError));
  }



  UpdateRobMaterial(data: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}UpdateRobMaterial/`, data, httpOptions);
  }

  UpdateMaterial(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'UpdateMaterial', formData)
      .pipe(catchError(this.handleError));
  }

  getAllComments(poId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getAllComments/' + poId, httpOptions)
      .pipe(catchError(this.handleError))
  }

  UpdateDeliveryInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'UpdateDeliveryInfo', formData)
      .pipe(catchError(this.handleError));
  }

  UpdateMaterialItem(formData, deliveryAt): Observable<any> {
    // return this.httpClient.post<any>(this.linkurl + 'UpdateMaterialItem', formData)
    //   .pipe(catchError(this.handleError));

    return this.httpClient.post<any>(`${this.linkurl}UpdateMaterialItem/${deliveryAt}`, formData)
      .pipe(catchError(this.handleError));
  }

  deleteDelInfo(delInfos: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}archiveDeliveryInfo/`, delInfos, httpOptions);
  }

  AddDeliveryInfo(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addDeliveryInfo', formData).pipe(catchError(this.handleError));
    // return this.httpClient.post<any>(this.linkurl + 'addDeliveryInfo', formData)
    //   .pipe(catchError(this.handleError));
  }

  AddAddressDeliveryInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'AddAddressDeliveryInfo', formData)
      .pipe(catchError(this.handleError));
  }

  getMaterialAddress(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getMaterialAddress/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  AddSpareMeterialItems(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'AddSpareMeterialItems/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  ReverseReconsilationItems(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'reverseReconsilationItems/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  GetPOItemsData(id, delInfoId): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}GetPOItemsData/${id}/${delInfoId}`, httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetPOServiceJobData(id, delInfoId): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}GetPOServiceJobData/${id}/${delInfoId}`, httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetVesselPOServiceJobData(id, delInfoId): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}GetVesselPOServiceJobData/${id}/${delInfoId}`, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region Vessel Side Material Receipt page
  GetVesselMaterialReceiptList(formData): Observable<any> {
    var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;

    return this.httpClient.get<any[]>(`${this.linkurl}VesselMaterialReceiptLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
    &Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&targetLoc=${formData.targetLoc}
    &category=${formData.category}&isOpen=${formData.isOpen}&fromDate=${formData.fromDate}&toDate=${formData.toDate}
    &assignee=${formData.assignee}&department=${formData.department}&ColumnName=${formData.columnName}`,
      httpOptions);
  }

  getVesselMaterialReceiptById(mrId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getVesselMaterialReceiptById/${mrId}`, httpOptions);
  }

  getVesselDeliveryInfoByMaterialRecId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getVesselDeliveryInfoByMaterialRecId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetVesselItemsData(id, delInfoId): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}GetVesselItemsData/${id}/${delInfoId}`, httpOptions)
      .pipe(catchError(this.handleError));
  }
  AddVesselDeliveryInfo(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addVesselDeliveryInfo', formData).pipe(catchError(this.handleError));
    // return this.httpClient.post<any>(this.linkurl + 'addDeliveryInfo', formData)
    //   .pipe(catchError(this.handleError));
  }
  getVesselMaterialItems(matRecId, delInfoId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getVesselMaterialRecItem/' + matRecId + "/" + delInfoId, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getVesselMaterialServices(matRecId, delInfoId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getVesselMaterialRecServiceJob/' + matRecId + "/" + delInfoId, httpOptions)
      .pipe(catchError(this.handleError));
  }

  deleteVesselDelInfo(delInfos: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}archiveVesselDeliveryInfo/`, delInfos, httpOptions);
  }
  //#endregion 

  DownloadInquiryAttachment(fileName: any, folderName: string): Observable<any> {
    return this.httpClient.get<any>(`${this.invLinkUrl}downloadInquiryAttach?fileName=${encodeURIComponent(fileName)}
    &folderName=${encodeURIComponent(folderName)}`, { responseType: 'blob' as 'json' }).pipe(catchError(this.handleError));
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
