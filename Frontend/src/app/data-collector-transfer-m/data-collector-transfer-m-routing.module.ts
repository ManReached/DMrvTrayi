import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../auth.guard';
import { DataCollectorTransferComponent } from './data-collector-transfer-m/data-collector-transfer.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: DataCollectorTransferComponent,
        canActivate: [AuthGuard]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataCollectorTransferMRoutingModule { }
