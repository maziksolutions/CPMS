 import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CommonModule, DatePipe } from '@angular/common';
import { LoginComponent } from './Pages/login/login/login.component';

import { NgxUiLoaderConfig, NgxUiLoaderModule, NgxUiLoaderRouterModule, PB_DIRECTION, POSITION, SPINNER } from 'ngx-ui-loader';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { JwtModule } from '@auth0/angular-jwt';
import { Keys } from './Pages/Shared/localKeys';
import { WelcomeComponent } from './Pages/welcome/welcome.component';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { PaginatorModule } from 'primeng/paginator';
import { TableModule } from 'primeng/table';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { AuthInterceptorService } from './services/guards/auth-interceptor.service';
import { SiteLayoutComponent } from './_layout/site-layout/site-layout.component';
import { HeaderComponent } from './_layout/header/header.component';
import { ImportDataComponent } from './Pages/common/import-data/import-data.component';
import { DialogModule } from 'primeng/dialog';
import { AdministrationLayoutComponent } from './_layout/administration-layout/administration-layout.component';
import { PageNotFoundComponent } from './Pages/page-not-found/page-not-found.component';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { ChartModule } from 'primeng/chart';
import { LoaderInterceptorService } from './services/LoaderInterceptor.service';
import { ConfigServiceService } from './services/config-service.service';
import { HighchartsChartModule } from 'highcharts-angular';
import { environment } from 'src/environments/environment';
const appInitializerFn = (configService: ConfigServiceService) => {
  return () => configService.setConfig();
};

export function tokenGetter() {
  return localStorage.getItem(Keys.token);
}

const ngxUiLoaderConfig: NgxUiLoaderConfig = {
  fgsColor: 'Info',
  fgsPosition: POSITION.centerCenter,
  fgsSize: 50,
  fgsType: SPINNER.rectangleBounce, // foreground spinner type
  pbDirection: PB_DIRECTION.leftToRight, // progress bar direction
  pbThickness: 5 // progress bar thickness
};

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    WelcomeComponent,
    SiteLayoutComponent,
    HeaderComponent,
    ImportDataComponent,
    AdministrationLayoutComponent,
    PageNotFoundComponent,
  ],
  imports: [
    AutoCompleteModule,
      HighchartsChartModule,
    ButtonModule,
    TooltipModule,
    PaginatorModule,
    TableModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    BrowserAnimationsModule,
    BrowserModule,
    AppRoutingModule,
    CommonModule, 
    DialogModule,
    ChartModule,   

    NgMultiSelectDropDownModule.forRoot(),

    // ✅ FIXED JWT MODULE
    JwtModule.forRoot({
      config: {
        tokenGetter: tokenGetter,
        skipWhenExpired: true, //      IGNORE client PC time/date mismatch
        allowedDomains:[environment.allowedDom], // replace with PMS server IP:Port
        disallowedRoutes: []
      }
    }), 


 NgxUiLoaderModule.forRoot(ngxUiLoaderConfig),
    NgxUiLoaderRouterModule,
    CalendarModule.forRoot({ provide: DateAdapter, useFactory: adapterFactory }),
  ],
  providers: [
    ConfigServiceService,
    {
      provide: APP_INITIALIZER,
      useFactory: appInitializerFn,
      multi: true,
      deps: [ConfigServiceService]
    },
    DatePipe,
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptorService, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: LoaderInterceptorService, multi: true },
  ],
  bootstrap: [AppComponent],
  exports: [ChartModule]
})
export class AppModule { }
