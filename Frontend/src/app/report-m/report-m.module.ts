import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportMRoutingModule } from './report-m-routing.module';
import { ReportComponent } from './report/report.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';


@NgModule({
  declarations: [
    ReportComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReportMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule,
    NgSelectModule,
    NgxPaginationModule
  ]
})
export class ReportMModule { }
