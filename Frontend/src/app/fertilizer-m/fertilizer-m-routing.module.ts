import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../auth.guard';
import { FertilizerComponent } from './fertilizer/fertilizer.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: FertilizerComponent,
        canActivate: [AuthGuard]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FertilizerMRoutingModule { }
