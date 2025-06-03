import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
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
export class RfqMasterService {

  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'RFQMaster/';
  private hierarchyurl = this.baseUrl + 'PMSHierarchy/';
  constructor(private httpClient: HttpClient) { }

  //#region RFQ Master
  getRFQMaster(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getRFQMaster/${status}`, httpOptions);
  }
  getRFQById(rfqId): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getRFQMasterById/${rfqId}`, { headers: updatedHeaders });
  }
  updateRFQ(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'updateRFQ', formData)
      .pipe(catchError(this.handleError));
  }
  getNumberOfQuotes(rfqId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getNumberOfQuotes/${rfqId}`, httpOptions);
  }

  GetRFQMasterList(formData): Observable<any> {
    var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.vesselId;
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}RFQMasterLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&KeyWord=${formData.keyword}&VesselId=${vesselId}&FleetId=${formData.fleetId}&targetLoc=${formData.targetLoc}
      &category=${formData.category}&isOpen=${formData.isOpen}&fromDate=${formData.fromDate}&toDate=${formData.toDate}&hazCri=${formData.hazCri}
      &assignee=${formData.assignee}`, { headers: updatedHeaders });
  }

  //#endregion

  //#region  AccountInfo
  addAccountInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'AddAccountsInfo', formData)
      .pipe(catchError(this.handleError));
  }

  getAccountInfolist(rfqId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getAccountInfolist/${rfqId}`, httpOptions);
  }

  getAccountInfoById(id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetAccountsInfoById/${id}`, httpOptions);
  }

  addAccountCodeItemformData(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'AccountCodeItem', formData)
      .pipe(catchError(this.handleError));
  }

  AsycVendorACCInfo(rfqId: number, vesselId: number | null): Observable<any> {
    const acc = {
      rfqId: rfqId,
      vesselId: vesselId
    }

    return this.httpClient.post<any[]>(`${this.linkurl}AsycVendorACCInfo`, acc, httpOptions);
  }

  getAccountasynclist(rfqId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getAccountsAsyncList/${rfqId}`, httpOptions);
  }

  multiAddAccountCode(Acc: any[]): Observable<any> {
    return this.httpClient.post<any[]>(`${this.linkurl}multiAccCodeAdd/`, Acc, httpOptions);
  }

  //#endregion

  sendRfqToVendorByEmail(vendorId: number, VendorInfoId: any, excelData: ArrayBuffer, emailId: number): Observable<any> {
    const formData = new FormData();
    formData.append('vendorId', vendorId.toString());
    formData.append('gmailId', emailId.toString());
    formData.append('vendorInfoId', VendorInfoId.toString());
    const blob = new Blob([new Uint8Array(excelData)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    formData.append('excelFile', blob, 'excelFileName.xlsx');
    return this.httpClient.post<any[]>(`${this.linkurl}sendRfqToVendorByEmail`, formData);
  }

  //#region  RFQ Delivery Info
  getDeliveryInfoByRfqId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getDeliveryInfoByRfqId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  addDeliveryInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addDeliveryInfo', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region RFQ Vendor Info
  getRFQVendorInfo(status, id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getRFQVendorInfo/${status}/${id}`, httpOptions);
  }
  getCompareQuotationWithItems(ids): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getQuotationCompareWithItems/${ids}`, { headers: updatedHeaders });
  }
  getCompareQuotationWithServices(ids): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getQuotationCompareWithServices/${ids}`, { headers: updatedHeaders });
  }
  isAnyQuoteCompareItemSelected(ids): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}isAnyQuoteCompareItemSelected/${ids}`, httpOptions);
  }
  getRfqVendorByRfqId(id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getRFQVendorInfo/${id}`, httpOptions);
  }
  getVendorInfoByVendorCode(code, rfqId, versionNo): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getVendorInfoByVendorCode/${code}/${rfqId}/${versionNo}`, httpOptions);
  }
  getVendorsByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getRfqVendorByPaginator?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
    &VendorId=${formData.vendorId}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, { headers: updatedHeaders });
  }
  addRFQVendorInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addVendorInfo', formData)
      .pipe(catchError(this.handleError));
  }
  updateRfqVendorInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'updateVendorInfo', formData)
      .pipe(catchError(this.handleError));
  }
  ArchiveVendors(vendors: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveRfqVendors/`, vendors, httpOptions);
  }
  UnarchiveVendors(vendors: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}unarchiveRfqVendors/`, vendors, httpOptions);
  }
  deleteRfqVendor(vendors: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}deleteVendors/`, vendors, httpOptions);
  }
  sendRfq(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'sendRFQ', formData)
      .pipe(catchError(this.handleError));
  }
  getVendorQuotes(): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getVendorQuotes`, { headers: updatedHeaders });
  }
  //#endregion

  //#region Additional cost
  addAdditionalCost(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addAddditonalCost', formData)
      .pipe(catchError(this.handleError));
  }

  SingleAddditonalCostAdd(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'SingleAddditonalCostAdd', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getAdditionalCost(vendorId, versionNo): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetAdditionalCostByVendorId/${vendorId}/${versionNo}`, httpOptions);
  }
  //#endregion

  //#region  Quote Compare Service Type
  updateServiceOrderQty(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'updateQuoteCompareServiceOrderQty', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion  

  //#region RFQ Items
  updateItemOrderQty(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'updateQuotationCompareItemsOrderQty', formData)
      .pipe(catchError(this.handleError));
  }
  updateItems(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'updateRfqItems', formData)
      .pipe(catchError(this.handleError));
  }
  updateItemsByQuotes(items: any[], versionNo: any): Observable<any> {

    const itemsData = {
      items: items,
      versionNo: versionNo
    };
    return this.httpClient.post<any>(`${this.linkurl}updateRfqItemsByQuotes`, itemsData, httpOptions);
  }
  getRfqItemsByVendorId(id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getRfqItemsByVendorId/${id}`, httpOptions);
  }
  getRfqItemsByVendorIds(ids): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getRfqItemsByVendorIds/${ids}`, httpOptions);
  }
  getRfqItemsByPaginator(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getRfqItemsByPaginator?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
    &VendorId=${formData.vendorId}&VersionNo=${formData.versionNo}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }

  getRfqItemsByRfqId(rfqId, serviceType): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getRfqItemsByRfqId/${rfqId}/${serviceType}`, httpOptions);
  }

  ArchiveItems(items: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveRfqItems/`, items, httpOptions);
  }
  UnarchiveItems(items: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}unarchiveRfqItems/`, items, httpOptions);
  }
  //#endregion

  getVesselById(rfqId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getVesselById/${rfqId}`, httpOptions);
  }

  getMakerList(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'getReqMakerList', formData)
      .pipe(catchError(this.handleError));
  }

  //#region WorkFlow Implements

  RFQReviewTransition(rfqId: number, status: any, ActionTransition: any): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}RFQReviewTransition/${rfqId}/${status}/${ActionTransition}`, httpOptions);
  }

  userbyRole(rfqId: number, reqstatus: any): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}userbyRole/${rfqId}/${reqstatus}`, httpOptions);
  }

  addTransitionRFQ(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addTransitionRFQ', formData)
      .pipe(catchError(this.handleError));
  }

  deleteRFQ(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addTransitionRFQForCancel', formData)
      .pipe(catchError(this.handleError));
  }

  RFQApproveTransition(rfqId: number, url: string, state: string): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}RFQApproveTransition/${rfqId}/${url}/${state}`, httpOptions);
  }

  addTransitionRFQApprove(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addTransitionRFQApprove', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region Filter Items
  filterRfqItems(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'RfqFilterItem', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  Compare Quotation Master
  ReImportVendorQuotation(quoteCompId: number, quoteId: number, versionNo: number, type: string): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}reImportVendorQuotation/${quoteCompId}/${quoteId}/${versionNo}/${type}`, httpOptions);
  }
  getQuoteService(rfqId: number): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getQuoteServices/${rfqId}`, httpOptions);
  }
  getQuoteCompareMaster(rfqId: number, type: string): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getQuotationCompareData/${rfqId}/${type}`, httpOptions);
  }
  checkForNewVersions(formData: any[]): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'checkForNewVersions', formData)
      .pipe(catchError(this.handleError));
  }
  addCompareQuotationMaster(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addCompareQuotationMaster', formData)
      .pipe(catchError(this.handleError));
  }
  filterQuotation(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterQuotationComparision?&CompareQuotationId=${formData.compareQuotationId}
      &Status=${formData.status}&KeyWord=${formData.keyword}`, httpOptions);
  }
  //#endregion

  //#region  Service type
  getServiceType(status, quoteId, versionNo): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'GetServiceTypeById/' + status + '/' + quoteId + '/' + versionNo, httpOptions)
      .pipe(catchError(this.handleError));
  }

  ArchiveService(items: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveRfqService/`, items, httpOptions);
  }
  UnArchiveService(items: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}unarchiveRfqSevice/`, items, httpOptions);
  }


  //#endregion

  getReqItemsByReqId(id: number, status: any): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getReqItemsByReqId/${id}/${status}`, httpOptions);
  }
  updateReqItems(formData: any[]): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'UpdateQuoteCompareReqItems', formData)
      .pipe(catchError(this.handleError));
  }

  sendRfqEmail(vendor: any): Observable<Blob> {
    const apiUrl = `${this.linkurl}SendRfqEmailSingle/`;
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + localStorage.getItem('token')
    });
    return this.httpClient.post(apiUrl, vendor, {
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
  getEmailForSendRfq(id, vendorId, versionNo, rfqQuotationId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getEmailForSendRfq/${id}/${vendorId}/${versionNo}/${rfqQuotationId}`, httpOptions);
  }
  sendQuotation(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'SendQuotation', formData)
      .pipe(catchError(this.handleError));
  }

  getAttachments(id: number, tableName: string): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getAttachment/${id}/${tableName}`, httpOptions);
  }
  DownloadAttachment(fileName: any, type: string, rfqNo: string): Observable<any> {

    return this.httpClient.get<any>(`${this.linkurl}downloadAttachment/${fileName}/${type}/${rfqNo}`, { responseType: 'blob' as 'json' })
      .pipe(catchError(this.handleError));
  }

  createPO(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'createPO', formData)
      .pipe(catchError(this.handleError));
  }

  getAllRemarks(rfqId): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}getAllRemarks/${rfqId}`, httpOptions)
      .pipe(catchError(this.handleError))
  }

  checkAccountCode(accountCode: string, rfqId: number, vendorInfoId: number, StoreTempAccountCode: string[]): Observable<any> {

    return this.httpClient.post<any>(`${this.linkurl}checkAccountCode/${accountCode}/${rfqId}/${vendorInfoId}`,
      { StoreTempAccountCode }, httpOptions);
  }

  ImportRfqQuotation(): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}importQuotationEmail`, httpOptions)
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
