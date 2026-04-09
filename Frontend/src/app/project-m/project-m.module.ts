import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectMRoutingModule } from './project-m-routing.module';
import { ProjectComponent } from './project/project.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';


@NgModule({
  declarations: [
    ProjectComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ProjectMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule
  ]
})
export class ProjectMModule { }
