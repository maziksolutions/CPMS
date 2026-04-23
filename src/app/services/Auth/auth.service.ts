import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";

@Injectable({ providedIn: 'root' })
export class AuthService {

  constructor(private http: HttpClient) { }

  private get linkurl() {
    return this.baseUrl + 'auth/';
  }

  get baseUrl() {
    return environment.apiurl;
  }

  login(username: string, password: string) {
    return this.http.post<any>(
      `${this.linkurl}login`,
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
}