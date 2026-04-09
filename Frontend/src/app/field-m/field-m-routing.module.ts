import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FieldComponent } from './field/field.component';
import { EditFieldComponent } from '../shared/component/edit-field/edit-field.component';
import { AddFieldComponent } from '../shared/component/add-field/add-field.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: FieldComponent
      },
      {
        path: 'edit-field',
        component: EditFieldComponent
      },
      {
        path: 'add-field',
        component: AddFieldComponent
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FieldMRoutingModule { }
