import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SeedsComponent } from './seeds/seeds.component';
import { AuthGuard } from '../auth.guard';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: SeedsComponent,
        canActivate: [AuthGuard]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SeedsMRoutingModule { }
