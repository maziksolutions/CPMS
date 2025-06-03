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
export class VendorService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'VendorMaster/';
  constructor(private httpClient: HttpClient) { }

  //#region Vendor Master Info
  getVendorInfo(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterVendorInfoMaster/${status}`, httpOptions);
  }

  getVendorInfoList(status): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}getVendorInfoList/${status}`, { headers: updatedHeaders });
  }


  getVendorInfoByPaginator(formData): Observable<any> {
    const updatedHeaders = httpOptions.headers.set('X-Skip-Loader', 'false');
    return this.httpClient.get<any[]>(`${this.linkurl}GetVendorInfoMasterByPaginator?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Type=${formData.type}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&Service=${formData.service}
      &OrderReferenceType=${formData.orderReferenceType}&OrderReference=${formData.orderReference}&IsApproved=${formData.isApproved}
      &VendorIds=${formData.vendorIds}&ReqId=${formData.reqId}`, { headers: updatedHeaders });
  }

  archiveVendorInfo(VendorInfo: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveVendorInfo/`, VendorInfo, httpOptions);
  }

  unarchiveVendorInfo(VendorInfo: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}unarchiveVendorInfo/`, VendorInfo, httpOptions);
  }

  getVendorInfoById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getVendorInfoById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  addvendorInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addVendorMaster', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region Vendor Branch Office
  addBranchoffice(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addbranchoffice', formData)
      .pipe(catchError(this.handleError));
  }

  getBranchOfficeByVendorId(id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getBranchOfficeByVendorId/${id}`, httpOptions);
  }

  getBranchOfficeByVendorIdnew(status, id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getBranchOfficeByVendorIdnew/${status}/${id}`, httpOptions);
  }

  getBranchofficeId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getBranchOfficeById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  archiveBranchoffice(id): Observable<any> {
    return this.httpClient.delete<any>(`${this.linkurl}removeBranchOffice/` + id, httpOptions);
  }

  UnarchiveBranchoffice(Branchoffice: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveBranchoffice/`, Branchoffice, httpOptions);
  }

  ArchiveBranchoffice(Branchoffice: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}ArchiveBranchoffice/`, Branchoffice, httpOptions);
  }
  //#endregion

  //#region Vendor Business Info
  addbusinessInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addBusinessInfo', formData)
      .pipe(catchError(this.handleError));
  }
  getBusinessInfoByVendorId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getBusinessInfoByVendorId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  Vendor Sales Department
  addSalesInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addSalesInfo', formData)
      .pipe(catchError(this.handleError));
  }
  getSalesInfoById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getSalesInfoById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getSalesInfoByVendorId(vendorId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getSalesInfoByVendorId/' + vendorId, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getSalesInfoByVendorIdnew(status, id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getSalesInfoByVendorIdnew/${status}/${id}`, httpOptions);
  }
  archiveSalesInfo(id): Observable<any> {
    return this.httpClient.delete<any>(`${this.linkurl}removeSalesInfo/` + id, httpOptions);
  }
  ArchiveSalesData(saledepartment: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}deleteMSalesInfo/`, saledepartment, httpOptions);
  }
  UnArchiveSalesData(saledepartment: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveSalesInfo/`, saledepartment, httpOptions);
  }
  //#endregion

  //#region Vendor Service Department
  addServiceInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addServiceInfo', formData)
      .pipe(catchError(this.handleError));
  }
  getServiceInfoById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getServiceInfoById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getServiceInfoByVendorId(vendorId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getServiceInfoByVendorId/' + vendorId, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //new
  getServiceInfoByVendorIdnew(status, id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getServiceInfoByVendorIdnew/${status}/${id}`, httpOptions);
  }
  archiveServiceInfo(id): Observable<any> {
    return this.httpClient.delete<any>(`${this.linkurl}removeServiceInfo/` + id, httpOptions);
  }
  ArchiveServiceInfo(ServiceInfo: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}deleteServiceInfo/`, ServiceInfo, httpOptions);
  }
  UnArchiveServiceInfo(ServiceInfo: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveServiceInfo/`, ServiceInfo, httpOptions);
  }
  //#endregion

  //#region Vendor Account Department
  addAccountInfo(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addAccountInfo', formData)
      .pipe(catchError(this.handleError));
  }
  getAccountInfoById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getAccountInfoById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getAccountInfoByVendorId(vendorId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getAccountInfoByVendorId/' + vendorId, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getAccountInfoByVendorIdnew(status, id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getAccountInfoByVendorIdnew/${status}/${id}`, httpOptions);
  }
  UnarchiveAccountInfo(AccountInfo: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveAccountInfo/`, AccountInfo, httpOptions);
  }
  ArchiveAccountInfo(AccountInfo: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}deleteAccountInfo/`, AccountInfo, httpOptions);
  }
  archiveAccountInfo(id): Observable<any> {
    return this.httpClient.delete<any>(`${this.linkurl}removeAccountInfo/` + id, httpOptions);
  }
  //#endregion

  //#region BankInformation
  addBankInformation(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addBankInformation', formData)
      .pipe(catchError(this.handleError));
  }
  getBankInformation(id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterbankInformation/${id}`, httpOptions);
  }
  getBankInformationnew(status, id): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getBankInformationnew/${status}/${id}`, httpOptions);
  }
  getBankInformationId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getBankInformationById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  archiveBankInformation(id): Observable<any> {
    return this.httpClient.delete<any>(`${this.linkurl}removeBankInformation/` + id, httpOptions);
  }
  UnArchiveBankInformation(BankInformation: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveBankInformation/`, BankInformation, httpOptions);
  }
  ArchiveBankInformation(BankInformation: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}ArchiveBankInformation/`, BankInformation, httpOptions);
  }
  addVendorReferral(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addVendorReferralData', formData)
      .pipe(catchError(this.handleError));
  }
  getVendorReferralByVendorId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getVendorReferralDataByVendorId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getVendorApproveByVendorId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getVendorApproveByVendorId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetFinalApprovalDetailsByVendorId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getFinalApprovalDetailsByVendorId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetVendorApprovalById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getVendorApprovalById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  AddApprovalList(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addApprovalList', formData)
      .pipe(catchError(this.handleError));
  }
  sendApprove(id: any): Observable<any> {

    return this.httpClient.post<any>(`${this.linkurl}sendApprove/${id}`, httpOptions);
  }
  SendFinalApproval(formData): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}sendFinalApproval`, formData)
      .pipe(catchError(this.handleError));
  }

  getApprovalList(): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}getApprovalList`, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getCurrencyMaster(): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}getCurrencyMaster`, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region  Alert & Notifications
  getAlert(module: string, tableName: string = ''): Observable<any> {    
    let params = new HttpParams();
    if (tableName) {
      params = params.set('tableName', tableName);
    }
    return this.httpClient.get<any[]>(`${this.linkurl}getAlerts/${module}`, { params: params, ...httpOptions });
  }
  getAlertByUserId(module: string, id: number): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getAlertByUserId/${module}/${id}`, httpOptions);
  }
  archiveAlerts(alerts: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveAlerts/`, alerts, httpOptions);
  }

  getNotifications(module: string): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getNotifications/${module}`, httpOptions);
  }

  getNotificationsByUserId(module: string, id: number): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getNotificationsByUserId/${module}/${id}`, httpOptions);
  }
  updateNotification(id: number): Observable<any> {
    return this.httpClient.post<any[]>(`${this.linkurl}updateNotifications/${id}`, httpOptions);
  }
  archiveNotifications(notifications: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveNotifications/`, notifications, httpOptions);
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
