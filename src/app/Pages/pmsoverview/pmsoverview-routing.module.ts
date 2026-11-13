import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';
import { CounterUpdateComponent } from './Counter_Update/counter-update/counter-update.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { AddCounterUpdateComponent } from './Counter_Update/add-counter-update/add-counter-update.component';
import { CompletedMaintenancesComponent } from './completed-maintenances/completed-maintenances.component';
import { MaintenanceForecastComponent } from './maintenance-forecast/maintenance-forecast.component';
import { FileExplorerComponent } from './file-explorer/file-explorer.component';
import { InventoryExplorerComponent } from './inventory-explorer/inventory-explorer.component';
import { JobCompletionComponent } from './job-completion/job-completion.component';
import { PmsOverviewComponent } from './pms-overview/pms-overview.component';
import { AddDefectManagementComponent } from './add-defect-management/add-defect-management.component';
import { CertificateExplorerComponent } from './certificate-explorer/certificate-explorer.component';
import { CertificateDetailComponent } from './certificate-detail/certificate-detail.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { DefectComponent } from './defect/defect.component';
import { SEPComponent } from './sep/sep.component';
import { SepAddComponent } from './sep/sep-add/sep-add.component';
import { PurchaseTrackingComponent } from './purchase-tracking/purchase-tracking.component';
import { RequisitionListComponent } from './requisition-list/requisition-list.component';
import { RequisitionNewComponent } from './new-requisition/requisition-new.component';
import { MaterialListComponent } from './material-list/material-list.component';
import { MaterialReceiptComponent } from './material-receipt/material-receipt.component';
import { VesselMaterialListComponent } from './vessel-material-list/vessel-material-list.component';
import { VesselMaterialCreateComponent } from './vessel-material-create/vessel-material-create.component';
import { PMSDashboardComponent } from './pmsdashboard/pmsdashboard.component';
// import { DefectPieChartComponent } from './defect-pie-chart/defect-pie-chart.component';
import { DefectChartflowComponent } from './defect-chartflow/defect-chartflow.component';
import { PurchaseTemplatesComponent } from './purchase-templates/purchase-templates.component';
import { MaintenanceForecastCentralComponent } from './maintenance-forecast-central/maintenance-forecast-central.component';
import { CountersComponent } from './counters/counters.component';
import { AddCounterDetailComponent } from './counters/add-counter-detail/add-counter-detail.component';
import { JobCompletionCentralComponent } from './job-completion-central/job-completion-central.component';
import { PMSOverviewCentralComponent } from './pms-overview-central/pms-overview-central.component';
import { CompletedMaintenanceCentralComponent } from './completed-maintenance-central/completed-maintenance-central.component';
import { InventoryExplorerCentralComponent } from './inventory-explorer-central/inventory-explorer-central.component';
const routes: Routes = [
  {
    path: '', component: SiteLayoutComponent,
    children: [
      { path: 'counters/:id/:vesselId/:vesselGroupId', component: CountersComponent, canActivate: [Guard] },
      { path: 'addcounters/:id/:vesselId/:vesselGroupId', component: AddCounterDetailComponent, canActivate: [Guard] },
      { path: 'counterUpdate/:id/:vesselId/:vesselGroupId', component: CounterUpdateComponent, canActivate: [Guard] },
      { path: 'addCounterUpdate/:id/:vesselId/:vesselGroupId', component: AddCounterUpdateComponent, canActivate: [Guard] },
      { path: 'completedMaintenances', component: CompletedMaintenanceCentralComponent, canActivate: [Guard] },
      { path: 'maintenanceForecast', component: MaintenanceForecastComponent, canActivate: [Guard] },
      { path: 'defect/:id/:isSEP', component: DefectComponent, canActivate: [Guard] },
      { path: 'FileExplorer', component: FileExplorerComponent, canActivate: [Guard] },
      { path: 'InventoryExplorer/:id/:vesselId', component: InventoryExplorerComponent, canActivate: [Guard] },
      { path: 'jobCompletion/:forcastId/:id', component: JobCompletionComponent, canActivate: [Guard] },
      { path: 'pmsOverview', component: PmsOverviewComponent, canActivate: [Guard] },
      { path: 'addDefectManagement/:id/:vesselId/:isSEP', component: AddDefectManagementComponent, canActivate: [Guard] },
      { path: 'certificateExplorer/:id', component: CertificateExplorerComponent, canActivate: [Guard] },
      { path: 'certificateDetail/:id', component: CertificateDetailComponent, canActivate: [Guard] },
      { path: 'dashboard', component: DashboardComponent, canActivate: [Guard] },
      { path: 'sep', component: SEPComponent, canActivate: [Guard] },
      { path: 'addSEP/:id/:vesselId', component: SepAddComponent, canActivate: [Guard] },
      { path: 'RequisitionTracking', component: PurchaseTrackingComponent, canActivate: [Guard] },
      { path: 'Requisitionslist', component: RequisitionListComponent, canActivate: [Guard] },
      { path: 'RequisitionsNew', component: RequisitionNewComponent, canActivate: [Guard] },
      { path: 'RequisitionsNew/:requisitionId', component: RequisitionNewComponent, canActivate: [Guard]},
      { path: 'materiallist', component: MaterialListComponent, canActivate: [Guard] },
      { path: 'MaterialReceiptNew/:id', component: MaterialReceiptComponent, canActivate: [Guard] },
      { path: 'vesselMaterialList', component: VesselMaterialListComponent, canActivate: [Guard] },
      { path: 'vesselMaterial/:id', component: VesselMaterialCreateComponent, canActivate: [Guard] },
      { path: 'RequisitionTemplates', component: PurchaseTemplatesComponent, canActivate: [Guard] },
      // { path: 'defectPieChartComponent', component: DefectPieChartComponent, canActivate: [Guard] },

      { path: 'pmsDashboardComponent/:id', component: PMSDashboardComponent, canActivate: [Guard] },
      { path: 'defectChart/:id', component: DefectChartflowComponent, canActivate: [Guard] },
      { path: 'maintenanceForecastCentral', component: MaintenanceForecastCentralComponent, canActivate: [Guard] },
      { path: 'jobCompletionCentral/:shipComponentJobLinkId/:id', component: JobCompletionCentralComponent, canActivate: [Guard] },
      { path: 'PMSOverviewCentral', component: PMSOverviewCentralComponent, canActivate: [Guard] },
      { path: 'InventoryExplorerCentral/:id/:vesselId', component: InventoryExplorerCentralComponent, canActivate: [Guard] },
      
       { path: 'maintenenceHistory', component: CompletedMaintenancesComponent, canActivate: [Guard] },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PMSOverviewRoutingModule { }
