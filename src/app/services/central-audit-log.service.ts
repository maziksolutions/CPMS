import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CentralAuditLogService {

  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'CentralAuditlLog/';

  constructor(private http: HttpClient) { }

  getAuditLogs(pageNumber: number, pageSize: number): Observable<any> {
    return this.http.get<any>(`${this.linkurl}GetAll?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }
  getRecordHistory(tableName: string, primaryKey: string): Observable<any> {
    return this.http.get<any>(`${this.linkurl}GetRecordHistory?tableName=${tableName}&primaryKey=${primaryKey}`);
  }
}
