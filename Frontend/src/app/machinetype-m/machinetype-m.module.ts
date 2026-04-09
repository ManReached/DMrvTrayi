import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MachineTypeRoutingModule } from './machinetype-m-routing.module';
import { MachineTypeComponent } from './machinetype/machinetype.component';
// import { ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    MachineTypeComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    MachineTypeRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule,
    // ReactiveFormsModule, // ✅ Required for [formGroup]
  ]
})
export class MachinetypeModule { }
