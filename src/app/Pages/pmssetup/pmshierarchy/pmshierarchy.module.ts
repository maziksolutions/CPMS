import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PMSHierarchyRoutingModule } from './pmshierarchy-routing.module';
import { PostponeConfigComponent } from '../postpone-config/postpone-config.component';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DialogModule } from 'primeng/dialog';
import { EditorModule } from 'primeng/editor';
import { PaginatorModule } from 'primeng/paginator';
import { SplitterModule } from 'primeng/splitter';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { TreeTableModule } from 'primeng/treetable';
import { DirectivesModule } from 'src/app/directives.module';
import { JSAComponent } from '../jsa/jsa.component';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { PmsTemplateComponent } from './pms-template/pms-template.component';
import { ShipPMSSetUpComponent } from '../ship-pmsset-up/ship-pmsset-up.component';
import { AddpmsTemplateComponent } from './addpms-template/addpms-template.component';
import { CheckboxModule } from 'primeng/checkbox';
import { ComponentSetUpComponent } from './component-set-up/component-set-up.component';
import { PMSTemplateNewComponent } from './PMS-Template-New/pmstemplate-new/pmstemplate-new.component';
import { AddPmsTemplateNewComponent } from './PMS-Template-New/add-pms-template-new/add-pms-template-new.component';
import { AssignComponentsComponent } from './assign-components/assign-components.component';
import { CentralAuditLogComponent } from '../central-audit-log/central-audit-log.component';
import { PaginationModule } from '../../common/pagination/pagination.module';

@NgModule({
  declarations: [
    PostponeConfigComponent,
    JSAComponent,
    PmsTemplateComponent,
    ShipPMSSetUpComponent,
    AddpmsTemplateComponent,
    ComponentSetUpComponent,
    PMSTemplateNewComponent,
    AddPmsTemplateNewComponent,
    AssignComponentsComponent,
    CentralAuditLogComponent,
    
  ],
  imports: [
    PMSHierarchyRoutingModule,CheckboxModule,
    CommonModule,FormsModule,TableModule,PaginatorModule,HttpClientModule,DynamicDialogModule,EditorModule,DialogModule,TooltipModule,DirectivesModule,SplitterModule,TreeTableModule,
    AutoCompleteModule,ReactiveFormsModule,NgMultiSelectDropDownModule.forRoot(),PaginationModule
  ],
  providers: [DialogService]
})
export class PMSHierarchyModule { }
