import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { error } from 'console';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { blob } from 'stream/consumers';

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json'
  })
};

@Injectable({
  providedIn: 'root'
})
export class PoMasterService {

  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'POMaster/';
  constructor(private httpClient: HttpClient) { }

  //#region PO Master
  GetPOMasterList(formData): Observable<any> {
    var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;

    return this.httpClient.get<any[]>(`${this.linkurl}POMasterList?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&targetLoc=${formData.targetLoc}
      &category=${formData.category}&isOpen=${formData.isOpen}&fromDate=${formData.fromDate}&toDate=${formData.toDate}&hazCri=${formData.hazCri}
      &assignee=${formData.assignee}`, httpOptions);
  }

  getPOById(poId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getPOMasterById/${poId}`, httpOptions);
  }

  updatePO(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'updatePO', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  PO Delivery Info
  getRecieptAddress(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'getRecieptDelAddress', formData)
      .pipe(catchError(this.handleError));
  }

  MaterialRecieptDelAddress(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'MaterialRecieptDelAddress', formData)
      .pipe(catchError(this.handleError));
  }


  getDeliveryInfoByPOId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getDeliveryInfoByPOId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  addDeliveryInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addDeliveryInfo', formData)
      .pipe(catchError(this.handleError));
  }
  updateAddress(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addDeliveryAddress', formData)
      .pipe(catchError(this.handleError));
  }

  getDispatchDeliveryInfoById(id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetDispatchDeliveryInfoById/${id}`, httpOptions);
  }
  AddDeliveryInfoWithAddress(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'AddDispatchDeliveryInfoWithAddress', formData)
      .pipe(catchError(this.handleError));
  }
  UpdateDeliveryInfoWithAddress(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'UpdateDeliveryInfoWithAddress', formData)
      .pipe(catchError(this.handleError));
  }

  DeliveryInfoSomeUpdateFiled(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'DeliveryInfoSomeUpdateFiled', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  PO Vendor Info
  getAllVendors(): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getAllVendors/', httpOptions)
      .pipe(catchError(this.handleError));
  }
  getVendorInfoByPOId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getVendorInfoByPOId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getDispatchVendorInfoByPOId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getDispatchVendorInfoByPOId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  UpdateVendorInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'UpdateVendorInfo', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  PO Items
  getItemsByPaginator(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getItemsByPaginator?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
    &VendorId=${formData.vendorId}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions);
  }
  getDispatchItemsByPaginator(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getDispatchItemsByPaginator?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
    &VendorId=${formData.vendorId}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions);
  }

  getServiceType(status, quoteId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'GetServiceTypeById/' + status + '/' + quoteId, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region PO Additional Cost
  getAdditionalCost(vendorId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetAdditionalCostByVendorId/${vendorId}`, httpOptions);
  }
  //#endregion

  userByRole(poId: number, status: any): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}userByRole/${poId}/${status}`, httpOptions);
  }

  //#region Send PO
  getEmailForSendPO(id, vendorId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getEmailForSendPO/${id}/${vendorId}`, httpOptions);
  }
  sendPO(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'sendPO', formData, { responseType: 'blob' }).pipe(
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
  emailPO(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'emailPO', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region workflowTransition
  POTransition(poId: number): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}POWorkFlowTransition/${poId}`, httpOptions);
  }

  addTransitionPO(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'POAddTransition', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion 

  //#region  AccountInfo
  addAccountInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'AddAccountsInfo', formData)
      .pipe(catchError(this.handleError));
  }

  getAccountInfolist(poId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getAccountInfolist/${poId}`, httpOptions);
  }

  getAccountInfoById(id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetAccountsInfoById/${id}`, httpOptions);
  }
  //#endregion

  //#region  PO Dispatch Description
  getPODescription(id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getPODispatchDescription/${id}`, httpOptions);
  }
  //#endregion

  getRequisitionById(poId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getRequition/' + poId, httpOptions)
      .pipe(catchError(this.handleError))
  }

  getAllComments(poId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getAllComments/' + poId, httpOptions)
      .pipe(catchError(this.handleError))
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
