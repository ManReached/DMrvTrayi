import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { LayoutComponent } from './layout.component';

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent,
      },
      {
        path: 'role',
        loadChildren: () => import('../role-m/role-m.module').then(mod => mod.RoleMModule)
      },
      {
        path: 'user',
        loadChildren: () => import('../user-m/user-m.module').then(mod => mod.UserMModule)
      },
      {
        path: 'operation',
        loadChildren: () => import('../operation-m/operation-m.module').then(mod => mod.OperationMModule)
      },
      {
        path: 'client',
        loadChildren: () => import('../client-m/client-m.module').then(mod => mod.ClientMModule)
      },
      {
        path: 'data-collection',
        loadChildren: () => import('../data-collection-m/data-collection-m.module').then(mod => mod.DataCollectionMModule)
      },
      {
        path: 'data-collector',
        loadChildren: () => import('../data-collector-m/data-collector-m.module').then(mod => mod.DataCollectorMModule)
      },
      {
        path: 'dropdown',
        loadChildren: () => import('../dropdown-m/dropdown-m.module').then(mod => mod.DropdownMModule)
      },
      {
        path: 'field',
        loadChildren: () => import('../field-m/field-m.module').then(mod => mod.FieldMModule)
      },
      {
        path: 'project',
        loadChildren: () => import('../project-m/project-m.module').then(mod => mod.ProjectMModule)
      },
      {
        path: 'state',
        loadChildren: () => import('../state-m/state-m.module').then(mod => mod.StateMModule)
      },
      {
        path: 'district',
        loadChildren: () => import('../district-m/district-m.module').then(mod => mod.DistrictMModule)
      },
      {
        path: 'block',
        loadChildren: () => import('../block-m/block-m.module').then(mod => mod.BlockMModule)
      },
      {
        path: 'village',
        loadChildren: () => import('../village-m/village-m.module').then(mod => mod.VillageMModule)
      },
      {
        path: 'crop',
        loadChildren: () => import('../crop-m/crop-m.module').then(mod => mod.CropMModule)
      },
      {
        path: 'croptype',
        loadChildren: () => import('../croptype-m/croptype-m.module').then(mod => mod.CropTypeMModule)
      },
      {
        path: 'intervention',
        loadChildren: () => import('../intervention-m/intervention-m.module').then(mod => mod.InterventionMModule)
      },
      {
        path: 'qa',
        loadChildren: () => import('../qa-m/qa-m.module').then(mod => mod.QaMModule)
      },
      {
        path: 'report',
        loadChildren: () => import('../report-m/report-m.module').then(mod => mod.ReportMModule)
      },
      {
        path: 'notification',
        loadChildren: () => import('../notification-m/notification-m.module').then(mod => mod.NotificationMModule)
      },
      {
        path: 'model',
        loadChildren: () => import('../model-m/model-m.module').then(mod => mod.ModelMModule)
      },
      {
        path: 'seeds',
        loadChildren: () => import('../seeds-m/seeds-m.module').then(mod => mod.SeedsMModule)
      },
      {
        path: 'notification',
        loadChildren: () => import('../notification-m/notification-m.module').then(mod => mod.NotificationMModule)
      },
      {
        path: 'maps',
        loadChildren: () => import('../maps-m/maps-m.module').then(mod => mod.MapsMModule)
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LayoutRoutingModule {}
