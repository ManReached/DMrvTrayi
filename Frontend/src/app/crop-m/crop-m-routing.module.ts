import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CropComponent } from './crop/crop.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: CropComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CropMRoutingModule { }
