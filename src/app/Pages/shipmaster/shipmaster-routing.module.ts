import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';
import { PositionmasterComponent } from './positionmaster/positionmaster.component';
import { SpareAssemblysListComponent } from './Spare_Assemblys/spare-assemblys-list/spare-assemblys-list.component';
import { AddSpareAssemblysComponent } from './Spare_Assemblys/add-spare-assemblys/add-spare-assemblys.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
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
import { LocationMasterComponent } from './location-master/location-master.component';
const routes: Routes = [
  {
    path: '', component: SiteLayoutComponent,
children:[
 {path: 'position',component: PositionmasterComponent,canActivate:[Guard]},
 { path: 'spareAssemblysList/:id/:vesselId', component: SpareAssemblysListComponent,canActivate:[Guard]},
 { path: 'addSpareAssemblys/:id/:vesselId', component: AddSpareAssemblysComponent,canActivate:[Guard]},
 { path: 'listShipPms/:id/:vesselId', component: ShipPmsListComponent,canActivate:[Guard]}, 
 { path: 'addShipPms/:id/:vesselId', component: AddShipPmsComponent,canActivate:[Guard]},
 { path: 'counterMaster/:id/:vesselId', component: CounterMasterComponent,canActivate:[Guard]},
 { path: 'addCounterMaster/:id/:vesselId', component: AddCounterMasterComponent,canActivate:[Guard]},
 { path: 'maintenanceMasterList/:id/:vesselId', component: MaintenanceMasterListComponent,canActivate:[Guard]},
 { path: 'addMaintenanceMaster/:id/:vesselId', component: AddMaintenanceMasterComponent,canActivate:[Guard]},
 { path: 'sparePartsMaster/:id/:vesselId', component: SparePartsMasterListComponent,canActivate:[Guard]},
 { path: 'addShipSpareParts/:id/:vesselId', component: AddShipSparePartsComponent,canActivate:[Guard]},
 { path: 'shipMaintenanceProcedure/:id/:vesselId', component: ShipMaintenanceProcedureComponent,canActivate:[Guard]},
 { path: 'addShipMaintenanceProcedure/:id/:vesselId', component: AddShipMaintenanceProcedureComponent,canActivate:[Guard]}, 
 { path: 'shipMaintenanceReference/:id/:vesselId', component: ShipMaintenanceReferenceComponent,canActivate:[Guard]},
 { path: 'addShipMaintenanceReference/:id/:vesselId', component: AddShipMaintenanceReferenceComponent,canActivate:[Guard]},
 { path: 'locationMaster', component: LocationMasterComponent,canActivate:[Guard]},  
]}

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ShipmasterRoutingModule { }
