import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { VesselLevelRoutingModule } from './vessel-level-routing.module';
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
import { ShipComponentListComponent } from './ShipComponent/ship-component-list/ship-component-list.component';
import { AddShipComponentComponent } from './ShipComponent/add-ship-component/add-ship-component.component';
import { ShipSpareRobComponent } from './ship-spare-rob/ship-spare-rob.component';
import { ShipMaintenanceListComponent } from './ShipMaintenance/ship-maintenance-list/ship-maintenance-list.component';
import { AddShipMaintenanceComponent } from './ShipMaintenance/add-ship-maintenance/add-ship-maintenance.component';
import { ShipSpareComponent } from './Ship Spare/ship-spare/ship-spare.component';
import { AddShipSpareComponent } from './Ship Spare/add-ship-spare/add-ship-spare.component';
import { PaginationModule } from '../common/pagination/pagination.module';


@NgModule({
  declarations: [
    ShipComponentListComponent,
    AddShipComponentComponent,
    ShipSpareRobComponent,
    ShipMaintenanceListComponent,
    AddShipMaintenanceComponent,
    ShipSpareComponent,
    AddShipSpareComponent
  ],
  imports: [
    CommonModule, TreeModule, RadioButtonModule, VesselLevelRoutingModule, FormsModule,TableModule, SplitterModule,TreeTableModule,
    PaginatorModule, HttpClientModule, EditorModule, DialogModule, TooltipModule, DirectivesModule,  NgMultiSelectDropDownModule.forRoot(),
    DynamicDialogModule, TreeSelectModule, AutoCompleteModule, ReactiveFormsModule, PaginationModule,
  ]
})
export class VesselLevelModule { }
