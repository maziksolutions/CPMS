import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './Pages/login/login/login.component';
import { WelcomeComponent } from './Pages/welcome/welcome.component';
import { PageNotFoundComponent } from './Pages/page-not-found/page-not-found.component';
import { SiteLayoutComponent } from './_layout/site-layout/site-layout.component';
import { HeaderComponent } from './_layout/header/header.component';
import { ImportDataComponent } from './Pages/common/import-data/import-data.component';
import { AdministrationLayoutComponent } from './_layout/administration-layout/administration-layout.component';
import { NgxUiLoaderModule, NgxUiLoaderRouterModule, NgxUiLoaderConfig, PB_DIRECTION, POSITION, SPINNER } from 'ngx-ui-loader';
import { JwtModule } from '@auth0/angular-jwt';
import { environment } from 'src/environments/environment';
import { Keys } from './Pages/Shared/localKeys';
import { AuthInterceptorService } from './services/guards/auth-interceptor.service';
import { LoaderInterceptorService } from './services/LoaderInterceptor.service';
import { ConfigServiceService } from './services/config-service.service';
import { TokenMonitorService } from './services/guards/token-monitor.service';
// PrimeNG modules
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { PaginatorModule } from 'primeng/paginator';
import { TableModule } from 'primeng/table';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DialogModule } from 'primeng/dialog';
import { ChartModule } from 'primeng/chart';
import { HighchartsChartModule } from 'highcharts-angular';
import { CommonHistoryPopupComponentComponent } from './Pages/common/common-history-popup-component/common-history-popup-component.component';

// Calendar
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';

// Multi-select
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { MultiSelectModule } from 'primeng/multiselect';

export function appInitializer(configService: ConfigServiceService) {
  return () => configService.setConfig();
}

// ✅ Token getter for JwtModule
export function tokenGetter() {
  return localStorage.getItem(Keys.token); // must match your localStorage key
}

// ✅ NgxUiLoader configuration
const ngxUiLoaderConfig: NgxUiLoaderConfig = {
  fgsColor: 'Info',
  fgsPosition: POSITION.centerCenter,
  fgsSize: 50,
  fgsType: SPINNER.rectangleBounce,
  pbDirection: PB_DIRECTION.leftToRight,
  pbThickness: 5
};

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    WelcomeComponent,
    SiteLayoutComponent,
    HeaderComponent,
    ImportDataComponent,
    AdministrationLayoutComponent, // Keep it here
    PageNotFoundComponent,
    CommonHistoryPopupComponentComponent
  ],
  imports: [
    BrowserModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    AutoCompleteModule,
    ButtonModule,
    TooltipModule,
    PaginatorModule,
    TableModule,
    DialogModule,
    ChartModule,
    MultiSelectModule,
    HighchartsChartModule,
    NgxUiLoaderModule.forRoot(ngxUiLoaderConfig),
    NgxUiLoaderRouterModule,
    CalendarModule.forRoot({ provide: DateAdapter, useFactory: adapterFactory }),
    NgMultiSelectDropDownModule.forRoot(),
    JwtModule.forRoot({
      config: {
        tokenGetter: tokenGetter,
        skipWhenExpired: true,
        allowedDomains: [environment.allowedDom],
        disallowedRoutes: []
      }
    })
  ],
  providers: [
    ConfigServiceService,
    {
      provide: APP_INITIALIZER,
      useFactory: appInitializer,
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