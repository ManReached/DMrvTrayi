import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataCollectorMRoutingModule } from './data-collector-m-routing.module';
import { DataCollectorComponent } from './data-collector/data-collector.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';


@NgModule({
  declarations: [
    DataCollectorComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    DataCollectorMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule
  ]
})
export class DataCollectorMModule { }
