import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DropdownMRoutingModule } from './dropdown-m-routing.module';
import { DropdownComponent } from './dropdown/dropdown.component';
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
    DropdownComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    DropdownMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule,
    CarouselModule
  ]
})
export class DropdownMModule { }
