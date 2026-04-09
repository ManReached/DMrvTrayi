import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { DataCollectorTransferComponent } from './data-collector-transfer-m/data-collector-transfer.component';
import { DataCollectorTransferMRoutingModule } from './data-collector-transfer-m-routing.module';


@NgModule({
  declarations: [
    DataCollectorTransferComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    DataCollectorTransferMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule
  ]
})
export class DataCollectorTransferMModule { }
