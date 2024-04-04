import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';
import { PostponeConfigComponent } from './postpone-config/postpone-config.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { JSAComponent } from './jsa/jsa.component';
const routes: Routes = [
  {path: '',component:SiteLayoutComponent,
children:[
  { path: 'postponeConfigComponent', component: PostponeConfigComponent ,canActivate:[Guard]},
  { path: 'jSAmaster', component: JSAComponent ,canActivate:[Guard]},
]


}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PMSHierarchyRoutingModule { }
