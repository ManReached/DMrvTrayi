import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QaMRoutingModule } from './qa-m-routing.module';
import { QaComponent } from './qa/qa.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';


@NgModule({
  declarations: [
    QaComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    QaMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule
  ]
})
export class QaMModule { }
