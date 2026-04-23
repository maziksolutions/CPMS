import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ConfigServiceService {

  private configuration: any;

  constructor(private httpClient: HttpClient) { }

  setConfig(): Promise<any> {
    return firstValueFrom(
      this.httpClient.get('/assets/app-config.json')
    ).then(config => {
      this.configuration = config;
      Object.assign(environment, this.configuration);
    });
  }

  readConfig() {
    return this.configuration;
  }
}