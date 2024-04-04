import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { SpareAssemblyComponent } from './spare-assembly/spare-assembly/spare-assembly.component';
import { AddSpareAssemblyComponent } from './spare-assembly/add-spare-assembly/add-spare-assembly.component';
import { ClassificationSurveyComponent } from './classification-survey/classification-survey.component';
import { GroupMasterComponent } from './group-master/group-master.component';
import { ListMaintenanceComponent } from './maintenance-master/list-maintenance/list-maintenance.component';
import { AddMaintenanceComponent } from './maintenance-master/add-maintenance/add-maintenance.component';
import { ComponentMasterComponent } from './component-master/component-master/component-master.component';
import { AddComponentComponent } from './component-master/add-component/add-component.component';
import { SpareMasterComponent } from './Spare-Parts/spare-master/spare-master.component';
import { AddSpareComponent } from './Spare-Parts/add-spare/add-spare.component';
import { StoreMasterComponent } from './Stores/store-master/store-master.component';
import { AddStoreComponent } from './Stores/add-store/add-store.component';


const routes: Routes = [{
  path: '', component: SiteLayoutComponent,
  children:[
    {path: 'spareAssembly/:id',component: SpareAssemblyComponent ,canActivate:[Guard]},
    {path: 'addSpareAssembly/:id',component: AddSpareAssemblyComponent ,canActivate:[Guard]},
    { path: "classificationSurvey", component: ClassificationSurveyComponent ,canActivate:[Guard]},
    { path: 'groupMaster', component: GroupMasterComponent ,canActivate:[Guard]},
    { path: 'listmaintenance/:id', component: ListMaintenanceComponent ,canActivate:[Guard]},
    { path: 'addmaintenance/:id', component: AddMaintenanceComponent ,canActivate:[Guard]},
    { path: 'component/:id', component: ComponentMasterComponent ,canActivate:[Guard]},
    { path: "addComponent/:id", component: AddComponentComponent ,canActivate:[Guard]},
    { path: 'spareparts/:id', component: SpareMasterComponent ,canActivate:[Guard]},
    { path: "addspare/:id", component: AddSpareComponent ,canActivate:[Guard]},
    { path: 'stores/:id', component: StoreMasterComponent ,canActivate:[Guard]},
    { path: "addstore/:id", component: AddStoreComponent ,canActivate:[Guard]},
  ]}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PmsmasterRoutingModule { }
