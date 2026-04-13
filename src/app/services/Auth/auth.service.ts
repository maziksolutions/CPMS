import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";

@Injectable({ providedIn: 'root' })
export class AuthService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'auth/';
  constructor(private http: HttpClient) { }

  login(username: string, password: string) {
    return this.http.post<any>(`${this.linkurl}login`
      ,
      { username, password },
      { withCredentials: true }
    );
  }

  refreshToken() {
    return this.http.post<any>(
      `${this.linkurl}refresh`,
      {},
      { withCredentials: true }
    );
  }
  cookieTest() {
    return this.http.get<any>(
      `${this.linkurl}cookie-test`,
      { withCredentials: true }
    );
  }
}