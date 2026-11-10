import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
    'Pragma': 'no-cache',
    'Expires': '0',
  })
};
@Injectable({
  providedIn: 'root'
})
export class VesselManagementService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'VesselManagement/';
  constructor(private httpClient: HttpClient) { }

  //#region  Engine Type

  getEngineTypes(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}engineTypes/${status}`, httpOptions);
  }
  getEngineTypess(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}engineTypess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  addEngineType(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addEngineType', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getEngineTypeById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'engineType/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveEngineType(engineType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveEngineType/`, engineType, httpOptions);
  }
  UnArchiveEngineType(engineType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveEngineType/`, engineType, httpOptions);
  }
  //#endregion


  //#region Engine Sub Type


  getEngineSubTypes(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}engineSubTypes?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  getEngineSubTypess(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getEngineSubTypess/${status}`, httpOptions);
  }

  addEngineSubType(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addEngineSubType', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getEngineSubTypeById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'engineSubType/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  archiveEngineSubType(engineSubType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveEngineSubType/`, engineSubType, httpOptions);
  }
  UnArchiveEngineSubType(engineSubType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveEngineSubType/`, engineSubType, httpOptions);
  }
  //#endregion

  //#region  Engine Model

  getEngineModels(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}engineModels?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  addEngineModel(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addEngineModel', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getEngineModelById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'engineModel/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  archiveEngineModel(engineModel: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveEngineModel/`, engineModel, httpOptions);
  }
  UnArchiveEngineModel(engineModel: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveEngineModel/`, engineModel, httpOptions);
  }
  //#endregion


  //#region  Ship Type

  getShipTypes(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}shipTypes/${status}`, httpOptions);
  }
  getShipTypess(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}shipTypess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  addShipType(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addShipType', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getShipTypeById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'shipType/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  archiveShipType(shipType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveShipType/`, shipType, httpOptions);
  }
  UnArchiveShipType(shipType: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveShipType/`, shipType, httpOptions);
  }
  //#endregion



  //#region  ECDIS

  getECDIS(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}eCDISs/${status}`, httpOptions);
  }
  getECDISs(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}eCDISss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  addECDIS(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addECDIS', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getECDISById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'eCDIS/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  archiveECDIS(engineModel: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveECDIS/`, engineModel, httpOptions);
  }
  UnArchiveECDIS(engineModel: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveECDIS/`, engineModel, httpOptions);
  }
  //#endregion



  //#region  Vessel Register
  getVessels(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}vessels/${status}`, httpOptions);
  }
  getVesselss(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}vesselss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
    &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  vesselShort(): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}vesselShort`, httpOptions);
  }
  addVessel(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addVessel', formData)
      .pipe(catchError(this.handleError));
  }

updateVessel(formData): Observable<any> {
  return this.httpClient.post<any>(this.linkurl + 'updateVessel', formData)
  .pipe(catchError(this.handleError));
}

  getVesselById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'vessel/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveVessel(vessel: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveVessel/`, vessel, httpOptions);
  }
  UnArchiveVessel(vessel: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveVessel/`, vessel, httpOptions);
  }
 addVesselChangeActivity(data: any) {
    return this.httpClient.post(`${this.linkurl}InsertVesselActivity`, data, httpOptions);
  }
  //#endregion

 //#region FleetMaster
  
  getAllFleet(formData: any): Observable<any> {
    return this.httpClient.get<any>(
      `${this.linkurl}GetAllFleet?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`,
      httpOptions
    ).pipe(catchError(this.handleError));
  }
  
  getFleetById(fleetId: number): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}GetFleetById/${fleetId}`,httpOptions);
  }
  
  SaveUpdateFleet(formData: any): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'SaveUpdateFleet', formData, httpOptions).pipe(catchError(this.handleError));
  }
  
  
  updateFleet(formData: any): Observable<any> {
    return this.httpClient.put<any>(this.linkurl + 'UpdateFleet', formData, httpOptions).pipe(catchError(this.handleError));
  }
  
  deleteFleet(fleetId: number, modifiedBy: number): Observable<any> {
    return this.httpClient.delete<any>(
      `${this.linkurl}DeleteFleet/${fleetId}?modifiedBy=${modifiedBy}`, httpOptions).pipe(catchError(this.handleError));
  }

   archiveFleetMaster(data: any[]): Observable<string> {
      return this.httpClient.post<string>(`${this.linkurl}archiveFleetMaster/`, data, httpOptions);
    }

    UnArchiveFleetMaster(data: any[]): Observable<string> {
      return this.httpClient.post<string>(`${this.linkurl}UnArchiveFleetMaster/`, data, httpOptions);
    }

    getActiveFleetMaster(): Observable<any> {
        return this.httpClient.get<any>(this.linkurl + 'GetActiveFleetMaster', httpOptions).pipe(
                 catchError(this.handleError));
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
