import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MachineryRoutingModule } from './machinery-routing.module';
import { RadioButtonModule } from 'primeng/radiobutton';
import { TreeModule } from 'primeng/tree';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DialogModule } from 'primeng/dialog';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { EditorModule } from 'primeng/editor';
import { PaginatorModule } from 'primeng/paginator';
import { SplitterModule } from 'primeng/splitter';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { TreeSelectModule } from 'primeng/treeselect';
import { TreeTableModule } from 'primeng/treetable';
import { DirectivesModule } from 'src/app/directives.module';
import { ComponentMachineryComponent } from './Component Machinery/component-machinery/component-machinery.component';
import { AddComponentMachineryComponent } from './Component Machinery/add-component-machinery/add-component-machinery.component';
import { MaintenanceMachineryComponent } from './Maintenance Machinery/maintenance-machinery/maintenance-machinery.component';
import { AddMaintenanceMachineryComponent } from './Maintenance Machinery/add-maintenance-machinery/add-maintenance-machinery.component';
import { SpareMachineryComponent } from './Spare Machinery/spare-machinery/spare-machinery.component';
import { AddSpareMachineryComponent } from './Spare Machinery/add-spare-machinery/add-spare-machinery.component';
import { ComponentMachineryHirarchyComponent } from './Component Machinery/component-machinery-hirarchy/component-machinery-hirarchy.component';
import { NgxUiLoaderModule } from 'ngx-ui-loader';
import { PaginationModule } from '../common/pagination/pagination.module';


@NgModule({
  declarations: [
    ComponentMachineryComponent,
    AddComponentMachineryComponent,
    MaintenanceMachineryComponent,
    AddMaintenanceMachineryComponent,
    SpareMachineryComponent,
    AddSpareMachineryComponent,
    ComponentMachineryHirarchyComponent,
  ],
  imports: [
    CommonModule,TreeModule,RadioButtonModule,NgxUiLoaderModule,
    MachineryRoutingModule,FormsModule,TableModule,PaginatorModule,HttpClientModule,EditorModule,DialogModule,TooltipModule,DirectivesModule,SplitterModule,TreeTableModule,DynamicDialogModule,TreeSelectModule,
        AutoCompleteModule,ReactiveFormsModule,NgMultiSelectDropDownModule.forRoot(),
        PaginationModule
  ]
})
export class MachineryModule { }
