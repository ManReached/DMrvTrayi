import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../auth.guard';
import { SeedtreatmentComponent } from './seedtreatment/seedtreatment.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: SeedtreatmentComponent,
        canActivate: [AuthGuard]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SeedtreatmentMRoutingModule { }
