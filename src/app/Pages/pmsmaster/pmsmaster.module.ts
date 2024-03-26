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


@NgModule({
  declarations: [
    SpareAssemblyComponent,
    AddSpareAssemblyComponent,
    ClassificationSurveyComponent
  ],
  imports: [
    CommonModule,FormsModule,TableModule,PaginatorModule,
    PmsmasterRoutingModule,EditorModule,DialogModule,TooltipModule,DirectivesModule,
    AutoCompleteModule,ReactiveFormsModule,NgMultiSelectDropDownModule.forRoot(),
  ]
})
export class PmsmasterModule { }
