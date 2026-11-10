import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { environment } from 'src/environments/environment';
import { UserModel } from '../Pages/Models/user-model';
import { Observable, catchError, throwError } from 'rxjs';
import { AuthResponse } from '../Pages/Models/auth-response';
import { PrincipalListTree,FleetTree, response } from '../Pages/Models/response-model';
import { Keys } from '../Pages/Shared/localKeys';
const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
    'Pragma': 'no-cache',
    'Expires': '0',
  })
};
@Injectable({
  providedIn: 'root'
})
export class UserManagementService {

  private intervalId: any;
  private readonly intervalTime = 900000; // 60,000 ms = 1 minute


  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'UserManagement/';
   private vlinkurl = this.baseUrl + 'VesselManagement/';
  constructor(private httpClient: HttpClient, private router: Router, private jwtHelper: JwtHelperService) { }


  //#region  AccessRight


  checkAccessRight(module, url) {

    const token = localStorage.getItem(Keys.token);
    let userId = 0;
    if (!!token) {
      userId = parseInt(this.jwtHelper.decodeToken(token).userId);
    }
    return this.httpClient.get<response>(this.linkurl + 'accessrightbyurl/' + userId + '/' + url + '/' + module, httpOptions)
      .pipe(catchError(this.handleError));
  }

  checkAccessRightByUrlList(module, urls) {
    const token = localStorage.getItem(Keys.token);
    let userId = 0;
    if (!!token) {
      userId = parseInt(this.jwtHelper.decodeToken(token).userId);
    }
    return this.httpClient.get<response>(this.linkurl + 'accessrightbyurllist/' + userId + '/' + urls + '/' + module, httpOptions)
      .pipe(catchError(this.handleError));
  }

  checkAccessRightByUrlListNew(module, urls) {
    const token = localStorage.getItem(Keys.token);
    let userId = 0;
    if (!!token) {
      userId = parseInt(this.jwtHelper.decodeToken(token).userId);
    }
    return this.httpClient.get<response>(`${this.linkurl}getAccessRightsByUrlListNew?UserId=${userId}&Module=${module}&Urls=${urls}`, httpOptions);
  }

  registerAccess() {

    const token = localStorage.getItem(Keys.token);
    let userId = 0;
    if (!!token) {
      userId = parseInt(this.jwtHelper.decodeToken(token).userId);
    }
    return this.httpClient.get<response>(this.linkurl + 'registerAccess/' + userId, httpOptions)
      .pipe(catchError(this.handleError));
  }


  //#endregion


  //#region  Auth



  Auth(user: UserModel): Observable<any> {
    // console.log(this.linkurl+'Auth')
    return this.httpClient.post<AuthResponse>(this.linkurl + 'Auth', user, httpOptions)
      .pipe(catchError(this.handleError));
  }
  resetPassword(id): Observable<any> {
    return this.httpClient.post<response>(this.linkurl + 'resetpassword/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  changeUserPassword(formdata): Observable<any> {
    return this.httpClient.post<response>(this.linkurl + 'updateConfirmPassword', formdata)
      .pipe(catchError(this.handleError));
  }

  logout() {
    localStorage.removeItem(Keys.token);
    localStorage.removeItem(Keys.refreshtoken);
    localStorage.removeItem("isLocked"); // for locker folder
    localStorage.clear();
    this.router.navigateByUrl('/login')
  }


  // getloaction() {
  //   return this.httpClient.get("https://www.geojs.io/json");
  // }

  AddUserActiveRecord(formData: any): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'AddUserActiveRecord', formData).pipe(catchError(this.handleError));
  }

  UpdateUserActiveRecord(formData: any): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'UpdateUserActiveRecord', formData).pipe(catchError(this.handleError));
  }

  getActiveRecord(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getActiveRecord`, httpOptions);
  }

  getActiveRecord2(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getActiveRecord2?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
      &Status=${formData.status}&UserId=${formData.userId}&KeyWord=${formData.keyword}&Excel=${formData.excel}&FromDate=${formData.fromDate}
      &ToDate=${formData.toDate}`, httpOptions);
  }
  //#endregion


  getNotifications(modules: string): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getNotifications/${modules}`, httpOptions);
  }

  //#region CompanyType

  getCompanyType(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}CompanyTypes/${status}`, httpOptions);
  }
  getCompanyTypes(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}CompanyTypess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  addCompanyType(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addCompanyType', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getCompanyTypeById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'companyType/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveCompanyType(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveComapnyType/`, jobType, httpOptions);
  }
  UnArchiveCompanyType(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveCompanyType/`, jobType, httpOptions);
  }
  //#endregion

  //#region User Position

  getUserPostions(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}userPostions/${status}`, httpOptions);
  }
  getUserPostionss(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}userPostionss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  addUserPosition(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addUserPosition', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getUserPostionId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'userPosition/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveUserPostion(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveUserPosition/`, jobType, httpOptions);
  }
  UnArchiveUserPostion(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveUserPostion/`, jobType, httpOptions);
  }

  //#endregion

  //#region DesignationRoles  
  getDesignationRoles(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}DesignationRoles?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  getDesignationRole(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getDesignationRole/${status}`, httpOptions);
  }
  getDesignationRoleBySite(status, type): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getDesignationRoleBySite/${status}/${type}`, httpOptions);
  }
  addDesignationRoles(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addDesignationRoles', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getDesignationRoleById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'DesignationRole/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveDesignationRole(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveDesignationRole/`, jobType, httpOptions);
  }
  UnArchiveDesignationRole(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveDesignationRole/`, jobType, httpOptions);
  }
  //#endregion



  //#region  Department

  getDepartment(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}Departments/${status}`, httpOptions);
  }
  getfilterDepartments(reqId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterDepartmentsEnvironment/${reqId}`, httpOptions);
  }
  getfilterDepartmentsWithoutReqId(site): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterDepartmentsWithoutReqId/${site}`, httpOptions);
  }

  getParentDepartment(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}ParentDepartments/${status}`, httpOptions);
  }
  getParentDepartments(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}ParentDepartmentss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
  &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
 
  addDepartment(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addDepartment', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getDepartmentById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'Department/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveDepartment(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveDepartment/`, jobType, httpOptions);
  }
  UnArchiveDepartment(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveDepartment/`, jobType, httpOptions);
  }
  getParentDepartmentBysiteDepartment(siteDepartment): Observable<any> {

    return this.httpClient.get<any[]>(`${this.linkurl}ParentDepartmentsBysiteDepartment/${siteDepartment}`, httpOptions);
  }
  //#endregion
  getvesselActivityHistory(formData): Observable<any> {
      return this.httpClient.get<any[]>(`${this.linkurl}vesselActivityHistory?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
    &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
    }
    archiveVesselActivityHistory(jobType: any[]): Observable<string> {
      return this.httpClient.post<string>(`${this.linkurl}archiveVesselActivityHistory/`, jobType, httpOptions);
    }
    unArchiveVesselActivityHistory(jobType: any[]): Observable<string> {
      return this.httpClient.post<string>(`${this.linkurl}unArchiveVesselActivityHistory/`, jobType, httpOptions);
    }

  //#region  Company

  getCompany(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}Companies?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  getAllCompanies(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}allCompanies/${status}`, httpOptions);
  }

  addCompany(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addCompany', formData)
      .pipe(catchError(this.handleError));
  }

  getCompanyById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'Company/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveCompany(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveCompany/`, jobType, httpOptions);
  }
  UnArchiveCompany(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveCompany/`, jobType, httpOptions);
  }
  //#endregion


  //#region  CompanyDepartmentMapping

  getCompanyDepartment(status, companyId: any): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}CompanyDepartment/${status}/${companyId}`, httpOptions);
  }
  getCompanyDepartments(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}CompanyDepartments?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&CompanyId=${formData.companyId}`, httpOptions);
  }
  addCompanyDepartment(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addCompanyDepartment', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getCompanyDepartmentById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'CompanyDepartmentById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveCompanyDepartment(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveCompanyDepartment/`, jobType, httpOptions);
  }
  UnArchiveCompanyDepartment(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveCompanyDepartment/`, jobType, httpOptions);
  }
  //#endregion

  //#region  User

  getUser(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}Users/${status}`, httpOptions);
  }
  getByAccessUser(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}UsersByAccess/${status}`, httpOptions);
  }
  addUser(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addUser', formData)
      .pipe(catchError(this.handleError));
  }

  getUserById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'User/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  archiveUser(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveUser/`, jobType, httpOptions);
  }
  UnArchiveUser(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveUser/`, jobType, httpOptions);
  }
  getLineManagers(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}UserLineManager/${status}`, httpOptions);
  }
  getLineManagerss(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}UserLineManagers?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  //#endregion


  //#region  UserRoleMapping

  getUserRole(status, UserId: any): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}UserRole/${status}/${UserId}`, httpOptions);
  }
  getUserRoles(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}UserRoles?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&UserId=${formData.userId}`, httpOptions);
  }
  addUserRole(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addUserRole', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getUserRoleById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'UserRoleById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getUserByRoleId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'UserUserByRoleId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveUserRole(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveUserRole/`, jobType, httpOptions);
  }
  UnArchiveUserRole(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveUserRole/`, jobType, httpOptions);
  }
  //#endregion


  //Get PrincpalTree
  getPrincipalTree(): Observable<PrincipalListTree[]> {
    return this.httpClient.get<PrincipalListTree[]>(this.linkurl + 'PrincipalListTree');
  }
  getFleetTree(): Observable<FleetTree[]> {
    return this.httpClient.get<FleetTree[]>(this.linkurl + 'FleetTree');
  }

  
  vesselMap(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'vesselMap', formData, httpOptions).pipe(catchError(this.handleError));
  }

  getUserVessels(userId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}uservessels/${userId}`, httpOptions);
  }

  //#region  User Fleet
  addUserFleet(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addUserFleet', formData).pipe(catchError(this.handleError));
  }


  loadUserFleet(status, userId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}UserFleets/${status}/${userId}`, httpOptions);
  }
  getUserFleetById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'UserFleet/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }


getUserVesselHierarchy(): Observable<any> {
  return this.httpClient.get<any>(
    `${this.vlinkurl}GetUserVesselHierarchy/`
  );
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




  //#region AlertNotification

  getAlerts(status, id): Observable<any> {
    // return this.httpClient.get<any[]>(`${this.linkurl}getAlerts/${status}/${id}`, httpOptions);
    return this.httpClient.get<any>(this.linkurl + 'getAlerts/' + status + '/' + id, httpOptions)
  }
  getAlertss(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getAlertss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&PageId=${formData.pageId}`, httpOptions);
  }
  addAlert(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addAlert', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getAlert(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getAlert/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveAlert(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveAlert/`, jobType, httpOptions);
  }
  UnarchiveAlert(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnarchiveAlert/`, jobType, httpOptions);
  }
  //#endregion

  //#region Page Alerts

  getPageAlerts(status, id): Observable<any> {
    // return this.httpClient.get<any[]>(`${this.linkurl}getAlerts/${status}/${id}`, httpOptions);
    return this.httpClient.get<any>(this.linkurl + 'getPageAlerts/' + status + '/' + id, httpOptions)
  }
  getPageAlertss(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getPageAlertss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&PageId=${formData.pageId}`, httpOptions);
  }
  getAllAlerts(): Observable<any> {
    // return this.httpClient.get<any[]>(`${this.linkurl}getAlerts/${status}/${id}`, httpOptions);
    return this.httpClient.get<any>(this.linkurl + 'getAllAlerts', httpOptions)
  }


  addPageAlert(formData): Observable<any> {

    return this.httpClient.post<any>(this.linkurl + 'addPageAlert', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getPageAlert(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getPageAlert/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archivePageAlert(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archivePageAlert/`, jobType, httpOptions);
  }
  UnArchivePageAlert(jobType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchivePageAlert/`, jobType, httpOptions);
  }
  //#endregion

  //#region Alert Settings

  getAlertSettings(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'userAlertSettings/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  addAlertSetting(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addAlertSetting', formData)
      .pipe(catchError(this.handleError));
  }

  copyRights(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'copyRights', formData)
      .pipe(catchError(this.handleError));
  }

  copyRoleRights(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'copyRoleRights', formData)
      .pipe(catchError(this.handleError));
  }

  //#endregion

  //# region log

  getLog(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}logs?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}&Status=${formData.status}&UserId=${formData.userId}`, httpOptions);

    // return this.httpClient.get<any[]>(`${this.linkurl}logs/${status}`, httpOptions);
  }

  getCodeList(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterCodeList?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}
&country=${formData.country}&location=${formData.location}&locationname=${formData.locationname}&state=${formData.state}&Coordinates=${formData.Coordinates}`, httpOptions);
  }

  //#endregion


  //#region  Data Sync Log



  getImportdataDetails(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}ImportdataDetails/${status}`, httpOptions);
  }
  getImportdataDetailss(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}ImportdataDetailss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&Excel=${formData.excel}&VesselId=${formData.vesselId}&DataImportStatus=${formData.dataImportStatus}&FromTime=${formData.fromTime}&ToTime=${formData.toTime}`, httpOptions);
  }
  getExportdataDetails(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}ExportdataDetails/${status}`, httpOptions);
  }
  getExportdataDetailss(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}ExportdataDetailss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&Excel=${formData.excel}&VesselId=${formData.vesselId}&DataImportStatus=${formData.dataImportStatus}&FromTime=${formData.fromTime}&ToTime=${formData.toTime}`, httpOptions);
  }
  extrectFileClick(status): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'extrectFileClick', status)
      .pipe(catchError(this.handleError));
  }
  Exportdata(): Observable<any> {
    return this.httpClient.get<any[]>(environment.apiurl + `replication/exportdata`, httpOptions);
  }

  getReportdataDetails(): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}ReportdataDetails`, httpOptions);
  }

  ChangeImportStatus(data: any) {
  return this.httpClient.post<any>(
    `${this.linkurl}ChangeImportStatus`,
    data
  );
}

  VesselChangeImportStatus(data: any) {
  return this.httpClient.post<any>(
    `${this.linkurl}VesselChangeImportStatus`,
    data
  );
}

  //#endregion
//#region  Vessel Sync

getVesselImportdata(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}vesselImportdata?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&Excel=${formData.excel}&VesselId=${formData.vesselId}&DataImportStatus=${formData.dataImportStatus}&FromTime=${formData.fromTime}&ToTime=${formData.toTime}`, httpOptions);
  }
  getVesselExportdata(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}vesselExportdata?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&Excel=${formData.excel}&VesselId=${formData.vesselId}&DataImportStatus=${formData.dataImportStatus}&FromTime=${formData.fromTime}&ToTime=${formData.toTime}`, httpOptions);
  }

  //#endregion

  //#region Hartbeat
  startHeartbeat() {
    this.intervalId = setInterval(() => {
      this.httpClient.post(this.linkurl + 'heartbeat', {}).subscribe({
        next: () => console.log('Heartbeat sent'),
        error: err => console.error('Heartbeat failed', err)
      });
    }, this.intervalTime);
  }

  stopHeartbeat() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  logoutRecord() {
    this.httpClient.post(this.linkurl + 'heartbeat', {}).subscribe({
      next: () => console.log('Heartbeat sent'),
      error: err => console.error('Heartbeat failed', err)
    });
  }


  //#endregion
/* function created to read the last response recevied from the vessel */
readlastreponse(vesselsname : string)
{
  return this.httpClient.get<any[]>(environment.apiurl + `replication/readlastresponse/${vesselsname}`, httpOptions);
}
/* function created to read the last backup recevied from the vessel */
readlastbackup(vesselsname : string)
{
  return this.httpClient.get<any[]>(environment.apiurl + `replication/readlastbackup/${vesselsname}`, httpOptions);
}



/* function created to read the last response recevied from the vessel */
vesselreadLastBackup(vesselsname : string)
{
  return this.httpClient.get<any[]>(environment.apiurl + `replication/vesselreadLastBackup/${vesselsname}`, httpOptions);
}
/* function created to read the last backup recevied from the vessel */
VesselReadLastResponse(vesselsname : string)
{
  return this.httpClient.get<any[]>(environment.apiurl + `replication/VesselReadLastResponse/${vesselsname}`, httpOptions);
}
}
