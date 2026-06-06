import { Component, OnInit, HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { ImageViewerService } from 'src/app/shared/services/image-viewer.service';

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

/** Fields that should NOT be rendered as user-facing field cards */
const EXCLUDED_POP_FIELDS = new Set([
  '_id', '__v', 'id', 'seasonId', 'plotId', 'farmerId',
  'addedById', 'updatedById', 'addedByName', 'updatedByName',
  'createdAt', 'updatedAt', 'auditLogs', 'fieldVerification', 'status'
]);

// ─── Interfaces ───────────────────────────────────────────────────────────────

export type TabKey = 'farmers' | 'farm' | string;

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
  'UNVERIFIED' | 'VERIFIED' | 'EDIT_REQUESTED' | 'CLARIFICATION_REQUESTED' | 'IN_REVIEW';

// ─── Component ────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-farmer-details',
  templateUrl: './farmer-details.component.html',
  styleUrls: ['./farmer-details.component.scss'],
})
export class FarmerDetailsComponent implements OnInit {

  /* ─── Data ─────────────────────────────────── */
  farmer: any = null;
  plots: any[] = [];
  loading = true;
  plotsLoading = false;
  error = false;
  errorMessage = '';

  /* ─── Season / POPs ─────────────────────────── */
  dynamicSeasonId: string | null = null;
  seasonData: any = null;
  seasonLoading = false;
  seasonError = false;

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
    { key: 'bankName',          label: 'Bank Name'       },
    { key: 'branchName',        label: 'Branch Name'     },
    { key: 'ifscCode',          label: 'IFSC Code'       },
    { key: 'accountNumber',     label: 'Account Number'  },
    { key: 'accountType',       label: 'Account Type'    },
    { key: 'accountHolderName', label: 'Account Holder'  },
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

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private toastr: ToastrService,
    private imageViewer: ImageViewerService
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
  }

  /* ════════════════════════════════════════════════
     DATA LOADING — FARMER
  ════════════════════════════════════════════════ */
  loadFarmer(id: string): void {
    this.loading = true;
    this.error = false;
    this.apiService.getFarmerById(id).subscribe({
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
     DATA LOADING — PLOTS → SEASON → POP TABS
  ════════════════════════════════════════════════ */
  loadPlots(farmerId: string): void {
    this.plotsLoading = true;
    this.apiService.getPlotsByFarmerId(farmerId).subscribe({
      next: (res: any) => {
        if (res?.status && res.data) {
          this.plots = res.data;
          // Find the first plot that has an active dynamic season
          const plotWithSeason = this.plots.find(p => p.dynamicSeasonId);
          if (plotWithSeason?.dynamicSeasonId) {
            this.dynamicSeasonId = plotWithSeason.dynamicSeasonId;
            this.loadSeasonAndBuildTabs(this.dynamicSeasonId!);
          }
        }
        this.plotsLoading = false;
      },
      error: () => { this.plotsLoading = false; },
    });
  }

  loadSeasonAndBuildTabs(seasonId: string): void {
    this.seasonLoading = true;
    this.seasonError = false;
    this.apiService.getSeasonDetailsById(seasonId).subscribe({
      next: (res: any) => {
        if (res?.status && res.data) {
          // The API returns an array even for single ID queries
          const seasonDoc = Array.isArray(res.data) ? res.data[0] : res.data;
          this.seasonData = seasonDoc;
          this.buildPopTabs(seasonDoc);
        }
        this.seasonLoading = false;
      },
      error: () => {
        this.seasonError = true;
        this.seasonLoading = false;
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

    this.apiService.getPopData(popName, this.dynamicSeasonId).subscribe({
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
    // Clear cache entry so we re-fetch
    this.popDataCache.delete(popName);
    this.popErrorMap.set(popName, false);
    this.loadPopDataIfNeeded(popName);
  }

  /* ════════════════════════════════════════════════
     TABS
  ════════════════════════════════════════════════ */
  setTab(key: TabKey): void {
    this.activeTab = key;
    this.openMenuField = null;
    // Trigger lazy load for POP tabs
    if (key !== 'farmers' && key !== 'farm') {
      this.loadPopDataIfNeeded(key as string);
    }
  }

  isPopTab(key: TabKey): boolean {
    return key !== 'farmers' && key !== 'farm';
  }

  getActiveTabLabel(): string {
    const fixed = this.fixedTabs.find(t => t.key === this.activeTab);
    if (fixed) return fixed.label;
    const pop = this.popTabs.find(t => t.key === this.activeTab);
    return pop ? pop.label : '';
  }

  isPopLoading(): boolean {
    return !!this.popLoadingMap.get(this.activeTab as string);
  }

  isPopError(): boolean {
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
      this.popDataCache.delete(this.activeTab);
      this.loadPopDataIfNeeded(this.activeTab);
    }
  }

  getSubResourceName(tab: string): string {
    const map: Record<string, string> = {
      farmOperations: 'FarmInnerOperations',
      irrigation: 'IrrigationOperations',
      waterManagement: 'waterManagement',
      fertilizerApplications: 'fertilizerApplicationsOperations',
      pesticides: 'pesticides',
      cropProtection: 'cropProtection',
      nitrogenFertilizers: 'nitrogenFertilizersOperations',
      irrigationFieldObservation: 'irrigationFieldObservation'
    };
    return map[tab] || tab;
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
    this.openMenuField = null;
    this.historyField = fieldKey;
    this.historyFieldLabel = fieldLabel;
    this.historyEntityId = entityId;
    
    if (customLogs) {
      this.historyLogs = [...customLogs]
        .filter((l: any) => l.fieldName === fieldKey)
        .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      this.historyModalOpen = true;
    } else {
      // If we have an entityId, use sub-resource name
      const resource = entityId 
        ? this.getSubResourceName(this.activeTab) 
        : (this.activeTab === 'farmers' ? 'farmerDetails' : this.activeTab);
      const id = entityId || this.activePopData?.id || this.activePopData?._id;

      if (resource && id && resource !== 'farmers' && resource !== 'farm') {
        this.apiService.getVerificationStatus(resource, id).subscribe({
          next: (res: any) => {
            if (res?.status && res.data) {
              const fieldData = res.data.fields?.find((f: any) => f.fieldName === fieldKey);
              this.historyLogs = fieldData?.audits || [];
            } else {
              this.historyLogs = [];
            }
            this.historyModalOpen = true;
          },
          error: () => {
            this.historyLogs = [];
            this.historyModalOpen = true;
          }
        });
      } else {
        const source = this.activeTab === 'farmers' ? this.farmer : this.activePopData;
        if (!source?.auditLogs) {
          this.historyLogs = [];
        } else {
          this.historyLogs = [...source.auditLogs]
            .filter((l: any) => l.fieldName === fieldKey)
            .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        }
        this.historyModalOpen = true;
      }
    }
  }

  closeHistory(): void { this.historyModalOpen = false; }

  get historyStats() {
    const total = this.historyLogs.length;
    const statusChanges = this.historyLogs.filter(l => l.action === 'STATUS_CHANGED').length;
    const dataUpdates   = this.historyLogs.filter(l => l.action === 'VALUE_CHANGED').length;
    const editRequests  = this.historyLogs.filter(l => l.action === 'EDIT_REQUESTED').length;
    return { total, statusChanges, dataUpdates, editRequests };
  }

  /* ════════════════════════════════════════════════
     VERIFICATION ACTION (3-dot)
  ════════════════════════════════════════════════ */
  openCommentModal(fieldKey: string, status: string, entityId?: string): void {
    this.openMenuField = null;
    this.commentModalField = fieldKey;
    this.commentModalStatus = status;
    this.commentModalAction = this.statusLabel(status);
    this.commentText = '';
    this.commentEntityId = entityId;
    this.commentModalOpen = true;
  }

  closeCommentModal(): void { this.commentModalOpen = false; }

  confirmVerification(): void {
    const payload = {
      status: this.commentModalStatus,
      comments: this.commentText,
    };

    let resourceName = 'farmerDetails';
    let entityId = this.commentEntityId || this.farmer?.id;

    if (this.activeTab === 'farm') {
      // For plot list page, we typically wouldn't verify fields globally without selecting a plot.
      // Assuming plot verification is handled in plot-details, or handled specifically if extended.
      // But just in case:
      resourceName = 'plotDetails';
    } else if (this.activeTab !== 'farmers' && this.activeTab !== 'farm') {
      // If we have a commentEntityId, use sub-resource name
      resourceName = this.commentEntityId 
        ? this.getSubResourceName(this.activeTab) 
        : this.activeTab;
      entityId = this.commentEntityId || this.activePopData?.id || this.activePopData?._id;
    }

    if (!entityId) return;

    this.apiService.verifyFieldDynamic(resourceName, this.commentModalField, entityId, payload).subscribe({
      next: (res: any) => {
        if (res?.status) {
          // Update the local data structure to reflect the change immediately
          if (this.activeTab === 'farmers') {
             if (Array.isArray(res.data)) this.farmer = res.data[0];
             else if (res.data) this.farmer = res.data;
          } else if (this.activeTab !== 'farm') {
             if (Array.isArray(res.data)) this.activePopData = res.data[0];
             else if (res.data) this.activePopData = res.data;
          }
          this.toastr.success(`${this.commentModalField} marked as ${this.statusLabel(this.commentModalStatus)}`);
        } else {
          this.toastr.error(res?.msg || 'Verification failed');
        }
        this.commentModalOpen = false;
      },
      error: (err) => {
        const msg = err?.error?.message || 'You do not have permission to verify fields';
        this.toastr.error(msg);
        this.commentModalOpen = false;
      },
    });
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
    if (operationItems && operationItems.fieldVerification) {
      const fv = operationItems.fieldVerification;
      const statusObj = typeof fv.get === 'function' ? fv.get(key) : fv[key];
      return statusObj?.status || 'UNVERIFIED';
    }

    if (this.activeTab === 'farmers') {
      const fv = this.getFieldVerification(key);
      return fv?.status || 'UNVERIFIED';
    } else if (this.activeTab !== 'farm') {
      if (!this.activePopData?.fieldVerification) return 'UNVERIFIED';
      const fv = this.activePopData.fieldVerification;
      const statusObj = typeof fv.get === 'function' ? fv.get(key) : fv[key];
      return statusObj?.status || 'UNVERIFIED';
    }
    return 'UNVERIFIED';
  }

  getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      VERIFIED:                'badge--verified',
      UNVERIFIED:              'badge--unverified',
      EDIT_REQUESTED:          'badge--edit',
      CLARIFICATION_REQUESTED: 'badge--clarify',
      IN_REVIEW:               'badge--review',
    };
    return map[status] || 'badge--unverified';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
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
    return this.fieldMeta[fieldName]?.category || 'FARMER_DETAILS';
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
    return this.buildGroupedLogs(this.farmer?.auditLogs || []);
  }

  /** Grouped audit logs for active POP tab */
  get groupedPopAuditLogs(): any[] {
    return this.buildGroupedLogs(this.activePopData?.auditLogs || []);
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

  /** Convert camelCase to Title Case with spaces */
  camelToTitle(str: string): string {
    if (!str) return '';
    const result = str.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
}
