import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { JobTypeComponent } from './job-type/job-type.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';
import { AttachmentTypeComponent } from './attachment-type/attachment-type.component';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { InventoryTypeMasterComponent } from './inventory-type-master/inventory-type-master.component';
import { ComponentTypeComponent } from './component-type/component-type.component';
import { ComponentConditionComponent } from './component-condition/component-condition.component';
import { CategoryMasterComponent } from './category-master/category-master.component';
import { JobGroupComponent } from './job-group/job-group.component';
import { MaintenanceCauseComponent } from './maintenance-cause/maintenance-cause.component';
import { UnitmasterComponent } from './unitmaster/unitmaster.component';
import { ReasonMasterComponent } from './reason-master/reason-master.component';
import { PriorityMasterComponent } from './priority-master/priority-master.component';
import { ClassificationSocietyComponent } from './classification-society/classification-society.component';
import { MaintenanceReferenceComponent } from './Maintenance_Reference/maintenance-reference/maintenance-reference.component';
import { AddMaintenanceReferenceComponent } from './Maintenance_Reference/add-maintenance-reference/add-maintenance-reference.component';
import { MaintenanceProcedureComponent } from './Maintenance_Procedure/maintenance-procedure/maintenance-procedure.component';
import { AddMaintenanceProcedureComponent } from './Maintenance_Procedure/add-maintenance-procedure/add-maintenance-procedure.component';
import { MakerMasterComponent } from './maker-master/maker-master.component';
import { PagesComponent } from './pages/pages.component';
import { PageCategoryComponent } from './page-category/page-category.component';
import { RoleBasedAccessRightsComponent } from './role-based-access-rights/role-based-access-rights.component';
import { UserBasedAccessRightsComponent } from './user-based-access-rights/user-based-access-rights.component';
import { EmailComponent } from './email/email.component';
import { FileExplorerComponent } from './file-explorer/file-explorer.component';
import { LogsComponent } from './logs/logs.component';
import { DefectTypeComponent } from './defect-type/defect-type.component';
import { DefectSeverityComponent } from './defect-severity/defect-severity.component';
import { FlagStateComponent } from './flag-state/flag-state.component';
import { VesselCertificateComponent } from './vessel-certificate/vessel-certificate.component';
import { CertificateSchedulerComponent } from './certificate-scheduler/certificate-scheduler.component';
import { CertificateExplorerComponent } from '../pmsoverview/certificate-explorer/certificate-explorer.component';
import { CertificateDetailComponent } from '../pmsoverview/certificate-detail/certificate-detail.component';
import { IssuedByComponent } from './issued-by/issued-by.component';
import { OverdueActivityRatioComponent } from './overdue-activity-ratio/overdue-activity-ratio.component';
import { DefectChartConfigurationComponent } from './defect-chart-configuration/defect-chart-configuration.component';
import { ClassificationRulesComponent } from './classification-rules/classification-rules.component';
import { CompletionRemarksComponent } from './completion-remarks/completion-remarks.component';
import{MaintenancecauseFallBacksComponent} from './maintenancecause-fall-backs/maintenancecause-fall-backs.component';
import { CompletionRemarksMenuComponent } from './completion-remarks-menu/completion-remarks-menu.component';
const routes: Routes = [
  {
    path: '', component: SiteLayoutComponent,
    children:[
      {path: 'category',component: CategoryMasterComponent,pathMatch:'full' ,canActivate:[Guard]},
      {path: 'jobType',component: JobTypeComponent ,canActivate:[Guard]},
      {path: 'attachmentType',component: AttachmentTypeComponent,canActivate:[Guard]},
      {path: 'inventorytype',component: InventoryTypeMasterComponent,canActivate:[Guard]},
      {path: 'componentType',component: ComponentTypeComponent,canActivate:[Guard]},
      {path: 'componentCondition',component: ComponentConditionComponent,canActivate:[Guard]},
      {path: 'jobGroup',component: JobGroupComponent,canActivate:[Guard]},
      {path: 'cause',component: MaintenanceCauseComponent ,canActivate:[Guard]},
      {path: 'unitmaster',component: UnitmasterComponent,canActivate:[Guard]},
      {path: 'reasonMaster',component: ReasonMasterComponent,canActivate:[Guard]},
      {path: 'priority',component: PriorityMasterComponent,canActivate:[Guard]},
      {path: 'classificationsociety',component: ClassificationSocietyComponent,canActivate:[Guard]},
      {path: 'maintenanceReference/:id',component: MaintenanceReferenceComponent,canActivate:[Guard]},
      {path: 'addmaintenanceReference/:id',component: AddMaintenanceReferenceComponent,canActivate:[Guard]},
      {path: 'maintenanceProcedure/:id',component: MaintenanceProcedureComponent,canActivate:[Guard]},
      {path: 'addmaintenanceProcedure/:id',component: AddMaintenanceProcedureComponent,canActivate:[Guard]},
      {path: 'makerMaster',component: MakerMasterComponent,canActivate:[Guard]},
      {path: 'pages',component: PagesComponent,canActivate:[Guard]},
      {path: 'pagecategory',component: PageCategoryComponent,canActivate:[Guard]},
      {path: 'roleBasedAccessRights',component: RoleBasedAccessRightsComponent,canActivate:[Guard]},
      {path: 'userBasedAccessRights',component: UserBasedAccessRightsComponent,canActivate:[Guard]},
      { path: "configureemail", component: EmailComponent,canActivate:[Guard]},
      {path: 'FileExplorer',component: FileExplorerComponent,canActivate:[Guard]},
      {path: 'logs',component: LogsComponent,canActivate:[Guard]},
      {path: 'defectType',component: DefectTypeComponent,canActivate:[Guard]},
      {path: 'defectClassification',component: DefectSeverityComponent,canActivate:[Guard]}, 
      {path: 'flagState',component: FlagStateComponent,canActivate:[Guard]}, 
      {path: 'vesselCertificate',component: VesselCertificateComponent,canActivate:[Guard]},  
      { path: 'certificateScheduler', component: CertificateSchedulerComponent,canActivate:[Guard]}, 
      { path: 'issuedBy', component: IssuedByComponent,canActivate:[Guard]}, 
      { path: 'overdueActivityRatio', component: OverdueActivityRatioComponent,canActivate:[Guard]},
      { path: 'defectChartConfiguration', component: DefectChartConfigurationComponent,canActivate:[Guard]},
      { path: 'classsififcationRules', component: ClassificationRulesComponent,canActivate:[Guard]},
      { path: 'completionRemarks', component: CompletionRemarksComponent,canActivate:[Guard]},
      { path: 'maintenanceFallBacks', component: MaintenancecauseFallBacksComponent,canActivate:[Guard]},
      { path: 'CompletionRemarksMenu', component: CompletionRemarksMenuComponent,canActivate:[Guard]},
      //{ path: 'certificateDetail/:id', component: CertificateDetailComponent,canActivate:[Guard]},
      
      
]}
];

@NgModule({
  imports: [RouterModule.forChild(routes),NgMultiSelectDropDownModule.forRoot()],
  exports: [RouterModule]
})
export class MasterRoutingModule { }
