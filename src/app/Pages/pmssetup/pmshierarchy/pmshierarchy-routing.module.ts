import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';
import { PostponeConfigComponent } from '../postpone-config/postpone-config.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { JSAComponent } from '../jsa/jsa.component';
import { PmsTemplateComponent } from './pms-template/pms-template.component';
import { ShipPMSSetUpComponent } from '../ship-pmsset-up/ship-pmsset-up.component';
import { AddpmsTemplateComponent } from './addpms-template/addpms-template.component';
import { ComponentSetUpComponent } from './component-set-up/component-set-up.component';
import { PMSTemplateNewComponent } from './PMS-Template-New/pmstemplate-new/pmstemplate-new.component';
import { AddPmsTemplateNewComponent } from './PMS-Template-New/add-pms-template-new/add-pms-template-new.component';
import { AssignComponentsComponent } from './assign-components/assign-components.component';
import { CentralAuditLogComponent } from '../central-audit-log/central-audit-log.component';
const routes: Routes = [
  {path: '',component:SiteLayoutComponent,
children:[
  { path: 'postponeConfigComponent', component: PostponeConfigComponent ,canActivate:[Guard]},
  { path: 'jSAmaster', component: JSAComponent ,canActivate:[Guard]},
  { path: 'pmsTemplate', component: PmsTemplateComponent ,canActivate:[Guard]},
  { path: 'addpmsTemplate/:id', component: AddpmsTemplateComponent },
  { path: 'pmssetup', component: ShipPMSSetUpComponent,canActivate:[Guard]},
  { path: 'componentSetUp/:id', component: ComponentSetUpComponent,canActivate:[Guard]},
  { path: 'pmsTemplateNew', component: PMSTemplateNewComponent ,canActivate:[Guard]},
  { path: 'addpmsTemplateNew/:id', component: AddPmsTemplateNewComponent ,canActivate:[Guard]},
  { path: 'assignComponent', component: AssignComponentsComponent ,canActivate:[Guard]},
  { path: 'centralAuditLog', component: CentralAuditLogComponent ,canActivate:[Guard]},
]


}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PMSHierarchyRoutingModule { }
