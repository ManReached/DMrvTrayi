import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { SeedtreatmentnamesMRoutingModule } from './seedtreatmentnames-m-routing.module';
import { SeedTreatmentNamesComponent } from './seedtreatmentnames/seedtreatmentnames.component';


@NgModule({
  declarations: [
    SeedTreatmentNamesComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    SeedtreatmentnamesMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule,
    CarouselModule
  ]
})
export class SeedtreatmentNameMModule { }
