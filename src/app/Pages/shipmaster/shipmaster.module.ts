import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ShipmasterRoutingModule } from './shipmaster-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { HttpClientModule } from '@angular/common/http';
import { EditorModule } from 'primeng/editor';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { DirectivesModule } from 'src/app/directives.module';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { PositionmasterComponent } from './positionmaster/positionmaster.component';
import { LocationMasterComponent } from './location-master/location-master.component';
import { SpareAssemblysListComponent } from './Spare_Assemblys/spare-assemblys-list/spare-assemblys-list.component';
import { AddSpareAssemblysComponent } from './Spare_Assemblys/add-spare-assemblys/add-spare-assemblys.component';
import { ShipPmsListComponent } from './Ship_Component/ship-pms-list/ship-pms-list.component';
import { AddShipPmsComponent } from './Ship_Component/add-ship-pms/add-ship-pms.component';
import { CounterMasterComponent } from './Counter_Master/counter-master/counter-master.component';
import { AddCounterMasterComponent } from './Counter_Master/add-counter-master/add-counter-master.component';
import { MaintenanceMasterListComponent } from './Maintenance_Master/maintenance-master-list/maintenance-master-list.component';
import { AddMaintenanceMasterComponent } from './Maintenance_Master/add-maintenance-master/add-maintenance-master.component';
import { SparePartsMasterListComponent } from './Spare_Parts_Master/spare-parts-master-list/spare-parts-master-list.component';
import { AddShipSparePartsComponent } from './Spare_Parts_Master/add-ship-spare-parts/add-ship-spare-parts.component';
import { ShipMaintenanceProcedureComponent } from './ShipMaintenanceProcedure/ship-maintenance-procedure/ship-maintenance-procedure.component';
import { AddShipMaintenanceProcedureComponent } from './ShipMaintenanceProcedure/add-ship-maintenance-procedure/add-ship-maintenance-procedure.component';
import { ShipMaintenanceReferenceComponent } from './ShipMaintenanceReference/ship-maintenance-reference/ship-maintenance-reference.component';
import { AddShipMaintenanceReferenceComponent } from './ShipMaintenanceReference/add-ship-maintenance-reference/add-ship-maintenance-reference.component';
import { SplitterModule } from 'primeng/splitter';
import { TreeTableModule } from 'primeng/treetable';
import { TreeModule } from 'primeng/tree';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { TreeSelectModule } from 'primeng/treeselect';
import { RadioButtonModule } from 'primeng/radiobutton';
@NgModule({
  declarations: [
    PositionmasterComponent,
    LocationMasterComponent,
    SpareAssemblysListComponent,
    AddSpareAssemblysComponent,
    ShipPmsListComponent,
    AddShipPmsComponent,
    CounterMasterComponent,
    AddCounterMasterComponent,
    MaintenanceMasterListComponent,
    AddMaintenanceMasterComponent,
    SparePartsMasterListComponent,
    AddShipSparePartsComponent,
    ShipMaintenanceProcedureComponent,
    AddShipMaintenanceProcedureComponent,
    ShipMaintenanceReferenceComponent,
    AddShipMaintenanceReferenceComponent
  ],
  imports: [
    CommonModule,TreeModule,RadioButtonModule,
    ShipmasterRoutingModule,FormsModule,TableModule,PaginatorModule,HttpClientModule,EditorModule,DialogModule,TooltipModule,DirectivesModule,SplitterModule,TreeTableModule,DynamicDialogModule,TreeSelectModule,
    AutoCompleteModule,ReactiveFormsModule,NgMultiSelectDropDownModule.forRoot(),
  ]
})
export class ShipmasterModule { }
