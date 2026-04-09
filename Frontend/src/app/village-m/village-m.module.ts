import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VillageMRoutingModule } from './village-m-routing.module';
import { VillageComponent } from './village/village.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { DownloadExcelModalComponent } from './village/download-excel-modal.component';


@NgModule({
  declarations: [
    VillageComponent,
    DownloadExcelModalComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    VillageMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule
  ]
})
export class VillageMModule { }
