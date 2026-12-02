import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdministrationLayoutComponent } from 'src/app/_layout/administration-layout/administration-layout.component';
import { AuthGuardService as Guard } from 'src/app/services/guards/auth-guard.service';
import { VesselRegisterComponent } from './Vessel/vessel-register/vessel-register.component';
import { AddVesselComponent } from './Vessel/add-vessel/add-vessel.component';
import { EngineTypeComponent } from './engine-type/engine-type.component';
import { EngineSubTypeComponent } from './engine-sub-type/engine-sub-type.component';
import { EngineModelComponent } from './engine-model/engine-model.component';
import { ShipTypeComponent } from './ship-type/ship-type.component';
import { ECDISComponent } from './ecdis/ecdis.component';
import { CodeListComponent } from './code-list/code-list.component';
import { CountryMasterComponent } from './country-master/country-master.component';
import { FunctionClassifiersComponent } from './function-classifiers/function-classifiers.component';
import { DepartmentComponent } from './department/department.component';
import { PositionComponent } from './position/position.component';
import { DesignationRolesComponent } from './designation-roles/designation-roles.component';
import { CompanyTypeComponent } from './company-type/company-type.component';
import { CompanyComponent } from './company/company/company.component';
import { AddcompanyComponent } from './company/addcompany/addcompany.component';
import { UsersComponent } from './Users/users/users.component';
import { AddUserComponent } from './Users/add-user/add-user.component';
import { PagesComponent } from './pages/pages.component';
import { PageCategoryComponent } from './page-category/page-category.component';
import { RoleBasedAccessRightsComponent } from './role-based-access-rights/role-based-access-rights.component';
import { UserBasedAccessRightsComponent } from './user-based-access-rights/user-based-access-rights.component';
import { DataSyncLogComponent } from './data-sync-log/data-sync-log.component';
import { UseractivelogComponent } from './useractivelog/useractivelog.component';
import { VesseldataSyncComponent } from './vesseldata-sync/vesseldata-sync.component';
import { VesselActivityHistoryComponent } from './Vessel/vessel-activity-history/vessel-activity-history.component';
import { FleetMasterComponent } from './fleet-master/fleet-master.component';
import { ReleaseNotesComponent } from './release-notes/release-notes.component';
import { CentralAuditLogComponent } from './central-audit-log/central-audit-log.component';
import { PmsChangeRegisterComponent } from './pms-change-register/pms-change-register.component';
const routes: Routes = [
  {path: '', component: AdministrationLayoutComponent,
  children:[
  { path: '', component: UsersComponent ,canActivate:[Guard]},
  { path: 'vesselRegister/:id', component:  VesselRegisterComponent,canActivate:[Guard]},
  { path: 'vesselActivityHistory/:id', component:  VesselActivityHistoryComponent,canActivate:[Guard]},
  { path: "addvessel/:id", component: AddVesselComponent ,canActivate:[Guard]},
  { path: 'engineType', component:  EngineTypeComponent,canActivate:[Guard]},
  { path: 'engineSubType', component:  EngineSubTypeComponent,canActivate:[Guard]},
  { path: 'engineModel', component:  EngineModelComponent,canActivate:[Guard]},
  { path: 'shipType', component:  ShipTypeComponent,canActivate:[Guard]},
  { path: 'eCDIS', component:  ECDISComponent,canActivate:[Guard]},
  {path: 'codeList',component: CodeListComponent,canActivate:[Guard]},
  {path: 'countryMaster',component: CountryMasterComponent,canActivate:[Guard]},
  {path: 'functionClassifier',component: FunctionClassifiersComponent,canActivate:[Guard]},
  {path: 'department',component: DepartmentComponent,canActivate:[Guard]},
  {path: 'position',component: PositionComponent,canActivate:[Guard]},
  {path: 'designationRoles',component: DesignationRolesComponent,canActivate:[Guard]},
  {path: 'companyType',component: CompanyTypeComponent,canActivate:[Guard]},
  {path: 'company/:id',component: CompanyComponent,canActivate:[Guard]},
  { path: "addcompany/:id", component: AddcompanyComponent ,canActivate:[Guard]},
  {path: 'users/:id',component: UsersComponent,canActivate:[Guard]},
  { path: "addUsers/:id", component: AddUserComponent ,canActivate:[Guard]},
  { path: "adminstrationPages", component: PagesComponent,canActivate:[Guard]},
  { path: "adminstrationPageCategory", component: PageCategoryComponent,canActivate:[Guard]},
  { path: "roleAccess", component: RoleBasedAccessRightsComponent,canActivate:[Guard]},
  { path: "userAcess", component: UserBasedAccessRightsComponent,canActivate:[Guard]},
  { path: "dataSynLog", component: DataSyncLogComponent,canActivate:[Guard]},
   { path: "vesseldata", component: VesseldataSyncComponent,canActivate:[Guard]},
  { path: "UseractiveLog", component: UseractivelogComponent,canActivate:[Guard]},
   { path: 'fleetMasterList', component:  FleetMasterComponent,canActivate:[Guard]},
    { path: 'releaseNotes', component: ReleaseNotesComponent,canActivate:[Guard]},
   { path: 'auditLog', component:CentralAuditLogComponent,canActivate:[Guard]},
   { path: 'changeRegister', component: PmsChangeRegisterComponent , canActivate: [Guard]}
  ]}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdministrationRoutingModule { }
