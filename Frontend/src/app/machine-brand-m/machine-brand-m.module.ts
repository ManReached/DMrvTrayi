import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MachineBrandComponent } from './machinebrand/machinebrand.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { MachineBrandMRoutingModule } from './machine-brand-m-routing.module';


@NgModule({
  declarations: [
    MachineBrandComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    MachineBrandMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule,
    CarouselModule
  ]
})
export class MachineBrandMModule { }
