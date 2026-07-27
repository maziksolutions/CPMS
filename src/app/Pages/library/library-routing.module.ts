import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { ComponentLibraryComponent } from './component-library/component-library.component';
import { MaintenanceLibraryComponent } from './maintenance-library/maintenance-library.component';
import { SpareLibraryComponent } from './spare-library/spare-library.component';
import { AddComponentLinkLibraryComponent } from './component-library/add-component-link-library/add-component-link-library.component';
import { PositionLibraryComponent } from './position-library/position-library.component';
import { SpareAssemblyLibraryComponent } from './spare-assembly-library/spare-assembly-library.component';
import { MaintenanceProcedureLibraryComponent } from './Maintenance_Procedure/maintenance-procedure-library/maintenance-procedure-library.component';
import { MaintenanceReferenceLibraryComponent } from './Maintenance_Reference/maintenance-reference-library/maintenance-reference-library.component';
import { AddmaintenanceProcedureLibraryComponent } from './Maintenance_Procedure/addmaintenance-procedure-library/addmaintenance-procedure-library.component';
import { AddMaintenanceReferenceLibraryComponent } from './Maintenance_Reference/add-maintenance-reference-library/add-maintenance-reference-library.component';
const routes: Routes = [
  {
      path: '', component: SiteLayoutComponent,
  children:[
   {path: 'componentLibrary',component: ComponentLibraryComponent,canActivate:[Guard]},
   {path: 'maintenanceLibrary',component: MaintenanceLibraryComponent,canActivate:[Guard]},
   {path: 'spareLibrary',component: SpareLibraryComponent,canActivate:[Guard]},
   { path: 'addcomponentLinkLibrary/:id', component: AddComponentLinkLibraryComponent ,canActivate:[Guard]},
   {path: 'positionLibrary',component: PositionLibraryComponent,canActivate:[Guard]},
   {path: 'spareAssemblyLibrary',component: SpareAssemblyLibraryComponent,canActivate:[Guard]},
   {path: 'maintenanceProcedureLibrary/:id',component: MaintenanceProcedureLibraryComponent,canActivate:[Guard]},
   {path: 'maintenanceReferenceLibrary/:id',component: MaintenanceReferenceLibraryComponent,canActivate:[Guard]},
   {path: 'addMaintenanceProcedureLibrary/:id',component: AddmaintenanceProcedureLibraryComponent,canActivate:[Guard]},
   {path: 'addMaintenanceReferenceLibrary/:id',component: AddMaintenanceReferenceLibraryComponent,canActivate:[Guard]},
      
  ]}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LibraryRoutingModule { }
