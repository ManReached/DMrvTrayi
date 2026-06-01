import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataCollectionMRoutingModule } from './data-collection-m-routing.module';
import { DataCollectionComponent } from './data-collection/data-collection.component';
import { FarmerDetailsComponent } from './farmer-details/farmer-details.component';
import { PlotDetailsComponent } from './plot-details/plot-details.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatSortModule } from '@angular/material/sort';


@NgModule({
  declarations: [
    DataCollectionComponent,
    FarmerDetailsComponent,
    PlotDetailsComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    DataCollectionMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule,
    MatSortModule
  ]
})
export class DataCollectionMModule { }
