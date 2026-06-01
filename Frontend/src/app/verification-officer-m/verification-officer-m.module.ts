import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VerificationOfficerMRoutingModule } from './verification-officer-m-routing.module';
import { VerificationOfficerComponent } from './verification-officer/verification-officer.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';

@NgModule({
  declarations: [
    VerificationOfficerComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    VerificationOfficerMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule
  ]
})
export class VerificationOfficerMModule { }
