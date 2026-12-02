import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule } from 'primeng/dragdrop';
import { DropdownModule } from 'primeng/dropdown';
import { SharedModule } from 'primeng/api';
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
import { PurchaseTrackingComponent } from './purchase-tracking/purchase-tracking.component';
import { RequisitionListComponent } from './requisition-list/requisition-list.component';
import { OrderRefDirectPopUpComponent } from './new-requisition/Common/order-ref-direct-pop-up/order-ref-direct-pop-up.component';
import { FooterComponent } from './new-requisition/Common/footer';
import { OrderRefPopUpComponent } from './new-requisition/Common/order-ref-pop-up/order-ref-pop-up.component';
import { RequisitionNewComponent } from './new-requisition/requisition-new.component';
import { MultiSelectModule } from 'primeng/multiselect';
import { CheckboxModule } from 'primeng/checkbox';
import { MaterialListComponent } from './material-list/material-list.component';
import { MaterialReceiptComponent } from './material-receipt/material-receipt.component';
import { CustomSharedModule } from '../Shared/shared.module';
import { VesselMaterialListComponent } from './vessel-material-list/vessel-material-list.component';
import { VesselMaterialCreateComponent } from './vessel-material-create/vessel-material-create.component';
import { NgxUiLoaderModule } from 'ngx-ui-loader';
import { SideNavService } from 'src/app/services/sidenavi-service';
import { MaxDetailsLineReqComponent } from './max-details-line-req/max-details-line-req.component';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { PMSDashboardComponent } from './pmsdashboard/pmsdashboard.component';
// import { DefectPieChartComponent } from './defect-pie-chart/defect-pie-chart.component';
import { HighchartsChartModule } from 'highcharts-angular';
import { DefectChartflowComponent } from './defect-chartflow/defect-chartflow.component';
import { PurchaseTemplatesComponent } from './purchase-templates/purchase-templates.component';
import { DocViewerComponent } from './new-requisition/Common/doc-viewer/doc-viewer.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { MaintenanceForecastCentralComponent } from './maintenance-forecast-central/maintenance-forecast-central.component';
import { CountersComponent } from './counters/counters.component';
import { AddCounterDetailComponent } from './counters/add-counter-detail/add-counter-detail.component';
import { JobCompletionCentralComponent } from './job-completion-central/job-completion-central.component';
import { MaintenanceDetailsComponent } from './maintenance-details/maintenance-details.component';
import { PMSOverviewCentralComponent } from './pms-overview-central/pms-overview-central.component';
import { SidebarModule } from 'primeng/sidebar';
import { CompletedMaintenanceCentralComponent } from './completed-maintenance-central/completed-maintenance-central.component';
import { PaginationModule } from '../common/pagination/pagination.module';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { InventoryExplorerCentralComponent } from './inventory-explorer-central/inventory-explorer-central.component';
import { OverlayPanelModule } from "primeng/overlaypanel";
import { PmsChangeRegisterComponent } from '../administration/pms-change-register/pms-change-register.component';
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
    SepAddComponent,
    PurchaseTrackingComponent,
    RequisitionListComponent,
    RequisitionNewComponent,
    OrderRefDirectPopUpComponent,
    OrderRefPopUpComponent,
    FooterComponent,
    MaterialListComponent,
    MaterialReceiptComponent,
    VesselMaterialListComponent,
    VesselMaterialCreateComponent,
    MaxDetailsLineReqComponent,
    PMSDashboardComponent,
    // DefectPieChartComponent,
    DefectChartflowComponent,
    PurchaseTemplatesComponent,
    DocViewerComponent,
    MaintenanceForecastCentralComponent,
    CountersComponent,
    AddCounterDetailComponent,
    JobCompletionCentralComponent,
    MaintenanceDetailsComponent,
    PmsOverviewComponent,
    PMSOverviewCentralComponent,
    CompletedMaintenanceCentralComponent,
    InventoryExplorerCentralComponent,
    PmsChangeRegisterComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    PMSOverviewRoutingModule,
    ButtonModule,
    TooltipModule,
    PaginatorModule,
    TableModule,
    HighchartsChartModule,
    FormsModule,
    TreeTableModule,
    ReactiveFormsModule,
    HttpClientModule,
    // DirectivesModule,
    CheckboxModule,
    CustomSharedModule,
    DynamicDialogModule,
    DropdownModule,
    AutoCompleteModule,
    DragDropModule,
    NgxUiLoaderModule,
    MultiSelectModule,
    EditorModule,
    AccordionModule,
    TreeModule,
    TreeSelectModule,
    DialogModule,
    MenuModule,
    SplitterModule,
    RadioButtonModule,
    HighchartsChartModule,
    NgbPopoverModule,
    ChartModule,
    ScrollingModule,
    NgxDocViewerModule,
    ButtonModule ,
    SidebarModule,
    PaginationModule,
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
    MasterRoutingModule, NgMultiSelectDropDownModule.forRoot(),ProgressSpinnerModule,OverlayPanelModule
  ],
  providers: [
    SideNavService,
  ]
})
export class PMSOverviewModule { }
