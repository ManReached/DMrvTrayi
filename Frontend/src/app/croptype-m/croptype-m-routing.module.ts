import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CropTypeComponent } from './croptype/croptype.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: CropTypeComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CropTypeMRoutingModule { }
