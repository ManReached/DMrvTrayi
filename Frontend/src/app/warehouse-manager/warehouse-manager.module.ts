import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { WarehouseManagerProfileComponent } from './warehouse-manager-profile/warehouse-manager-profile.component';
import { AuthGuard } from '../auth.guard';

const routes: Routes = [
  {
    path: 'profile',
    component: WarehouseManagerProfileComponent,
    canActivate: [AuthGuard]
  }
];

@NgModule({
  declarations: [
    WarehouseManagerProfileComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes)
  ],
  exports: [
    WarehouseManagerProfileComponent
  ]
})
export class WarehouseManagerModule { }
