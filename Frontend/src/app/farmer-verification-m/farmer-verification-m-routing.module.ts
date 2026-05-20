import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FarmerVerificationComponent } from './farmer-verification/farmer-verification.component';

const routes: Routes = [
  { path: '', component: FarmerVerificationComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FarmerVerificationMRoutingModule { }
