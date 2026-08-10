import { Component, OnInit, OnDestroy, HostListener, ViewChild, TemplateRef, ViewEncapsulation, ElementRef, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { ImageViewerService } from 'src/app/shared/services/image-viewer.service';
import { Subscription } from 'rxjs';
import { FarmerDetailsService } from './services/farmer-details.service';
import { VerificationService, extractLeafVerificationFields, BASELINE_POP_DISPLAYED_FIELDS, VerificationStatistics, getFieldVerificationEntry, normalizeVerificationStatus } from './services/verification.service';
import { VerificationStoreService } from 'src/app/services/verificationStore.service';
import { HistoryService } from './services/history.service';
import { RecentlyWorkedService } from 'src/app/services/recently-worked.service';
import { getResourceStatusConfig, ResourceStatusConfig } from './config/resource-status.config';

export interface PopFieldDescriptor {
  key: string;
  label: string;
  rawValue: any;
  formattedValue: string;
  isPhoto: boolean;
  isTable?: boolean;
  tableData?: any[];
  tableColumns?: Array<{ key: string, label: string }>;
  isGroupObject?: boolean;
  groupItems?: Array<{ label: string, value: string }>;
  photoUrl: string;
  photoUploadedAt: string;
  photoCoords: string[];
  photoFileName: string;
  hasVerification: boolean;
  status: string;
  fieldType: string;
  auditLogs: any[];
  groupLabel?: string;
  recordId?: string;
  parentId?: string;
  objectId?: string;
  operationObjectId?: string;
  fertilizerItemId?: string;
  innerObjectId?: string;
  resourceName?: string;
  operationIndex?: number;
  itemIndex?: number;
  value?: any;
  verification?: any;
  formatter?: string;
  history?: any;
  type?: string;
  readOnly?: boolean;
}

export type OperationFieldDescriptor = PopFieldDescriptor;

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

export interface ResourceTabSummary {
  verified: number;
  pending: number;
  unverified: number;
  total: number;
  percentage: number;
  loading: boolean;
}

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
  parsedConsentDoc: any = null;
  isStatusUpdating = false;
  statusConfirmModalOpen = false;
  pendingNewStatus = '';
  statusConfirmError = '';
  previousSelectElement: any = null;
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

  /* ─── Verification Progress Summaries Cache ──── */
  private tabSummariesCache = new Map<string, ResourceTabSummary>();

  clearTabSummariesCache(): void {
    this.tabSummariesCache.clear();
  }

  invalidateTabSummaryCache(): void {
    this.clearTabSummariesCache();
  }

  getTabSummary(tabKey: string): ResourceTabSummary {
    if (this.tabSummariesCache.has(tabKey)) {
      return this.tabSummariesCache.get(tabKey)!;
    }
    const summary = this.calculateTabSummary(tabKey);
    this.tabSummariesCache.set(tabKey, summary);
    return summary;
  }

  calculateTabSummary(tabKey: string): ResourceTabSummary {
    if (tabKey === 'farmers') {
      if (this.loading || !this.farmer) {
        return { verified: 0, pending: 0, unverified: 0, total: 0, percentage: 0, loading: true };
      }
      const stats = this.calculateFarmerStatistics();
      return { ...stats, loading: false };
    }

    if (tabKey === 'farm') {
      if (this.plotsLoading || !this.plots?.length) {
        return { verified: 0, pending: 0, unverified: 0, total: 0, percentage: 0, loading: true };
      }
      const stats = this.calculateFarmStatistics();
      return { ...stats, loading: false };
    }

    // POP tabs (seasonal or baseline)
    const isBaseline = this.popType === 'baseline';
    const resourceName = isBaseline ? this.getSubResourceName(tabKey) : tabKey;

    const isLoading = isBaseline
      ? (this.baselinePopLoadingMap.get(resourceName) || (this.baselineSeasonLoading && !this.baselinePopDataCache.has(resourceName)))
      : (this.popLoadingMap.get(tabKey) || (this.seasonLoading && !this.popDataCache.has(tabKey)));

    const cache = isBaseline ? this.baselinePopDataCache : this.popDataCache;
    const hasData = cache.has(resourceName);
    const data = cache.get(resourceName);

    if (isLoading && !hasData) {
      return { verified: 0, pending: 0, unverified: 0, total: 0, percentage: 0, loading: true };
    }

    if (data) {
      if (isBaseline) {
        const stats = this.calculateBaselineStatistics(data, resourceName);
        return { ...stats, loading: false };
      }
      const stats = this.calculatePopFieldsStatistics(data);
      return { ...stats, loading: false };
    }

    return { verified: 0, pending: 0, unverified: 0, total: 0, percentage: 0, loading: true };
  }

  preloadAllPopTabsData(type: 'seasonal' | 'baseline'): void {
    if (type === 'seasonal') {
      this.popTabs.forEach(tab => {
        this.loadPopDataIfNeeded(tab.key);
      });
    } else {
      this.baselinePopTabs.forEach(tab => {
        this.loadBaselinePopDataIfNeeded(tab.key);
      });
    }
  }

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
    villageName:                                        { label: 'Village Name',                          category: 'LOCATION'        },
    villageCode:                                        { label: 'Village Code',                          category: 'LOCATION'        },
    blockName:                                          { label: 'Block Name',                            category: 'LOCATION'        },
    districtName:                                       { label: 'District Name',                         category: 'LOCATION'        },
    stateName:                                          { label: 'State Name',                            category: 'LOCATION'        },
    landmarkOrAddress:                                  { label: 'Landmark / Address',                    category: 'LOCATION'        },
    pincode:                                            { label: 'Pincode',                               category: 'LOCATION'        },
    bankName:                                           { label: 'Bank Name',                             category: 'BANK_DETAILS'    },
    branchName:                                         { label: 'Branch Name',                           category: 'BANK_DETAILS'    },
    ifscCode:                                           { label: 'IFSC Code',                             category: 'BANK_DETAILS'    },
    accountNumber:                                      { label: 'Account Number',                        category: 'BANK_DETAILS'    },
    accountType:                                        { label: 'Account Type',                          category: 'BANK_DETAILS'    },
    accountHolderName:                                  { label: 'Account Holder Name',                   category: 'BANK_DETAILS'    },
    havingBankAccount:                                  { label: 'Having Bank Account',                   category: 'BANK_DETAILS'    },
    farmerName:                                         { label: 'Farmer Name',                           category: 'FARMER_DETAILS'  },
    farmerMobile:                                       { label: 'Farmer Mobile',                         category: 'FARMER_DETAILS'  },
    gender:                                             { label: 'Gender',                                category: 'FARMER_DETAILS'  },
    age:                                                { label: 'Age',                                   category: 'FARMER_DETAILS'  },
    maritalStatus:                                      { label: 'Marital Status',                        category: 'FARMER_DETAILS'  },
    familySize:                                         { label: 'Family Size',                           category: 'FARMER_DETAILS'  },
    projectName:                                        { label: 'Project Name',                          category: 'FARMER_DETAILS'  },
    dcName:                                             { label: 'Data Collector Name',                   category: 'FARMER_DETAILS'  },
    totalLandOwnedInAcres:                              { label: 'Total Land Owned',                      category: 'FARMER_DETAILS'  },
    totalAreaUnderProjectInAcres:                       { label: 'Total Area Under Project',              category: 'FARMER_DETAILS'  },
    aadhaarNumber:                                      { label: 'Aadhaar Number',                        category: 'DOCUMENTS'       },
    aadhaarPhoto:                                       { label: 'Aadhaar Photo',                         category: 'DOCUMENTS'       },
    aadhaarPhotoFront:                                  { label: 'Aadhaar Front',                         category: 'DOCUMENTS'       },
    aadhaarPhotoBack:                                   { label: 'Aadhaar Back',                          category: 'DOCUMENTS'       },
    bankPassbookPhoto:                                  { label: 'Bank Passbook',                         category: 'DOCUMENTS'       },
    passBookPhoto:                                      { label: 'Passbook Document',                     category: 'DOCUMENTS'       },
    status:                                             { label: 'Overall Status',                        category: 'STATUS'          },
    dateOfRegistration:                                 { label: 'Date of Registration',                  category: 'FARMER_DETAILS'  },
    farmerCategory:                                     { label: 'Farmer Category',                       category: 'FARMER_DETAILS'  },
    farmerCode:                                         { label: 'Farmer Code',                           category: 'FARMER_DETAILS'  },
    fieldLevelFarmerId:                                 { label: 'Field Level Farmer ID',                 category: 'FARMER_DETAILS'  },
    educationInYears:                                   { label: 'Education Level',                       category: 'FARMER_DETAILS'  },
    membershipInFamilysOriganization:                  { label: 'Membership in Family\'s Organisation',  category: 'FARMER_DETAILS'  },
    farmExperience:                                     { label: 'Farm Experience',                       category: 'FARMER_DETAILS'  },
    distanceToTheMainMarketYard:                       { label: 'Distance to Main Market Yard',          category: 'FARMER_DETAILS'  },
    distanceToTheMainRoad:                             { label: 'Distance to Main Road',                 category: 'FARMER_DETAILS'  },
    havingKisanCreditCard:                             { label: 'Having Kisan Credit Card',              category: 'FARMER_DETAILS'  },
    optedForInstitutionalCropLoanInThisCroppingSeason: { label: 'Opted for Institutional Crop Loan',     category: 'FARMER_DETAILS'  },
    ifOptedFromTheCropLoanThenWhichBank:               { label: 'Which Bank Crop Loan Opted From',       category: 'FARMER_DETAILS'  },
    optedForCropInsurance:                             { label: 'Opted for Crop Insurance',              category: 'FARMER_DETAILS'  },
    havingAssuredIrrigation:                           { label: 'Having Assured Irrigation',             category: 'FARMER_DETAILS'  },
    havingLiveStock:                                   { label: 'Having Livestock',                      category: 'FARMER_DETAILS'  },
    addOffFarmIncome:                                   { label: 'Add Off Farm Income',                   category: 'FARMER_DETAILS'  },
    havingAJobCardUnderMGNREGA:                         { label: 'Having Job Card Under MGNREGA',         category: 'FARMER_DETAILS'  },
    havingTelevision:                                   { label: 'Having Television',                     category: 'FARMER_DETAILS'  },
    havingSmartPhone:                                   { label: 'Having Smartphone',                     category: 'FARMER_DETAILS'  },
    addedByName:                                        { label: 'Added By Name',                         category: 'FARMER_DETAILS'  },
    isTermsAccepted:                                    { label: 'Terms & Conditions Accepted',           category: 'FARMER_DETAILS'  },
    consent_accept_terms_conditions:                    { label: 'Consent Terms Accepted',                category: 'FARMER_DETAILS'  },
    farmer_accept_terms_conditions:                     { label: 'Farmer Terms Accepted',                 category: 'FARMER_DETAILS'  },
    farmer_agreement_url:                               { label: 'Farmer Agreement URL',                  category: 'FARMER_DETAILS'  },
    consent_document:                                   { label: 'Consent Document',                      category: 'FARMER_DETAILS'  },
  };

  /* ─── Verification Field Filters ────────────────── */
  farmerFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY' = 'ALL';
  addressFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY' = 'ALL';
  primaryFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY' = 'ALL';
  identityFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY' = 'ALL';
  bankFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY' = 'ALL';
  consentFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY' = 'ALL';
  popFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY' = 'ALL';

  /* ─── Collapsible sections (farmer tab) ───────── */
  sections: { [key: string]: boolean } = {
    address: true, primary: true, identity: true,
    bank: true, consent: true, audit: true,
  };

  /* ─── Field-label maps (farmer tab) ─────────────── */
  addressFields = [
    { key: 'villageName',  label: 'Village Name'  },
    { key: 'villageCode',  label: 'Village Code'  },
    { key: 'stateName',    label: 'State Name'    },
    { key: 'districtName', label: 'District Name' },
    { key: 'blockName',    label: 'Block Name'    },
  ];

  primaryFields = [
    { key: 'dateOfRegistration',                            label: 'Date of Registration' },
    { key: 'farmerCategory',                                label: 'Farmer Category' },
    { key: 'farmerCode',                                    label: 'Farmer Code' },
    { key: 'fieldLevelFarmerId',                            label: 'Field Level Farmer ID' },
    { key: 'farmerName',                                    label: 'Farmer Name' },
    { key: 'gender',                                        label: 'Gender' },
    { key: 'age',                                           label: 'Age' },
    { key: 'farmerMobile',                                  label: 'Mobile Number' },
    { key: 'educationInYears',                              label: 'Education Level' },
    { key: 'maritalStatus',                                 label: 'Marital Status' },
    { key: 'familySize',                                    label: 'Family Size' },
    { key: 'membershipInFamilysOriganization',             label: 'Membership in Family\'s Organisation' },
    { key: 'farmExperience',                                label: 'Farm Experience' },
    { key: 'distanceToTheMainMarketYard',                  label: 'Distance to Main Market Yard' },
    { key: 'distanceToTheMainRoad',                        label: 'Distance to Main Road' },
    { key: 'havingKisanCreditCard',                        label: 'Having Kisan Credit Card' },
    { key: 'optedForInstitutionalCropLoanInThisCroppingSeason', label: 'Opted for Institutional Crop Loan' },
    { key: 'ifOptedFromTheCropLoanThenWhichBank',          label: 'Which Bank Crop Loan Opted From' },
    { key: 'optedForCropInsurance',                        label: 'Opted for Crop Insurance' },
    { key: 'havingAssuredIrrigation',                      label: 'Having Assured Irrigation' },
    { key: 'havingLiveStock',                              label: 'Having Livestock' },
    { key: 'addOffFarmIncome',                              label: 'Add Off Farm Income' },
    { key: 'havingAJobCardUnderMGNREGA',                    label: 'Having Job Card Under MGNREGA' },
    { key: 'havingTelevision',                              label: 'Having Television' },
    { key: 'havingSmartPhone',                              label: 'Having Smartphone' },
    { key: 'addedByName',                                   label: 'Added By Name' },
    { key: 'dcName',                                        label: 'Data Collector Name' },
    { key: 'projectName',                                   label: 'Project Name' }
  ];

  bankFields = [
    { key: 'havingBankAccount', label: 'Having Bank Account' },
    { key: 'bankName',          label: 'Bank Name'            },
    { key: 'branchName',        label: 'Branch Name'          },
    { key: 'ifscCode',          label: 'IFSC Code'            },
    { key: 'accountNumber',     label: 'Account Number'       },
  ];

  consentFields = [
    { key: 'isTermsAccepted',                  label: 'Terms & Conditions Accepted' },
    { key: 'consent_accept_terms_conditions', label: 'Consent Terms Accepted' },
    { key: 'farmer_accept_terms_conditions',  label: 'Farmer Terms Accepted' },
    { key: 'farmer_agreement_url',             label: 'Farmer Agreement URL' },
    { key: 'consent_document',                 label: 'Consent Document' }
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
    private historyService: HistoryService,
    private cdr: ChangeDetectorRef,
    private verificationStoreService: VerificationStoreService,
    private recentlyWorkedService: RecentlyWorkedService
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

    const targetResource = this.route.snapshot.queryParamMap.get('resource');
    const targetSection  = this.route.snapshot.queryParamMap.get('section');
    const targetField    = this.route.snapshot.queryParamMap.get('field');

    if (targetResource) {
      setTimeout(() => this.setTab(targetResource as any), 300);
    }
    if (targetSection) {
      this.sections[targetSection] = true;
    }
    if (targetField) {
      setTimeout(() => {
        const el = document.getElementById(`field-${targetField}`) ||
                   document.querySelector(`[data-field="${targetField}"]`) ||
                   document.querySelector(`.${targetField}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('highlight-pulse');
          setTimeout(() => el.classList.remove('highlight-pulse'), 3500);
        }
      }, 800);
    }

    // Subscribe to global verification status changes (e.g. from app-verification-status or comments modal)
    this.verificationSub = this.verificationService.statusChanged$.subscribe(({ resource, fieldName, entityId, data }) => {
      console.log('[FarmerDetails] statusChanged event received:', resource, fieldName, entityId, data);
      
      // Instantly invalidate cached summaries so top progress rings recalculate reactively!
      this.clearTabSummariesCache();

      if (resource === 'farmerDetails') {
        this.farmer = Array.isArray(data) ? data[0] : data;
        this.parsedConsentDoc = this.parseConsentDocument(this.farmer?.consent_document);
      } else if (resource === 'plotDetails') {
        if (data) {
          this.selectedPlot = Array.isArray(data) ? data[0] : data;
        }
      } else {
        if (data && typeof data === 'object' && (data.operations || data.id || data._id)) {
          this.handlePopVerificationUpdate(data);
        } else {
          this.reloadActivePop();
        }
      }

      // Notify verification store of updated state
      this.verificationStoreService.notifyVerificationChanged(resource, entityId);

      // Instantly trigger change detection so UI summary cards & circles update immediately
      this.cdr.markForCheck();
      try {
        this.cdr.detectChanges();
      } catch (e) {
        // Safe guard against change detection cycle
      }
    });
  }

  handlePopVerificationUpdate(updatedDoc: any): void {
    if (!updatedDoc || typeof updatedDoc !== 'object') return;

    const doc = Array.isArray(updatedDoc) ? updatedDoc[0] : updatedDoc;
    if (!doc) return;

    console.log('[FarmerDetails] handlePopVerificationUpdate received updatedDoc:', doc);

    // 1. Clear cached descriptors so getPopParsedData rebuilds fresh descriptors
    this.parsedDataCache.clear();

    // 2. Build NEW reference for operations array if doc contains operations (REPLACE, NEVER APPEND)
    const newOperations = Array.isArray(doc.operations)
      ? [...doc.operations]
      : (this.activePopData?.operations ? [...this.activePopData.operations] : undefined);

    // 3. Create NEW object reference for activePopData
    this.activePopData = {
      ...this.activePopData,
      ...doc,
      ...(newOperations ? { operations: newOperations } : {})
    };

    // 4. Update memory cache for active tab with NEW reference
    if (this.activeTab) {
      this.popDataCache.set(this.activeTab, this.activePopData);
    }

    console.log('[FarmerDetails] Active POP Data Updated from API Response:', this.activePopData);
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
    this.clearTabSummariesCache();
    this.farmerDetailsService.getFarmerById(id).subscribe({
      next: (res: any) => {
        if (res?.status && res.data) {
          this.farmer = Array.isArray(res.data) ? res.data[0] : res.data;
          this.parsedConsentDoc = this.parseConsentDocument(this.farmer?.consent_document);

          const summary = this.farmer?.verificationSummary;
          this.recentlyWorkedService.recordActivity(this.farmer.id || id, {
            farmerCode: this.farmer?.farmerCode,
            farmerName: this.farmer?.farmerName,
            verifiedResources: summary?.verifiedResources,
            totalResources: summary?.totalResources,
            percentage: summary?.percentage,
          });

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
    this.clearTabSummariesCache();
    this.preloadAllPopTabsData('seasonal');
    setTimeout(() => this.updateNavScrollArrows(), 300);
  }

  /* ════════════════════════════════════════════════
     LAZY POP DATA LOADING
  ════════════════════════════════════════════════ */
  loadPopDataIfNeeded(popName: string): void {
    // Return cached data immediately
    if (this.popDataCache.has(popName)) {
      if (this.activeTab === popName) {
        this.activePopData = this.popDataCache.get(popName);
      }
      return;
    }

    if (!this.dynamicSeasonId) {
      if (this.activeTab === popName) {
        this.activePopData = null;
      }
      return;
    }

    // Clear previous error & start loading
    this.popErrorMap.set(popName, false);
    this.popLoadingMap.set(popName, true);
    if (this.activeTab === popName) {
      this.activePopData = null;
    }

    this.farmerDetailsService.getPopData(popName, this.dynamicSeasonId).subscribe({
      next: (res: any) => {
        // POP APIs return { status, data: [...] } or { status, data: {...} }
        let data: any = null;
        if (res?.status && res.data) {
          data = Array.isArray(res.data) ? res.data[0] : res.data;
        }
        this.popDataCache.set(popName, data);
        if (this.activeTab === popName) {
          this.activePopData = data;
        }
        this.popLoadingMap.set(popName, false);
        this.clearTabSummariesCache();
      },
      error: () => {
        this.popErrorMap.set(popName, true);
        this.popLoadingMap.set(popName, false);
        if (this.activeTab === popName) {
          this.activePopData = null;
        }
        this.clearTabSummariesCache();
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
    this.clearTabSummariesCache();
    this.preloadAllPopTabsData('baseline');
    setTimeout(() => this.updateNavScrollArrows(), 300);
  }

  loadBaselinePopDataIfNeeded(popName: string): void {
    const mappedPopName = this.getSubResourceName(popName);

    // Return cached data immediately
    if (this.baselinePopDataCache.has(mappedPopName)) {
      if (this.activeTab === popName) {
        this.activePopData = this.baselinePopDataCache.get(mappedPopName);
      }
      return;
    }

    const seasonId = this.baselineSeasonData?.id || this.baselineSeasonData?._id;
    if (!seasonId) {
      if (this.activeTab === popName) {
        this.activePopData = null;
      }
      return;
    }

    this.baselinePopErrorMap.set(mappedPopName, false);
    this.baselinePopLoadingMap.set(mappedPopName, true);
    if (this.activeTab === popName) {
      this.activePopData = null;
    }

    this.farmerDetailsService.getBaselinePopData(mappedPopName, seasonId).subscribe({
      next: (res: any) => {
        let data: any = null;
        if (res?.status && res.data) {
          data = Array.isArray(res.data) ? res.data[0] : res.data;
        }
        this.baselinePopDataCache.set(mappedPopName, data);
        if (this.activeTab === popName) {
          this.activePopData = data;
        }
        this.baselinePopLoadingMap.set(mappedPopName, false);
        this.clearTabSummariesCache();
      },
      error: () => {
        this.baselinePopErrorMap.set(mappedPopName, true);
        this.baselinePopLoadingMap.set(mappedPopName, false);
        if (this.activeTab === popName) {
          this.activePopData = null;
        }
        this.clearTabSummariesCache();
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
  getFieldVerificationEntry(key: string): Record<string, unknown> | null {
    if (!this.farmer) return null;
    return getFieldVerificationEntry(this.farmer, key);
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

  get isVerificationOfficer(): boolean {
    const details = localStorage.getItem('userDetails');
    if (details) {
      try {
        const parsed = JSON.parse(details);
        const role = parsed?.data?.role || parsed?.data?.roleName;
        return role === 'VerificationOfficer';
      } catch {}
    }
    return false;
  }

  /* ════════════════════════════════════════════════
     FIELD VERIFICATION READ-ONLY HELPER METHODS
  ════════════════════════════════════════════════ */
  isReadOnly(field: PopFieldDescriptor): boolean {
    return !field.hasVerification || field.status === 'READ_ONLY';
  }

  canVerify(field: PopFieldDescriptor): boolean {
    return !!field.hasVerification && field.status !== 'READ_ONLY';
  }

  canShowHistory(field: PopFieldDescriptor): boolean {
    return !!field.hasVerification && field.status !== 'READ_ONLY';
  }

  canEditStatus(field: PopFieldDescriptor): boolean {
    return !!field.hasVerification && field.status !== 'READ_ONLY';
  }

  /* ════════════════════════════════════════════════
     DYNAMIC RESOURCE STATUS (Centralized Config)
  ════════════════════════════════════════════════ */
  get currentResourceKey(): string {
    if (this.activeTab === 'farmers') return 'farmerDetails';
    if (this.activeTab === 'farm') return 'farm';
    return this.getSubResourceName(this.activeTab);
  }

  get currentResourceStatusConfig(): ResourceStatusConfig {
    return getResourceStatusConfig(this.currentResourceKey);
  }

  get currentResourceDisplayName(): string {
    return this.currentResourceStatusConfig.displayName;
  }

  get currentResourceId(): string | null | undefined {
    return this.currentResourceStatusConfig.idSelector(this);
  }

  get currentResourceStatus(): string {
    const rawStatus = this.currentResourceStatusConfig.statusSelector
      ? this.currentResourceStatusConfig.statusSelector(this)
      : null;
    const upper = (rawStatus || 'PENDING').toUpperCase();
    if (['VERIFIED', 'PENDING', 'UNVERIFIED'].includes(upper)) {
      return upper;
    }
    return 'PENDING';
  }

  getOverallStatusSelectClass(): string {
    const status = this.currentResourceStatus;
    if (status === 'VERIFIED') return 'status--verified';
    if (status === 'UNVERIFIED') return 'status--unverified';
    return 'status--pending';
  }

  getNewStatusBadgeClass(status: string): string {
    if (status === 'VERIFIED') return 'badge--verified status--verified';
    if (status === 'UNVERIFIED') return 'badge--unverified status--unverified';
    return 'badge--pending status--pending';
  }

  getNewStatusBtnClass(status: string): string {
    if (status === 'VERIFIED') return 'btn-status-update status--verified';
    if (status === 'UNVERIFIED') return 'btn-status-update status--unverified';
    return 'btn-status-update status--pending';
  }

  getOverallStatusConfirmIconClass(): string {
    const status = this.pendingNewStatus;
    if (status === 'VERIFIED') return 'status--verified';
    if (status === 'UNVERIFIED') return 'status--unverified';
    return 'status--pending';
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: KeyboardEvent): void {
    if (this.statusConfirmModalOpen && !this.isStatusUpdating) {
      this.cancelStatusChange();
    }
  }

  onStatusChange(event: any): void {
    const newStatus = event.target.value;
    const oldStatus = this.currentResourceStatus;
    if (newStatus === oldStatus) return;

    this.pendingNewStatus = newStatus;
    this.previousSelectElement = event.target;
    this.statusConfirmError = '';
    this.statusConfirmModalOpen = true;
  }

  cancelStatusChange(): void {
    this.statusConfirmModalOpen = false;
    this.statusConfirmError = '';
    if (this.previousSelectElement) {
      this.previousSelectElement.value = this.currentResourceStatus;
    }
    this.pendingNewStatus = '';
  }

  onStatusConfirmBackdropClick(): void {
    if (!this.isStatusUpdating) {
      this.cancelStatusChange();
    }
  }

  syncCurrentResourceStatus(newStatus: string): void {
    const key = this.currentResourceKey;
    if (key === 'farmerDetails' && this.farmer) {
      this.farmer.status = newStatus;
    } else if (key === 'farm' && this.selectedPlot) {
      this.selectedPlot.status = newStatus;
      if (this.plots && this.plots.length) {
        const p = this.plots.find((item: any) => item.id === this.selectedPlot.id);
        if (p) p.status = newStatus;
      }
    } else if (this.activePopData) {
      this.activePopData.status = newStatus;
      if (this.popType === 'baseline') {
        const cached = this.baselinePopDataCache.get(key);
        if (cached) cached.status = newStatus;
      } else {
        const cached = this.popDataCache.get(key);
        if (cached) cached.status = newStatus;
      }
    }
  }

  refreshCurrentResourceData(): void {
    const key = this.currentResourceKey;
    if (key === 'farmerDetails' && this.farmer) {
      this.loadFarmer(this.farmer.id);
    } else if (key === 'farm' && this.farmer) {
      this.loadPlots(this.farmer.id);
    } else if (this.popType === 'baseline') {
      this.baselinePopDataCache.delete(key);
      this.loadBaselinePopDataIfNeeded(this.activeTab);
    } else {
      this.popDataCache.delete(this.activeTab);
      this.loadPopDataIfNeeded(this.activeTab);
    }
  }

  confirmStatusChange(): void {
    const config = this.currentResourceStatusConfig;
    const resourceName = config.apiResource;
    const resourceId = this.currentResourceId;
    const newStatus = this.pendingNewStatus;

    if (!resourceId) {
      const errorMsg = `Cannot update status: No record ID found for ${config.displayName}`;
      this.statusConfirmError = errorMsg;
      this.toastr.error(errorMsg);
      return;
    }

    this.isStatusUpdating = true;
    this.statusConfirmError = '';
    
    this.apiService.updateResourceStatus(resourceName, resourceId, newStatus).subscribe({
      next: (res: any) => {
        this.isStatusUpdating = false;
        if (res?.status !== false) {
          this.statusConfirmModalOpen = false;
          this.toastr.success(`${config.displayName} status updated to ${newStatus} successfully.`);
          this.syncCurrentResourceStatus(newStatus);
          this.refreshCurrentResourceData();
        } else {
          const errorMsg = res?.msg || 'Failed to update status.';
          this.statusConfirmError = errorMsg;
          this.toastr.error(errorMsg);
        }
      },
      error: (err: any) => {
        this.isStatusUpdating = false;
        const errorMsg = err?.error?.message || err?.error?.msg || 'Error updating status.';
        this.statusConfirmError = errorMsg;
        this.toastr.error(errorMsg);
      }
    });
  }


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
      if (this.farmer?.aadhaarPhoto) allImages.push({ url: this.farmer.aadhaarPhoto, label: 'Aadhaar Photo' });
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
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    if (key === 'farmerMobile') return this.formatPhone(v);
    if (key === 'accountNumber') return this.maskAccount(v);
    if (key === 'dateOfRegistration') return this.formatDate(v);
    if (key === 'consent_document') {
      if (typeof v === 'string') {
        const match = v.match(/url=([^,\s}]+)/);
        if (match && match[1]) {
          return match[1];
        }
        return v;
      }
      if (typeof v === 'object') {
        return v.url || JSON.stringify(v);
      }
    }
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

  /** Exact set of farmer fields rendered in the Farmers tab sections below. */
  getFarmerSummaryFieldKeys(): string[] {
    return [
      ...this.addressFields.map(f => f.key),
      ...this.primaryFields.map(f => f.key),
      'aadhaarNumber', 'aadhaarPhoto', 'aadhaarPhotoFront', 'aadhaarPhotoBack', 'bankPassbookPhoto',
      ...this.bankFields.map(f => f.key),
      ...this.consentFields.map(f => f.key),
    ];
  }

  /** Computes the farmer overall verification summary from the same displayed fields/statuses as the sections below. */
  calculateFarmerStatistics(): VerificationStatistics {
    const fields = this.getFarmerVerifiableFieldsList();

    let verified = 0;
    let pending = 0;
    let unverified = 0;
    let readOnly = 0;

    for (const field of fields) {
      const normStatus = normalizeVerificationStatus(field.status);
      if (normStatus === 'VERIFIED') {
        verified++;
      } else if (normStatus === 'UNVERIFIED') {
        unverified++;
      } else if (normStatus === 'READ_ONLY') {
        readOnly++;
      } else {
        pending++;
      }
    }

    let total = fields.length;

    if (total === 0) {
      const st = normalizeVerificationStatus(this.farmer?.status);
      if (st === 'VERIFIED') {
        verified = 1;
        total = 1;
      } else if (st === 'UNVERIFIED') {
        unverified = 1;
        total = 1;
      } else {
        pending = 1;
        total = 1;
      }
    }

    const percentage = total > 0 ? Math.round((verified / total) * 100) : 0;
    return { total, verified, pending, unverified, readOnly, percentage };
  }

  /** Computes the Farm tab summary from the verification status of the plots shown in the Farm List below. */
  calculateFarmStatistics(): VerificationStatistics {
    let verified = 0;
    let pending = 0;
    let unverified = 0;
    let readOnly = 0;

    if (this.plots?.length) {
      for (const plot of this.plots) {
        const st = (plot.status || 'PENDING').toUpperCase();
        if (st === 'VERIFIED' || st === 'COMPLETED') {
          verified++;
        } else if (st === 'UNVERIFIED') {
          unverified++;
        } else if (st === 'READ_ONLY') {
          readOnly++;
        } else {
          pending++;
        }
      }
    }

    const total = this.plots?.length || 0;
    const percentage = total > 0 ? Math.round((verified / total) * 100) : 0;
    return { total, verified, pending, unverified, readOnly, percentage };
  }

  getFarmerVerifiableFieldsList(): Array<{ key: string, status: string }> {
    if (!this.farmer) return [];

    const farmerFieldKeys = this.getFarmerSummaryFieldKeys();

    this.logFarmerVerificationDiagnostics(farmerFieldKeys);

    return farmerFieldKeys.map(key => ({
      key,
      status: this.getFieldStatus(key)
    }));
  }

  logFarmerVerificationDiagnostics(expectedFields: string[]): void {
    if (!this.farmer) return;

    const fv = this.farmer.fieldVerification;
    const fvKeys: string[] = fv
      ? (typeof fv.keys === 'function' ? Array.from(fv.keys()) : Object.keys(fv))
      : [];

    const expectedSet = new Set(expectedFields);
    const fvSet = new Set(fvKeys);

    const missingInFv = expectedFields.filter(k => !fvSet.has(k));
    const extraInFv = fvKeys.filter((k: any) => !expectedSet.has(k) && typeof k === 'string');

    console.log('==== Farmer Verification Diagnostics ====');
    console.log('Expected UI Fields Count:', expectedFields.length);
    console.log('Expected Fields:', expectedFields);
    console.log('Actual DB fieldVerification Keys Count:', fvKeys.length);
    console.log('Actual Counted Fields:', fvKeys);
    console.log('Missing Fields (defaulted to PENDING in UI) Count:', missingInFv.length);
    console.log('Missing Fields:', missingInFv);
    console.log('Extra Fields:', extraInFv);
    console.log('==========================================');
  }

  getAddressVerifiableFields(): Array<{ key: string, status: string }> {
    if (!this.farmer) return [];
    const fields = extractLeafVerificationFields(this.farmer);
    const keys = new Set(this.addressFields.map(f => f.key));
    return fields.filter(f => keys.has(f.key));
  }

  getPrimaryVerifiableFields(): Array<{ key: string, status: string }> {
    if (!this.farmer) return [];
    const fields = extractLeafVerificationFields(this.farmer);
    const keys = new Set(this.primaryFields.map(f => f.key));
    return fields.filter(f => keys.has(f.key));
  }

  getIdentityVerifiableFields(): Array<{ key: string, status: string }> {
    if (!this.farmer) return [];
    const fields = extractLeafVerificationFields(this.farmer);
    const keys = new Set(['aadhaarNumber', 'aadhaarPhoto', 'aadhaarPhotoFront', 'aadhaarPhotoBack', 'bankPassbookPhoto']);
    return fields.filter(f => keys.has(f.key));
  }

  getBankVerifiableFields(): Array<{ key: string, status: string }> {
    if (!this.farmer) return [];
    const fields = extractLeafVerificationFields(this.farmer);
    const keys = new Set(this.bankFields.map(f => f.key));
    return fields.filter(f => keys.has(f.key));
  }

  getConsentVerifiableFields(): Array<{ key: string, status: string }> {
    if (!this.farmer) return [];
    const fields = extractLeafVerificationFields(this.farmer);
    const keys = new Set(this.consentFields.map(f => f.key));
    return fields.filter(f => keys.has(f.key));
  }

  shouldShowPopField(fieldName: string, operationItems?: any): boolean {
    if (this.popFilter === 'ALL') return true;
    return this.getFieldStatus(fieldName, operationItems) === this.popFilter;
  }

  getPopIconClass(tab: string): string {
    const icons: Record<string, string> = {
      farmOperations: 'fa-tractor',
      seedDetails: 'fa-leaf',
      sowing: 'fa-seedling',
      transplanting: 'fa-pagelines',
      landPreparation: 'fa-globe',
      irrigation: 'fa-tint',
      weeding: 'fa-cut',
      fertilizerApplications: 'fa-flask',
      harvest: 'fa-shopping-basket',
      postHarvest: 'fa-archive'
    };
    return icons[tab] || 'fa-list-alt';
  }

  getPopLabel(tab: string): string {
    const labels: Record<string, string> = {
      seedDetails: 'Seed Details',
      sowing: 'Sowing Details',
      transplanting: 'Transplanting Details',
      farmOperations: 'Farm Operations',
      landPreparation: 'Land Preparation Details',
      irrigation: 'Irrigation Details',
      weeding: 'Weeding Details',
      fertilizerApplications: 'Fertilizer Application Details',
      harvest: 'Harvest Details',
      postHarvest: 'Post Harvest Details'
    };
    return labels[tab] || this.camelToTitle(tab);
  }

  getOperationTitle(op: any, index: number): string {
    if (!op) return `Operation #${index + 1}`;

    const items = op.operationItems || op;

    // 1. Check nested array items (fertilizer, pesticides, chemicals)
    if (Array.isArray(items.fertilizer) && items.fertilizer.length > 0) {
      const fertType = items.fertilizer[0]?.typeOfApplication;
      if (fertType && typeof fertType === 'string' && fertType.trim()) {
        return this.camelToTitle(fertType.trim());
      }
      const fertName = items.fertilizer[0]?.nameOfTheFertilizer;
      if (fertName && typeof fertName === 'string' && fertName.trim()) {
        return this.camelToTitle(fertName.trim());
      }
    }

    if (Array.isArray(items.pesticides) && items.pesticides.length > 0) {
      const pestType = items.pesticides[0]?.typeOfApplication || items.pesticides[0]?.nameOfThePesticide;
      if (pestType && typeof pestType === 'string' && pestType.trim()) {
        return this.camelToTitle(pestType.trim());
      }
    }

    if (Array.isArray(items.chemicals) && items.chemicals.length > 0) {
      const chemType = items.chemicals[0]?.chemicalName || items.chemicals[0]?.nameOfThePesticide;
      if (chemType && typeof chemType === 'string' && chemType.trim()) {
        return this.camelToTitle(chemType.trim());
      }
    }

    // 2. Check direct properties on operationItems
    if (items.typeOfApplication && typeof items.typeOfApplication === 'string' && items.typeOfApplication.trim()) {
      return this.camelToTitle(items.typeOfApplication.trim());
    }

    if (items.organicInputType && typeof items.organicInputType === 'string' && items.organicInputType.trim()) {
      return this.camelToTitle(items.organicInputType.trim());
    }

    if (items.nameOfThePesticide && typeof items.nameOfThePesticide === 'string' && items.nameOfThePesticide.trim()) {
      return this.camelToTitle(items.nameOfThePesticide.trim());
    }

    if (items.nameOfTheFossilFuel && typeof items.nameOfTheFossilFuel === 'string' && items.nameOfTheFossilFuel.trim()) {
      return this.camelToTitle(items.nameOfTheFossilFuel.trim());
    }

    // 3. Operation metadata on op
    if (op.operationName && typeof op.operationName === 'string' && op.operationName.trim()) {
      return this.camelToTitle(op.operationName.trim());
    }

    if (op.operationType && typeof op.operationType === 'string' && op.operationType.trim()) {
      return this.camelToTitle(op.operationType.trim());
    }

    return `Operation #${index + 1}`;
  }

  getPopFields(data: any): PopFieldDescriptor[] {
    if (!data || typeof data !== 'object') return [];
    
    const fields: PopFieldDescriptor[] = [];

    const omittedKeys = new Set([
      'id', '_id', 'seasonId', 'plotId', 'farmerId', 'createdAt', 'updatedAt',
      'addedById', 'addedByName', 'updatedById', 'updatedByName', 'status',
      'auditLogs', 'fieldVerification', 'objectId', '__v', 'operations',
      'isReferancePhotoAvailable', 'isPlotLivePhotoAvailable', 'isPlotDocumentPhotoAvailable',
      'machineTypeId', 'brandOfMachineId', 'seedTreatmentTypeId', 'typeOfSeedTreatmentId', 'chemicalTypeId',
      'blobName', 'url', 'coords', 'originalName', 'timeStamp'
    ]);

    const customLabels: Record<string, string> = {
      referancePhoto: 'Reference Photo',
      wetPhotograph: 'Wet Photograph',
      dryPhotograph: 'Dry Photograph',
      waterLoggedPhotograph: 'Water Logged Photograph',
      plotDocumentPhoto: 'Plot Document Photo',
      plotLivePhoto: 'Plot Live Photo',
      dateOfOperation: 'Date Of Operation',
      dateOfApplication: 'Date Of Application',
      dryDate: 'Dry Date',
      wetDate: 'Wet Date',
      water_depth_cm: 'Water Depth (CM)',
      typicalWaterLevelTopSurfaceCm: 'Typical Water Level Top Surface (CM)',
      durationOfFloodingPrePlantationDays: 'Duration Of Flooding Pre-Plantation (Days)',
      howManyDaysYouWillKeepLandUnderSubmergedCondition: 'Submerged Condition Duration (Days)',
      isControlledIrrigationFaclitiesAvalible: 'Controlled Irrigation Facilities Available',
      isControlledDrainageFaclitiesAvalible: 'Controlled Drainage Facilities Available',
      sourceOfIrrigation: 'Source Of Irrigation',
      pumpType: 'Pump Type',
      pumpCompanyName: 'Pump Company Name',
      pumpHP: 'Pump HP',
      diameterOfBoreOutletPipePumpInInches: 'Diameter Of Bore Outlet Pipe (Inches)',
      depthOfBorewell: 'Depth Of Borewell',
      totalNoOfIrrigationGiven: 'Total No. Of Irrigation Given',
      howManyHoursForIrrigation: 'Hours For Irrigation',
      averageIrrigationHours: 'Average Irrigation Hours',
      unitCostPerAcre: 'Unit Cost Per Acre',
      fuelCostPerAcre: 'Fuel Cost Per Acre',
      noOFLaboursForIrrigation: 'No. Of Labours For Irrigation',
      isMachineHired: 'Is Machine Hired',
      machineRentPerAcre: 'Machine Rent Per Acre',
      isLabour: 'Labour Used',
      hiredMaleLabours: 'Hired Male Labours',
      hiredFemaleLabours: 'Hired Female Labours',
      wagesPerDayPerMale: 'Male Wage Per Day',
      wagesPerDayPerFemale: 'Female Wage Per Day',
      domesticMaleLabours: 'Domestic Male Labours',
      domesticFemaleLabours: 'Domestic Female Labours',
      contractual: 'Contractual Labour',
      costPerAcre: 'Total Cost Per Acre',
      isOrganicInputsApplied: 'Is Organic Inputs Applied',
      organicInputType: 'Organic Input Type',
      quantityInKgPerAcre: 'Quantity (KG / Acre)',
      typeOfApplication: 'Type Of Application',
      nameOfTheFertilizer: 'Name Of Fertilizer',
      costOfTheFertilizer: 'Cost Of Fertilizer',
      quantityPerAcre: 'Quantity Per Acre',
      unit: 'Unit',
      nameOfThePesticide: 'Name Of Pesticide',
      sowingDepthInCms: 'Sowing Depth (CMS)',
      cropDensityRowToRowInCms: 'Crop Density Row To Row (CMS)',
      cropDensityPlantToPlantInCms: 'Crop Density Plant To Plant (CMS)',
      daysTo50PercentFlowering: 'Days To 50% Flowering',
      numberOfTillersOrHill: 'Number Of Tillers / Hill',
      numberOfPaniclesOrHill: 'Number Of Panicles / Hill',
      numberOfPodsOrPlant: 'Number Of Pods / Plant',
      numberOfCobsOrPlant: 'Number Of Cobs / Plant',
      cobLength: 'Cob Length (CMS)',
      numberOfFilledGrainsPerPanicle: 'Number Of Filled Grains / Panicle',
      plantHeightAfter30DaysInCms: 'Plant Height After 30 Days (CMS)',
      plantHeightAfter30DaysInCmsPhoto: 'Plant Height After 30 Days Photo',
      plantHeightAfter60DaysInCms: 'Plant Height After 60 Days (CMS)',
      plantHeightAfter60DaysInCmsPhoto: 'Plant Height After 60 Days Photo',
      plantHeightAfter90DaysInCms: 'Plant Height After 90 Days (CMS)',
      plantHeightAfter90DaysInCmsPhoto: 'Plant Height After 90 Days Photo',
      floweringOrAnthesisDateGreaterThen50Field: 'Flowering / Anthesis Date (>50%)',
      floweringOrAnthesisDateGreaterThen50FieldPhoto: 'Flowering / Anthesis Field Photo',
      tillerOrLeavesNumbersAt60Days: 'Tillers / Leaves At 60 Days',
      aboveGroundBioMass3SquareMeterPerArea: 'Above Ground Biomass (3 Sq.m)',
      grainYieldIn3SqmPerArea: 'Grain Yield (3 Sq.m)',
      yieldPerAcreInQuintals: 'Yield Per Acre (Quintals)',
      last_3yrs_history: 'Last 3 Years Yield History',
      year: 'Year',
      yield_per_acre_quintals: 'Yield Per Acre (Quintals)',
      residueManagement: 'Residue Management',
      residue_management_last_3yrs: 'Residue Management (Last 3 Years)',
      isThreshing: 'Is Threshing Performed',
      isDrying: 'Is Drying Performed',
      isStorage: 'Is Storage Used',
      materialUsed: 'Material Used',
      totalAmountForPurchasingTheMaterialPerAcre: 'Purchasing Material Amount Per Acre',
      transportationCostForUsingVehicle: 'Transportation Cost For Vehicle',
      doYouUseAnyChemicalTreatmentForTheStoragePurpose: 'Chemical Treatment Used For Storage',
      transportationCostFromHarvestToStorage: 'Transportation Cost From Harvest To Storage',
      netEconomicYieldAfterDrying: 'Net Economic Yield After Drying',
      sellingPriceOfQuintal: 'Selling Price Per Quintal',
      packingCostPerAcre: 'Packing Cost Per Acre',
      dateOfHarvest: 'Date Of Harvest',
      riceYieldInQuintals: 'Rice Yield (Quintals)',
      riceHarvestInQuintals: 'Rice Harvest (Quintals)',
      burningBiomassResidue: 'Burning Biomass Residue',
      biomassResidueUsedFor: 'Biomass Residue Used For',
      nameOfTheFossilFuel: 'Name Of Fossil Fuel',
      quantityPerSeasonInLitres: 'Quantity Per Season (Litres)',
      isReferancePhotoAvailable: 'Reference Photo Available',
      method: 'Management Method',
      percentage: 'Percentage',
      isTillageDoneInLast3Years: 'Tillage Done In Last 3 Years',
      averageTillageDepthinKharifInCm: 'Average Tillage Depth In Kharif (CM)',
      averageTillageDepthinRabiInCm: 'Average Tillage Depth In Rabi (CM)',
      numberOfTillageOperations: 'Number Of Tillage Operations',
      isIrrigationFacilitiesAvailable: 'Irrigation Facilities Available',
      pumpTypeOfBore: 'Pump Type',
      diameterOfPump: 'Diameter Of Pump (Inches)',
      kharifIrrigation: 'Kharif Irrigation',
      rabiIrrigation: 'Rabi Irrigation',
      numberOfDays: 'Number Of Days',
      averageTimePerAcreInHours: 'Average Time Per Acre (Hours)',
      isNitrogenFertilizerApplied: 'Nitrogen Fertilizer Applied',
      avgQunatityInKharifInKg: 'Average Quantity In Kharif (KG)',
      avgQunatityInRabiInKg: 'Average Quantity In Rabi (KG)',
      isOrganicAmendmentApplied: 'Organic Amendment Applied',
      calciticLimestoneDolomite: 'Calcitic Limestone / Dolomite',
      biochar: 'Biochar',
      methanotrophs: 'Methanotrophs',
      isApplied: 'Applied',
      quantityInKg: 'Quantity (KG)',
      isFossilFuelUsedForMachinery: 'Fossil Fuel Used For Machinery',
      typeOfFuel: 'Type Of Fuel',
      kharifSeasonQuantityPerAcreLitres: 'Kharif Quantity Per Acre (Litres)',
      rabiSeasonQuantityPerAcreLitres: 'Rabi Quantity Per Acre (Litres)',
      kharifPaddyYieldPerAcreQuintals: 'Kharif Paddy Yield Per Acre (Quintals)',
      rabiPaddyYieldPerAcreQuintals: 'Rabi Paddy Yield Per Acre (Quintals)',
      kharifCropResiduePerAcreQuintals: 'Kharif Crop Residue Per Acre (Quintals)',
      rabiCropResiduePerAcreQuintals: 'Rabi Crop Residue Per Acre (Quintals)',
      isCropResidueBurnt: 'Crop Residue Burnt',
      burntPercentage: 'Burnt Percentage (%)',
      leftPercentage: 'Left Percentage (%)',
      finalUse: 'Final Use'
    };

    const parseObject = (
      obj: any,
      fvObj: any,
      groupHeader: string = '',
      parentAuditLogs: any[] = [],
      currentObjId?: string,
      opIdx?: number,
      itemIdx?: number,
      currentFertilizerItemId?: string
    ) => {
      if (!obj || typeof obj !== 'object') return;

      const fv = fvObj || obj.fieldVerification || {};
      const auditLogs = obj.auditLogs || parentAuditLogs || [];

      // 1. parentId = fertilizerApplication.id
      const rootParentId = this.activePopData?.id || this.activePopData?._id || data?.id || data?._id;

      // 2. operationObjectId = operation.objectId (used as objectId for verification API)
      const opObjectId = currentObjId || data?.objectId || obj?.objectId || (obj.id && obj.id !== rootParentId ? obj.id : undefined);

      // 3. innerObjectId / fertilizerItemId = fertilizer.innerObjectId
      const fertItemId = currentFertilizerItemId || obj?.innerObjectId || obj?.fertilizerItemId || (obj._id && obj._id !== opObjectId ? obj._id : undefined);

      const recId = rootParentId;
      const targetObjId = opObjectId || fertItemId;
      const currentResourceName = this.getSubResourceName(this.activeTab);

      const fvKeys = Object.keys(fv);
      const dataKeys = Object.keys(obj).filter(k => !omittedKeys.has(k));

      const orderedKeys: string[] = [];
      const addedKeys = new Set<string>();

      fvKeys.forEach(k => {
        if (dataKeys.includes(k) && !addedKeys.has(k)) {
          orderedKeys.push(k);
          addedKeys.add(k);
        }
      });

      dataKeys.forEach(k => {
        if (!addedKeys.has(k)) {
          orderedKeys.push(k);
          addedKeys.add(k);
        }
      });

      orderedKeys.forEach(key => {
        const rawVal = obj[key];
        const fvVal = typeof fv.get === 'function' ? fv.get(key) : fv[key];
        const hasVerification = fvVal !== undefined && fvVal !== null;
        const status: 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY' = hasVerification
          ? (fvVal?.status || 'PENDING')
          : 'READ_ONLY';

        const label = customLabels[key] || this.camelToTitle(key);

        // A. Photo field detection
        const isPhotoObj = key === 'referancePhoto' || key === 'plotDocumentPhoto' || key === 'plotLivePhoto' ||
          key === 'wetPhotograph' || key === 'dryPhotograph' || key === 'waterLoggedPhotograph' ||
          key === 'plantHeightAfter30DaysInCmsPhoto' || key === 'plantHeightAfter60DaysInCmsPhoto' ||
          key === 'plantHeightAfter90DaysInCmsPhoto' || key === 'floweringOrAnthesisDateGreaterThen50FieldPhoto' ||
          key.toLowerCase().includes('photo') || key.toLowerCase().includes('image') || key.toLowerCase().includes('photograph') ||
          (typeof rawVal === 'object' && rawVal !== null && !Array.isArray(rawVal) && ('url' in rawVal || 'blobName' in rawVal));

        if (isPhotoObj) {
          const photoUrl = (typeof rawVal === 'object' && rawVal !== null && 'url' in rawVal) ? (rawVal.url || '') : (typeof rawVal === 'string' ? rawVal : '');
          const rawCoords = (typeof rawVal === 'object' && rawVal !== null && Array.isArray(rawVal.coords))
            ? rawVal.coords.filter((c: any) => c && String(c).trim() !== '')
            : [];
          const timeStamp = (typeof rawVal === 'object' && rawVal !== null && 'timeStamp' in rawVal) ? rawVal.timeStamp : '';
          const fileName = (typeof rawVal === 'object' && rawVal !== null) ? (rawVal.originalName || rawVal.blobName || '') : '';

          fields.push({
            key,
            label,
            rawValue: rawVal,
            formattedValue: photoUrl ? '' : 'No Photo Uploaded',
            isPhoto: true,
            photoUrl,
            photoUploadedAt: timeStamp ? (this.formatDate(timeStamp) || 'Not Provided') : 'Not Provided',
            photoCoords: rawCoords,
            photoFileName: fileName,
            hasVerification,
            status,
            fieldType: 'photo',
            auditLogs: (auditLogs || []).filter((l: any) => l.fieldName === key),
            groupLabel: groupHeader,
            recordId: recId,
            parentId: recId,
            objectId: targetObjId,
            operationObjectId: opObjectId,
            fertilizerItemId: fertItemId,
            resourceName: currentResourceName,
            operationIndex: opIdx,
            itemIndex: itemIdx
          });
          return;
        }

        // B. Nested Array of Objects (e.g. last_3yrs_history, residue_management_last_3yrs or chemicals: [...])
        if (Array.isArray(rawVal)) {
          const isTableArray = key === 'last_3yrs_history' || key === 'residue_management_last_3yrs' ||
            (rawVal.length > 0 && rawVal.every(item => typeof item === 'object' && item !== null && !item.fieldVerification));

          if (isTableArray) {
            let rows: any[] = [];
            let tableColumns: Array<{ key: string, label: string }> = [];

            if (key === 'residue_management_last_3yrs') {
              tableColumns = [
                { key: 'year', label: 'Year' },
                { key: 'method', label: 'Management Method' },
                { key: 'percentage', label: 'Percentage' }
              ];
              rawVal.forEach((yItem: any) => {
                const yr = yItem.year || '—';
                if (Array.isArray(yItem.management_methods)) {
                  yItem.management_methods.forEach((mItem: any) => {
                    rows.push({
                      year: yr,
                      method: mItem.method || mItem.managementMethod || '—',
                      percentage: (mItem.percentage !== undefined && mItem.percentage !== null) ? `${mItem.percentage}%` : '—'
                    });
                  });
                } else {
                  rows.push({ year: yr, method: yItem.method || '—', percentage: yItem.percentage || '—' });
                }
              });
            } else {
              const sample = rawVal[0] || {};
              const colKeys = Object.keys(sample).filter(k => k !== '_id' && k !== 'id');
              tableColumns = colKeys.map(ck => ({
                key: ck,
                label: customLabels[ck] || this.camelToTitle(ck)
              }));
              rows = rawVal;
            }

            fields.push({
              key,
              label,
              rawValue: rawVal,
              formattedValue: '',
              isPhoto: false,
              isTable: true,
              tableData: rows,
              tableColumns,
              photoUrl: '', photoUploadedAt: '', photoCoords: [], photoFileName: '',
              hasVerification,
              status,
              fieldType: 'table',
              auditLogs: (auditLogs || []).filter((l: any) => l.fieldName === key),
              groupLabel: groupHeader,
              recordId: recId,
              parentId: recId,
              objectId: targetObjId,
              operationObjectId: opObjectId,
              fertilizerItemId: fertItemId,
              resourceName: currentResourceName,
              operationIndex: opIdx,
              itemIndex: itemIdx
            });
            return;
          }

          rawVal.forEach((item: any, idx: number) => {
            if (typeof item === 'object' && item !== null) {
              const singularLabel = (label.endsWith('s') && label.length > 3) ? label.slice(0, -1) : label;
              const itemHeader = groupHeader ? `${groupHeader} › ${singularLabel} #${idx + 1}` : `${singularLabel} #${idx + 1}`;
              const itemFv = item.fieldVerification || fv[key]?.fieldVerification || {};
              const itemAudit = item.auditLogs || [];
              const itemFertId = item.innerObjectId || item.fertilizerItemId || item.id || item._id;
              // Keep opObjectId as operation.objectId for verification, pass itemFertId as fertilizerItemId
              parseObject(item, itemFv, itemHeader, itemAudit, opObjectId, opIdx, idx, itemFertId);
            }
          });
          return;
        }

        // C. Nested single object (not photo wrapper)
        if (typeof rawVal === 'object' && rawVal !== null) {
          if (hasVerification) {
            const itemKeys = Object.keys(rawVal).filter(k => !omittedKeys.has(k) && k !== '_id' && k !== 'id');
            const groupItems = itemKeys.map(ik => {
              const itemVal = rawVal[ik];
              const itemLabel = customLabels[ik] || this.camelToTitle(ik);
              let formattedVal = '—';
              if (itemVal !== null && itemVal !== undefined && String(itemVal).trim() !== '') {
                if (typeof itemVal === 'boolean') {
                  formattedVal = itemVal ? 'Yes' : 'No';
                } else if (ik.toLowerCase().includes('date')) {
                  formattedVal = this.formatDate(itemVal) || '—';
                } else {
                  formattedVal = String(itemVal);
                }
              }
              return { label: itemLabel, value: formattedVal };
            });

            fields.push({
              key,
              label,
              rawValue: rawVal,
              formattedValue: '',
              isPhoto: false,
              isTable: false,
              isGroupObject: true,
              groupItems,
              photoUrl: '', photoUploadedAt: '', photoCoords: [], photoFileName: '',
              hasVerification,
              status,
              fieldType: 'group',
              auditLogs: (auditLogs || []).filter((l: any) => l.fieldName === key),
              groupLabel: groupHeader,
              recordId: recId,
              parentId: recId,
              objectId: targetObjId,
              operationObjectId: opObjectId,
              fertilizerItemId: fertItemId,
              resourceName: currentResourceName,
              operationIndex: opIdx,
              itemIndex: itemIdx
            });
            return;
          }

          const nestedFv = rawVal.fieldVerification || fv[key]?.fieldVerification || {};
          parseObject(rawVal, nestedFv, groupHeader ? `${groupHeader} › ${label}` : label, auditLogs, opObjectId, opIdx, itemIdx, fertItemId);
          return;
        }

        // D. Currency field detection
        const isCurrency = key.toLowerCase().includes('cost') || key.toLowerCase().includes('rent') ||
          key.toLowerCase().includes('wage') || key.toLowerCase().includes('price') ||
          key.toLowerCase().includes('amountacurred') || key.toLowerCase().includes('amountusedfor');

        if (isCurrency) {
          let formattedValue = '—';
          if (rawVal !== null && rawVal !== undefined && String(rawVal).trim() !== '' && String(rawVal).trim().toLowerCase() !== 'select') {
            formattedValue = '₹' + rawVal;
          }
          fields.push({
            key, label, rawValue: rawVal, formattedValue, isPhoto: false,
            photoUrl: '', photoUploadedAt: '', photoCoords: [], photoFileName: '',
            hasVerification, status, fieldType: 'currency',
            auditLogs: (auditLogs || []).filter((l: any) => l.fieldName === key),
            groupLabel: groupHeader, recordId: recId, parentId: recId, objectId: targetObjId,
            operationObjectId: opObjectId, fertilizerItemId: fertItemId,
            resourceName: currentResourceName, operationIndex: opIdx, itemIndex: itemIdx
          });
          return;
        }

        // E. Date field detection
        const isDate = key.toLowerCase().includes('date') || (typeof rawVal === 'string' && /^\d{4}-\d{2}-\d{2}/.test(rawVal));
        if (isDate) {
          let formattedValue = '—';
          if (rawVal !== null && rawVal !== undefined && String(rawVal).trim() !== '' && String(rawVal).trim().toLowerCase() !== 'select') {
            formattedValue = this.formatDate(rawVal) || '—';
          }
          fields.push({
            key, label, rawValue: rawVal, formattedValue, isPhoto: false,
            photoUrl: '', photoUploadedAt: '', photoCoords: [], photoFileName: '',
            hasVerification, status, fieldType: 'date',
            auditLogs: (auditLogs || []).filter((l: any) => l.fieldName === key),
            groupLabel: groupHeader, recordId: recId, parentId: recId, objectId: targetObjId,
            operationObjectId: opObjectId, fertilizerItemId: fertItemId,
            resourceName: currentResourceName, operationIndex: opIdx, itemIndex: itemIdx
          });
          return;
        }

        // F. Boolean field detection
        if (typeof rawVal === 'boolean') {
          fields.push({
            key, label, rawValue: rawVal,
            formattedValue: rawVal === true ? 'Yes' : 'No',
            isPhoto: false, photoUrl: '', photoUploadedAt: '', photoCoords: [], photoFileName: '',
            hasVerification, status, fieldType: 'boolean',
            auditLogs: (auditLogs || []).filter((l: any) => l.fieldName === key),
            groupLabel: groupHeader, recordId: recId, parentId: recId, objectId: targetObjId,
            operationObjectId: opObjectId, fertilizerItemId: fertItemId,
            resourceName: currentResourceName, operationIndex: opIdx, itemIndex: itemIdx
          });
          return;
        }

        // G. Number field detection
        if (typeof rawVal === 'number') {
          fields.push({
            key, label, rawValue: rawVal,
            formattedValue: String(rawVal),
            isPhoto: false, photoUrl: '', photoUploadedAt: '', photoCoords: [], photoFileName: '',
            hasVerification, status, fieldType: 'number',
            auditLogs: (auditLogs || []).filter((l: any) => l.fieldName === key),
            groupLabel: groupHeader, recordId: recId, parentId: recId, objectId: targetObjId,
            operationObjectId: opObjectId, fertilizerItemId: fertItemId,
            resourceName: currentResourceName, operationIndex: opIdx, itemIndex: itemIdx
          });
          return;
        }

        // H. Text / Fallback
        let formattedValue = '—';
        if (rawVal !== null && rawVal !== undefined && String(rawVal).trim() !== '' && String(rawVal).trim().toLowerCase() !== 'select') {
          formattedValue = String(rawVal);
        }
        fields.push({
          key, label, rawValue: rawVal, formattedValue, isPhoto: false,
          photoUrl: '', photoUploadedAt: '', photoCoords: [], photoFileName: '',
          hasVerification, status, fieldType: 'text',
          auditLogs: (auditLogs || []).filter((l: any) => l.fieldName === key),
          groupLabel: groupHeader, recordId: recId, parentId: recId, objectId: targetObjId,
          operationObjectId: opObjectId, fertilizerItemId: fertItemId,
          resourceName: currentResourceName, operationIndex: opIdx, itemIndex: itemIdx
        });
      });
    };

    parseObject(data, data.fieldVerification);
    return fields;
  }

  formatTableCell(val: any): string {
    if (val === null || val === undefined || String(val).trim() === '') return '—';
    return String(val);
  }

  getFilteredPopFields(data: any): PopFieldDescriptor[] {
    const fields = this.getPopFields(data);
    if (this.popFilter === 'ALL') return fields;
    if (this.popFilter === 'READ_ONLY') {
      return fields.filter(f => !f.hasVerification || f.status === 'READ_ONLY');
    }
    return fields.filter(f => f.hasVerification && f.status === this.popFilter);
  }

  private parsedDataCache = new Map<string, { mainFields: PopFieldDescriptor[], groups: Array<{ label: string, fields: PopFieldDescriptor[] }> }>();

  getPopParsedData(data: any): { mainFields: PopFieldDescriptor[], groups: Array<{ label: string, fields: PopFieldDescriptor[] }> } {
    if (!data || typeof data !== 'object') return { mainFields: [], groups: [] };

    const dataKey = data.objectId || data._id || data.id || (typeof data === 'object' ? JSON.stringify(data).slice(0, 150) : 'data');
    const cacheKey = dataKey + '_' + this.popFilter + '_' + (data.updatedAt || '');
    if (this.parsedDataCache.has(cacheKey)) {
      return this.parsedDataCache.get(cacheKey)!;
    }

    const allFields = this.getFilteredPopFields(data);
    const mainFields: PopFieldDescriptor[] = [];
    const groupsMap = new Map<string, PopFieldDescriptor[]>();

    allFields.forEach(field => {
      if (field.groupLabel) {
        if (!groupsMap.has(field.groupLabel)) {
          groupsMap.set(field.groupLabel, []);
        }
        groupsMap.get(field.groupLabel)!.push(field);
      } else {
        mainFields.push(field);
      }
    });

    const groups: Array<{ label: string, fields: PopFieldDescriptor[] }> = [];
    groupsMap.forEach((fields, label) => {
      groups.push({ label, fields });
    });

    const result = { mainFields, groups };
    this.parsedDataCache.set(cacheKey, result);
    return result;
  }

  trackByFieldKey(index: number, field: any): string {
    return field ? String(field.key || field.recordId || index) : String(index);
  }

  trackByGroupLabel(index: number, group: any): string {
    return group ? String(group.label || index) : String(index);
  }

  trackByOpIndex(index: number, op: any): string {
    return op ? String(op.objectId || op._id || op.operationName || index) : String(index);
  }

  getOperationFields(op: any): PopFieldDescriptor[] {
    return this.getPopFields(op?.operationItems || op);
  }

  getFilteredFieldsForOperation(op: any): PopFieldDescriptor[] {
    return this.getFilteredPopFields(op?.operationItems || op);
  }

  getVerificationObjectId(field: PopFieldDescriptor | any, operation?: any): string | undefined {
    return field?.operationObjectId || operation?.objectId || field?.objectId;
  }

  getVerificationInnerObjectId(field: PopFieldDescriptor | any): string | undefined {
    return field?.innerObjectId || field?.fertilizerItemId;
  }

  /** Flattens every displayed field descriptor for a POP document (main + all operations), matching the sections below. */
  getAllPopFields(data: any): PopFieldDescriptor[] {
    if (!data || typeof data !== 'object') return [];

    const fields: PopFieldDescriptor[] = [];
    fields.push(...this.getPopFields(data));

    if (Array.isArray(data.operations)) {
      data.operations.forEach((op: any) => {
        fields.push(...this.getPopFields(op.operationItems || op));
      });
    }

    return fields;
  }

  /** Computes a POP tab summary from the same displayed field descriptors used by the sections/filter chips below. */
  calculatePopFieldsStatistics(data: any): VerificationStatistics {
    const fields = this.getAllPopFields(data);

    let verified = 0;
    let pending = 0;
    let unverified = 0;
    let readOnly = 0;

    for (const field of fields) {
      const st = (field.status || 'PENDING').toUpperCase();
      if (st === 'VERIFIED') {
        verified++;
      } else if (st === 'UNVERIFIED') {
        unverified++;
      } else if (st === 'READ_ONLY') {
        readOnly++;
      } else {
        pending++;
      }
    }

    let total = fields.length;

    if (total === 0) {
      const st = (data?.status || 'PENDING').toUpperCase();
      if (st === 'VERIFIED' || st === 'COMPLETED') {
        verified = 1;
        total = 1;
      } else if (st === 'UNVERIFIED') {
        unverified = 1;
        total = 1;
      } else {
        pending = 1;
        total = 1;
      }
    }

    const percentage = total > 0 ? Math.round((verified / total) * 100) : 0;
    return { total, verified, pending, unverified, readOnly, percentage };
  }

  /** Computes a baseline POP tab summary from the exact field keys rendered by the baseline container cards + photo evidence below. */
  calculateBaselineStatistics(data: any, resourceName: string): VerificationStatistics {
    const staticKeys = BASELINE_POP_DISPLAYED_FIELDS[resourceName] || [];
    const fv = data?.fieldVerification;

    const getStatus = (key: string): string => {
      if (!fv) return 'PENDING';
      const statusObj = typeof fv.get === 'function' ? fv.get(key) : fv[key];
      return statusObj?.status || 'PENDING';
    };

    let verified = 0;
    let pending = 0;
    let unverified = 0;
    let readOnly = 0;

    const count = (st: string) => {
      const upper = (st || 'PENDING').toUpperCase();
      if (upper === 'VERIFIED') {
        verified++;
      } else if (upper === 'UNVERIFIED') {
        unverified++;
      } else if (upper === 'READ_ONLY') {
        readOnly++;
      } else {
        pending++;
      }
    };

    const counted = new Set<string>();
    for (const key of staticKeys) {
      count(getStatus(key));
      counted.add(key);
    }

    // Photo Evidence section fields (mirrors getPopImageFields in the baseline container)
    if (data && typeof data === 'object') {
      const excluded = new Set([
        '_id', '__v', 'id', 'seasonId', 'plotId', 'farmerId',
        'addedById', 'updatedById', 'addedByName', 'updatedByName',
        'createdAt', 'updatedAt', 'auditLogs', 'fieldVerification', 'status',
      ]);
      for (const key of Object.keys(data)) {
        if (excluded.has(key) || counted.has(key)) continue;
        const val = data[key];
        if (val && typeof val === 'object' && !Array.isArray(val) && val.url) {
          count(getStatus(key));
          counted.add(key);
        }
      }
    }

    let total = counted.size;

    if (total === 0) {
      const st = (data?.status || 'PENDING').toUpperCase();
      if (st === 'VERIFIED' || st === 'COMPLETED') {
        verified = 1;
        total = 1;
      } else if (st === 'UNVERIFIED') {
        unverified = 1;
        total = 1;
      } else {
        pending = 1;
        total = 1;
      }
    }

    const percentage = total > 0 ? Math.round((verified / total) * 100) : 0;
    return { total, verified, pending, unverified, readOnly, percentage };
  }

  getPopVerifiableFieldsList(): Array<{ key: string, status: string }> {
    if (!this.activePopData) return [];

    return this.getAllPopFields(this.activePopData).map(f => ({
      key: f.key,
      status: f.status
    }));
  }

  getPopReadOnlyFieldsCount(): number {
    return 0;
  }

  hasAnyOpFieldsMatch(): boolean {
    if (!this.activePopData?.operations?.length) return false;
    return this.activePopData.operations.some((op: any) => this.getFilteredPopFields(op.operationItems || op).length > 0);
  }

  parseConsentDocument(str: string): any {
    if (!str || typeof str !== 'string') return null;
    let content = str.trim();
    if (content.startsWith('{') && content.endsWith('}')) {
      content = content.slice(1, -1);
    }
    const result: any = {
      originalName: '',
      blobName: '',
      url: '',
      timeStamp: '',
      coords: []
    };
    const regex = /(\w+)=([^,]*?|\[[^\]]*?\])(?=\s*(?:,\s*\w+=|$))/g;
    let match;
    while ((match = regex.exec(content)) !== null) {
      const key = match[1];
      let val = match[2].trim();
      if (key === 'coords') {
        if (val.startsWith('[') && val.endsWith(']')) {
          const inner = val.slice(1, -1).trim();
          if (inner) {
            result.coords = inner.split(',').map(numStr => parseFloat(numStr.trim())).filter(n => !isNaN(n));
          }
        }
      } else {
        result[key] = val;
      }
    }
    return result;
  }

  shouldShowConsentDocCard(): boolean {
    if (this.consentFilter === 'ALL') return true;
    return this.getFieldStatus('consent_document') === this.consentFilter;
  }

  /** Convert camelCase to Title Case with spaces */
  camelToTitle(str: string): string {
    if (!str) return '';
    const result = str.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
}
