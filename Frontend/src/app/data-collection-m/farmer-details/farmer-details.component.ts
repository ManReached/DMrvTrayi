import { Component, OnInit, OnDestroy, HostListener, ViewChild, TemplateRef, ViewEncapsulation, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { ImageViewerService } from 'src/app/shared/services/image-viewer.service';
import { Subscription } from 'rxjs';
import { FarmerDetailsService } from './services/farmer-details.service';
import { VerificationService } from './services/verification.service';
import { HistoryService } from './services/history.service';

// ─── POP Constants ────────────────────────────────────────────────────────────

export const POP_LABEL_MAP: Record<string, string> = {
  farmOperations:             'Farm Operations',
  seedDetails:                'Seed Details',
  transplanting:              'Transplanting',
  sowing:                     'Sowing',
  irrigation:                 'Irrigation',
  waterManagement:            'Water Management',
  fertilizerApplications:     'Fertiliser Applications',
  weeding:                    'Weeding',
  pesticides:                 'Pesticides',
  cropProtection:             'Crop Protection',
  cropAttributes:             'Crop Attributes',
  harvesting:                 'Harvesting',
  threshing:                  'Threshing',
  organicInputs:              'Organic Inputs',
  fossilFuels:                'Fossil Fuels',
  cleanRiseApplications:      'Clean Rice Applications',
  postHarvest:                'Post Harvest',
  nitrogenFertilizers:        'Nitrogen Fertilisers',
  drying:                     'Drying',
  storage:                    'Storage',
  amendments:                 'Amendments',
  irrigationFieldObservation: 'Irrigation Field Observation',
};

export const POP_ICON_MAP: Record<string, string> = {
  farmOperations:             'fa-tractor',
  seedDetails:                'fa-circle-o',
  transplanting:              'fa-exchange',
  sowing:                     'fa-dot-circle-o',
  irrigation:                 'fa-tint',
  waterManagement:            'fa-tint',
  fertilizerApplications:     'fa-flask',
  weeding:                    'fa-scissors',
  pesticides:                 'fa-bug',
  cropProtection:             'fa-shield',
  cropAttributes:             'fa-leaf',
  harvesting:                 'fa-cut',
  threshing:                  'fa-cogs',
  organicInputs:              'fa-recycle',
  fossilFuels:                'fa-fire',
  cleanRiseApplications:      'fa-star-o',
  postHarvest:                'fa-archive',
  nitrogenFertilizers:        'fa-flask',
  drying:                     'fa-sun-o',
  storage:                    'fa-database',
  amendments:                 'fa-plus-circle',
  irrigationFieldObservation: 'fa-eye',
};

// ─── Baseline POP Constants ───────────────────────────────────────────────────

export const BASELINE_POP_LABEL_MAP: Record<string, string> = {
  landPreparationBaseline:   'Land Preparation',
  irrigationBaseline:        'Irrigation',
  fertilizerDetailsBaseline: 'Fertilizer Details',
  organicAmendmentsBaseline: 'Organic Amendments',
  soilAmendmentsBaseline:    'Soil Amendments',
  fossilFuelsBaseline:       'Fossil Fuels',
  harvestBaseline:           'Harvest',
  postHarvestBaseline:       'Post Harvest',
};

export const BASELINE_POP_ICON_MAP: Record<string, string> = {
  landPreparationBaseline:   'fa-tractor',
  irrigationBaseline:        'fa-tint',
  fertilizerDetailsBaseline: 'fa-flask',
  organicAmendmentsBaseline: 'fa-recycle',
  soilAmendmentsBaseline:    'fa-leaf',
  fossilFuelsBaseline:       'fa-fire',
  harvestBaseline:           'fa-cut',
  postHarvestBaseline:       'fa-archive',
};

/** Fields that should NOT be rendered as user-facing field cards */
const EXCLUDED_POP_FIELDS = new Set([
  '_id', '__v', 'id', 'seasonId', 'plotId', 'farmerId',
  'addedById', 'updatedById', 'addedByName', 'updatedByName',
  'createdAt', 'updatedAt', 'auditLogs', 'fieldVerification', 'status'
]);

// ─── Interfaces ───────────────────────────────────────────────────────────────

export type TabKey = 'farmers' | 'farm' | string;
export type PopType = 'seasonal' | 'baseline';

export interface FixedTab {
  key: 'farmers' | 'farm';
  label: string;
  icon: string;
}

export interface PopTab {
  key: string;        // popName e.g. 'farmOperations'
  label: string;      // display label e.g. 'Farm Operations'
  icon: string;       // fa icon class
  sno: number;        // ordering from intervention.pop[].sno
}

export type VerificationStatus =
  'PENDING' | 'UNVERIFIED' | 'VERIFIED' | 'EDIT_REQUESTED' | 'CLARIFICATION_REQUESTED' | 'IN_REVIEW';

// ─── Component ────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-farmer-details',
  templateUrl: './farmer-details.component.html',
  styleUrls: ['./farmer-details.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class FarmerDetailsComponent implements OnInit, OnDestroy {

  @ViewChild('auditAccordion') auditAccordion!: TemplateRef<any>;

  /* ─── Data ─────────────────────────────────── */
  farmer: any = null;
  plots: any[] = [];
  loading = true;
  plotsLoading = false;
  error = false;
  errorMessage = '';

  /* ─── Selected Plot (for plot-based POP selection) ──── */
  selectedPlot: any = null;

  @ViewChild('plotScrollContainer') plotScrollContainer!: ElementRef;
  isPlotSectionExpanded = true;
  showPlotLeftArrow = false;
  showPlotRightArrow = false;

  @ViewChild('navScrollContainer') navScrollContainer!: ElementRef;
  showLeftArrow = false;
  showRightArrow = false;
  navigationScrollPosition = 0;

  /* ─── Season / POPs ─────────────────────────── */
  dynamicSeasonId: string | null = null;
  seasonData: any = null;
  seasonLoading = false;
  seasonError = false;

  /* ─── Per-section loading flags (POP sections only) ─── */
  loadingSeasonal = false;
  loadingBaseline = false;

  /* ─── POP Type Toggle ─────────────────────────── */
  popType: PopType = 'seasonal';

  /* ─── Baseline Season ─────────────────────────── */
  baselineSeasonId: string | null = null;
  baselineSeasonData: any = null;
  baselineSeasonLoading = false;
  baselineSeasonError = false;
  baselineSeasonLoaded = false;

  /* ─── Baseline POP Tabs ─────────────────────────── */
  baselinePopTabs: PopTab[] = [];

  /* ─── Baseline POP Cache ─────────────────────────── */
  baselinePopDataCache  = new Map<string, any>();
  baselinePopLoadingMap = new Map<string, boolean>();
  baselinePopErrorMap   = new Map<string, boolean>();

  /* ─── Fixed Tabs ────────────────────────────── */
  fixedTabs: FixedTab[] = [
    { key: 'farmers', label: 'Farmers', icon: 'fa-user' },
    { key: 'farm',    label: 'Farm',    icon: 'fa-map'  },
  ];

  /* ─── Dynamic POP Tabs ──────────────────────── */
  popTabs: PopTab[] = [];

  /* ─── Lazy POP Data Store ───────────────────── */
  popDataCache   = new Map<string, any>();
  popLoadingMap  = new Map<string, boolean>();
  popErrorMap    = new Map<string, boolean>();
  activePopData: any = null;

  /* ─── Active Tab ────────────────────────────── */
  activeTab: TabKey = 'farmers';

  /* ─── 3-Dot Menu ─────────────────────────────── */
  openMenuField: string | null = null;

  /* ─── Comments modal ─────────────────────────── */
  commentModalOpen = false;
  commentModalAction = '';
  commentModalField = '';
  commentModalStatus = '';
  commentText = '';
  commentEntityId?: string;

  /* ─── History Modal ──────────────────────────── */
  historyModalOpen = false;
  historyField: string | null = null;
  historyFieldLabel = '';
  historyLogs: any[] = [];
  historyEntityId?: string;

  /* ─── Audit Search & Filters ─────────────────── */
  auditSearchQuery = '';
  auditQuickFilter = 'ALL';
  expandedFields: { [key: string]: boolean } = {};

  quickFilters = [
    { key: 'ALL',           label: 'All' },
    { key: 'STATUS',        label: 'Status Changes' },
    { key: 'VERIFICATION',  label: 'Verification Actions' },
    { key: 'FIELD_UPDATES', label: 'Field Updates' },
    { key: 'DOCUMENTS',     label: 'Documents' },
    { key: 'LOCATION',      label: 'Location' },
    { key: 'BANK_DETAILS',  label: 'Bank Details' },
    { key: 'FARMER_DETAILS',label: 'Farmer Details' },
    { key: 'POP_FIELDS',    label: 'POP Fields' },
  ];

  fieldMeta: { [key: string]: { label: string; category: string } } = {
    villageName:                    { label: 'Village Name',          category: 'LOCATION'        },
    blockName:                      { label: 'Block Name',            category: 'LOCATION'        },
    districtName:                   { label: 'District Name',         category: 'LOCATION'        },
    stateName:                      { label: 'State Name',            category: 'LOCATION'        },
    landmarkOrAddress:              { label: 'Landmark / Address',    category: 'LOCATION'        },
    pincode:                        { label: 'Pincode',               category: 'LOCATION'        },
    bankName:                       { label: 'Bank Name',             category: 'BANK_DETAILS'    },
    branchName:                     { label: 'Branch Name',           category: 'BANK_DETAILS'    },
    ifscCode:                       { label: 'IFSC Code',             category: 'BANK_DETAILS'    },
    accountNumber:                  { label: 'Account Number',        category: 'BANK_DETAILS'    },
    accountType:                    { label: 'Account Type',          category: 'BANK_DETAILS'    },
    accountHolderName:              { label: 'Account Holder Name',   category: 'BANK_DETAILS'    },
    farmerName:                     { label: 'Farmer Name',           category: 'FARMER_DETAILS'  },
    farmerMobile:                   { label: 'Farmer Mobile',         category: 'FARMER_DETAILS'  },
    gender:                         { label: 'Gender',                category: 'FARMER_DETAILS'  },
    age:                            { label: 'Age',                   category: 'FARMER_DETAILS'  },
    maritalStatus:                  { label: 'Marital Status',        category: 'FARMER_DETAILS'  },
    familySize:                     { label: 'Family Size',           category: 'FARMER_DETAILS'  },
    educationLevel:                 { label: 'Education Level',       category: 'FARMER_DETAILS'  },
    farmingExperience:              { label: 'Farming Experience',    category: 'FARMER_DETAILS'  },
    projectName:                    { label: 'Project Name',          category: 'FARMER_DETAILS'  },
    dcName:                         { label: 'Data Collector Name',   category: 'FARMER_DETAILS'  },
    totalLandOwnedInAcres:          { label: 'Total Land Owned',      category: 'FARMER_DETAILS'  },
    totalAreaUnderProjectInAcres:   { label: 'Total Area Under Project', category: 'FARMER_DETAILS' },
    aadhaarNumber:                  { label: 'Aadhaar Number',        category: 'DOCUMENTS'       },
    aadhaarPhotoFront:              { label: 'Aadhaar Front',         category: 'DOCUMENTS'       },
    aadhaarPhotoBack:               { label: 'Aadhaar Back',          category: 'DOCUMENTS'       },
    bankPassbookPhoto:              { label: 'Bank Passbook',         category: 'DOCUMENTS'       },
    passBookPhoto:                  { label: 'Passbook Document',     category: 'DOCUMENTS'       },
    status:                         { label: 'Overall Status',        category: 'STATUS'          },
  };

  /* ─── Verification Field Filters ────────────────── */
  addressFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' = 'ALL';
  primaryFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' = 'ALL';
  identityFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' = 'ALL';
  bankFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' = 'ALL';
  popFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' = 'ALL';

  /* ─── Collapsible sections (farmer tab) ───────── */
  sections: { [key: string]: boolean } = {
    address: true, primary: true, identity: true,
    bank: true, agriculture: true, audit: true,
  };

  /* ─── Field-label maps (farmer tab) ─────────────── */
  addressFields = [
    { key: 'villageName',  label: 'Village'       },
    { key: 'pincode',      label: 'Pincode'       },
    { key: 'stateName',    label: 'State Name'    },
    { key: 'districtName', label: 'District Name' },
    { key: 'blockName',    label: 'Block Name'    },
  ];

  primaryFields = [
    { key: 'farmerName',        label: 'Farmer Name'     },
    { key: 'farmerMobile',      label: 'Mobile Number'   },
    { key: 'gender',            label: 'Gender'          },
    { key: 'age',               label: 'Age'             },
    { key: 'maritalStatus',     label: 'Marital Status'  },
    { key: 'familySize',        label: 'Family Size'     },
    { key: 'educationLevel',    label: 'Education Level' },
    { key: 'farmingExperience', label: 'Farm Experience' },
    { key: 'dcName',            label: 'Data Collector'  },
    { key: 'projectName',       label: 'Project'         },
  ];

  bankFields = [
    { key: 'bankName',      label: 'Bank Name'      },
    { key: 'branchName',    label: 'Branch Name'    },
    { key: 'ifscCode',      label: 'IFSC Code'      },
    { key: 'accountNumber', label: 'Account Number' },
  ];

  agriFields = [
    { key: 'isSoliTestCompleted',            label: 'Soil Test Completed' },
    { key: 'isOrganicFarming',               label: 'Organic Farming'     },
    { key: 'isIrrigated',                    label: 'Irrigated'           },
    { key: 'isLandOwned',                    label: 'Land Owned'          },
    { key: 'farmer_accept_terms_conditions', label: 'Terms Accepted'      },
    { key: 'isGroupMember',                  label: 'Group Member'        },
    { key: 'isMicro',                        label: 'Micro Farmer'        },
    { key: 'isSmall',                        label: 'Small Farmer'        },
    { key: 'isMarginal',                     label: 'Marginal Farmer'     },
    { key: 'isWoman',                        label: 'Woman Farmer'        },
  ];

  agriTextFields = [
    { key: 'totalLandOwnedInAcres',         label: 'Total Land Owned (Acres)' },
    { key: 'totalAreaUnderProjectInAcres',  label: 'Project Area (Acres)'     },
    { key: 'cropName',                      label: 'Crop Name'                },
    { key: 'seasonName',                    label: 'Season Name'              },
  ];

  private verificationSub!: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private toastr: ToastrService,
    private imageViewer: ImageViewerService,
    private farmerDetailsService: FarmerDetailsService,
    private verificationService: VerificationService,
    private historyService: HistoryService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.queryParamMap.get('id');
    if (!id) {
      this.error = true;
      this.errorMessage = 'No farmer ID provided in URL.';
      this.loading = false;
      return;
    }
    this.loadFarmer(id);

    // Subscribe to global verification status changes (e.g. from app-verification-status or comments modal)
    this.verificationSub = this.verificationService.statusChanged$.subscribe(({ resource, fieldName, entityId, data }) => {
      if (resource === 'farmerDetails') {
        this.farmer = Array.isArray(data) ? data[0] : data;
      } else {
        this.reloadActivePop();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.verificationSub) {
      this.verificationSub.unsubscribe();
    }
  }

  /* ════════════════════════════════════════════════
     DATA LOADING — FARMER
  ════════════════════════════════════════════════ */
  loadFarmer(id: string): void {
    this.loading = true;
    this.error = false;
    this.farmerDetailsService.getFarmerById(id).subscribe({
      next: (res: any) => {
        if (res?.status && res.data) {
          this.farmer = Array.isArray(res.data) ? res.data[0] : res.data;
          this.loadPlots(this.farmer.id);
        } else {
          this.error = true;
          this.errorMessage = res?.msg || 'Farmer not found.';
        }
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.errorMessage = 'Failed to load farmer details. Please try again.';
        this.loading = false;
      },
    });
  }

  /* ════════════════════════════════════════════════
     DATA LOADING — PLOTS → SELECT FIRST → SEASON → POP TABS
  ════════════════════════════════════════════════ */
  loadPlots(farmerId: string): void {
    this.plotsLoading = true;
    this.farmerDetailsService.getPlotsByFarmerId(farmerId).subscribe({
      next: (res: any) => {
        if (res?.status && res.data) {
          this.plots = res.data;
          // Auto-select the first plot; selectPlot() drives all POP loading
          if (this.plots.length) {
            this.selectPlot(this.plots[0]);
          }
        }
        this.plotsLoading = false;
        setTimeout(() => this.updateScrollArrows(), 300);
      },
      error: () => { this.plotsLoading = false; },
    });
  }

  /* ════════════════════════════════════════════════
     PLOT SELECTION — drives per-plot POP data
  ════════════════════════════════════════════════ */
  selectPlot(plot: any): void {
    if (!plot) return;
    // Avoid re-selecting the same plot unless it's the initial load
    if (this.selectedPlot?.id === plot.id) return;
    this.selectedPlot = plot;
    this.popFilter = 'ALL';

    // ── Seasonal POPs ──────────────────────────────────────────────
    const seasonalId: string | null = plot.dynamicSeasonId || null;
    if (seasonalId !== this.dynamicSeasonId) {
      this.dynamicSeasonId = seasonalId;
      // Clear seasonal caches so stale data from a previous plot is not shown
      this.popDataCache.clear();
      this.popLoadingMap.clear();
      this.popErrorMap.clear();
      this.popTabs = [];
      this.seasonData = null;
      this.seasonError = false;
      this.activePopData = null;

      if (seasonalId) {
        this.loadingSeasonal = true;
        this.loadSeasonAndBuildTabs(seasonalId);
      } else {
        this.loadingSeasonal = false;
        this.seasonLoading = false;
      }
    }

    // ── Baseline POPs ──────────────────────────────────────────────
    const baselineId: string | null = plot.baselineSeasonId || null;
    if (baselineId !== this.baselineSeasonId) {
      this.baselineSeasonId = baselineId;
      // Clear baseline caches
      this.baselineSeasonLoaded = false;
      this.baselineSeasonData = null;
      this.baselineSeasonError = false;
      this.baselinePopTabs = [];
      this.baselinePopDataCache.clear();
      this.baselinePopLoadingMap.clear();
      this.baselinePopErrorMap.clear();

      if (!baselineId) {
        // Mark as loaded so switchPopType doesn't try to fetch
        this.baselineSeasonLoaded = true;
        this.loadingBaseline = false;
      }

      // If user is currently on the Baseline POPs tab, reload immediately
      if (this.popType === 'baseline') {
        this.activePopData = null;
        if (baselineId) {
          this.loadingBaseline = true;
          this.loadBaselineSeasonAndBuildTabs();
        } else {
          this.loadingBaseline = false;
        }
      }
    }

    // If user is currently viewing a seasonal POP tab, stay on the same tab key
    // (tabs will be rebuilt by loadSeasonAndBuildTabs → buildPopTabs → setTab)
    if (this.popType === 'seasonal' && this.isPopTab(this.activeTab) && seasonalId) {
      // tabs will auto-select first after rebuild — let it happen naturally
    }

    setTimeout(() => {
      this.scrollSelectedPlotIntoView();
      this.updateScrollArrows();
    }, 200);
  }

  /* ════════════════════════════════════════════════
     PLOT CAROUSEL & TOGGLE ACTIONS
  ════════════════════════════════════════════════ */
  togglePlotSection(): void {
    this.isPlotSectionExpanded = !this.isPlotSectionExpanded;
    if (this.isPlotSectionExpanded) {
      setTimeout(() => {
        this.updateScrollArrows();
        this.scrollSelectedPlotIntoView();
      }, 360); // wait for collapse animation duration
    }
  }

  updateScrollArrows(): void {
    if (this.plotScrollContainer) {
      const container = this.plotScrollContainer.nativeElement;
      const scrollWidth = container.scrollWidth;
      const clientWidth = container.clientWidth;
      const scrollLeft = container.scrollLeft;

      this.showPlotLeftArrow = scrollLeft > 5;
      this.showPlotRightArrow = scrollLeft + clientWidth < scrollWidth - 5;
    } else {
      this.showPlotLeftArrow = false;
      this.showPlotRightArrow = false;
    }
  }

  scrollCarousel(direction: 'left' | 'right'): void {
    if (this.plotScrollContainer) {
      const container = this.plotScrollContainer.nativeElement;
      const scrollAmount = container.clientWidth * 0.75;
      container.scrollTo({
        left: container.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount),
        behavior: 'smooth'
      });
      setTimeout(() => this.updateScrollArrows(), 300);
    }
  }

  onWheel(event: WheelEvent): void {
    if (this.plotScrollContainer) {
      const container = this.plotScrollContainer.nativeElement;
      if (container.scrollWidth > container.clientWidth) {
        event.preventDefault();
        container.scrollLeft += event.deltaY + event.deltaX;
        this.updateScrollArrows();
      }
    }
  }

  scrollSelectedPlotIntoView(): void {
    if (!this.plotScrollContainer || !this.selectedPlot) return;
    const container = this.plotScrollContainer.nativeElement;
    const activeEl = container.querySelector('.fd-plot-card--active') as HTMLElement;
    if (activeEl) {
      const elOffsetLeft = activeEl.offsetLeft;
      const elWidth = activeEl.offsetWidth;
      const containerWidth = container.clientWidth;
      const containerScrollLeft = container.scrollLeft;

      if (elOffsetLeft < containerScrollLeft) {
        container.scrollTo({ left: elOffsetLeft - 12, behavior: 'smooth' });
      } else if (elOffsetLeft + elWidth > containerScrollLeft + containerWidth) {
        container.scrollTo({ left: elOffsetLeft + elWidth - containerWidth + 12, behavior: 'smooth' });
      }
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateScrollArrows();
    this.updateNavScrollArrows();
  }

  /* ════════════════════════════════════════════════
     TOP NAVIGATION CAROUSEL ACTIONS
  ════════════════════════════════════════════════ */
  updateNavScrollArrows(): void {
    if (this.navScrollContainer) {
      const container = this.navScrollContainer.nativeElement;
      const scrollWidth = container.scrollWidth;
      const clientWidth = container.clientWidth;
      const scrollLeft = container.scrollLeft;

      this.navigationScrollPosition = scrollLeft;

      this.showLeftArrow = scrollLeft > 5;
      this.showRightArrow = scrollLeft + clientWidth < scrollWidth - 5;
    } else {
      this.showLeftArrow = false;
      this.showRightArrow = false;
    }
  }

  scrollNav(direction: 'left' | 'right'): void {
    if (this.navScrollContainer) {
      const container = this.navScrollContainer.nativeElement;
      const scrollAmount = container.clientWidth * 0.75;
      container.scrollTo({
        left: container.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount),
        behavior: 'smooth'
      });
      setTimeout(() => this.updateNavScrollArrows(), 300);
    }
  }

  onNavWheel(event: WheelEvent): void {
    if (this.navScrollContainer) {
      const container = this.navScrollContainer.nativeElement;
      if (container.scrollWidth > container.clientWidth) {
        event.preventDefault();
        container.scrollLeft += event.deltaY + event.deltaX;
        this.updateNavScrollArrows();
      }
    }
  }

  scrollActiveTabIntoView(): void {
    if (!this.navScrollContainer) return;
    const container = this.navScrollContainer.nativeElement;
    const activeEl = container.querySelector('.fd-tab-btn--active') as HTMLElement;
    if (activeEl) {
      const elOffsetLeft = activeEl.offsetLeft;
      const elWidth = activeEl.offsetWidth;
      const containerWidth = container.clientWidth;
      const containerScrollLeft = container.scrollLeft;

      if (elOffsetLeft < containerScrollLeft) {
        container.scrollTo({ left: elOffsetLeft - 12, behavior: 'smooth' });
      } else if (elOffsetLeft + elWidth > containerScrollLeft + containerWidth) {
        container.scrollTo({ left: elOffsetLeft + elWidth - containerWidth + 12, behavior: 'smooth' });
      }
    }
  }

  loadSeasonAndBuildTabs(seasonId: string): void {
    this.seasonLoading = true;
    this.seasonError = false;
    this.farmerDetailsService.getSeasonDetailsById(seasonId).subscribe({
      next: (res: any) => {
        if (res?.status && res.data) {
          // The API returns an array even for single ID queries
          const seasonDoc = Array.isArray(res.data) ? res.data[0] : res.data;
          this.seasonData = seasonDoc;
          this.buildPopTabs(seasonDoc);
        }
        this.seasonLoading = false;
        this.loadingSeasonal = false;
      },
      error: () => {
        this.seasonError = true;
        this.seasonLoading = false;
        this.loadingSeasonal = false;
      },
    });
  }

  buildPopTabs(seasonDoc: any): void {
    const popArray: any[] = seasonDoc?.interventionDetails?.pop || [];
    const tabs: PopTab[] = popArray
      .filter((p: any) => p.status === true)
      .sort((a: any, b: any) => parseInt(a.sno || '0') - parseInt(b.sno || '0'))
      .map((p: any) => ({
        key:   p.popName,
        label: POP_LABEL_MAP[p.popName] || this.camelToTitle(p.popName),
        icon:  POP_ICON_MAP[p.popName]  || 'fa-file-text-o',
        sno:   parseInt(p.sno || '0'),
      }));
    this.popTabs = tabs;
    setTimeout(() => this.updateNavScrollArrows(), 300);
  }

  /* ════════════════════════════════════════════════
     LAZY POP DATA LOADING
  ════════════════════════════════════════════════ */
  loadPopDataIfNeeded(popName: string): void {
    // Return cached data immediately
    if (this.popDataCache.has(popName)) {
      this.activePopData = this.popDataCache.get(popName);
      return;
    }

    if (!this.dynamicSeasonId) {
      this.activePopData = null;
      return;
    }

    // Clear previous error & start loading
    this.popErrorMap.set(popName, false);
    this.popLoadingMap.set(popName, true);
    this.activePopData = null;

    this.farmerDetailsService.getPopData(popName, this.dynamicSeasonId).subscribe({
      next: (res: any) => {
        // POP APIs return { status, data: [...] } or { status, data: {...} }
        let data: any = null;
        if (res?.status && res.data) {
          data = Array.isArray(res.data) ? res.data[0] : res.data;
        }
        this.popDataCache.set(popName, data);
        this.activePopData = data;
        this.popLoadingMap.set(popName, false);
      },
      error: () => {
        this.popErrorMap.set(popName, true);
        this.popLoadingMap.set(popName, false);
        this.activePopData = null;
      },
    });
  }

  retryPop(popName: string): void {
    if (this.popType === 'baseline') {
      this.baselinePopDataCache.delete(popName);
      this.baselinePopErrorMap.set(popName, false);
      this.loadBaselinePopDataIfNeeded(popName);
    } else {
      // Clear cache entry so we re-fetch
      this.popDataCache.delete(popName);
      this.popErrorMap.set(popName, false);
      this.loadPopDataIfNeeded(popName);
    }
  }

  /* ════════════════════════════════════════════════
     TABS
  ════════════════════════════════════════════════ */
  setTab(key: TabKey): void {
    this.activeTab = key;
    this.openMenuField = null;
    this.popFilter = 'ALL';
    // Trigger lazy load for POP tabs
    if (key !== 'farmers' && key !== 'farm') {
      this.loadPopDataIfNeeded(key as string);
    }
    setTimeout(() => {
      this.scrollActiveTabIntoView();
      this.updateNavScrollArrows();
    }, 150);
  }

  setBaselineTab(key: string): void {
    this.activeTab = key;
    this.openMenuField = null;
    this.popFilter = 'ALL';
    this.loadBaselinePopDataIfNeeded(key);
    setTimeout(() => {
      this.scrollActiveTabIntoView();
      this.updateNavScrollArrows();
    }, 150);
  }

  /** Switch between Seasonal and Baseline POP modes */
  switchPopType(type: 'seasonal' | 'baseline'): void {
    if (this.popType === type) return;
    this.popType = type;
    this.activePopData = null;

    if (type === 'seasonal') {
      // Restore seasonal mode — select first seasonal tab if available
      if (this.popTabs.length) {
        this.setTab(this.popTabs[0].key);
      }
    } else {
      // Baseline mode
      if (!this.baselineSeasonId) return;
      if (!this.baselineSeasonLoaded) {
        this.loadBaselineSeasonAndBuildTabs();
      } else if (this.baselinePopTabs.length) {
        this.setBaselineTab(this.baselinePopTabs[0].key);
      }
    }
    setTimeout(() => this.updateNavScrollArrows(), 300);
  }

  isPopTab(key: TabKey): boolean {
    return key !== 'farmers' && key !== 'farm';
  }

  getActiveTabLabel(): string {
    const fixed = this.fixedTabs.find(t => t.key === this.activeTab);
    if (fixed) return fixed.label;
    if (this.popType === 'baseline') {
      const bPop = this.baselinePopTabs.find(t => t.key === this.activeTab);
      return bPop ? bPop.label : '';
    }
    const pop = this.popTabs.find(t => t.key === this.activeTab);
    return pop ? pop.label : '';
  }

  /** Returns tabs for whichever POP mode is active */
  get activePopTabs(): PopTab[] {
    return this.popType === 'baseline' ? this.baselinePopTabs : this.popTabs;
  }

  isPopLoading(): boolean {
    if (this.popType === 'baseline') {
      return !!this.baselinePopLoadingMap.get(this.getSubResourceName(this.activeTab));
    }
    return !!this.popLoadingMap.get(this.activeTab as string);
  }

  isPopError(): boolean {
    if (this.popType === 'baseline') {
      return !!this.baselinePopErrorMap.get(this.getSubResourceName(this.activeTab));
    }
    return !!this.popErrorMap.get(this.activeTab as string);
  }

  /* ════════════════════════════════════════════════
     GENERIC POP FIELD HELPERS
  ════════════════════════════════════════════════ */

  /** Returns all renderable scalar fields from a POP data object */
  getPopScalarFields(data: any): Array<{ key: string; label: string; value: string }> {
    if (!data) return [];
    return Object.keys(data)
      .filter(k => !EXCLUDED_POP_FIELDS.has(k) && !Array.isArray(data[k]) && typeof data[k] !== 'object')
      .map(k => ({
        key:   k,
        label: this.camelToTitle(k),
        value: this.getDisplayValue(data[k]),
      }));
  }

  /** Returns array-type sub-document fields for complex POP records */
  getPopArrayFields(data: any): Array<{ key: string; label: string; items: any[] }> {
    if (!data) return [];
    return Object.keys(data)
      .filter(k => !EXCLUDED_POP_FIELDS.has(k) && Array.isArray(data[k]) && data[k].length > 0)
      .map(k => ({
        key:   k,
        label: this.camelToTitle(k),
        items: data[k],
      }));
  }

  /** Gets scalar keys from a sub-item (for nested arrays) */
  getSubItemFields(item: any): Array<{ key: string; label: string; value: string; type: string }> {
    if (!item || typeof item !== 'object') return [];
    const excluded = new Set(['_id', '__v', 'id', 'seasonId', 'plotId', 'farmerId', 'auditLogs', 'fieldVerification', 'objectId']);
    
    let fields: Array<{ key: string; label: string; value: string; type: string }> = [];

    const extractFields = (obj: any) => {
      if (!obj || typeof obj !== 'object') return;
      Object.keys(obj).forEach(k => {
        if (excluded.has(k)) return;
        const val = obj[k];
        
        if (Array.isArray(val)) {
            if (val.length > 0 && typeof val[0] !== 'object') {
                fields.push({ key: k, label: this.camelToTitle(k), value: val.join(', '), type: 'text' });
            }
        } else if (val !== null && typeof val === 'object') {
           if (val.url) {
             fields.push({ key: k, label: this.camelToTitle(k), value: val.url, type: 'image' });
           } else {
             extractFields(val); 
           }
        } else {
           fields.push({
             key: k,
             label: this.camelToTitle(k),
             value: this.getDisplayValue(val),
             type: 'text'
           });
        }
      });
    };

    extractFields(item);
    return fields;
  }

  /* ════════════════════════════════════════════════
     3-DOT MENU
  ════════════════════════════════════════════════ */
  toggleMenu(fieldKey: string, event: MouseEvent): void {
    event.stopPropagation();
    this.openMenuField = this.openMenuField === fieldKey ? null : fieldKey;
  }

  @HostListener('document:click')
  closeMenu(): void { this.openMenuField = null; }

  getPhotoDetails(item: any, key: string): any {
    if (!item) return null;
    return item.operationItems?.[key] || item[key];
  }

  getPopImageFields(data: any): Array<{ key: string; label: string; value: any }> {
    if (!data) return [];
    return Object.keys(data)
      .filter(k => !EXCLUDED_POP_FIELDS.has(k) && typeof data[k] === 'object' && data[k] !== null && data[k].url)
      .map(k => ({
        key:   k,
        label: this.camelToTitle(k),
        value: data[k],
      }));
  }

  /* ════════════════════════════════════════════════
     VIEW HISTORY MODAL — (Farmer Tab)
  ════════════════════════════════════════════════ */
  reloadActivePop(): void {
    if (this.activeTab && this.activeTab !== 'farmers' && this.activeTab !== 'farm') {
      if (this.popType === 'baseline') {
        this.baselinePopDataCache.delete(this.activeTab);
        this.loadBaselinePopDataIfNeeded(this.activeTab);
      } else {
        this.popDataCache.delete(this.activeTab);
        this.loadPopDataIfNeeded(this.activeTab);
      }
    }
  }

  /* ════════════════════════════════════════════════
     BASELINE SEASON & POP LOADING
  ════════════════════════════════════════════════ */
  loadBaselineSeasonAndBuildTabs(): void {
    this.baselineSeasonLoading = true;
    this.baselineSeasonError = false;
    this.farmerDetailsService.getSeasonDetailsById(this.baselineSeasonId!).subscribe({
      next: (res: any) => {
        this.baselineSeasonLoaded = true;
        if (res?.status && res.data) {
          const seasonDoc = Array.isArray(res.data) ? res.data[0] : res.data;
          this.baselineSeasonData = seasonDoc;
          this.buildBaselinePopTabs(seasonDoc);
          // Auto-select the first Baseline POP tab
          if (this.baselinePopTabs.length) {
            this.setBaselineTab(this.baselinePopTabs[0].key);
          }
        }
        this.baselineSeasonLoading = false;
        this.loadingBaseline = false;
      },
      error: () => {
        this.baselineSeasonLoaded = true;
        this.baselineSeasonError = true;
        this.baselineSeasonLoading = false;
        this.loadingBaseline = false;
      },
    });
  }

  buildBaselinePopTabs(seasonDoc: any): void {
    const popArray: any[] = seasonDoc?.interventionDetails?.pop || [];
    this.baselinePopTabs = popArray
      .sort((a: any, b: any) => parseInt(a.sno || '0') - parseInt(b.sno || '0'))
      .map((p: any) => ({
        key:   p.popName,
        label: BASELINE_POP_LABEL_MAP[p.popName] || this.camelToTitle(p.popName),
        icon:  BASELINE_POP_ICON_MAP[p.popName]  || 'fa-file-text-o',
        sno:   parseInt(p.sno || '0'),
      }));
    setTimeout(() => this.updateNavScrollArrows(), 300);
  }

  loadBaselinePopDataIfNeeded(popName: string): void {
    const mappedPopName = this.getSubResourceName(popName);

    // Return cached data immediately
    if (this.baselinePopDataCache.has(mappedPopName)) {
      this.activePopData = this.baselinePopDataCache.get(mappedPopName);
      return;
    }

    const seasonId = this.baselineSeasonData?.id || this.baselineSeasonData?._id;
    if (!seasonId) {
      this.activePopData = null;
      return;
    }

    this.baselinePopErrorMap.set(mappedPopName, false);
    this.baselinePopLoadingMap.set(mappedPopName, true);
    this.activePopData = null;

    this.farmerDetailsService.getBaselinePopData(mappedPopName, seasonId).subscribe({
      next: (res: any) => {
        let data: any = null;
        if (res?.status && res.data) {
          data = Array.isArray(res.data) ? res.data[0] : res.data;
        }
        this.baselinePopDataCache.set(mappedPopName, data);
        this.activePopData = data;
        this.baselinePopLoadingMap.set(mappedPopName, false);
      },
      error: () => {
        this.baselinePopErrorMap.set(mappedPopName, true);
        this.baselinePopLoadingMap.set(mappedPopName, false);
        this.activePopData = null;
      },
    });
  }

  getSubResourceName(tab: string): string {
    // Resource names MUST exactly match database model filenames in Backend/src/database/models/
    if (this.popType === 'baseline') {
      const baselineMap: Record<string, string> = {
        landPreparation:            'landPreparationBaseline',
        irrigation:                 'irrigationBaseline',
        fertilizerDetails:          'fertilizerDetailsBaseline',
        organicAmendments:          'organicAmendmentsBaseline',
        soilAmendments:             'soilAmendmentsBaseline',
        fossilFuels:                'fossilFuelsBaseline',
        harvest:                    'harvestBaseline',
        postHarvest:                'postHarvestBaseline',
      };
      if (baselineMap[tab]) {
        console.log('[DEBUG] getSubResourceName | tab:', tab, '| resource:', baselineMap[tab]);
        return baselineMap[tab];
      }
      if (tab.endsWith('Baseline')) return tab;
    }

    const map: Record<string, string> = {
      // Seasonal POPs
      farmOperations:             'farmOperations',
      seedDetails:                'seedDetails',
      transplanting:              'transplanting',
      sowing:                     'sowing',
      irrigation:                 'irrigation',
      waterManagement:            'waterManagement',
      fertilizerApplications:     'fertilizerApplications',
      weeding:                    'weeding',
      pesticides:                 'pesticides',
      cropProtection:             'cropProtection',
      cropAttributes:             'cropAttributes',
      harvesting:                 'harvesting',
      threshing:                  'threshing',
      organicInputs:              'organicInputs',
      fossilFuels:                'fossilFuels',
      cleanRiseApplications:      'cleanRiseApplications',
      postHarvest:                'postHarvest',
      nitrogenFertilizers:        'nitrogenFertilizers',
      drying:                     'drying',
      storage:                    'storage',
      amendments:                 'amendments',
      irrigationFieldObservation: 'irrigationFieldObservation',
    };
    const resource = map[tab] || tab;
    console.log('[DEBUG] getSubResourceName | tab:', tab, '| resource:', resource);
    return resource;
  }

  getSubItemFieldStatus(fieldName: string, item: any): string {
    const fv = item?.operationItems?.fieldVerification || item?.fieldVerification;
    if (!fv) return 'UNVERIFIED';
    const statusObj = typeof fv.get === 'function' ? fv.get(fieldName) : fv[fieldName];
    return statusObj?.status || 'UNVERIFIED';
  }

  hasSubItemVerification(item: any): boolean {
    return !!(item?.operationItems?.fieldVerification || item?.fieldVerification);
  }

  /* ─── View History Drawer ────────────────────── */
  openHistory(fieldKey: string, fieldLabel: string, entityId?: string, customLogs?: any[]): void {
    let resource: string;
    if (this.activeTab === 'farmers') {
      resource = 'farmerDetails';
    } else {
      resource = this.getSubResourceName(this.activeTab);
    }
    // Always pass activePopData?.id as entity ID for POP tabs
    const effectiveEntityId = entityId || (this.activeTab !== 'farmers' && this.activeTab !== 'farm' ? this.activePopData?.id : undefined);
    console.log('[DEBUG] openHistory | tab:', this.activeTab, '| resource:', resource, '| fieldKey:', fieldKey, '| entityId:', effectiveEntityId, '| customLogs:', customLogs?.length);
    this.historyService.openHistory(fieldKey, fieldLabel, effectiveEntityId, customLogs, resource);
  }

  closeHistory(): void {
    this.historyService.closeHistory();
  }

  get historyStats() {
    return this.historyService.historyStats;
  }

  /* ════════════════════════════════════════════════
     VERIFICATION ACTION (3-dot)
  ════════════════════════════════════════════════ */
  openCommentModal(fieldKey: string, status: string, entityId?: string): void {
    let resource: string;
    if (this.activeTab === 'farmers') {
      resource = 'farmerDetails';
    } else {
      resource = this.getSubResourceName(this.activeTab);
    }
    const effectiveEntityId = entityId || (this.activeTab !== 'farmers' && this.activeTab !== 'farm' ? this.activePopData?.id : this.farmer?.id);
    console.log('[DEBUG] openCommentModal | tab:', this.activeTab, '| resource:', resource, '| fieldKey:', fieldKey, '| entityId:', effectiveEntityId, '| status:', status);
    this.verificationService.openCommentsModal(fieldKey, status, effectiveEntityId || this.farmer?.id, resource);
  }

  closeCommentModal(): void {
    this.verificationService.closeCommentsModal();
  }

  /* ════════════════════════════════════════════════
     FIELD VERIFICATION HELPERS
  ════════════════════════════════════════════════ */
  getFieldVerification(key: string): any {
    if (!this.farmer?.fieldVerification) return null;
    const fv = this.farmer.fieldVerification;
    return typeof fv.get === 'function' ? fv.get(key) : fv[key];
  }

  getFieldStatus(key: string, operationItems?: any): VerificationStatus {
    return this.verificationService.getFieldStatus(key, this.activeTab, this.activePopData, this.farmer, operationItems) as VerificationStatus;
  }

  getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      PENDING:                 'badge--pending',
      VERIFIED:                'badge--verified',
      UNVERIFIED:              'badge--unverified',
      EDIT_REQUESTED:          'badge--edit',
      CLARIFICATION_REQUESTED: 'badge--clarify',
      IN_REVIEW:               'badge--review',
    };
    return map[status] || 'badge--pending';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDING:                 'Pending',
      VERIFIED:                'Verified',
      UNVERIFIED:              'Unverified',
      EDIT_REQUESTED:          'Edit Requested',
      CLARIFICATION_REQUESTED: 'Clarification Requested',
      IN_REVIEW:               'In Review',
      PENDING_VERIFICATION:    'Pending Verification',
    };
    return map[status] || status;
  }

  isAlreadyVerified(key: string): boolean {
    return this.getFieldStatus(key) === 'VERIFIED';
  }

  isVerificationEnabled(tabKey: string): boolean {
    // All Seasonal POPs support verification
    if (this.popType === 'seasonal') return true;
    
    // All Baseline POPs support verification
    if (this.popType === 'baseline') return true;
    
    return false;
  }

  /* ════════════════════════════════════════════════
     OVERALL STATUS
  ════════════════════════════════════════════════ */
  overallStatusLabel(): string { return this.statusLabel(this.farmer?.status || ''); }
  overallStatusClass(): string { return this.getStatusBadgeClass(this.farmer?.status || ''); }

  /* ════════════════════════════════════════════════
     AUDIT HISTORY (global redesigned)
  ════════════════════════════════════════════════ */
  getFieldLabel(fieldName: string): string {
    if (this.fieldMeta[fieldName]) return this.fieldMeta[fieldName].label;
    return this.camelToTitle(fieldName);
  }

  getFieldCategory(fieldName: string): string {
    return this.fieldMeta[fieldName]?.category || 'POP_FIELDS';
  }

  get auditSummaryStats() {
    const logs = this.farmer?.auditLogs || [];
    let total = logs.length;
    let fieldUpdates = 0;
    let verificationActions = 0;
    let docUpdates = 0;
    logs.forEach((log: any) => {
      if (log.action === 'VALUE_CHANGED') fieldUpdates++;
      else if (log.action === 'STATUS_CHANGED') verificationActions++;
      if (this.getFieldCategory(log.fieldName) === 'DOCUMENTS') docUpdates++;
    });
    return { total, fieldUpdates, verificationActions, docUpdates };
  }

  /** POP-specific audit stats using activePopData */
  get popAuditSummaryStats() {
    const logs = this.activePopData?.auditLogs || [];
    let total = logs.length;
    let fieldUpdates = 0;
    let verificationActions = 0;
    logs.forEach((log: any) => {
      if (log.action === 'VALUE_CHANGED') fieldUpdates++;
      else if (log.action === 'STATUS_CHANGED') verificationActions++;
    });
    return { total, fieldUpdates, verificationActions };
  }

  get uniqueFieldsChangedCount(): number {
    const logs = this.farmer?.auditLogs || [];
    const fields = new Set(logs.map((l: any) => l.fieldName));
    return fields.size;
  }

  getLastUpdatedAuditDate(): string {
    const logs = this.farmer?.auditLogs || [];
    if (!logs.length) return '—';
    const dates = logs.map((l: any) => new Date(l.updatedAt).getTime());
    const maxDate = new Date(Math.max(...dates));
    return this.formatDate(maxDate.toISOString());
  }

  /** Grouped audit logs for FARMER tab */
  get groupedAuditLogs(): any[] {
    return this.farmer?.auditLogs || [];
  }

  /** Grouped audit logs for active POP tab */
  get groupedPopAuditLogs(): any[] {
    return this.activePopData?.auditLogs || [];
  }

  getOpAuditSummaryStats(logs: any[]) {
    const auditLogs = logs || [];
    let total = auditLogs.length;
    let fieldUpdates = 0;
    let verificationActions = 0;
    auditLogs.forEach((log: any) => {
      if (log.action === 'VALUE_CHANGED') fieldUpdates++;
      else if (log.action === 'STATUS_CHANGED') verificationActions++;
    });
    return { total, fieldUpdates, verificationActions };
  }

  buildGroupedLogs(logs: any[]): any[] {
    const query = this.auditSearchQuery.trim().toLowerCase();
    const filtered = logs.filter((log: any) => {
      if (query) {
        const fieldLabel = this.getFieldLabel(log.fieldName).toLowerCase();
        const updatedBy  = (log.updatedByName || '').toLowerCase();
        const comment    = (log.comments || '').toLowerCase();
        if (![fieldLabel, updatedBy, comment].some(s => s.includes(query))) return false;
      }
      if (this.auditQuickFilter !== 'ALL') {
        if (this.auditQuickFilter === 'STATUS')       return log.fieldName === 'status' || log.action === 'STATUS_CHANGED';
        if (this.auditQuickFilter === 'VERIFICATION') return log.action === 'STATUS_CHANGED';
        if (this.auditQuickFilter === 'FIELD_UPDATES') return log.action === 'VALUE_CHANGED';
        if (this.getFieldCategory(log.fieldName) !== this.auditQuickFilter) return false;
      }
      return true;
    });

    const groupsMap: { [f: string]: any[] } = {};
    filtered.forEach((log: any) => {
      if (!groupsMap[log.fieldName]) groupsMap[log.fieldName] = [];
      groupsMap[log.fieldName].push(log);
    });

    const groups = Object.keys(groupsMap).map(fieldName => {
      const fieldLogs = groupsMap[fieldName].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      return {
        fieldName,
        label: this.getFieldLabel(fieldName),
        category: this.getFieldCategory(fieldName),
        logs: fieldLogs,
        changeCount: fieldLogs.length,
      };
    });

    return groups.sort((a, b) => {
      const recentA = new Date(a.logs[0].updatedAt).getTime();
      const recentB = new Date(b.logs[0].updatedAt).getTime();
      return recentB - recentA;
    });
  }

  toggleFieldAccordion(fieldName: string): void {
    this.expandedFields[fieldName] = !this.expandedFields[fieldName];
  }

  isFieldExpanded(fieldName: string): boolean {
    return !!this.expandedFields[fieldName];
  }

  getEventBadgeClass(log: any): string {
    if (this.getFieldCategory(log.fieldName) === 'DOCUMENTS') return 'badge--purple';
    if (log.action === 'VALUE_CHANGED') return 'badge--blue';
    if (log.action === 'STATUS_CHANGED') {
      const status = log.newStatus;
      if (status === 'VERIFIED' || status === 'IN_REVIEW') return 'badge--green';
      if (status === 'EDIT_REQUESTED') return 'badge--orange';
      if (status === 'CLARIFICATION_REQUESTED') return 'badge--red';
    }
    return 'badge--gray';
  }

  /* ════════════════════════════════════════════════
     FARM TAB — Plot Status helpers
  ════════════════════════════════════════════════ */
  plotStatusLabel(status: string): string {
    const map: Record<string, string> = {
      NOT_CREATED: 'Not Created',
      ONGOING:     'Ongoing',
      COMPLETED:   'Completed',
    };
    return map[status] || status || 'Not Created';
  }

  plotStatusClass(status: string): string {
    const map: Record<string, string> = {
      NOT_CREATED: 'status-pill--gray',
      ONGOING:     'status-pill--amber',
      COMPLETED:   'status-pill--green',
    };
    return map[status] || 'status-pill--gray';
  }

  openPlotDetails(plot: any): void {
    this.router.navigate(['Farmers/plot-details'], {
      queryParams: { id: plot.id, farmerId: this.farmer?.id },
    });
  }

  /* ════════════════════════════════════════════════
     UTILITY
  ════════════════════════════════════════════════ */
  retry(): void {
    const id = this.route.snapshot.queryParamMap.get('id');
    if (id) this.loadFarmer(id);
  }

  goBack(): void { this.router.navigate(['Farmers']); }

  formatDate(d: string): string {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return d; }
  }

  formatDateTime(d: string): string {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch { return d; }
  }

  formatPhone(p: string): string {
    if (!p) return '—';
    return p.startsWith('91') && p.length === 12 ? p.slice(2) : p;
  }

  maskAccount(n: string): string {
    if (!n || n.length < 4) return n || '—';
    return 'XXXXXX' + n.slice(-4);
  }

  boolBadge(val: any): string { return val ? 'Yes' : 'No'; }
  boolClass(val: any): string { return val ? 'bool-badge--yes' : 'bool-badge--no'; }

  copyToClipboard(val: string, label: string): void {
    if (!val) return;
    navigator.clipboard.writeText(val).then(() =>
      this.toastr.success(`${label} copied`, '', { timeOut: 1200 })
    );
  }

  hasDoc(obj: any): boolean { return !!(obj?.url); }
  
  openImage(url: string): void {
    if (!url) return;
    
    // Gather all possible images on the current view to allow gallery navigation
    const allImages: { url: string; label: string }[] = [];
    
    if (this.activeTab === 'farmers') {
      if (this.hasDoc(this.farmer?.aadhaarPhotoFront)) allImages.push({ url: this.farmer.aadhaarPhotoFront.url, label: 'Aadhaar Front' });
      if (this.hasDoc(this.farmer?.aadhaarPhotoBack)) allImages.push({ url: this.farmer.aadhaarPhotoBack.url, label: 'Aadhaar Back' });
      if (this.hasDoc(this.farmer?.bankPassbookPhoto)) allImages.push({ url: this.farmer.bankPassbookPhoto.url, label: 'Bank Passbook' });
    } else if (this.activePopData) {
      // Extract images from arrays in POP data
      const arrFields = this.getPopArrayFields(this.activePopData);
      arrFields.forEach(arr => {
        arr.items.forEach((item, index) => {
          const sf = this.getSubItemFields(item);
          sf.forEach(field => {
            if (field.type === 'image' && field.value) {
              const label = `${arr.label} #${index + 1} - ${field.label}`;
              allImages.push({ url: field.value, label });
            }
          });
        });
      });
    }

    if (allImages.length === 0) {
      allImages.push({ url, label: 'Image Preview' });
    }

    let startIndex = allImages.findIndex(img => img.url === url);
    if (startIndex === -1) {
      allImages.unshift({ url, label: 'Image Preview' });
      startIndex = 0;
    }

    this.imageViewer.open(allImages, startIndex);
  }

  getFieldValue(key: string): string {
    if (!this.farmer) return '—';
    const v = this.farmer[key];
    if (v === null || v === undefined || v === '') return '—';
    if (key === 'farmerMobile') return this.formatPhone(v);
    if (key === 'accountNumber') return this.maskAccount(v);
    return String(v);
  }

  getDisplayValue(value: any): string {
    if (value === null || value === undefined || String(value).trim() === '') return 'Not Available';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    return String(value);
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  }

  /* ─── Verification Filter Helpers ───────────────── */
  getAddressVerifiableFields(): Array<{ key: string, status: string }> {
    return this.addressFields.map(f => ({ key: f.key, status: this.getFieldStatus(f.key) }));
  }

  getPrimaryVerifiableFields(): Array<{ key: string, status: string }> {
    return this.primaryFields.map(f => ({ key: f.key, status: this.getFieldStatus(f.key) }));
  }

  getIdentityVerifiableFields(): Array<{ key: string, status: string }> {
    const keys = ['aadhaarNumber', 'aadhaarPhotoFront', 'aadhaarPhotoBack', 'bankPassbookPhoto'];
    return keys.map(key => ({ key, status: this.getFieldStatus(key) }));
  }

  getBankVerifiableFields(): Array<{ key: string, status: string }> {
    return this.bankFields.map(f => ({ key: f.key, status: this.getFieldStatus(f.key) }));
  }

  shouldShowFarmerField(section: string, fieldName: string): boolean {
    let filter = 'ALL';
    if (section === 'address') filter = this.addressFilter;
    else if (section === 'primary') filter = this.primaryFilter;
    else if (section === 'identity') filter = this.identityFilter;
    else if (section === 'bank') filter = this.bankFilter;

    if (filter === 'ALL') return true;
    return this.getFieldStatus(fieldName) === filter;
  }

  shouldShowPopField(fieldName: string, operationItems?: any): boolean {
    if (this.popFilter === 'ALL') return true;
    return this.getFieldStatus(fieldName, operationItems) === this.popFilter;
  }

  getPopVerifiableFieldsList(): Array<{ key: string, status: string }> {
    if (!this.activePopData) return [];
    
    const fields: Array<{ key: string, status: string }> = [];
    const keys = new Set<string>();

    this.getPopScalarFields(this.activePopData).forEach(f => {
      if (!keys.has(f.key)) {
        keys.add(f.key);
        fields.push({ key: f.key, status: this.getFieldStatus(f.key) });
      }
    });

    this.getPopImageFields(this.activePopData).forEach(f => {
      if (!keys.has(f.key)) {
        keys.add(f.key);
        fields.push({ key: f.key, status: this.getFieldStatus(f.key) });
      }
    });

    this.getPopArrayFields(this.activePopData).forEach(arr => {
      if (!keys.has(arr.key)) {
        keys.add(arr.key);
        fields.push({ key: arr.key, status: this.getFieldStatus(arr.key) });
      }
      
      arr.items.forEach(item => {
        this.getSubItemFields(item).forEach(sf => {
          if (!keys.has(sf.key)) {
            keys.add(sf.key);
            const status = this.getFieldStatus(sf.key, item.operationItems || item);
            fields.push({ key: sf.key, status });
          }
        });
      });
    });

    return fields;
  }

  /** Convert camelCase to Title Case with spaces */
  camelToTitle(str: string): string {
    if (!str) return '';
    const result = str.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
}
