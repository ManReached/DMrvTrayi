import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { QaComponent } from './qa/qa.component';
import { AddFaqComponent } from '../shared/component/add-faq/add-faq.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: QaComponent
      },
      {
        path: 'add-faq',
        component: AddFaqComponent
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class QaMRoutingModule { }
