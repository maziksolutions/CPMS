import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class ConfigServiceService {

private configuration: any;

  constructor( private httpClient: HttpClient) { }
  setConfig() : Promise<any>{
    return this.httpClient
      .get('/assets/app-config.json')
      .toPromise()
      .then(config => {
        this.configuration = config;
        Object.assign(environment, this.configuration);
      });
  }
get apiUrl(): string {
  return this.configuration?.apiurl;
}

readConfig() {
    return this.configuration;
}
}
