import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../auth.guard';
import { MachineTypeComponent } from './machinetype/machinetype.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: MachineTypeComponent,
        canActivate: [AuthGuard]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MachineTypeRoutingModule { }
