import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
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
export class PMSHierarchyCentralService {
baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'PMSHierarchyCentral/';
  constructor(private httpClient: HttpClient) { }

//#region  PMS Overview Page







//#endregion


}
