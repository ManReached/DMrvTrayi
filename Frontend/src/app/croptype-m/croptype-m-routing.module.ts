import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CropTypeComponent } from './croptype/croptype.component';
import { AuthGuard } from '../auth.guard';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: CropTypeComponent,
        canActivate: [AuthGuard]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CropTypeMRoutingModule { }
