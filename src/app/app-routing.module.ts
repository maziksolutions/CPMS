import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './Pages/login/login/login.component';
import { WelcomeComponent } from './Pages/welcome/welcome.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { PageNotFoundComponent } from './Pages/page-not-found/page-not-found.component';
import { CommonHistoryPopupComponentComponent } from './Pages/common/common-history-popup-component/common-history-popup-component.component';

const routes: Routes = [
  // Public route
  { path: 'login', component: LoginComponent },

  // Default redirect (unprotected, AppComponent loads first)
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {path: 'common-history', component: CommonHistoryPopupComponentComponent},

  // Protected routes
  { path: 'welcome', component: WelcomeComponent, canActivate: [Guard] },
  { path: 'master', loadChildren: () => import('./Pages/master/master.module').then(m => m.MasterModule), canActivate: [Guard] },
  { path: 'PMSmaster', loadChildren: () => import('./Pages/pmsmaster/pmsmaster.module').then(m => m.PmsmasterModule), canActivate: [Guard] },
  { path: 'shipmaster', loadChildren: () => import('./Pages/shipmaster/shipmaster.module').then(m => m.ShipmasterModule), canActivate: [Guard] },
  { path: 'pmsHierarchy', loadChildren: () => import('./Pages/pmssetup/pmshierarchy/pmshierarchy.module').then(m => m.PMSHierarchyModule), canActivate: [Guard] },
  { path: 'administration', loadChildren: () => import('./Pages/administration/administration.module').then(m => m.AdministrationModule), canActivate: [Guard] },
  { path: 'pmsOverview', loadChildren: () => import('./Pages/pmsoverview/pmsoverview.module').then(m => m.PMSOverviewModule), canActivate: [Guard] },
  { path: 'library', loadChildren: () => import('./Pages/library/library.module').then(m => m.LibraryModule), canActivate: [Guard] },
  { path: 'machinery', loadChildren: () => import('./Pages/machinery/machinery.module').then(m => m.MachineryModule), canActivate: [Guard] },
  { path: 'ship', loadChildren: () => import('./Pages/vessel-level/vessel-level.module').then(m => m.VesselLevelModule), canActivate: [Guard] },

  // Wildcard for 404
  { path: '**', component: PageNotFoundComponent }

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}