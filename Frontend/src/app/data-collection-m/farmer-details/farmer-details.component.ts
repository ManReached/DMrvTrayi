import { Component, OnInit, HostListener, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';

export type TabKey =
  | 'farmers' | 'farm' | 'baseline' | 'fertilizer'
  | 'tillage' | 'irrigation' | 'monitoringCrops'
  | 'monitoringPlantation' | 'harvestLabour';

export interface TabDef {
  key: TabKey;
  label: string;
  icon: string;
}

export type VerificationStatus =
  'UNVERIFIED' | 'VERIFIED' | 'EDIT_REQUESTED' | 'CLARIFICATION_REQUESTED' | 'IN_REVIEW';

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

  /* ─── Tabs ──────────────────────────────────── */
  activeTab: TabKey = 'farmers';
  tabs: TabDef[] = [
    { key: 'farmers',             label: 'Farmers',               icon: 'fa-user'           },
    { key: 'farm',                label: 'Farm',                  icon: 'fa-map'            },
    { key: 'baseline',            label: 'Baseline',              icon: 'fa-file-text-o'    },
    { key: 'fertilizer',          label: 'Fertilizer',            icon: 'fa-flask'          },
    { key: 'tillage',             label: 'Tillage',               icon: 'fa-cogs'           },
    { key: 'irrigation',          label: 'Irrigation',            icon: 'fa-tint'           },
    { key: 'monitoringCrops',     label: 'Monitoring Crops',      icon: 'fa-leaf'           },
    { key: 'monitoringPlantation',label: 'Monitoring Plantation', icon: 'fa-tree'           },
    { key: 'harvestLabour',       label: 'Harvest & Labour',      icon: 'fa-truck'          },
  ];

  /* ─── 3-Dot Menu ─────────────────────────────── */
  openMenuField: string | null = null;

  /* ─── History Modal ──────────────────────────── */
  historyModalOpen = false;
  historyField: string | null = null;
  historyFieldLabel = '';
  historyLogs: any[] = [];

  /* ─── Comments modal (for action that needs comment) ─── */
  commentModalOpen = false;
  commentModalAction = '';
  commentModalField = '';
  commentModalStatus = '';
  commentText = '';

  /* ─── Audit Search & Redesigned Filters ─── */
  auditSearchQuery = '';
  auditQuickFilter = 'ALL';
  expandedFields: { [key: string]: boolean } = {};

  quickFilters = [
    { key: 'ALL', label: 'All' },
    { key: 'STATUS', label: 'Status Changes' },
    { key: 'VERIFICATION', label: 'Verification Actions' },
    { key: 'FIELD_UPDATES', label: 'Field Updates' },
    { key: 'DOCUMENTS', label: 'Documents' },
    { key: 'LOCATION', label: 'Location' },
    { key: 'BANK_DETAILS', label: 'Bank Details' },
    { key: 'FARMER_DETAILS', label: 'Farmer Details' }
  ];

  fieldMeta: { [key: string]: { label: string; category: string } } = {
    // Location
    villageName: { label: 'Village Name', category: 'LOCATION' },
    blockName: { label: 'Block Name', category: 'LOCATION' },
    districtName: { label: 'District Name', category: 'LOCATION' },
    stateName: { label: 'State Name', category: 'LOCATION' },
    landmarkOrAddress: { label: 'Landmark / Address', category: 'LOCATION' },
    pincode: { label: 'Pincode', category: 'LOCATION' },
    
    // Bank Details
    bankName: { label: 'Bank Name', category: 'BANK_DETAILS' },
    branchName: { label: 'Branch Name', category: 'BANK_DETAILS' },
    ifscCode: { label: 'IFSC Code', category: 'BANK_DETAILS' },
    accountNumber: { label: 'Account Number', category: 'BANK_DETAILS' },
    accountType: { label: 'Account Type', category: 'BANK_DETAILS' },
    accountHolderName: { label: 'Account Holder Name', category: 'BANK_DETAILS' },
    
    // Farmer details primary
    farmerName: { label: 'Farmer Name', category: 'FARMER_DETAILS' },
    farmerMobile: { label: 'Farmer Mobile', category: 'FARMER_DETAILS' },
    gender: { label: 'Gender', category: 'FARMER_DETAILS' },
    age: { label: 'Age', category: 'FARMER_DETAILS' },
    maritalStatus: { label: 'Marital Status', category: 'FARMER_DETAILS' },
    familySize: { label: 'Family Size', category: 'FARMER_DETAILS' },
    educationLevel: { label: 'Education Level', category: 'FARMER_DETAILS' },
    farmingExperience: { label: 'Farming Experience', category: 'FARMER_DETAILS' },
    projectName: { label: 'Project Name', category: 'FARMER_DETAILS' },
    dcName: { label: 'Data Collector Name', category: 'FARMER_DETAILS' },
    totalLandOwnedInAcres: { label: 'Total Land Owned', category: 'FARMER_DETAILS' },
    totalAreaUnderProjectInAcres: { label: 'Total Area Under Project', category: 'FARMER_DETAILS' },
    
    // Documents
    aadhaarNumber: { label: 'Aadhaar Number', category: 'DOCUMENTS' },
    aadhaarPhotoFront: { label: 'Aadhaar Front', category: 'DOCUMENTS' },
    aadhaarPhotoBack: { label: 'Aadhaar Back', category: 'DOCUMENTS' },
    bankPassbookPhoto: { label: 'Bank Passbook', category: 'DOCUMENTS' },
    passBookPhoto: { label: 'Passbook Document', category: 'DOCUMENTS' },

    // Status
    status: { label: 'Overall Status', category: 'STATUS' }
  };

  /* ─── Collapsible sections (farmer tab) ───────── */
  sections: { [key: string]: boolean } = {
    address: true,
    primary: true,
    identity: true,
    bank: true,
    agriculture: true,
    audit: true,
  };

  /* ─── Plot table columns ─────────────────────── */
  plotColumns = ['plotCode', 'villageName', 'blockName', 'areaProject', 'areaTotal',
                 'baselineStatus', 'dynamicStatus', 'verificationStatus', 'actions'];

  /* ─── Field-label maps ───────────────────────── */
  addressFields = [
    { key: 'villageName',   label: 'Village'       },
    { key: 'pincode',       label: 'Pincode'       },
    { key: 'stateName',     label: 'State Name'    },
    { key: 'districtName',  label: 'District Name' },
    { key: 'blockName',     label: 'Block Name'    },
  ];

  primaryFields = [
    { key: 'farmerName',          label: 'Farmer Name'        },
    { key: 'farmerMobile',        label: 'Mobile Number'      },
    { key: 'gender',              label: 'Gender'             },
    { key: 'age',                 label: 'Age'                },
    { key: 'maritalStatus',       label: 'Marital Status'     },
    { key: 'familySize',          label: 'Family Size'        },
    { key: 'educationLevel',      label: 'Education Level'    },
    { key: 'farmingExperience',   label: 'Farm Experience'    },
    { key: 'dcName',              label: 'Data Collector'     },
    { key: 'projectName',         label: 'Project'            },
  ];

  bankFields = [
    { key: 'bankName',      label: 'Bank Name'        },
    { key: 'branchName',    label: 'Branch Name'      },
    { key: 'ifscCode',      label: 'IFSC Code'        },
    { key: 'accountNumber', label: 'Account Number'   },
    { key: 'accountType',   label: 'Account Type'     },
    { key: 'accountHolderName', label: 'Account Holder' },
  ];

  agriFields = [
    { key: 'isSoliTestCompleted',         label: 'Soil Test Completed'           },
    { key: 'isOrganicFarming',            label: 'Organic Farming'               },
    { key: 'isIrrigated',                 label: 'Irrigated'                     },
    { key: 'isLandOwned',                 label: 'Land Owned'                    },
    { key: 'farmer_accept_terms_conditions', label: 'Terms Accepted'             },
    { key: 'isGroupMember',               label: 'Group Member'                  },
    { key: 'isMicro',                     label: 'Micro Farmer'                  },
    { key: 'isSmall',                     label: 'Small Farmer'                  },
    { key: 'isMarginal',                  label: 'Marginal Farmer'               },
    { key: 'isWoman',                     label: 'Woman Farmer'                  },
  ];

  agriTextFields = [
    { key: 'totalLandOwnedInAcres',       label: 'Total Land Owned (Acres)'   },
    { key: 'totalAreaUnderProjectInAcres',label: 'Project Area (Acres)'       },
    { key: 'cropName',                    label: 'Crop Name'                  },
    { key: 'seasonName',                  label: 'Season Name'                },
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private toastr: ToastrService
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

  /* ────────────────────────────────────────────────
     DATA LOADING
  ─────────────────────────────────────────────── */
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

  loadPlots(farmerId: string): void {
    this.plotsLoading = true;
    this.apiService.getPlotsByFarmerId(farmerId).subscribe({
      next: (res: any) => {
        if (res?.status && res.data) {
          this.plots = res.data;
        }
        this.plotsLoading = false;
      },
      error: () => { this.plotsLoading = false; }
    });
  }

  retry(): void {
    const id = this.route.snapshot.queryParamMap.get('id');
    if (id) this.loadFarmer(id);
  }

  goBack(): void { this.router.navigate(['Farmers']); }

  /* ────────────────────────────────────────────────
     TABS
  ─────────────────────────────────────────────── */
  setTab(key: TabKey): void { this.activeTab = key; }

  getActiveTabLabel(): string {
    const tab = this.tabs.find(t => t.key === this.activeTab);
    return tab ? tab.label : '';
  }

  /* ────────────────────────────────────────────────
     3-DOT MENU
  ─────────────────────────────────────────────── */
  toggleMenu(fieldKey: string, event: MouseEvent): void {
    event.stopPropagation();
    this.openMenuField = this.openMenuField === fieldKey ? null : fieldKey;
  }

  @HostListener('document:click')
  closeMenu(): void { this.openMenuField = null; }

  /* ────────────────────────────────────────────────
     VIEW HISTORY MODAL
  ─────────────────────────────────────────────── */
  openHistory(fieldKey: string, fieldLabel: string): void {
    this.openMenuField = null;
    this.historyField = fieldKey;
    this.historyFieldLabel = fieldLabel;
    if (!this.farmer?.auditLogs) {
      this.historyLogs = [];
    } else {
      this.historyLogs = [...this.farmer.auditLogs]
        .filter((l: any) => l.fieldName === fieldKey)
        .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    }
    this.historyModalOpen = true;
  }

  closeHistory(): void { this.historyModalOpen = false; }

  get historyStats() {
    const total = this.historyLogs.length;
    const statusChanges = this.historyLogs.filter(l => l.action === 'STATUS_CHANGED').length;
    const dataUpdates   = this.historyLogs.filter(l => l.action === 'VALUE_CHANGED').length;
    const editRequests  = this.historyLogs.filter(l => l.action === 'EDIT_REQUESTED').length;
    return { total, statusChanges, dataUpdates, editRequests };
  }

  /* ────────────────────────────────────────────────
     VERIFICATION ACTION (3-dot)
  ─────────────────────────────────────────────── */
  openCommentModal(fieldKey: string, status: string): void {
    this.openMenuField = null;
    this.commentModalField = fieldKey;
    this.commentModalStatus = status;
    this.commentModalAction = this.statusLabel(status);
    this.commentText = '';
    this.commentModalOpen = true;
  }

  closeCommentModal(): void { this.commentModalOpen = false; }

  confirmVerification(): void {
    if (!this.farmer) return;
    const payload = {
      farmerId: this.farmer.id,
      fieldName: this.commentModalField,
      status: this.commentModalStatus,
      comments: this.commentText,
    };
    this.apiService.verifyFarmerField(payload).subscribe({
      next: (res: any) => {
        if (res?.status) {
          // Update local farmer data so badge changes immediately
          this.farmer = Array.isArray(res.data) ? res.data[0] : res.data;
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
      }
    });
  }

  /* ────────────────────────────────────────────────
     FIELD VERIFICATION HELPERS
  ─────────────────────────────────────────────── */
  getFieldVerification(key: string): any {
    if (!this.farmer?.fieldVerification) return null;
    const fv = this.farmer.fieldVerification;
    return typeof fv.get === 'function' ? fv.get(key) : fv[key];
  }

  getFieldStatus(key: string): VerificationStatus {
    return this.getFieldVerification(key)?.status || 'UNVERIFIED';
  }

  getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      VERIFIED:                 'badge--verified',
      UNVERIFIED:               'badge--unverified',
      EDIT_REQUESTED:           'badge--edit',
      CLARIFICATION_REQUESTED:  'badge--clarify',
      IN_REVIEW:                'badge--review',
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

  /* ────────────────────────────────────────────────
     OVERALL STATUS
  ─────────────────────────────────────────────── */
  overallStatusLabel(): string { return this.statusLabel(this.farmer?.status || ''); }
  overallStatusClass(): string { return this.getStatusBadgeClass(this.farmer?.status || ''); }

  /* ────────────────────────────────────────────────
     AUDIT HISTORY (global redesigned)
  ─────────────────────────────────────────────── */
  getFieldLabel(fieldName: string): string {
    if (this.fieldMeta[fieldName]) return this.fieldMeta[fieldName].label;
    const result = fieldName.replace(/([A-Z])/g, " $1");
    return result.charAt(0).toUpperCase() + result.slice(1);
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
      if (log.action === 'VALUE_CHANGED') {
        fieldUpdates++;
      } else if (log.action === 'STATUS_CHANGED') {
        verificationActions++;
      }
      
      const cat = this.getFieldCategory(log.fieldName);
      if (cat === 'DOCUMENTS') {
        docUpdates++;
      }
    });

    return { total, fieldUpdates, verificationActions, docUpdates };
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

  get groupedAuditLogs(): any[] {
    const logs = this.farmer?.auditLogs || [];
    const query = this.auditSearchQuery.trim().toLowerCase();
    
    // 1. Filter
    const filtered = logs.filter((log: any) => {
      // Search query filter
      if (query) {
        const fieldLabel = this.getFieldLabel(log.fieldName).toLowerCase();
        const updatedBy = (log.updatedByName || '').toLowerCase();
        const comment = (log.comments || '').toLowerCase();
        const matchesQuery = fieldLabel.includes(query) || updatedBy.includes(query) || comment.includes(query);
        if (!matchesQuery) return false;
      }

      // Quick filter
      if (this.auditQuickFilter !== 'ALL') {
        if (this.auditQuickFilter === 'STATUS') {
          return log.fieldName === 'status' || log.action === 'STATUS_CHANGED';
        }
        if (this.auditQuickFilter === 'VERIFICATION') {
          return log.action === 'STATUS_CHANGED';
        }
        if (this.auditQuickFilter === 'FIELD_UPDATES') {
          return log.action === 'VALUE_CHANGED';
        }
        if (this.getFieldCategory(log.fieldName) !== this.auditQuickFilter) {
          return false;
        }
      }
      return true;
    });

    // 2. Group
    const groupsMap: { [fieldName: string]: any[] } = {};
    filtered.forEach((log: any) => {
      if (!groupsMap[log.fieldName]) {
        groupsMap[log.fieldName] = [];
      }
      groupsMap[log.fieldName].push(log);
    });

    // 3. Map to Array of groups
    const groups = Object.keys(groupsMap).map((fieldName) => {
      const fieldLogs = groupsMap[fieldName].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      return {
        fieldName,
        label: this.getFieldLabel(fieldName),
        category: this.getFieldCategory(fieldName),
        logs: fieldLogs,
        changeCount: fieldLogs.length
      };
    });

    // Sort groups by the most recent log in each group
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
    if (this.getFieldCategory(log.fieldName) === 'DOCUMENTS') {
      return 'badge--purple';
    }
    if (log.action === 'VALUE_CHANGED') {
      return 'badge--blue';
    }
    if (log.action === 'STATUS_CHANGED') {
      const status = log.newStatus;
      if (status === 'VERIFIED' || status === 'IN_REVIEW') {
        return 'badge--green';
      }
      if (status === 'EDIT_REQUESTED') {
        return 'badge--orange';
      }
      if (status === 'CLARIFICATION_REQUESTED') {
        return 'badge--red';
      }
    }
    return 'badge--gray';
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  }

  getDisplayValue(value: any): string {
    if (value === null || value === undefined || String(value).trim() === '') {
      return 'Not Available';
    }
    return String(value);
  }

  /* ────────────────────────────────────────────────
     FARM TAB — Plot Status helpers
  ─────────────────────────────────────────────── */
  plotStatusLabel(status: string): string {
    const map: Record<string, string> = {
      NOT_CREATED: 'Not Created',
      ONGOING: 'Ongoing',
      COMPLETED: 'Completed',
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
      queryParams: { id: plot.id, farmerId: this.farmer?.id }
    });
  }

  /* ────────────────────────────────────────────────
     UTILITY
  ─────────────────────────────────────────────── */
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

  openImage(url: string): void { if (url) window.open(url, '_blank'); }

  getFieldValue(key: string): string {
    if (!this.farmer) return '—';
    const v = this.farmer[key];
    if (v === null || v === undefined || v === '') return '—';
    if (key === 'farmerMobile') return this.formatPhone(v);
    if (key === 'accountNumber') return this.maskAccount(v);
    return String(v);
  }
}
