import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DistrictComponent } from './district/district.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: DistrictComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DistrictMRoutingModule { }
