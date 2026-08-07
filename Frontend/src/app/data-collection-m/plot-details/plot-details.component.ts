import { Component, OnInit, AfterViewInit, HostListener, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { ImageViewerService } from 'src/app/shared/services/image-viewer.service';
import { VerificationService, calculateVerificationStatistics, extractLeafVerificationFields, isFieldVerifiable, getFieldVerificationEntry } from '../farmer-details/services/verification.service';

declare const google: any;

export type VerificationStatus =
  | 'PENDING' | 'UNVERIFIED' | 'VERIFIED' | 'EDIT_REQUESTED' | 'CLARIFICATION_REQUESTED' | 'IN_REVIEW';

@Component({
  selector: 'app-plot-details',
  templateUrl: './plot-details.component.html',
  styleUrls: ['./plot-details.component.scss'],
  encapsulation: ViewEncapsulation.None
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

  /* ─── Comments modal (for action that needs comment) ─── */
  commentModalOpen = false;
  commentModalAction = '';
  commentModalField = '';
  commentModalStatus = '';
  commentText = '';

  /* ─── Overall Status Dropdown & Confirmation Modal ─── */
  isStatusUpdating = false;
  statusConfirmModalOpen = false;
  pendingNewStatus = '';
  statusConfirmError = '';
  previousSelectElement: any = null;

  // Audit search & filters moved to shared component

  /* ─── Collapsible sections ────────────────────── */
  sections: { [key: string]: boolean } = {
    location: true,
    landInfo: true,
    leaseInfo: true,
    survey: true,
    projectStatus: true,
    document: true,
    map: true,
    audit: true,
  };

  /* ─── Field configurations ───────────────────── */
  locationFields = [
    { key: 'plotCode',          label: 'Plot Code'            },
    { key: 'landmarkOrAddress', label: 'Landmark / Address'   },
    { key: 'stateName',         label: 'State Name'           },
    { key: 'districtName',      label: 'District Name'        },
    { key: 'blockName',         label: 'Block Name'           },
    { key: 'villageName',       label: 'Village Name'         },
    { key: 'latitude',          label: 'Latitude'             },
    { key: 'longitude',         label: 'Longitude'            }
  ];

  landFields = [
    { key: 'totalLandOwnedInAcres',             label: 'Total Land Owned (Acres)' },
    { key: 'totalAreaUnderProjectInAcres',      label: 'Area Under Project (Acres)' },
    { key: 'calculatedAreaUnderProjectInAcres', label: 'Calculated Project Area (Acres)' }
  ];

  leaseFields = [
    { key: 'leasedLand',                  label: 'Leased Land' },
    { key: 'totalLeasedLandInAcres',      label: 'Total Leased Area (Acres)' },
    { key: 'leasedLandCostPerAcreForYear',label: 'Lease Cost Per Year (Rs.)' },
    { key: 'leasedLandPeriod',            label: 'Lease Period (Months)' },
    { key: 'isLandUnderInterventionLeased',label: 'Is Land Under Intervention Leased' },
    { key: 'land_owner_name',             label: 'Land Owner Name' },
    { key: 'land_owner_contact_number',    label: 'Land Owner Contact' },
    { key: 'lease_expiry_date',           label: 'Lease Expiry Date' }
  ];

  surveyFields = [
    { key: 'pattaPassbookNumber',          label: 'Patta Passbook Number' },
    { key: 'totalLandUnderSurveyInAcres',  label: 'Total Land Under Survey (Acres)' }
  ];

  projectStatusFields = [
    { key: 'isBaselineCompleted', label: 'Baseline Completed' },
    { key: 'isBaselineStatus',    label: 'Baseline Status' },
    { key: 'isDynamicOngoing',    label: 'Dynamic Ongoing' },
    { key: 'isDynamicStatus',     label: 'Dynamic Status' },
    { key: 'isSoliTestCompleted', label: 'Soil Test Completed' }
  ];

  verifiableFieldsList = [
    'plotCode',
    'landmarkOrAddress',
    'stateName',
    'districtName',
    'blockName',
    'villageName',
    'latitude',
    'longitude',
    'totalLandOwnedInAcres',
    'totalAreaUnderProjectInAcres',
    'leasedLand',
    'totalLeasedLandInAcres',
    'leasedLandCostPerAcreForYear',
    'leasedLandPeriod',
    'isLandUnderInterventionLeased',
    'land_owner_name',
    'land_owner_contact_number',
    'lease_expiry_date',
    'pattaPassbookNumber',
    'surveyDetails',
    'passbookPhotos'
  ];

  activeFieldFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY' = 'ALL';

  setFieldFilter(filter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY'): void {
    this.activeFieldFilter = filter;
  }

  getVerifiableFieldsList(): Array<{ key: string, status: string }> {
    if (!this.plot) return [];
    const leafFields = extractLeafVerificationFields(this.plot);
    if (leafFields.length > 0) return leafFields;
    return this.verifiableFieldsList.map(key => ({
      key,
      status: this.getFieldStatus(key)
    }));
  }

  shouldShowField(key: string): boolean {
    if (this.activeFieldFilter === 'ALL') return true;
    if (!this.isVerifiable(key)) return false;
    return this.getFieldStatus(key) === this.activeFieldFilter;
  }

  hasSectionFieldsMatchingFilter(section: string): boolean {
    if (!this.plot) return false;
    
    if (section === 'audit' || section === 'map') {
      return this.activeFieldFilter === 'ALL';
    }

    if (this.activeFieldFilter === 'ALL') return true;

    let fieldsToCheck: string[] = [];
    if (section === 'location') {
      fieldsToCheck = this.locationFields.map(f => f.key);
    } else if (section === 'landInfo') {
      fieldsToCheck = this.landFields.map(f => f.key);
    } else if (section === 'leaseInfo') {
      fieldsToCheck = this.leaseFields.map(f => f.key);
    } else if (section === 'survey') {
      fieldsToCheck = [...this.surveyFields.map(f => f.key), 'surveyDetails'];
    } else if (section === 'projectStatus') {
      fieldsToCheck = this.projectStatusFields.map(f => f.key);
    } else if (section === 'document') {
      fieldsToCheck = ['passbookPhotos'];
    }

    return fieldsToCheck.some(key => this.isVerifiable(key) && this.getFieldStatus(key) === this.activeFieldFilter);
  }

  getVerifiableFieldsCount(status: string): number {
    const list = this.getVerifiableFieldsList();
    if (status === 'ALL') return list.length;
    return list.filter(f => f.status === status).length;
  }

  isFilterResultEmpty(): boolean {
    if (this.activeFieldFilter === 'ALL') return false;
    return this.getVerifiableFieldsCount(this.activeFieldFilter) === 0;
  }

  getEmptyStateIcon(): string {
    if (this.activeFieldFilter === 'VERIFIED') return 'fa-check-circle-o';
    if (this.activeFieldFilter === 'PENDING') return 'fa-clock-o';
    if (this.activeFieldFilter === 'UNVERIFIED') return 'fa-times-circle-o';
    return 'fa-search';
  }

  getEmptyStateTitle(): string {
    if (this.activeFieldFilter === 'VERIFIED') return 'No verified fields found';
    if (this.activeFieldFilter === 'PENDING') return 'No pending fields found';
    if (this.activeFieldFilter === 'UNVERIFIED') return 'No unverified fields found';
    return 'No fields found';
  }

  getEmptyStateDescription(): string {
    if (this.activeFieldFilter === 'VERIFIED') {
      return 'There are currently no verified fields for this plot.';
    }
    if (this.activeFieldFilter === 'PENDING') {
      return 'All fields have been processed! No pending verification fields are remaining.';
    }
    if (this.activeFieldFilter === 'UNVERIFIED') {
      return 'Excellent! No unverified fields are left on this plot.';
    }
    return 'No fields match the selected filter criteria.';
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private toastr: ToastrService,
    private imageViewer: ImageViewerService,
    private verificationService: VerificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const plotId = this.route.snapshot.queryParamMap.get('id');
    const farmerId = this.route.snapshot.queryParamMap.get('farmerId');

    this.verificationService.statusChanged$.subscribe(({ resource, fieldName, entityId, data }) => {
      if ((resource === 'plotDetails' || resource === 'farm') && data) {
        this.plot = Array.isArray(data) ? data[0] : data;
        this.cdr.markForCheck();
        try { this.cdr.detectChanges(); } catch (e) {}
      }
    });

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

    // Parse center from plot latitude/longitude first (use latitude/longitude as map center)
    if (this.plot?.latitude && this.plot?.longitude) {
      const lat = parseFloat(this.plot.latitude);
      const lng = parseFloat(this.plot.longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        center = { lat, lng };
        zoom = 16;
      }
    }

    // Parse plot boundaries
    if (this.plot?.plotBoundries && this.plot.plotBoundries.length > 0) {
      paths = this.plot.plotBoundries.map((b: any) => ({
        lat: parseFloat(b.latitude),
        lng: parseFloat(b.longitude)
      })).filter((p: any) => !isNaN(p.lat) && !isNaN(p.lng));

      // Fallback calculation for center if latitude/longitude is not explicitly available
      if ((!this.plot?.latitude || !this.plot?.longitude) && paths.length > 0) {
        let sumLat = 0;
        let sumLng = 0;
        paths.forEach(p => {
          sumLat += p.lat;
          sumLng += p.lng;
        });
        center = { lat: sumLat / paths.length, lng: sumLng / paths.length };
        zoom = 16;
      }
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

  openHistory(fieldKey: string, fieldLabel: string): void {
    // Reusable verification dropdown directly calls HistoryService.openHistory()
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
    return isFieldVerifiable(this.plot, fieldKey);
  }

  getFieldVerificationEntry(key: string): any {
    if (!this.plot) return null;
    return getFieldVerificationEntry(this.plot, key);
  }

  getFieldStatus(key: string): VerificationStatus | 'READ_ONLY' {
    if (!this.plot?.fieldVerification || !isFieldVerifiable(this.plot, key)) {
      return 'READ_ONLY';
    }
    return this.getFieldVerificationEntry(key)?.status || 'PENDING';
  }

  getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      PENDING:                  'badge--pending',
      VERIFIED:                 'badge--verified',
      UNVERIFIED:               'badge--unverified',
      EDIT_REQUESTED:           'badge--edit',
      CLARIFICATION_REQUESTED:  'badge--clarify',
      IN_REVIEW:                'badge--review',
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

  /* ────────────────────────────────────────────────
     OVERALL STATUS (Resource: Plot / plotDetails)
  ─────────────────────────────────────────────── */
  overallStatusLabel(): string { return this.statusLabel(this.plot?.status || ''); }
  overallStatusClass(): string { return this.getStatusBadgeClass(this.plot?.status || ''); }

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

  get currentResourceStatus(): string {
    const rawStatus = this.plot?.status;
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

  confirmStatusChange(): void {
    if (!this.plot?.id) {
      const errorMsg = 'Cannot update status: No plot ID found.';
      this.statusConfirmError = errorMsg;
      this.toastr.error(errorMsg);
      return;
    }

    this.isStatusUpdating = true;
    this.statusConfirmError = '';

    this.apiService.updateResourceStatus('plotDetails', this.plot.id, this.pendingNewStatus).subscribe({
      next: (res: any) => {
        this.isStatusUpdating = false;
        if (res?.status !== false) {
          this.statusConfirmModalOpen = false;
          this.toastr.success(`Plot status updated to ${this.pendingNewStatus} successfully.`);
          if (this.plot) {
            this.plot.status = this.pendingNewStatus;
          }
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

  /* ────────────────────────────────────────────────
     AUDIT HISTORY (global redesigned)
  ─────────────────────────────────────────────── */
  // Replaced audit methods with shared component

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

  // Accordion methods moved to shared component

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

  getValidPassbookPhotos(): string[] {
    if (!this.plot?.passbookPhotos) return [];
    return this.plot.passbookPhotos.filter((url: string) => url && url.trim() !== '');
  }

  openImage(url: string): void {
    if (!url) return;
    
    const allImages: { url: string; label: string }[] = this.getValidPassbookPhotos().map((photo, index) => ({
      url: photo,
      label: `Passbook Photo #${index + 1}`
    }));
    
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
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    return String(v);
  }
}
