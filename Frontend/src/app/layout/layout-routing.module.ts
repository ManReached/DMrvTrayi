import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { LayoutComponent } from './layout.component';
import { AuthGuard } from '../auth.guard';
import { ProfileComponent } from './profile/profile.component';
import { HelpSupportComponent } from './help-support/help-support.component';

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    
    children: [
      {
        path: 'Dashboard',
        component: DashboardComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'my-profile',
        component: ProfileComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'help-support',
        component: HelpSupportComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'warehouse-manager',
        loadChildren: () => import('../warehouse-manager/warehouse-manager.module').then(mod => mod.WarehouseManagerModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'product-management',
        loadChildren: () => import('../product-management/product-management.module').then(mod => mod.ProductManagementModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Role',
        loadChildren: () => import('../role-m/role-m.module').then(mod => mod.RoleMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'User',
        loadChildren: () => import('../user-m/user-m.module').then(mod => mod.UserMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Operation',
        loadChildren: () => import('../operation-m/operation-m.module').then(mod => mod.OperationMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Clients',
        loadChildren: () => import('../client-m/client-m.module').then(mod => mod.ClientMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Farmers',
        loadChildren: () => import('../data-collection-m/data-collection-m.module').then(mod => mod.DataCollectionMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'DataCollectors',
        loadChildren: () => import('../data-collector-m/data-collector-m.module').then(mod => mod.DataCollectorMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Dropdown',
        loadChildren: () => import('../dropdown-m/dropdown-m.module').then(mod => mod.DropdownMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Field',
        loadChildren: () => import('../field-m/field-m.module').then(mod => mod.FieldMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Projects',
        loadChildren: () => import('../project-m/project-m.module').then(mod => mod.ProjectMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'State',
        loadChildren: () => import('../state-m/state-m.module').then(mod => mod.StateMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'District',
        loadChildren: () => import('../district-m/district-m.module').then(mod => mod.DistrictMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Block',
        loadChildren: () => import('../block-m/block-m.module').then(mod => mod.BlockMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Village',
        loadChildren: () => import('../village-m/village-m.module').then(mod => mod.VillageMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Crop',
        loadChildren: () => import('../crop-m/crop-m.module').then(mod => mod.CropMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'CropType',
        loadChildren: () => import('../croptype-m/croptype-m.module').then(mod => mod.CropTypeMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Intervention',
        loadChildren: () => import('../intervention-m/intervention-m.module').then(mod => mod.InterventionMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'qa',
        loadChildren: () => import('../qa-m/qa-m.module').then(mod => mod.QaMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Reports',
        loadChildren: () => import('../report-m/report-m.module').then(mod => mod.ReportMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Notifications',
        loadChildren: () => import('../notification-m/notification-m.module').then(mod => mod.NotificationMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Practice',
        loadChildren: () => import('../model-m/model-m.module').then(mod => mod.ModelMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'Seeds',
        loadChildren: () => import('../seeds-m/seeds-m.module').then(mod => mod.SeedsMModule),
        canActivate: [AuthGuard],
      },
      {
        path : 'Machinetype',
        loadChildren: () => import('../machinetype-m/machinetype-m.module').then(mod => mod.MachinetypeModule),
        canActivate: [AuthGuard],
      },
      {
        path : 'Machinebrand',
        loadChildren: () => import('../machine-brand-m/machine-brand-m.module').then(mod => mod.MachineBrandMModule),
        canActivate: [AuthGuard],
      },
      {
        path : 'Fertilizer',
        loadChildren: () => import('../fertilizer-m/fertilizer-m.module').then(mod => mod.FertilizerMModule),
        canActivate: [AuthGuard],
      },
      {
        path : 'SeedTreatment',
        loadChildren: () => import('../seedtreatment-m/seedtreatment-m.module').then(mod => mod.SeedtreatmentMModule),
        canActivate: [AuthGuard],
      },
      {
        path : 'SeedTreatmentnames',
        loadChildren: () => import('../seedtreatment-name-m/seedtreatment-name-m.module').then(mod => mod.SeedtreatmentNameMModule),
        canActivate: [AuthGuard],
      },
      {
        path : 'Chemicalname',
       loadChildren: () => import('../checmicalname-m/checmicalname-m.module').then(mod => mod.ChecmicalnameMModule),
        canActivate: [AuthGuard],
      },
     
      {
        path : 'dctransfer',
       loadChildren: () => import('../data-collector-transfer-m/data-collector-transfer-m.module').then(mod => mod.DataCollectorTransferMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'FarmerVerification',
        loadChildren: () => import('../farmer-verification-m/farmer-verification-m.module').then(mod => mod.FarmerVerificationMModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'VerificationOfficers',
        loadChildren: () => import('../verification-officer-m/verification-officer-m.module').then(mod => mod.VerificationOfficerMModule),
        canActivate: [AuthGuard],
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  providers: [AuthGuard],
})
export class LayoutRoutingModule {}
