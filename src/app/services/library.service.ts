import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

 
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
export class LibraryService {
 baseUrl = environment.apiurl;
 private linkurl = this.baseUrl + 'library/';  private linkurl1 = this.baseUrl + 'ImportExcel/';
  constructor(private httpClient: HttpClient) { }


//#region  Component Library

getComponentLibraries(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getComponentLibraries/${status}`, httpOptions);
}

getComponentLibrary(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}componentLibraries?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
getComponentLibraryById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'componentLibrary/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
archiveComponentLibrary(componentLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveComponentLibrary/`, componentLibrary, httpOptions);  
}   
UnArchiveComponentLibrary(componentLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveComponentLibrary/`, componentLibrary, httpOptions);  
}  

addComponentLibrary(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addComponentLibrary', formData, httpOptions)
  .pipe(catchError(this.handleError));
}

// Component Library side-filter search
ComponentLibrarySearch(filter: any): Observable<any> {
    let params = new HttpParams();

    Object.keys(filter).forEach((key) => {
      const value = filter[key];
      // skip empty values so the backend treats them as "not selected"
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value);
      }
    });

    return this.httpClient
      .get<any>(`${this.linkurl}ComponentLibrarySearch`, {
        params,
        headers: httpOptions.headers,
      })
      .pipe(catchError(this.handleError));
  }

//#endregion


//#region  Maintenance Library

getMaintenanceLibrary(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getMaintenanceLibrary/${status}`, httpOptions);
}

getJobLibrary(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}jobLibraries?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}

archiveJobLibrary(jobLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveJobLibrary/`, jobLibrary, httpOptions);  
}   

UnArchiveJobLibrary(jobLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveJobLibrary/`, jobLibrary, httpOptions);  
} 
addJobLibrary(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addJobLibrary', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
getJobLibraryById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'jobLibrary/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}

  //Side Filter Gurmani
  JobLibrarySearch(filter: any): Observable<any> {
    let params = new HttpParams();
    Object.keys(filter).forEach((key) => {
      const value = filter[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value);
      }
    });
    return this.httpClient
      .get<any>(`${this.linkurl}JobLibrarySearch`, {
        params,
        headers: httpOptions.headers,
      })
      .pipe(catchError(this.handleError));
  }
//#endregion

//#region Spare Library
getSparess(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}spareLibrariess/${status}`, httpOptions);
}
getSpares(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}spareLibraries?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}

archiveSpareLibrary(jobLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveSpareLibrary/`, jobLibrary, httpOptions);  
}   

UnArchiveSpareLibrary(jobLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveSpareLibrary/`, jobLibrary, httpOptions);  
} 

addSpareLibrary(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addSpareLibrary', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
getSpareLibraryById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'spareLibrary/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}

// Spare Library side-filter search
SpareLibrarySearch(filter: any): Observable<any> {
  let params = new HttpParams();
  Object.keys(filter).forEach(key => {
    const value = filter[key];
    if (value !== null && value !== undefined && value !== '') {
      params = params.set(key, value);
    }
  });
  return this.httpClient.get<any>(`${this.linkurl}SpareLibrarySearch`, { params, headers: httpOptions.headers })
    .pipe(catchError(this.handleError));
}
//#endregion

//#region  Component Link Library

getComponentLinkLibrary(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}componentLinkLibraries?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}&LibComponentId=${formData.libComponentId}`, httpOptions);
}

archiveComponentLinkLibrary(componentLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveComponentLinkLibrary/`, componentLibrary, httpOptions);  
}   

UnArchiveComponentLinkLibrary(componentLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveComponentLinkLibrary/`, componentLibrary, httpOptions);  
}  

AddComponentLinkLibrary(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addComponentLinkLibrary', formData)
      .pipe(catchError(this.handleError));
  }

//#endregion

//#region Position Library
getPostionss(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}positionLibrariess/${status}`, httpOptions);
}
getPostions(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}positionLibraries?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
archivePostionLibrary(jobLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archivePostionLibrary/`, jobLibrary, httpOptions);  
}   

UnArchivePostionLibrary(jobLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchivePostionLibrary/`, jobLibrary, httpOptions);  
} 

addPositionLibrary(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addPositionLibrary', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
getSparePositionById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'positionLibrary/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
// Position Library side-filter search
PositionLibrarySearch(filter: any): Observable<any> {
  let params = new HttpParams();
  Object.keys(filter).forEach(key => {
    const value = filter[key];
    if (value !== null && value !== undefined && value !== '') {
      params = params.set(key, value);
    }
  });
  return this.httpClient.get<any>(`${this.linkurl}PositionLibrarySearch`, { params, headers: httpOptions.headers })
    .pipe(catchError(this.handleError));
}
//#endregion

//#region  SpareAssembly library
getSpareAssemblies(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getSpareAssemblies/${status}`, httpOptions);
}

getSpareAssemblys(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}spareAssemblyLibraries?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
archiveSpareAssemblyLibrary(jobLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveSpareAssemblyLibrary/`, jobLibrary, httpOptions);  
}   

UnArchiveSpareAssemblyLibrary(jobLibrary: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveSpareAssemblyLibrary/`, jobLibrary, httpOptions);  
} 

addSpareAssemblyLibrary(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addSpareAssemblyLibrary', formData, httpOptions)
  .pipe(catchError(this.handleError));
}
getSpareSpareAssemblyById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'spareAssemblyLibrary/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}

// Spare Assembly Library side-filter search
SpareAssemblyLibrarySearch(filter: any): Observable<any> {
  let params = new HttpParams();
  Object.keys(filter).forEach(key => {
    const value = filter[key];
    if (value !== null && value !== undefined && value !== '') {
      params = params.set(key, value);
    }
  });
  return this.httpClient.get<any>(`${this.linkurl}SpareAssemblyLibrarySearch`, { params, headers: httpOptions.headers })
    .pipe(catchError(this.handleError));
}

//#endregion

//#region  Maintenance Procedure Library

getMaintenanceProcedures(status,type): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}maintenanceProcedures/${status}/${type}`, httpOptions);
}
getMaintenanceProceduress(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}maintenanceProceduress?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&Type=${formData.type}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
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
addMaintenanceProcedure(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addMaintenanceProcedure', formData, httpOptions)
  .pipe(catchError(this.handleError));
}

// Maintenance Procedure Library side-filter search
MaintenanceProcedureSearch(filter: any): Observable<any> {
  let params = new HttpParams();
  Object.keys(filter).forEach(key => {
    const value = filter[key];
    if (value !== null && value !== undefined && value !== '') {
      params = params.set(key, value);
    }
  });
  return this.httpClient.get<any>(`${this.linkurl}MaintenanceProcedureSearch`, { params, headers: httpOptions.headers })
    .pipe(catchError(this.handleError));
}
//#endregion

//#region Maintenance Reference Library

getMaintenanceReferences(status,type): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}maintenanceReferences/${status}/${type}`, httpOptions);
}
getMaintenanceReferencess(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}maintenanceReferencess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&Type=${formData.type}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
}
archiveMaintenanceReference(maintenanceReference: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}archiveMaintenanceReference/`, maintenanceReference, httpOptions);  
}  
UnArchiveMaintenanceReference(maintenanceReference: any[]): Observable < string > {   
  return this.httpClient.post<string> (`${this.linkurl}UnArchiveMaintenanceReference/`, maintenanceReference, httpOptions);  
}  
getMaintenanceReferenceById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'maintenanceReference/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}
addMaintenanceReference(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'addMaintenanceReference', formData, httpOptions)
  .pipe(catchError(this.handleError));
}

// Maintenance Reference Library side-filter search
MaintenanceReferenceSearch(filter: any): Observable<any> {
  let params = new HttpParams();
  Object.keys(filter).forEach(key => {
    const value = filter[key];
    if (value !== null && value !== undefined && value !== '') {
      params = params.set(key, value);
    }
  });
  return this.httpClient.get<any>(`${this.linkurl}MaintenanceReferenceSearch`, { params, headers: httpOptions.headers })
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
