import { Component, OnInit, AfterViewInit, HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { ImageViewerService } from 'src/app/shared/services/image-viewer.service';

declare const google: any;

export type VerificationStatus =
  | 'UNVERIFIED' | 'VERIFIED' | 'EDIT_REQUESTED' | 'CLARIFICATION_REQUESTED' | 'IN_REVIEW';

@Component({
  selector: 'app-plot-details',
  templateUrl: './plot-details.component.html',
  styleUrls: ['./plot-details.component.scss']
})
export class PlotDetailsComponent implements OnInit, AfterViewInit {

  /* ─── Data ─────────────────────────────────── */
  plot: any = null;
  farmer: any = null;
  loading = true;
  error = false;
  errorMessage = '';

  /* ─── Map ───────────────────────────────────── */
  map: any = null;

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
    { key: 'FARMER_DETAILS', label: 'Land & Area Details' }
  ];

  fieldMeta: { [key: string]: { label: string; category: string } } = {
    // Location
    villageName: { label: 'Village Name', category: 'LOCATION' },
    blockName: { label: 'Block Name', category: 'LOCATION' },
    districtName: { label: 'District Name', category: 'LOCATION' },
    stateName: { label: 'State Name', category: 'LOCATION' },
    landmarkOrAddress: { label: 'Landmark / Address', category: 'LOCATION' },

    // Land / area details
    totalAreaUnderProjectInAcres: { label: 'Project Area', category: 'FARMER_DETAILS' },
    totalLandOwnedInAcres: { label: 'Total Land Owned', category: 'FARMER_DETAILS' },
    leasedLand: { label: 'Leased Land', category: 'FARMER_DETAILS' },
    totalLeasedLandInAcres: { label: 'Total Leased Land', category: 'FARMER_DETAILS' },
    leasedLandCostPerAcreForYear: { label: 'Lease Cost/Year', category: 'FARMER_DETAILS' },
    leasedLandPeriod: { label: 'Lease Period', category: 'FARMER_DETAILS' },
    isSoliTestCompleted: { label: 'Soil Test Completed', category: 'FARMER_DETAILS' },
    isBaselineStatus: { label: 'Baseline Status', category: 'FARMER_DETAILS' },
    isDynamicStatus: { label: 'Dynamic Status', category: 'FARMER_DETAILS' },

    // Documents
    passBookPhoto: { label: 'Bank Passbook Photo', category: 'DOCUMENTS' },

    // Status
    status: { label: 'Overall Status', category: 'STATUS' }
  };

  /* ─── Collapsible sections ────────────────────── */
  sections: { [key: string]: boolean } = {
    location: true,
    landInfo: true,
    leaseInfo: true,
    document: true,
    map: true,
    audit: true,
  };

  /* ─── Field configurations ───────────────────── */
  locationFields = [
    { key: 'villageName',   label: 'Village Name'   },
    { key: 'blockName',     label: 'Block Name'     },
    { key: 'districtName',  label: 'District Name'  },
    { key: 'stateName',     label: 'State Name'     },
    { key: 'landmarkOrAddress', label: 'Landmark / Address' }
  ];

  verifiableFieldsList = [
    'villageName',
    'blockName',
    'districtName',
    'totalAreaUnderProjectInAcres',
    'totalLandOwnedInAcres'
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private toastr: ToastrService,
    private imageViewer: ImageViewerService
  ) {}

  ngOnInit(): void {
    const plotId = this.route.snapshot.queryParamMap.get('id');
    const farmerId = this.route.snapshot.queryParamMap.get('farmerId');

    if (!plotId) {
      this.error = true;
      this.errorMessage = 'No Plot ID provided in URL.';
      this.loading = false;
      return;
    }

    this.loadPlotAndFarmer(plotId, farmerId);
  }

  ngAfterViewInit(): void {
    // We will initialize the map once the plot data is loaded.
  }

  /* ────────────────────────────────────────────────
     DATA LOADING
  ─────────────────────────────────────────────── */
  loadPlotAndFarmer(plotId: string, farmerId: string | null): void {
    this.loading = true;
    this.error = false;

    this.apiService.getPlotById(plotId).subscribe({
      next: (res: any) => {
        if (res?.status && res.data) {
          this.plot = Array.isArray(res.data) ? res.data[0] : res.data;
          
          if (farmerId) {
            this.loadFarmer(farmerId);
          } else if (this.plot.farmerId) {
            this.loadFarmer(this.plot.farmerId);
          } else {
            this.loading = false;
            setTimeout(() => this.initMap(), 100);
          }
        } else {
          this.error = true;
          this.errorMessage = res?.msg || 'Plot not found.';
          this.loading = false;
        }
      },
      error: () => {
        this.error = true;
        this.errorMessage = 'Failed to load plot details. Please try again.';
        this.loading = false;
      }
    });
  }

  loadFarmer(farmerId: string): void {
    this.apiService.getFarmerById(farmerId).subscribe({
      next: (res: any) => {
        if (res?.status && res.data) {
          this.farmer = Array.isArray(res.data) ? res.data[0] : res.data;
        }
        this.loading = false;
        setTimeout(() => this.initMap(), 100);
      },
      error: () => {
        // Continue even if farmer fail to load (we still have plot)
        this.loading = false;
        setTimeout(() => this.initMap(), 100);
      }
    });
  }

  retry(): void {
    const plotId = this.route.snapshot.queryParamMap.get('id');
    const farmerId = this.route.snapshot.queryParamMap.get('farmerId');
    if (plotId) this.loadPlotAndFarmer(plotId, farmerId);
  }

  goBack(): void {
    if (this.farmer?.id) {
      this.router.navigate(['Farmers/farmer-details'], { queryParams: { id: this.farmer.id } });
    } else {
      this.router.navigate(['Farmers']);
    }
  }

  goToList(): void {
    this.router.navigate(['Farmers']);
  }

  /* ────────────────────────────────────────────────
     GOOGLE MAP INITIALIZATION
  ─────────────────────────────────────────────── */
  initMap(): void {
    const mapElement = document.getElementById("plot-details-map");
    if (!mapElement) return;

    let center = { lat: 20.5937, lng: 78.9629 }; // India
    let zoom = 5;
    let paths: any[] = [];

    // Parse plot boundaries
    if (this.plot?.plotBoundries && this.plot.plotBoundries.length > 0) {
      paths = this.plot.plotBoundries.map((b: any) => ({
        lat: parseFloat(b.latitude),
        lng: parseFloat(b.longitude)
      })).filter((p: any) => !isNaN(p.lat) && !isNaN(p.lng));

      if (paths.length > 0) {
        let sumLat = 0;
        let sumLng = 0;
        paths.forEach(p => {
          sumLat += p.lat;
          sumLng += p.lng;
        });
        center = { lat: sumLat / paths.length, lng: sumLng / paths.length };
        zoom = 16;
      }
    } else if (this.plot?.latitude && this.plot?.longitude) {
      const lat = parseFloat(this.plot.latitude);
      const lng = parseFloat(this.plot.longitude);
      if (!isNaN(lat) && !isNaN(lng)) { center = { lat, lng }; zoom = 15; }
    }

    try {
      this.map = new google.maps.Map(mapElement, {
        center: center,
        zoom: zoom,
        mapTypeId: 'hybrid', // Satellite view is beautiful for plots
        streetViewControl: false,
        mapTypeControl: true,
        fullscreenControl: true
      });

      if (paths.length > 0) {
        // Draw Polygon
        const polygon = new google.maps.Polygon({
          paths: paths,
          strokeColor: "#10b981", // Forest emerald green
          strokeOpacity: 0.9,
          strokeWeight: 3,
          fillColor: "#10b981",
          fillOpacity: 0.25,
          map: this.map
        });

        // Fit map bounds
        const bounds = new google.maps.LatLngBounds();
        paths.forEach(p => bounds.extend(p));
        this.map.fitBounds(bounds);
      } else if (this.plot?.latitude && this.plot?.longitude) {
        // Draw Marker
        new google.maps.Marker({
          position: center,
          map: this.map,
          title: this.plot.plotCode || 'Plot Center'
        });
      }
    } catch (e) {
      console.error("Error drawing Google Map:", e);
    }
  }

  openGoogleMaps(): void {
    if (this.plot?.latitude && this.plot?.longitude) {
      const url = `https://www.google.com/maps/search/?api=1&query=${this.plot.latitude},${this.plot.longitude}`;
      window.open(url, '_blank');
    }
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
    
    if (this.plot?.id) {
      this.apiService.getVerificationStatus('plotDetails', this.plot.id).subscribe({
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
      if (!this.plot?.auditLogs) {
        this.historyLogs = [];
      } else {
        this.historyLogs = [...this.plot.auditLogs]
          .filter((l: any) => l.fieldName === fieldKey)
          .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      }
      this.historyModalOpen = true;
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
    if (!this.plot) return;
    const payload = {
      status: this.commentModalStatus,
      comments: this.commentText,
    };
    
    this.apiService.verifyFieldDynamic('plotDetails', this.commentModalField, this.plot.id, payload).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.plot = Array.isArray(res.data) ? res.data[0] : res.data;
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
  isVerifiable(fieldKey: string): boolean {
    return this.verifiableFieldsList.includes(fieldKey);
  }

  getFieldVerification(key: string): any {
    if (!this.plot?.fieldVerification) return null;
    const fv = this.plot.fieldVerification;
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
  overallStatusLabel(): string { return this.statusLabel(this.plot?.status || ''); }
  overallStatusClass(): string { return this.getStatusBadgeClass(this.plot?.status || ''); }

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
    const logs = this.plot?.auditLogs || [];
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
    const logs = this.plot?.auditLogs || [];
    const fields = new Set(logs.map((l: any) => l.fieldName));
    return fields.size;
  }

  getLastUpdatedAuditDate(): string {
    const logs = this.plot?.auditLogs || [];
    if (!logs.length) return '—';
    const dates = logs.map((l: any) => new Date(l.updatedAt).getTime());
    const maxDate = new Date(Math.max(...dates));
    return this.formatDate(maxDate.toISOString());
  }

  get groupedAuditLogs(): any[] {
    const logs = this.plot?.auditLogs || [];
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
    
    const allImages: { url: string; label: string }[] = [];
    if (this.hasDoc(this.plot?.passBookPhoto)) {
      allImages.push({ url: this.plot.passBookPhoto.url, label: 'Bank Passbook Photo' });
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
    if (!this.plot) return '—';
    const v = this.plot[key];
    if (v === null || v === undefined || v === '') return '—';
    return String(v);
  }
}
