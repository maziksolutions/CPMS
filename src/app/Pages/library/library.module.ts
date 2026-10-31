import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LibraryRoutingModule } from './library-routing.module';
import { ComponentLibraryComponent } from './component-library/component-library.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TreeSelectModule } from 'primeng/treeselect';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { RadioButtonModule } from 'primeng/radiobutton';
import { HttpClientModule } from '@angular/common/http';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DialogModule } from 'primeng/dialog';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { EditorModule } from 'primeng/editor';
import { PaginatorModule } from 'primeng/paginator';
import { SplitterModule } from 'primeng/splitter';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { DirectivesModule } from 'src/app/directives.module';
import { MaintenanceLibraryComponent } from './maintenance-library/maintenance-library.component';
import { SpareLibraryComponent } from './spare-library/spare-library.component';
import { AddComponentLinkLibraryComponent } from './component-library/add-component-link-library/add-component-link-library.component';
import { PositionLibraryComponent } from './position-library/position-library.component';
import { SpareAssemblyLibraryComponent } from './spare-assembly-library/spare-assembly-library.component';
import { MaintenanceReferenceLibraryComponent } from './Maintenance_Reference/maintenance-reference-library/maintenance-reference-library.component';
import { MaintenanceProcedureLibraryComponent } from './Maintenance_Procedure/maintenance-procedure-library/maintenance-procedure-library.component';
import { AddmaintenanceProcedureLibraryComponent } from './Maintenance_Procedure/addmaintenance-procedure-library/addmaintenance-procedure-library.component';
import { AddMaintenanceReferenceLibraryComponent } from './Maintenance_Reference/add-maintenance-reference-library/add-maintenance-reference-library.component';
import { PaginationModule } from '../common/pagination/pagination.module';

@NgModule({
  declarations: [
    ComponentLibraryComponent,
    MaintenanceLibraryComponent,
    SpareLibraryComponent,
    AddComponentLinkLibraryComponent,
    PositionLibraryComponent,
    SpareAssemblyLibraryComponent,
    MaintenanceReferenceLibraryComponent,
    MaintenanceProcedureLibraryComponent,
    AddmaintenanceProcedureLibraryComponent,
    AddMaintenanceReferenceLibraryComponent
  ],
  imports: [
 CommonModule,TreeModule,RadioButtonModule,
    LibraryRoutingModule,FormsModule,TableModule,PaginatorModule,HttpClientModule,EditorModule,DialogModule,
    TooltipModule,DirectivesModule,SplitterModule,TreeTableModule,DynamicDialogModule,TreeSelectModule,
    AutoCompleteModule,ReactiveFormsModule,NgMultiSelectDropDownModule.forRoot(),PaginationModule
    // CommonModule,ReactiveFormsModule,TreeSelectModule,
    // FormsModule,NgMultiSelectDropDownModule.forRoot(),
  ]
})
export class LibraryModule { }
