import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DataCollectorComponent } from './data-collector/data-collector.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: DataCollectorComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataCollectorMRoutingModule { }
