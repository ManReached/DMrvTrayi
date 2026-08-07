import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataCollectionMRoutingModule } from './data-collection-m-routing.module';
import { DataCollectionComponent } from './data-collection/data-collection.component';
import { FarmerDetailsComponent } from './farmer-details/farmer-details.component';
import { PlotDetailsComponent } from './plot-details/plot-details.component';
import { PlotBoundaryMapComponent } from './plot-details/plot-boundary-map/plot-boundary-map.component';
import { PlotBoundaryPreviewComponent } from './farmer-details/plot-boundary-preview/plot-boundary-preview.component';
import { FarmerPlotOverviewMapComponent } from './farmer-details/farmer-plot-overview-map/farmer-plot-overview-map.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatSortModule } from '@angular/material/sort';

// New Refactored Components
import { CommentsModalComponent } from './farmer-details/shared/comments-modal/comments-modal.component';
import { HistoryModalComponent } from './farmer-details/shared/history-modal/history-modal.component';
import { VerificationStatusComponent } from './farmer-details/shared/verification-status/verification-status.component';
import { FieldCardComponent } from './farmer-details/shared/field-card/field-card.component';
import { AuditHistoryDashboardComponent } from './farmer-details/shared/audit-log-modal/audit-log-modal.component';
import { BaselinePopsContainerComponent } from './farmer-details/features/baseline-pops/baseline-pops-container.component';
import { BoundaryComparisonComponent } from './farmer-details/shared/boundary-comparison/boundary-comparison.component';
import { OverallVerificationStatusComponent } from './farmer-details/shared/overall-verification-status/overall-verification-status.component';
import { VerificationFieldFiltersComponent } from './farmer-details/shared/verification-field-filters/verification-field-filters.component';
import { VerificationFilterSectionDirective } from './farmer-details/shared/verification-field-filters/verification-filter-section.directive';
import { BulkPendingActionComponent } from './farmer-details/shared/bulk-pending-action/bulk-pending-action.component';
import { BulkPendingConfirmationModalComponent } from './farmer-details/shared/bulk-pending-confirmation-modal/bulk-pending-confirmation-modal.component';

@NgModule({
  declarations: [
    DataCollectionComponent,
    FarmerDetailsComponent,
    PlotDetailsComponent,
    PlotBoundaryMapComponent,
    PlotBoundaryPreviewComponent,
    FarmerPlotOverviewMapComponent,
    CommentsModalComponent,
    HistoryModalComponent,
    VerificationStatusComponent,
    FieldCardComponent,
    AuditHistoryDashboardComponent,
    BaselinePopsContainerComponent,
    BoundaryComparisonComponent,
    OverallVerificationStatusComponent,
    VerificationFieldFiltersComponent,
    VerificationFilterSectionDirective,
    BulkPendingActionComponent,
    BulkPendingConfirmationModalComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    DataCollectionMRoutingModule,
    MatTableModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatPaginatorModule,
    MatTabsModule,
    MatCardModule,
    MatSortModule
  ]
})
export class DataCollectionMModule { }

