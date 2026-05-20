import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FarmerVerificationMRoutingModule } from './farmer-verification-m-routing.module';
import { FarmerVerificationComponent } from './farmer-verification/farmer-verification.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    FarmerVerificationComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    FarmerVerificationMRoutingModule,
    ReactiveFormsModule,
    FormsModule
  ]
})
export class FarmerVerificationMModule { }
