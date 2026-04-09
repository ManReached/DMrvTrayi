import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VillageComponent } from './village/village.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: VillageComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VillageMRoutingModule { }
