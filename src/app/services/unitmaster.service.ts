import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { response } from '../Pages/Models/response-model';

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
    'Cache-Control':  'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
    'Pragma': 'no-cache',
    'Expires': '0',
  })
};
@Injectable({
  providedIn: 'root'
})
export class UnitmasterService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'unit/';  private linkurl1 = this.baseUrl + 'ImportExcel/';
  private templateurl = this.baseUrl + 'templateLibrary/'; 
  constructor(private httpClient: HttpClient) { }
//#region Unit Master

//Get unit data
GetunitList(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filter/${status}`, httpOptions);
}
GetunitListss(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
GetunitLists(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterBasicUnits/${status}`, httpOptions);
}
getunitbyid(id):Observable<any>{  
  const newurl = `${this.linkurl}getbyid/${id}`;
  return  this.httpClient.get<any>(this.linkurl + 'getbyid/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
deleteData(user: any[]): Observable < any > {   
  return this.httpClient.post<any> (`${this.linkurl}deletedata/`, user, httpOptions);  
}  
UnDeleteData(user: any[]): Observable < any > {   
  return this.httpClient.post<any> (`${this.linkurl}UnDeletedata/`, user, httpOptions);  
}  
// delete unit data
Deleteunit(id: number) {
  return this.httpClient.delete(this.linkurl + 'remove/' + id, httpOptions);
}
// Add New unit
addunit(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'add', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
importunit(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'importunit', formData)
  .pipe(catchError(this.handleError));
}
ImportSinglecolumn(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'importonecolumn', formData)
  .pipe(catchError(this.handleError));
}
importtest(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl1 + 'importdepartment', formData)
  .pipe(catchError(this.handleError));
}
ImportCodelist(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'ImportCodelist', formData)
  .pipe(catchError(this.handleError));
}
ImportMaker(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'ImportMaker', formData)
  .pipe(catchError(this.handleError));
}
ImportPurchaseTemplates(formData: any): Observable<any> {
  return this.httpClient.post(this.linkurl + 'ImportPurchaseTemplates', formData, {
    responseType: 'blob' as 'json', observe: 'response' })
   .pipe(catchError(this.handleError));
}
ImportLastDoneDate(formData: FormData,VesselId: number) {
  return this.httpClient.post(`${this.linkurl}ImportLastDoneDate/${VesselId}`, formData,{
    responseType: 'blob' as 'json', observe: 'response'})
    .pipe(catchError(this.handleError));    
}
//#region "Ship Classification Society"
//Get unit data
getClassificationList(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterlassification/${status}`, httpOptions);
}
getClassificationLists(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterlassifications?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getclassificationbyid(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'getclassificationbyid/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// delete classification
deleteclassification(user: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}deleteclassification/`, user, httpOptions);  
}  
UnDeleteclassification(user: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnDeleteclassification/`, user, httpOptions);  
}  
// Add New addclassification
addclassification(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addclassification', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
//#endregion

//#region Logs

GetLogs(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterLogs?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword}&ActionType=${formData.actionType}&FilterType=${formData.filterType}&FromDate=${formData.fromDate}&ToDate=${formData.toDate}`, httpOptions);
}


//#endregion


//#region "Inventory Type Master"
//Get unit data
getinventorydata(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterinventory/${status}`, httpOptions);
}
getinventorydatas(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterinventorys?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getinventoryid(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'getinventoryid/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// delete classification
deleteinventortype(user: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}deleteinventortype/`, user, httpOptions);  
}  
Unarchiveinventortype(attachmentType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}Unarchiveinventortype/`, attachmentType, httpOptions);  
} 
// Add New addclassification
addinventorytype(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addinventorytype', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
//#endregion

//#endregion

//#region Maintenance Type Master

//Get Maintenance Type data
getJobTypes(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}jobTypes/${status}`, httpOptions);
}

getJobTypess(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}jobTypess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getJobTypeById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'jobType/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// Add New unit
addJobType(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addJobType', formData)
  .pipe(catchError(this.handleError));
}
archiveJobType(jobType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveJobType/`, jobType, httpOptions);  
}  
UnarchiveJobType(attachmentType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnarchiveJobType/`, attachmentType, httpOptions);  
} 
//#endregion

//Get Maintenance Group data
getJobGroups(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}jobGroups/${status}`, httpOptions);
}
getJobGroupss(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}jobGroupss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getJobGroupById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'jobGroup/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// Add New unit
addJobGroup(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addJobGroup', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
archiveJobGroup(jobType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveJobGroup/`, jobType, httpOptions);  
}  
UnArchiveJobGroup(jobType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveJobGroup/`, jobType, httpOptions);  
}  
//#endregion

addattachment(formData): Observable<any> {
  return this.httpClient.post(this.linkurl + 'addattachment', formData).pipe(catchError(this.handleError));
}
GetattachmentById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'getattachmentbyid/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
getmattachment(status,pagename,SpareAssemblyId): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getattachment/${status}/${pagename}/${SpareAssemblyId}`, httpOptions);
}
getAttachmentTypes(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}attachmentTypes/${status}`, httpOptions);
}

archiveattachments(attachments: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveattachment/`, attachments, httpOptions);  
}
UnArchiveattachments(attachments: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveattachment/`, attachments, httpOptions);  
}
//#region Spare Assembly

getspareAssemblys(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}spareAssemblys/${status}`, httpOptions);
}



getspareAssemblies(formData): Observable<any> {
  return this.httpClient.get<any[]>(`${this.linkurl}spareAssemblies?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}


addSpareAssembly(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addSpareAssembly', formData, httpOptions)
  .pipe(catchError(this.handleError));
}

getSpareAssemblyById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'spareAssembly/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
archiveSpareAssembly(jobType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveSpareAssembly/`, jobType, httpOptions);  
}
UnArchiveSpareAssembly(jobType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveSpareAssembly/`, jobType, httpOptions);  
}
//#endregion


//#region Component Type Master

//Get component Type data
getComponentTypes(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}componentTypes/${status}`, httpOptions);
}
getComponentTypess(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}componentTypess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getComponentTypeById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'componentType/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// Add New unit
addComponentType(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addComponentType', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
archiveComponentType(componentType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveComponentType/`, componentType, httpOptions);  
}  
UnarchiveComponentType(componentType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnarchiveComponentType/`, componentType, httpOptions);  
} 
//#endregion


//#region Component Condition Master

//Get component Consition data
getComponentConditions(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}componentConditions/${status}`, httpOptions);
}
getComponentConditionss(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}componentConditionss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getComponentConditionById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'componentCondition/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// Add New unit
addComponentCondition(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addComponentCondition', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
archiveComponentCondition(componentCondition: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveComponentCondition/`, componentCondition, httpOptions);  
}  

UnArchiveComponentCondition(componentCondition: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveComponentCondition/`, componentCondition, httpOptions);  
}  
//#endregion




// Start Country Master


GetCountry(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterCountry/${status}`, httpOptions);
}
GetCountrys(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterCountrys?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
addCountry(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addCountry', formData, httpOptions)
  .pipe(catchError(this.handleError));
}

DeleteCountry(id: number) {
  return this.httpClient.delete(this.linkurl + 'removeCountry/' + id, httpOptions);
}

getCountrybyid(id):Observable<any>{  
  const newurl = `${this.linkurl}getbyid/${id}`;
  return  this.httpClient.get<any>(this.linkurl + 'getCountrybyid/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
deleteCountryData(user: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}deleteCountrydata/`, user, httpOptions);  
}  
UnDeleteCountryData(user: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnDeleteCountryData/`, user, httpOptions);  
}  
// End Country Master


// Start FunctionClassifier Master

GetFunctionClassifier(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterFunctionClassifier/${status}`, httpOptions);
}
GetFunctionClassifiers(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterFunctionClassifiers?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
addFunctionClassifier(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addFunctionClassifier', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
DeleteFunctionClassifier(id: number) {
  return this.httpClient.delete(this.linkurl + 'removeFunctionClassifier/' + id, httpOptions);
}
getFunctionClassifierbyid(id):Observable<any>{  
  const newurl = `${this.linkurl}getbyid/${id}`;
  return  this.httpClient.get<any>(this.linkurl + 'getFunctionClassifierbyid/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
deleteFunctionClassifierData(user: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}deleteFunctionClassifierdata/`, user, httpOptions);  
}  
UnDeleteFunctionClassifierData(user: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnDeleteFunctionClassifierData/`, user, httpOptions);  
}  
// End FunctionClassifier Master


// Start CodeList Master

getCodeList(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterCodeList?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}
  &country=${formData.country}&location=${formData.location}&locationname=${formData.locationname}&state=${formData.state}&Coordinates=${formData.Coordinates}`, httpOptions);
}
getCodeLists(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterCodeLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}
  &country=${formData.country}&location=${formData.location}&locationname=${formData.locationname}&state=${formData.state}&Coordinates=${formData.Coordinates}&Excel=${formData.excel}`, httpOptions);
}
GetCodeLis(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getCodeList/${status}`, httpOptions);
}

getPorts(): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getPorts`, httpOptions);
}

deleteCodeList(user: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}deleteCodeList/`, user, httpOptions);  
}  
UnDeleteCodeList(user: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnDeleteCodeList/`, user, httpOptions);  
} 
addCodeList(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addCodeList', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
getCodeListbyid(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'getCodeListbyid/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
getCodeListbyids(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'getCodeListbyids/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}

// End CodeList Master

//#region  RoleBasedAccessRights

addRights(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addAccessRights', formData)
    .pipe(catchError(this.handleError));
}

getRightsByRole(userPositionId,module): Observable<response> {
  return this.httpClient.get<response>(this.linkurl + 'accessRightByRole/' + userPositionId+'/'+ module, httpOptions)
    .pipe(catchError(this.handleError));
}
getAdministrationRightsByRole(userPositionId,module): Observable<response> {
  return this.httpClient.get<response>(this.linkurl + 'accessRightByRoleAdministration/' + userPositionId+'/'+ module, httpOptions)
    .pipe(catchError(this.handleError));
}
CheckAllbyPage( event,pageCategoryId,userPositionId):Observable<any>{
  return this.httpClient.get<any>(this.linkurl + 'checkAllbyPage/' + event+'/'+pageCategoryId+'/'+userPositionId, httpOptions)
  .pipe(catchError(this.handleError));
 }

//#endregion


//#region  User Based Access Rights

getRightsByUser(userId,module): Observable<response> {
  return this.httpClient.get<response>(this.linkurl + 'accessRightByUser/' + userId+'/'+ module, httpOptions)
    .pipe(catchError(this.handleError));
}
getRightsByUserAdministration(userId,module): Observable<response> {
  return this.httpClient.get<response>(this.linkurl + 'accessRightByUserAdministration/' + userId+'/'+ module, httpOptions)
    .pipe(catchError(this.handleError));
}

addUserRights(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addUserAccessRights', formData)
    .pipe(catchError(this.handleError));
}

UserCheckAllbyPage( event,pageCategoryId,userId):Observable<any>{
  return this.httpClient.get<any>(this.linkurl + 'userCheckAllbyPage/' + event+'/'+pageCategoryId+'/'+userId, httpOptions)
  .pipe(catchError(this.handleError));
 }


//#endregion

//#region  Administration Page Category

getAdministrationPageCategories(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}AdministrationPageCategories/${status}`, httpOptions);
}
getAdministrationPageCategoriess(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}AdministrationPageCategoriess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
addAdministrationPageCategory(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addAdministrationPageCategory', formData, httpOptions)
  .pipe(catchError(this.handleError));
}

getAdministrationPageCategoryById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'AdministrationPageCategory/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}

archiveAdministrationPageCategory(PageCategory: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveAdministrationPageCategory/`, PageCategory, httpOptions);  
}  
UnArchiveAdministrationPageCategory(PageCategory: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveAdministrationPageCategory/`, PageCategory, httpOptions);  
}  
//#endregion



//#region Page Category
//Get Page Category data
getPageCategoriess(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}PageCategoriess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getPageCategories(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}PageCategories/${status}`, httpOptions);
}
getPageCategoryById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'PageCategory/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// Add New unit
addPageCategory(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addPageCategory', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
archivePageCategory(PageCategory: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archivePageCategory/`, PageCategory, httpOptions);  
}  
UnArchivePageCategory(PageCategory: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchivePageCategory/`, PageCategory, httpOptions);  
} 
//#region Administration Pages

getAdministrationPages(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}administrationPages/${status}`, httpOptions);
}
getAdministrationPagess(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}administrationPagess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
addAdministrationPage(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addAdministrationPage', formData, httpOptions)
  .pipe(catchError(this.handleError));
}

getAdministrationPageById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'AdministrationPage/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
archiveAdministrationPage(Page: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveAdministrationPage/`, Page, httpOptions);  
} 
UnArchiveAdministrationPage(Page: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveAdministrationPage/`, Page, httpOptions);  
}
//#endregion


//Get Page data

getPages(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}Pages?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getPageById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'Page/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// Add New unit
addPage(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addPage', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
archivePage(Page: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archivePage/`, Page, httpOptions);  
}  
UnArchivePage(Page: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchivePage/`, Page, httpOptions);  
}  
//#endregion


//#region  MaintenanceReference Master

getMaintenanceReferences(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}maintenanceReferences/${status}`, httpOptions);
}
getMaintenanceReferencess(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}maintenanceReferencess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
addMaintenanceReference(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addMaintenanceReference', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
getMaintenanceReferenceById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'maintenanceReference/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
archiveMaintenanceReference(maintenanceReference: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveMaintenanceReference/`, maintenanceReference, httpOptions);  
}  
UnArchiveMaintenanceReference(maintenanceReference: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveMaintenanceReference/`, maintenanceReference, httpOptions);  
}  
getDocumentReferences(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}documentReferences/${status}`, httpOptions);
}
getProcedureReferences(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}procedureReferences/${status}`, httpOptions);
}
//#endregion

//#region  MaintenanceProcedure Master

getMaintenanceProcedures(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}maintenanceProcedures/${status}`, httpOptions);
}
getMaintenanceProceduress(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}maintenanceProceduress?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
addMaintenanceProcedure(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addMaintenanceProcedure', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
getMaintenanceProcedureById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'maintenanceProcedure/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
archiveMaintenanceProcedure(maintenanceProcedure: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveMaintenanceProcedure/`, maintenanceProcedure, httpOptions);  
} 
UnArchiveMaintenanceProcedure(maintenanceProcedure: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveMaintenanceProcedure/`, maintenanceProcedure, httpOptions);  
} 

getSafetyProcedures(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}safetyProcedures/${status}`, httpOptions);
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



//Get component Consition data
getDefectTypes(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}defectTypes/${status}`, httpOptions);
}
filterDefectTypes(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterDefectTypes?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getDefectTypeById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'defectType/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// Add New unit
addDefectType(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addDefectType', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
archiveDefectType(defectType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveDefectType/`, defectType, httpOptions);  
}  

UnArchiveDefectType(defectType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveDefectTypes/`, defectType, httpOptions);  
}  
//#endregion


//Get defect Severity data
getDefectSeverities(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}DefectSeverities/${status}`, httpOptions);
}
filterDefectSeverities(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterDefectSeverities?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getDefectSeverityById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'defectSeverty/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// Add New unit
addDefectSeverity(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addDefectSeverity', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
archiveDefectSeverity(defectType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveDefectSeverity/`, defectType, httpOptions);  
}  

UnArchiveDefectSeverity(defectType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveDefectSeverities/`, defectType, httpOptions);  
}  
//#endregion



//#region Defect Chart Configuration Starts Here 09.09.2025

getDefectChartConfiguration(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}defectChartConfiguration/${status}`, httpOptions);
}

filterDefectChartConfiguration(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}filterDefectChartConfigurations?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}

getDefectChartConfigurationById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'defectChartConfigurationById/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}


addDefectChartConfiguration(formData): Observable<any> {  
  return this.httpClient.post<any>(this.linkurl + 'addDefectChartConfiguration', formData, httpOptions)
  .pipe(catchError(this.handleError));
}

archiveDefectChartConfiguration(defectType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveDefectChartConfigurations/`, defectType, httpOptions);  
}  

UnArchiveDefectChartConfiguration(defectType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}unArchiveDefectChartConfigurations/`, defectType, httpOptions);  
}  


//#endregion


getTemplates(): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.templateurl}GetActiveTemplates`, httpOptions);
}

ImportDefects(formData: any): Observable<any> {
  return this.httpClient.post(this.linkurl + 'ImportDefects', formData, {
    responseType: 'blob' as 'json', observe: 'response' })
   .pipe(catchError(this.handleError));
}

//new
addCauseFallbacks(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addCauseFallbacks', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
getCauseFallbacks(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getCauseFallbacks?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getCauseFallbacksById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'getCauseFallbacksById/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
archiveCauseFallbacks(componentType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveCauseFallbacks/`, componentType, httpOptions);  
}  
UnarchiveCauseFallbacks(componentType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnarchiveCauseFallbacks/`, componentType, httpOptions);  
}


addClassificationRules(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addClassificationRules', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
getClassificationRules(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getClassificationRules?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getClassificationRulesById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'getClassificationRulesById/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
archiveClassificationRules(componentType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveClassificationRules/`, componentType, httpOptions);  
}  
UnarchiveClassificationRules(componentType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnarchiveClassificationRules/`, componentType, httpOptions);  
}


addCompletionRemarks(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addCompletionRemarks', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
getCompletionRemarks(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getCompletionRemarks?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getCompletionRemarksById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'getCompletionRemarksById/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
archiveCompletionRemarks(componentType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveCompletionRemarks/`, componentType, httpOptions);  
}  
UnarchiveCompletionRemarks(componentType: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnarchiveCompletionRemarks/`, componentType, httpOptions);  
}


}
