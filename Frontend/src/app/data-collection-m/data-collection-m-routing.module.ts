import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DataCollectionComponent } from './data-collection/data-collection.component';
import { ViewEditFarmerComponent } from '../shared/component/viewedit-farmer/viewedit-farmer.component';
import { AddFarmerComponent } from '../shared/component/add-farmer/add-farmer.component';
import { AddPlotDetailComponent } from '../shared/component/add-plot-detail/add-plot-detail.component';
import { CropDetailBaselineComponent } from '../shared/component/crop-detail-baseline/crop-detail-baseline.component';
import { CropDetailDynamicComponent } from '../shared/component/crop-detail-dynamic/crop-detail-dynamic.component';
import { AddPlotNewComponent } from '../shared/component/add-plot-new/add-plot-new.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: DataCollectionComponent
      },
      {
        path: 'add-farmer',
        component: AddFarmerComponent
      },
      {
        path: 'viewedit-farmer',
        component: ViewEditFarmerComponent
      },
      {
        path: 'add-plot-detail/:id',
        component: AddPlotDetailComponent
      },
      {
        path: 'add-plot-new/:id',
        component: AddPlotNewComponent
      },
      {
        path: 'crop-detail-baseline/:id',
        component: CropDetailBaselineComponent
      },
      {
        path: 'crop-detail-dynamic/:id',
        component: CropDetailDynamicComponent
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataCollectionMRoutingModule { }
