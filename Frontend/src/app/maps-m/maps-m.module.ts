import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MapsMRoutingModule } from './maps-m-routing.module';
import { MapsComponent } from './maps/maps.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { GoogleMapsModule } from '@angular/google-maps';
// import { AgmCoreModule } from '@agm/core';

@NgModule({
  declarations: [
    MapsComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    MapsMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule,
    GoogleMapsModule,
    // AgmCoreModule.forRoot({
    //   apiKey: 'AIzaSyA6x1X4S9T4avAdRvqgE6j4hqa1X09AeKo'
    // }),
  ]
})
export class MapsMModule { }
