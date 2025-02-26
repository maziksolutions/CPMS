import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PMSOverviewRoutingModule } from './pmsoverview-routing.module';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { AccordionModule } from 'primeng/accordion';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DialogModule } from 'primeng/dialog';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { EditorModule } from 'primeng/editor';
import { PaginatorModule } from 'primeng/paginator';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { DirectivesModule } from 'src/app/directives.module';
import { MasterRoutingModule } from '../master/master-routing.module';
import { CounterUpdateComponent } from './Counter_Update/counter-update/counter-update.component';
import { AddCounterUpdateComponent } from './Counter_Update/add-counter-update/add-counter-update.component';
import { CompletedMaintenancesComponent } from './completed-maintenances/completed-maintenances.component';
import { MaintenanceForecastComponent } from './maintenance-forecast/maintenance-forecast.component';
import { RadioButtonModule } from 'primeng/radiobutton';
import { MenuModule } from 'primeng/menu';
import { FileExplorerComponent } from './file-explorer/file-explorer.component';
import { TreeModule } from 'primeng/tree';
import { TreeSelectModule } from 'primeng/treeselect';
import { TreeTableModule } from 'primeng/treetable';
import { InventoryExplorerComponent } from './inventory-explorer/inventory-explorer.component';
import { JobCompletionComponent } from './job-completion/job-completion.component';
import { PmsOverviewComponent } from './pms-overview/pms-overview.component';
import { SplitterModule } from 'primeng/splitter';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { NgbPopoverModule } from '@ng-bootstrap/ng-bootstrap';
import { AddDefectManagementComponent } from './add-defect-management/add-defect-management.component';
import { CertificateExplorerComponent } from './certificate-explorer/certificate-explorer.component';
import { CertificateDetailComponent } from './certificate-detail/certificate-detail.component';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { DashboardComponent } from './dashboard/dashboard.component';
import { DefectComponent } from './defect/defect.component';
import { SEPComponent } from './sep/sep.component';
import { SepAddComponent } from './sep/sep-add/sep-add.component';
import { NgxPaginationModule } from 'ngx-pagination';

@NgModule({
  declarations: [
    CounterUpdateComponent,
    AddCounterUpdateComponent,
    CompletedMaintenancesComponent,
    MaintenanceForecastComponent,
    FileExplorerComponent,
    InventoryExplorerComponent,
    JobCompletionComponent,
    PmsOverviewComponent,
    AddDefectManagementComponent,
    CertificateExplorerComponent,
    CertificateDetailComponent,
    DashboardComponent,
    DefectComponent,
    SEPComponent,
    SepAddComponent
  ],
  imports: [
    CommonModule,PMSOverviewRoutingModule,TableModule,PaginatorModule,EditorModule ,AccordionModule,
    TooltipModule,AutoCompleteModule,DynamicDialogModule ,TreeModule,TreeSelectModule,
      FormsModule,HttpClientModule,DialogModule,MenuModule,TreeTableModule,SplitterModule,
    ReactiveFormsModule,DirectivesModule,RadioButtonModule ,ButtonModule,
    NgbPopoverModule,ChartModule,NgxPaginationModule,
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,

    }),

    MasterRoutingModule,NgMultiSelectDropDownModule.forRoot(),
  ]
})
export class PMSOverviewModule { }
