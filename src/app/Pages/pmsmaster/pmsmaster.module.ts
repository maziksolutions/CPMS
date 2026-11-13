import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PmsmasterRoutingModule } from './pmsmaster-routing.module';
import { SpareAssemblyComponent } from './spare-assembly/spare-assembly/spare-assembly.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { EditorModule } from 'primeng/editor';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { DirectivesModule } from 'src/app/directives.module';
import { AddSpareAssemblyComponent } from './spare-assembly/add-spare-assembly/add-spare-assembly.component';
import { ClassificationSurveyComponent } from './classification-survey/classification-survey.component';
import { GroupMasterComponent } from './group-master/group-master.component';
import { ListMaintenanceComponent } from './maintenance-master/list-maintenance/list-maintenance.component';
import { AddMaintenanceComponent } from './maintenance-master/add-maintenance/add-maintenance.component';
import { HttpClientModule } from '@angular/common/http';
import { ComponentMasterComponent } from './component-master/component-master/component-master.component';
import { AddComponentComponent } from './component-master/add-component/add-component.component';
import { SpareMasterComponent } from './Spare-Parts/spare-master/spare-master.component';
import { AddSpareComponent } from './Spare-Parts/add-spare/add-spare.component';
import { StoreMasterComponent } from './Stores/store-master/store-master.component';
import { AddStoreComponent } from './Stores/add-store/add-store.component';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { DropdownModule } from 'primeng/dropdown';
import { RadioButtonModule } from 'primeng/radiobutton';
import { PaginationModule } from '../common/pagination/pagination.module';

@NgModule({
  declarations: [
    SpareAssemblyComponent,
    AddSpareAssemblyComponent,
    ClassificationSurveyComponent,
    GroupMasterComponent,
    ListMaintenanceComponent,
    AddMaintenanceComponent,
    ComponentMasterComponent,
    AddComponentComponent,
    SpareMasterComponent,
    AddSpareComponent,
    StoreMasterComponent,
    AddStoreComponent,
  ],
  imports: [
    CommonModule,FormsModule,TableModule,PaginatorModule,HttpClientModule,DynamicDialogModule,RadioButtonModule,
    PmsmasterRoutingModule,EditorModule,DialogModule,TooltipModule,DirectivesModule,DropdownModule,
    AutoCompleteModule,ReactiveFormsModule,NgMultiSelectDropDownModule.forRoot(),PaginationModule
  ]
})
export class PmsmasterModule { }
