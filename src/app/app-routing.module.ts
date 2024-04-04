import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './Pages/login/login/login.component';
import { WelcomeComponent } from './Pages/welcome/welcome.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { PageNotFoundComponent } from './Pages/page-not-found/page-not-found.component';
const routes: Routes = [
  { path: 'login', component: LoginComponent},
  { path: '', component: LoginComponent,canActivate:[Guard]},
  { path: 'welcome', component: WelcomeComponent,canActivate:[Guard]},
  { path: 'master', loadChildren: () => import('./Pages/master/master.module').then(m => m.MasterModule) },
  { path: 'PMSmaster', loadChildren: () => import('./Pages/pmsmaster/pmsmaster.module').then(m => m.PmsmasterModule) },
  { path: 'shipmaster', loadChildren: () => import('./Pages/shipmaster/shipmaster.module').then(m => m.ShipmasterModule) },
  { path: 'pmsHierarchy', loadChildren: () => import('./Pages/pmssetup/pmshierarchy/pmshierarchy.module').then(m => m.PMSHierarchyModule) },
  { path: 'administration', loadChildren: () => import('./Pages/administration/administration.module').then(m => m.AdministrationModule) },
  { path: 'pmsOverview', loadChildren: () => import('./Pages/pmsoverview/pmsoverview.module').then(m => m.PMSOverviewModule) },
  { path: '**', component: PageNotFoundComponent,pathMatch: 'full' ,canActivate:[Guard]},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
