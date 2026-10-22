import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';
import { ComponentMachineryComponent } from './Component Machinery/component-machinery/component-machinery.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { AddComponentMachineryComponent } from './Component Machinery/add-component-machinery/add-component-machinery.component';
import { MaintenanceMachineryComponent } from './Maintenance Machinery/maintenance-machinery/maintenance-machinery.component';
import { AddMaintenanceMachineryComponent } from './Maintenance Machinery/add-maintenance-machinery/add-maintenance-machinery.component';
import { SpareMachineryComponent } from './Spare Machinery/spare-machinery/spare-machinery.component';
import { AddSpareMachineryComponent } from './Spare Machinery/add-spare-machinery/add-spare-machinery.component';
import { ComponentMachineryHirarchyComponent } from './Component Machinery/component-machinery-hirarchy/component-machinery-hirarchy.component';
const routes: Routes = [
  {
        path: '', component: SiteLayoutComponent,
    children:[
      { path: 'componentMachinery/:id', component: ComponentMachineryComponent ,canActivate:[Guard]},
      { path: 'componentMachineryHirarchy/:id', component: ComponentMachineryHirarchyComponent ,canActivate:[Guard]},
      { path: 'addComponentMachinery/:id', component: AddComponentMachineryComponent ,canActivate:[Guard]},
      { path: 'maintenanceMachinery/:id', component: MaintenanceMachineryComponent ,canActivate:[Guard]},
      { path: 'addMaintenanceMachinery/:id', component: AddMaintenanceMachineryComponent ,canActivate:[Guard]},
      { path: 'spareMachinery/:id', component: SpareMachineryComponent ,canActivate:[Guard]},
      { path: 'addSpareMachinery/:id', component: AddSpareMachineryComponent ,canActivate:[Guard]},
    ]}

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MachineryRoutingModule { }
