import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdministrationRoutingModule } from './administration-routing.module';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AccordionModule } from 'primeng/accordion';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DialogModule } from 'primeng/dialog';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { EditorModule } from 'primeng/editor';
import { PaginatorModule } from 'primeng/paginator';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { DirectivesModule } from 'src/app/directives.module';
import { MasterRoutingModule } from '../master/master-routing.module';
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
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { UserBasedAccessRightsComponent } from './user-based-access-rights/user-based-access-rights.component';
import { DataSyncLogComponent } from './data-sync-log/data-sync-log.component';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeSelectModule } from 'primeng/treeselect';
import { UseractivelogComponent } from './useractivelog/useractivelog.component';
import { VesseldataSyncComponent } from './vesseldata-sync/vesseldata-sync.component';
import { VesselActivityHistoryComponent } from './Vessel/vessel-activity-history/vessel-activity-history.component';
import { FleetMasterComponent } from './fleet-master/fleet-master.component';
import { ReleaseNotesComponent } from './release-notes/release-notes.component';
import { CentralAuditLogComponent } from './central-audit-log/central-audit-log.component';
import { PaginationModule } from '../common/pagination/pagination.module'; 
@NgModule({
  declarations: [
    VesselRegisterComponent,
    AddVesselComponent,
    EngineTypeComponent,
    EngineSubTypeComponent,
    EngineModelComponent,
    ShipTypeComponent,
    ECDISComponent,
    CodeListComponent,
    CountryMasterComponent,
    FunctionClassifiersComponent,
    DepartmentComponent,
    PositionComponent,
    DesignationRolesComponent,
    CompanyTypeComponent,
    CompanyComponent,
    AddcompanyComponent,
    UsersComponent,
    AddUserComponent,
    PagesComponent,
    PageCategoryComponent,
    RoleBasedAccessRightsComponent,
    UserBasedAccessRightsComponent,
    DataSyncLogComponent,
    UseractivelogComponent,
    VesseldataSyncComponent,
    VesselActivityHistoryComponent,
    FleetMasterComponent, ReleaseNotesComponent, 
    CentralAuditLogComponent
  ],
  imports: [
    CommonModule,
    AdministrationRoutingModule,
    TableModule, PaginatorModule, TreeModule, TreeTableModule,
    MasterRoutingModule, EditorModule, AccordionModule, TreeSelectModule,
    TooltipModule, AutoCompleteModule, DynamicDialogModule,
    FormsModule, HttpClientModule, DialogModule,
    ReactiveFormsModule, DirectivesModule, NgMultiSelectDropDownModule.forRoot(),
    PaginationModule
]
})
export class AdministrationModule { }
