import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../auth.guard';
import { SeedTreatmentNamesComponent } from './seedtreatmentnames/seedtreatmentnames.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: SeedTreatmentNamesComponent,
        canActivate: [AuthGuard]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SeedtreatmentnamesMRoutingModule { }
