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

const routes: Routes = [
  {
    path: '', component: SiteLayoutComponent,
children:[
  {path: 'counterUpdate/:id/:vesselId/:vesselGroupId',component: CounterUpdateComponent ,canActivate:[Guard]},
  { path: 'addCounterUpdate/:id/:vesselId/:vesselGroupId', component: AddCounterUpdateComponent,canActivate:[Guard]},
  { path: 'completedMaintenances', component: CompletedMaintenancesComponent,canActivate:[Guard]},
  { path: 'maintenanceForecast', component: MaintenanceForecastComponent,canActivate:[Guard]},
  { path: 'defect', component: DefectComponent,canActivate:[Guard]},
  { path: 'FileExplorer', component: FileExplorerComponent,canActivate:[Guard]},
  { path: 'InventoryExplorer/:id/:vesselId', component: InventoryExplorerComponent,canActivate:[Guard]},
  { path: 'jobCompletion/:forcastId/:id', component: JobCompletionComponent,canActivate:[Guard]},
  { path: 'pmsOverview', component: PmsOverviewComponent,canActivate:[Guard]},
  { path: 'addDefectManagement/:id/:vesselId', component: AddDefectManagementComponent,canActivate:[Guard]},
  { path: 'certificateExplorer/:id', component: CertificateExplorerComponent,canActivate:[Guard]},
  { path: 'certificateDetail/:id', component: CertificateDetailComponent,canActivate:[Guard]},
  { path: 'dashboard', component: DashboardComponent,canActivate:[Guard]},
  { path: 'sep', component: SEPComponent,canActivate:[Guard]},
  { path: 'addSEP/:id/:vesselId', component: SepAddComponent,canActivate:[Guard]},
]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PMSOverviewRoutingModule { }
