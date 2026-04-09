import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LayoutRoutingModule } from './layout-routing.module';
import { SidebarComponent } from './sidebar/sidebar.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { LayoutComponent } from './layout.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
// import { AgmCoreModule } from '@agm/core';
import { GoogleMapsModule } from "@angular/google-maps";


@NgModule({
  declarations: [
    SidebarComponent,
    DashboardComponent,
    LayoutComponent
  ],
  imports: [
    CommonModule,
    LayoutRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    MatTabsModule,
    GoogleMapsModule
    // AgmCoreModule.forRoot({
      // apiKey: 'AIzaSyDC9TvQPnLNFftSC9MVb2voI7NH9_3YLPI',
      // apiKey: 'AIzaSyA6x1X4S9T4avAdRvqgE6j4hqa1X09AeKo'
    // })
  ],
  providers: [],
})
export class LayoutModule {}
