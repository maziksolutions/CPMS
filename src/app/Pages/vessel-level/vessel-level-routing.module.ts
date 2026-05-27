import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';
import { ShipComponentListComponent } from './ShipComponent/ship-component-list/ship-component-list.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
const routes: Routes = [

{
        path: '', component: SiteLayoutComponent,
    children:[
      { path: 'shipComponent/:id', component: ShipComponentListComponent ,canActivate:[Guard]},
      // { path: 'addComponentMachinery/:id', component: AddComponentMachineryComponent ,canActivate:[Guard]},
    ]}

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VesselLevelRoutingModule { }
