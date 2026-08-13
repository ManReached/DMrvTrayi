import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbAccordionModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { AddRoleComponent } from './component/add-role/add-role.component';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AddClientComponent } from './component/add-client/add-client.component';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { ViewEditFarmerComponent } from './component/viewedit-farmer/viewedit-farmer.component';
import { AddCategoryComponent } from './component/add-category/add-category.component';
import { AddFieldComponent } from './component/add-field/add-field.component';
import { AddDataCollectorComponent } from './component/add-data-collector/add-data-collector.component';
import { AddStateComponent } from './component/add-state/add-state.component';
import { AddDistrictComponent } from './component/add-district/add-district.component';
import { AddBlockComponent } from './component/add-block/add-block.component';
import { AddCropTypeComponent } from './component/add-croptype/add-croptype.component';
import { AddCropComponent } from './component/add-crop/add-crop.component';
import { AddUserComponent } from './component/add-user/add-user.component';
import { AddPlotComponent } from './component/add-plot/add-plot.component';
import { VerifyEmailPhoneComponent } from './component/verify-email-phone/verify-email-phone.component';
import { EditFieldComponent } from './component/edit-field/edit-field.component';
import {MatRadioModule} from '@angular/material/radio';
import { AddPlotDetailComponent } from './component/add-plot-detail/add-plot-detail.component';
import { CropDetailBaselineComponent } from './component/crop-detail-baseline/crop-detail-baseline.component';
import { CropDetailDynamicComponent } from './component/crop-detail-dynamic/crop-detail-dynamic.component';
import { AddDropdownComponent } from './component/add-dropdown/add-dropdown.component';
import { NgSelectModule, NgOption } from '@ng-select/ng-select';
import { AddProjectComponent } from './component/add-project/add-project.component';
import { AddIntervention1Component } from './component/add-intervention-1/add-intervention-1.component';
import { AddModelComponent } from './component/add-model/add-model.component';
import { AddSeedComponent } from './component/add-seed/add-seed.component';
import { AddNotificationComponent } from './component/add-notification/add-notification.component';
import { AddIntervention2Component } from './component/add-intervention-2/add-intervention-2.component';
import { AddInterventionComponent } from './component/add-intervention/add-intervention.component';
import { AddFaqComponent } from './component/add-faq/add-faq.component';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AddVillageComponent } from './component/add-village/add-village.component';
import { SoilInformationComponent } from './component/soil-information/soil-information.component';
import { PoPListComponent } from './component/pop-list/pop-list.component';
import { CsvService } from '../services/helper/CsvService';
import { TrimInputDirective } from './trim-input.directive';
import { AddMachineTypeComponent } from './component/add-machine/add-machine.component';
import { AddMachineBrandComponent } from './component/add-machinebrand/add-machinebrand.component';
import { AddFertilizerComponent } from './component/add-fertilizer/add-fertilizer.component';
import { AddSeedTreatmentComponent } from './component/add-seedtreatment/add-seedtreatment.component';
import { AddSeedTreatmentNameComponent } from './component/add-seedname/add-seedname.component';
import { AddChemicalNameComponent } from './component/add-chemicalname/add-chemicalname.component';
import { AddDataCollectorTransferComponent } from './component/add-data-collector-transfer/add-data-collector-transfer.component';
import { CollectorSelectionCardComponent } from './component/add-data-collector-transfer/components/collector-selection-card/collector-selection-card.component';
import { ContactInformationCardComponent } from './component/add-data-collector-transfer/components/contact-information-card/contact-information-card.component';
import { FarmerSelectionCardComponent } from './component/add-data-collector-transfer/components/farmer-selection-card/farmer-selection-card.component';
import { FilterPanelComponent } from './component/add-data-collector-transfer/components/filter-panel/filter-panel.component';
import { FarmerTableComponent } from './component/add-data-collector-transfer/components/farmer-table/farmer-table.component';
import { TransferStatusCardComponent } from './component/add-data-collector-transfer/components/transfer-status-card/transfer-status-card.component';
import { FilterToolbarComponent } from './component/filter-system/filter-toolbar/filter-toolbar.component';
import { AdvancedFilterPanelComponent } from './component/filter-system/advanced-filter-panel/advanced-filter-panel.component';
import { FilterChipsComponent } from './component/filter-system/filter-chips/filter-chips.component';
import { ExportMenuComponent } from './component/filter-system/export-menu/export-menu.component';
import { ExportNotificationComponent } from './component/export-notification/export-notification.component';
import { AddVerificationOfficerComponent } from './component/add-verification-officer/add-verification-officer.component';
import { ViewVerificationOfficerComponent } from './component/view-verification-officer/view-verification-officer.component';
import { ImageViewerComponent } from './component/image-viewer/image-viewer.component';
import { FieldVerificationStatusComponent } from './component/field-verification-status/field-verification-status.component';
import { VerificationDropdownComponent } from './component/verification-dropdown/verification-dropdown.component';
import { TablePaginationComponent } from './component/table-pagination/table-pagination.component';
import { RowsPerPageSelectorComponent } from './component/rows-per-page-selector/rows-per-page-selector.component';
import { ResourceProgressRingComponent } from './components/resource-progress-ring/resource-progress-ring.component';
import { ContinueVerificationBannerComponent } from './components/continue-verification-banner/continue-verification-banner.component';

@NgModule({
  declarations: [
    TrimInputDirective,
    AddRoleComponent,
    AddFertilizerComponent,
    AddDropdownComponent,
    AddClientComponent,
    AddProjectComponent,
    AddDataCollectorComponent,
    AddDataCollectorTransferComponent,
    CollectorSelectionCardComponent,
    ContactInformationCardComponent,
    FarmerSelectionCardComponent,
    FilterPanelComponent,
    FarmerTableComponent,
    TransferStatusCardComponent,
    AddCategoryComponent,
    AddStateComponent,
    AddMachineBrandComponent,
    AddDistrictComponent,
    AddCropTypeComponent,
    AddCropComponent,
    AddModelComponent,
    AddFieldComponent,
    EditFieldComponent,
    AddSeedTreatmentComponent,
    AddBlockComponent,
    AddMachineTypeComponent,
    AddVillageComponent,
    ViewEditFarmerComponent,
    AddUserComponent,
    AddIntervention1Component,
    AddIntervention2Component,
    AddPlotComponent,
    AddSeedComponent,
    AddNotificationComponent,
    AddPlotDetailComponent,
    CropDetailBaselineComponent,
    CropDetailDynamicComponent,
    SoilInformationComponent,
    VerifyEmailPhoneComponent,
    AddInterventionComponent,
    AddFaqComponent,
    PoPListComponent,
    AddChemicalNameComponent,
    AddSeedTreatmentNameComponent,
    FilterToolbarComponent,
    AdvancedFilterPanelComponent,
    FilterChipsComponent,
    ExportMenuComponent,
    ExportNotificationComponent,
    AddVerificationOfficerComponent,
    ViewVerificationOfficerComponent,
    ImageViewerComponent,
    FieldVerificationStatusComponent,
    VerificationDropdownComponent,
    TablePaginationComponent,
    RowsPerPageSelectorComponent,
    ResourceProgressRingComponent,
    ContinueVerificationBannerComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    NgbModule,
    NgbAccordionModule,
    ReactiveFormsModule,
    NgMultiSelectDropDownModule,
    MatSlideToggleModule,
    MatCheckboxModule,
    CarouselModule,
    MatRadioModule,
    NgSelectModule,
    MatSelectModule,
    MatFormFieldModule
  ],
  exports: [
    FormsModule,
    NgbModule,
    NgbAccordionModule,
    ReactiveFormsModule,
    FilterToolbarComponent,
    AdvancedFilterPanelComponent,
    FilterChipsComponent,
    ExportMenuComponent,
    ExportNotificationComponent,
    ImageViewerComponent,
    FieldVerificationStatusComponent,
    VerificationDropdownComponent,
    TablePaginationComponent,
    RowsPerPageSelectorComponent,
    ResourceProgressRingComponent,
    ContinueVerificationBannerComponent
  ],
  providers: [DatePipe,CsvService]
})
export class SharedModule { }
