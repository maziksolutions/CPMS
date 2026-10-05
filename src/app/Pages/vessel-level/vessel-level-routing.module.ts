import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';
import { ShipComponentListComponent } from './ShipComponent/ship-component-list/ship-component-list.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { AddShipComponentComponent } from './ShipComponent/add-ship-component/add-ship-component.component';
import { ShipSpareRobComponent } from './ship-spare-rob/ship-spare-rob.component';
import { ShipMaintenanceListComponent } from './ShipMaintenance/ship-maintenance-list/ship-maintenance-list.component';
import { AddShipMaintenanceComponent } from './ShipMaintenance/add-ship-maintenance/add-ship-maintenance.component';
const routes: Routes = [

{
        path: '', component: SiteLayoutComponent,
    children:[
      { path: 'shipComponent/:id/:vesselId', component: ShipComponentListComponent ,canActivate:[Guard]},
      { path: 'addshipComponent/:id/:vesselId', component: AddShipComponentComponent,canActivate:[Guard]},
      { path: 'shipSpareRobComponent/:id/:vesselId', component: ShipSpareRobComponent,canActivate:[Guard]},
        { path: 'shipMaintenance/:id/:vesselId', component: ShipMaintenanceListComponent ,canActivate:[Guard]},
        { path: 'addShipMaintenance/:id/:vesselId', component: AddShipMaintenanceComponent ,canActivate:[Guard]},
    ]}

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VesselLevelRoutingModule { }
