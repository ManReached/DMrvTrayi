import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FieldMRoutingModule } from './field-m-routing.module';
import { FieldComponent } from './field/field.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { CarouselModule } from 'ngx-owl-carousel-o';


@NgModule({
  declarations: [
    FieldComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    FieldMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule,
    CarouselModule
  ]
})
export class FieldMModule { }
