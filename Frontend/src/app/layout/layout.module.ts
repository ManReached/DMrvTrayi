import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LayoutRoutingModule } from './layout-routing.module';
import { SidebarComponent } from './sidebar/sidebar.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { LayoutComponent } from './layout.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { GoogleMapsModule } from "@angular/google-maps";
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';


import { KmlMapCleanComponent } from './kml-map-clean/kml-map-clean.component';
import { ProfileComponent } from './profile/profile.component';
import { HelpSupportComponent } from './help-support/help-support.component';

@NgModule({
  declarations: [
    SidebarComponent,
    DashboardComponent,
    LayoutComponent,
    KmlMapCleanComponent,
    ProfileComponent,
    HelpSupportComponent
  ],
  imports: [
    CommonModule,
    LayoutRoutingModule,
    FormsModule,
    NgbModule,
    ReactiveFormsModule,
    MatTabsModule,
    GoogleMapsModule,
    NgSelectModule
  ],
  providers: [],
})
export class LayoutModule {}
