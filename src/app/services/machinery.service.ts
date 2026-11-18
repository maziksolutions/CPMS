import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { TemplateTree } from '../Pages/Models/response-model';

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
export class MachineryService {
 baseUrl = environment.apiurl;
 private linkurl = this.baseUrl + 'machinery/';  private linkurl1 = this.baseUrl + 'ImportExcel/';
  constructor(private httpClient: HttpClient) { }


//#region Machinery Component

getComponentsMachineriess(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getComponentsMachineries/${status}`, httpOptions);
}
getComponentsMachineries(formData): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}componentsMachineryAssign?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword}`, httpOptions);
}
GetComponentsMachinery(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterComponentsMachinery?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }

 ArchiveComponentMachinery(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveComponentMachinery/`, pmsgroup, httpOptions);
  }
  UnArchiveComponentMachinery(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveComponentMachinery/`, pmsgroup, httpOptions);
  }

  GetComponentMachineryById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getComponentMachineryId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

AddComponentMachinery(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addComponentMachinery', formData)
      .pipe(catchError(this.handleError));
  }
AddComponentMachineryVersion(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addComponentMachineryVersion', formData)
      .pipe(catchError(this.handleError));
  }
 AddComponentWithVessels(formData: FormData, vesselIds: string,saveChildData:boolean): Observable<any> {
 return this.httpClient.post<any>(`${this.linkurl}addComponentWithVessels?vesselIds=${vesselIds}&SaveChildData=${saveChildData}`,
    formData).pipe(catchError(this.handleError));
  }
  GetComponentVesselsById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getComponentVesselsById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

getMachineryComponentsByLibId(libId): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getMachineryComponentsByLibId/${libId}`, httpOptions);
}

getMachineryComponentsByMacId(macId): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getMachineryComponentsByMacId/${macId}`, httpOptions);
}

 GetComponentLibCode(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getComponentLibCode/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
 GetComponentLibNameCode(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getComponentLibNameCode/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getChildComponentsByParentId(parentId: number): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}getChildComponentsByParentId/${parentId}`);
}

getTemplateTreeBySPCentral(status): Observable<TemplateTree[]> {
    return this.httpClient.get<TemplateTree[]>(`${this.linkurl}componentTemplateTreeBySP/${status}`, httpOptions);
  }
GetPmslist(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterPmsMaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword}&Status=${formData.status}&ComponentId=${formData.componentId}&Type=${formData.type}&Excel=${formData.excel}`, httpOptions);
  }

  PmsMasterSearch(filter: any): Observable<any> {
    let params = new HttpParams();
    Object.keys(filter).forEach(key => {
      const value = filter[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value);
      }
    });
    return this.httpClient.get<any>(`${this.linkurl}filterPmsMasterSearch`, { params, headers: httpOptions.headers })
      .pipe(catchError(this.handleError));
  }

  getComponentMachineryNames(status): Observable<any> {
  return this.httpClient.get<any>(`${this.linkurl}componentMachineryNames/${status}`, httpOptions);
}
  //#endregion

//#region Maintenance Machinery
getMaintenanceMachineriess(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getMaintenanceMachineries/${status}`, httpOptions);
}

GetMaintenanceMachinery(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterMaintenanceMachinery?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }

ArchiveMaintenanceMachinery(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveMaintenanceMachinery/`, pmsgroup, httpOptions);
  }
  UnArchiveMaintenanceMachinery(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}unArchiveMaintenanceMachinery/`, pmsgroup, httpOptions);
  }
AddMaintenanceMachinery(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addMaintenanceMachinery', formData)
      .pipe(catchError(this.handleError));
  }

   GetMaintenanceLibNameCode(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getMaintenanceLibNameCode/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
    GetMaintenanceMacNameCode(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getMaintenanceLibNameCode/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
GetMaintenanceMachineryById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getMaintenanceMachineryId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

//  getMacComponentsByJobId(id): Observable<any> {
//     return this.httpClient.get<any[]>(`${this.linkurl}getMacComponentsByJobId/${id}`, httpOptions);
//   }
getMacComponentsByJobId(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getMacComponentsByJobId?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&MaintenanceId=${formData.maintenanceId}&Excel=${formData.excel}`, httpOptions);
  }

  // Maintenance Machinery side-filter search
MaintenanceMachinerySearch(filter: any): Observable<any> {
  let params = new HttpParams();
  Object.keys(filter).forEach(key => {
    const value = filter[key];
    if (value !== null && value !== undefined && value !== '') {
      params = params.set(key, value);
    }
  });
  return this.httpClient.get<any>(`${this.linkurl}filterMaintenanceMachinerySearch`, { params, headers: httpOptions.headers })
    .pipe(catchError(this.handleError));
}

// Names for the Name dropdown
getMaintenanceMachineryNames(status): Observable<any> {
  return this.httpClient.get<any>(`${this.linkurl}maintenanceMachineryNames/${status}`, httpOptions);
}
//#endregion


//#region  Spare Machinery

getSpareMachineriess(status): Observable<any> {  
  return this.httpClient.get<any[]>(`${this.linkurl}getSpareMachineries/${status}`, httpOptions);
}

GetSpareMachinery(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterSpareMachinery?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
ArchiveSpareMachinery(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveSpareMachinery/`, pmsgroup, httpOptions);
  }
  UnArchiveSpareMachinery(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}unArchiveSpareMachinery/`, pmsgroup, httpOptions);
  }
GetSpareMachineryById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getSpareMachineryId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
AddSpareMachinery(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addSpareMachinery', formData)
      .pipe(catchError(this.handleError));
  }
   loadLibSpareAssemblyautodata(query: string) {
    return this.httpClient.get<any[]>(`${this.linkurl}searchSpareAssembly/${query}`, httpOptions);
  }
   AddSpareMachineryOther(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addSpareOther', formData)
      .pipe(catchError(this.handleError));
  }

  // Spare Machinery side-filter search
SpareMachinerySearch(filter: any): Observable<any> {
  let params = new HttpParams();
  Object.keys(filter).forEach(key => {
    const value = filter[key];
    if (value !== null && value !== undefined && value !== '') {
      params = params.set(key, value);
    }
  });
  return this.httpClient.get<any>(`${this.linkurl}filterSpareMachinerySearch`, { params, headers: httpOptions.headers })
    .pipe(catchError(this.handleError));
}

// Names for the Name dropdown
getSpareMachineryNames(status): Observable<any> {
  return this.httpClient.get<any>(`${this.linkurl}spareMachineryNames/${status}`, httpOptions);
}
//#endregion

 //#region  Machinery Component Link

GetComponentMachineryLinksByDTO(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentMachineryLinkssByDTO?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ComponentId=${formData.componentId}&Excel=${formData.excel}`, httpOptions);
  }

 ArchiveComponentMachineryLink(components: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveComponentMachineryLink/`, components, httpOptions);
  }
  UnArchiveComponentMachineryLink(components: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveComponentMachineryLink/`, components, httpOptions);
  }

 AddComponentMachineryLink(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addComponentMachineryLink', formData)
      .pipe(catchError(this.handleError));
  }

//#endregion


//#region Machinery Component Maintenance Linked

GetComponentJobMachineryLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentJobMachineryLinks?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ComponentId=${formData.componentId}&Excel=${formData.excel}`, httpOptions);
  }


ArchiveComponentJobLinkMachinery(components: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveComponentJobLinkMachinery/`, components, httpOptions);
  }
  UnArchiveComponentJobLinkMachinery(components: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}unArchiveComponentJobLinkMachinery/`, components, httpOptions);
  }

 AddComponentJobLinkMachinery(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addComponentJobLinkMachinery', formData)
      .pipe(catchError(this.handleError));
  }
loadautoJobdata(query:string) {  
  return this.httpClient.get<any[]>(`${this.linkurl}searchJobdata/${query}`, httpOptions);
}


getComponentJobLinkMachineryById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'componentJobLinkMachinery/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}

//#endregion


//#region  Machinery Component Spare Linked

GetComponentSpareMachineryLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentSpareMachineryLinks?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ComponentId=${formData.componentId}&Excel=${formData.excel}`, httpOptions);
  }

GetComponentSpareLinkMachinery(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getComponentSpareLinkMachinery?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword.replace('#', '%23')}&MacSpareId=${formData.macSpareId}`, httpOptions);
  }


ArchiveComponentSpareLinkMachinery(components: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveComponentSpareLinkMachinery/`, components, httpOptions);
  }

  UnArchiveComponentSpareLinkMachinery(components: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}unArchiveComponentSpareLinkMachinery/`, components, httpOptions);
  }

getComponentSpareLinkMachineryById(id):Observable<any>{  
  return  this.httpClient.get<any>(this.linkurl + 'componentSpareLinkMachinery/' + id,httpOptions)
  .pipe(catchError(this.handleError));
}

 AddComponentSpareLinkMachinery(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addComponentSpareLinkMachinery', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
loadautoSparedata(query:string) {  
  return this.httpClient.get<any[]>(`${this.linkurl}searchSparedata/${query}`, httpOptions);
}


  reviewComponentWithVessels(formData: FormData, vesselIds: string): Observable<any> {
  return this.httpClient.post<any>(`${this.linkurl}reviewComponentWithVessels?vesselIds=${vesselIds}`, formData)
    .pipe(catchError(this.handleError));
}

validateFile(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file, file.name);

    return this.httpClient.post(`${this.linkurl}validate`, formData);
  }

 commitImportData(file: File, conflicts: any[]) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('resolvedConflictsJson', JSON.stringify(conflicts || []));

  return this.httpClient.post(`${this.linkurl}commit-import`, formData);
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
