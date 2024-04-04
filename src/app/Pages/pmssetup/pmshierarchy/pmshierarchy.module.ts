import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PMSHierarchyRoutingModule } from './pmshierarchy-routing.module';
import { PostponeConfigComponent } from './postpone-config/postpone-config.component';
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
import { JSAComponent } from './jsa/jsa.component';
import { DynamicDialogModule } from 'primeng/dynamicdialog';


@NgModule({
  declarations: [
    PostponeConfigComponent,
    JSAComponent
  ],
  imports: [
    PMSHierarchyRoutingModule,
    CommonModule,FormsModule,TableModule,PaginatorModule,HttpClientModule,DynamicDialogModule,EditorModule,DialogModule,TooltipModule,DirectivesModule,SplitterModule,TreeTableModule,
    AutoCompleteModule,ReactiveFormsModule,NgMultiSelectDropDownModule.forRoot(),
  ]
})
export class PMSHierarchyModule { }
