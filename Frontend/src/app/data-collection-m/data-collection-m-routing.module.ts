import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DataCollectionComponent } from './data-collection/data-collection.component';
import { ViewEditFarmerComponent } from '../shared/component/viewedit-farmer/viewedit-farmer.component';
import { AddFarmerComponent } from '../shared/component/add-farmer/add-farmer.component';
import { AddPlotDetailComponent } from '../shared/component/add-plot-detail/add-plot-detail.component';
import { CropDetailBaselineComponent } from '../shared/component/crop-detail-baseline/crop-detail-baseline.component';
import { CropDetailDynamicComponent } from '../shared/component/crop-detail-dynamic/crop-detail-dynamic.component';
import { AddPlotNewComponent } from '../shared/component/add-plot-new/add-plot-new.component';
import { SoilInformationComponent } from '../shared/component/soil-information/soil-information.component';
import { PoPListComponent } from '../shared/component/pop-list/pop-list.component';
import { AuthGuard } from '../auth.guard';
import { FarmerDetailsComponent } from './farmer-details/farmer-details.component';
import { PlotDetailsComponent } from './plot-details/plot-details.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: DataCollectionComponent,
        // canActivate: [AuthGuard]
      },
      {
        path: 'farmer-details',
        component: FarmerDetailsComponent,
        // canActivate: [AuthGuard]
      },
      {
        path: 'plot-details',
        component: PlotDetailsComponent,
        // canActivate: [AuthGuard]
      },
      {
        path: 'add-farmer',
        component: AddFarmerComponent,
        // canActivate: [AuthGuard]
      },
      {
        path: 'viewedit-farmer',
        component: ViewEditFarmerComponent,
        // canActivate: [AuthGuard]
      },
      {
        path: 'add-plot-detail/:id',
        component: AddPlotDetailComponent,
        // canActivate: [AuthGuard]
      },
      {
        path: 'add-plot-new/:id',
        component: AddPlotNewComponent,
        // canActivate: [AuthGuard]
      },
      {
        path: 'pop-list',
        component: PoPListComponent,
        // canActivate: [AuthGuard]
      },
      {
        path: 'crop-detail-baseline/:id',
        component: CropDetailBaselineComponent,
        // canActivate: [AuthGuard]
      },
      {
        path: 'crop-detail-dynamic/:id',
        component: CropDetailDynamicComponent,
        // canActivate: [AuthGuard]
      },
      {
        path: 'soil-information/:id',
        component: SoilInformationComponent,
        // canActivate: [AuthGuard]
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataCollectionMRoutingModule { }
