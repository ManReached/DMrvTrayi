import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VerificationOfficerComponent } from './verification-officer/verification-officer.component';
import { AuthGuard } from '../auth.guard';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: VerificationOfficerComponent,
        canActivate: [AuthGuard]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VerificationOfficerMRoutingModule { }
