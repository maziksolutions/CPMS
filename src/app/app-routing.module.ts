import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './Pages/login/login/login.component';
import { WelcomeComponent } from './Pages/welcome/welcome.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
const routes: Routes = [
  { path: 'login', component: LoginComponent},
  { path: '', component: LoginComponent,canActivate:[Guard]},
  { path: 'welcome', component: WelcomeComponent,canActivate:[Guard]},
  { path: 'master', loadChildren: () => import('./Pages/master/master.module').then(m => m.MasterModule) },
  { path: 'PMSmaster', loadChildren: () => import('./Pages/pmsmaster/pmsmaster.module').then(m => m.PmsmasterModule) },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
