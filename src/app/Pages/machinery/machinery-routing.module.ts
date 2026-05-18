import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiteLayoutComponent } from 'src/app/_layout/site-layout/site-layout.component';

const routes: Routes = [

  {
        path: '', component: SiteLayoutComponent,
    children:[
    //  {path: 'componentLibrary',component: ComponentLibraryComponent,canActivate:[Guard]},
    ]}

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MachineryRoutingModule { }
