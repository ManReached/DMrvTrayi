import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../auth.guard';
import { ChecmicalnameComponent } from './checmicalname/checmicalname.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: ChecmicalnameComponent,
        canActivate: [AuthGuard]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ChemicalRoutingModule { }
