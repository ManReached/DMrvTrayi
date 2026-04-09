import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RoleMRoutingModule } from './role-m-routing.module';
import { RoleComponent } from './role/role.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';


@NgModule({
  declarations: [
    RoleComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    RoleMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule
  ]
})
export class RoleMModule { }
