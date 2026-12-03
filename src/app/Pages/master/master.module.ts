import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MasterRoutingModule } from './master-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { TypeMasterMenuComponent } from './type-master-menu/type-master-menu.component';
import { JobTypeComponent } from './job-type/job-type.component';
import { TableModule } from 'primeng/table';
import { AttachmentTypeComponent } from './attachment-type/attachment-type.component';
import { DirectivesModule } from 'src/app/directives.module';
import { InventoryTypeMasterComponent } from './inventory-type-master/inventory-type-master.component';
import { PaginatorModule } from 'primeng/paginator';
import { ComponentTypeComponent } from './component-type/component-type.component';
import { ComponentConditionComponent } from './component-condition/component-condition.component';
import { CategoryMasterComponent } from './category-master/category-master.component';
import { JobGroupComponent } from './job-group/job-group.component';
import { MaintenanceCauseComponent } from './maintenance-cause/maintenance-cause.component';
import { UnitmasterComponent } from './unitmaster/unitmaster.component';
import { ReasonMasterComponent } from './reason-master/reason-master.component';
import { TooltipModule } from 'primeng/tooltip';
import { PriorityMasterComponent } from './priority-master/priority-master.component';
import { ClassificationSocietyComponent } from './classification-society/classification-society.component';
import { MaintenanceReferenceComponent } from './Maintenance_Reference/maintenance-reference/maintenance-reference.component';
import { AddMaintenanceReferenceComponent } from './Maintenance_Reference/add-maintenance-reference/add-maintenance-reference.component';
import { MaintenanceProcedureComponent } from './Maintenance_Procedure/maintenance-procedure/maintenance-procedure.component';
import { AddMaintenanceProcedureComponent } from './Maintenance_Procedure/add-maintenance-procedure/add-maintenance-procedure.component';
import { MakerMasterComponent } from './maker-master/maker-master.component';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { PagesComponent } from './pages/pages.component';
import { EditorModule } from 'primeng/editor';
import { PageCategoryComponent } from './page-category/page-category.component';
import { RoleBasedAccessRightsComponent } from './role-based-access-rights/role-based-access-rights.component';
import { AccordionModule } from 'primeng/accordion';
import { UserBasedAccessRightsComponent } from './user-based-access-rights/user-based-access-rights.component';
import { EmailComponent } from './email/email.component';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { DialogModule } from 'primeng/dialog';
import { FileExplorerComponent } from './file-explorer/file-explorer.component';
import { TreeTableModule } from 'primeng/treetable';
import { LogsComponent } from './logs/logs.component';
import { DefectTypeComponent } from './defect-type/defect-type.component';
import { DefectSeverityComponent } from './defect-severity/defect-severity.component';
import { CategoryMasterMenuComponent } from './category-master-menu/category-master-menu.component';
import { FlagStateComponent } from './flag-state/flag-state.component';
import { CertificateSettingsMenuComponent } from './certificate-settings-menu/certificate-settings-menu.component';
import { VesselCertificateComponent } from './vessel-certificate/vessel-certificate.component';
import { CertificateSchedulerComponent } from './certificate-scheduler/certificate-scheduler.component';
import { CertificateExplorerComponent } from '../pmsoverview/certificate-explorer/certificate-explorer.component';
import { CertificateDetailComponent } from '../pmsoverview/certificate-detail/certificate-detail.component';
import { IssuedByComponent } from './issued-by/issued-by.component';
import { OverdueActivityRatioComponent } from './overdue-activity-ratio/overdue-activity-ratio.component';
import { DefectChartConfigurationComponent } from './defect-chart-configuration/defect-chart-configuration.component';
import { PaginationModule } from '../common/pagination/pagination.module';
import{CompletionRemarksMenuComponent} from './completion-remarks-menu/completion-remarks-menu.component';
import{MaintenancecauseFallBacksComponent} from './maintenancecause-fall-backs/maintenancecause-fall-backs.component';
import { ClassificationRulesComponent } from './classification-rules/classification-rules.component'; 
import { CompletionRemarksComponent } from './completion-remarks/completion-remarks.component';
@NgModule({
  declarations: [
    JobTypeComponent,
    AttachmentTypeComponent,
    InventoryTypeMasterComponent,
    TypeMasterMenuComponent,
    ComponentTypeComponent,
    ComponentConditionComponent,
    CategoryMasterComponent,
    JobGroupComponent,
    MaintenanceCauseComponent,
    UnitmasterComponent,
    ReasonMasterComponent,
    PriorityMasterComponent,
    ClassificationSocietyComponent,
    MaintenanceReferenceComponent,
    AddMaintenanceReferenceComponent,
    MaintenanceProcedureComponent,
    AddMaintenanceProcedureComponent,
    MakerMasterComponent,
    PagesComponent,
    PageCategoryComponent,
    RoleBasedAccessRightsComponent,
    UserBasedAccessRightsComponent,
    EmailComponent,
    FileExplorerComponent,
    LogsComponent,
    DefectTypeComponent,
    DefectSeverityComponent,
    CategoryMasterMenuComponent,
    FlagStateComponent,
    CertificateSettingsMenuComponent,
    VesselCertificateComponent,
    CertificateSchedulerComponent,
    IssuedByComponent,
    OverdueActivityRatioComponent,
    DefectChartConfigurationComponent,   
    CompletionRemarksMenuComponent ,
    MaintenancecauseFallBacksComponent,
    ClassificationRulesComponent,
    CompletionRemarksComponent

  ],
  imports: [
    CommonModule,
    TableModule,PaginatorModule,
    MasterRoutingModule,EditorModule ,AccordionModule,
    TooltipModule,AutoCompleteModule,DynamicDialogModule ,
      FormsModule,HttpClientModule,DialogModule,
    ReactiveFormsModule,DirectivesModule,TreeTableModule,
    MasterRoutingModule,NgMultiSelectDropDownModule.forRoot(),
    PaginationModule
  ]
})
export class MasterModule { }
