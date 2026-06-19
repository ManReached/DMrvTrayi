import { Component, Input, Output, EventEmitter, ViewEncapsulation } from '@angular/core';
import { ImageViewerService } from 'src/app/shared/services/image-viewer.service';
import { FarmerDetailsService } from '../../services/farmer-details.service';
import { VerificationService } from '../../services/verification.service';

@Component({
  selector: 'app-baseline-pops-container',
  templateUrl: './baseline-pops-container.component.html',
  encapsulation: ViewEncapsulation.None
})
export class BaselinePopsContainerComponent {
  @Input() activePopData: any = null;
  @Input() activeTab: string = '';
  @Input() season: string = '';
  @Input() crop: string = '';
  @Input() recordId: string = '';

  @Input() baselineSeasonLoading = false;
  @Input() baselineSeasonId: string | null = null;
  @Input() baselineSeasonError = false;
  @Input() baselineSeasonLoaded = false;
  @Input() baselinePopTabs: any[] = [];
  @Input() popLoading = false;
  @Input() popError = false;
  @Input() activeFieldFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' = 'ALL';
  @Input() fields: Array<{ key: string, status: string }> = [];

  @Output() refreshRequested = new EventEmitter<void>();
  @Output() filterChange = new EventEmitter<'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED'>();

  sections: { [key: string]: boolean } = {};
  auditSearchQuery = '';
  auditQuickFilter = 'ALL';

  isFilterResultEmpty(): boolean {
    if (this.activeFieldFilter === 'ALL') return false;
    return this.getVerifiableFieldsCount(this.activeFieldFilter) === 0;
  }

  getVerifiableFieldsCount(status: string): number {
    if (!this.fields) return 0;
    if (status === 'ALL') {
      return this.fields.length;
    }
    return this.fields.filter(f => f.status === status).length;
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
      return 'There are currently no verified fields for this record.';
    }
    if (this.activeFieldFilter === 'PENDING') {
      return 'All fields have been processed! No pending verification fields are remaining.';
    }
    if (this.activeFieldFilter === 'UNVERIFIED') {
      return 'Excellent! No unverified fields are left on this record.';
    }
    return 'No fields match the selected filter criteria.';
  }

  constructor(
    private imageViewer: ImageViewerService,
    private farmerDetailsService: FarmerDetailsService,
    private verificationService: VerificationService
  ) {}

  retry(): void {
    this.refreshRequested.emit();
  }

  formatDate(d: string): string {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return d; }
  }

  isVerificationEnabled(tabKey: string): boolean {
    const mapped = this.getSubResourceName(tabKey);
    const enabledBaselinePops = [
      'landPreparationBaseline',
      'irrigationBaseline',
      'fertilizerDetailsBaseline',
      'organicAmendmentsBaseline',
      'soilAmendmentsBaseline',
      'fossilFuelsBaseline',
      'harvestBaseline',
      'postHarvestBaseline'
    ];
    return enabledBaselinePops.includes(mapped);
  }

  getSubResourceName(tab: string): string {
    return this.farmerDetailsService.getSubResourceName(tab);
  }

  getFieldStatus(key: string): string {
    return this.verificationService.getFieldStatus(key, this.activeTab, this.activePopData, null);
  }

  getPopScalarFields(data: any): Array<{ key: string; label: string; value: string }> {
    if (!data) return [];
    const excluded = new Set([
      '_id', '__v', 'id', 'seasonId', 'plotId', 'farmerId',
      'addedById', 'updatedById', 'addedByName', 'updatedByName',
      'createdAt', 'updatedAt', 'auditLogs', 'fieldVerification', 'status'
    ]);
    return Object.keys(data)
      .filter(k => !excluded.has(k) && !Array.isArray(data[k]) && typeof data[k] !== 'object')
      .map(k => ({
        key:   k,
        label: this.camelToTitle(k),
        value: this.getDisplayValue(data[k]),
      }));
  }

  getPopImageFields(data: any): Array<{ key: string; label: string; value: any }> {
    if (!data) return [];
    const excluded = new Set([
      '_id', '__v', 'id', 'seasonId', 'plotId', 'farmerId',
      'addedById', 'updatedById', 'addedByName', 'updatedByName',
      'createdAt', 'updatedAt', 'auditLogs', 'fieldVerification', 'status'
    ]);
    return Object.keys(data)
      .filter(k => !excluded.has(k) && typeof data[k] === 'object' && data[k] !== null && data[k].url)
      .map(k => ({
        key:   k,
        label: this.camelToTitle(k),
        value: data[k],
      }));
  }

  getPopArrayFields(data: any): Array<{ key: string; label: string; items: any[] }> {
    if (!data) return [];
    const excluded = new Set([
      '_id', '__v', 'id', 'seasonId', 'plotId', 'farmerId',
      'addedById', 'updatedById', 'addedByName', 'updatedByName',
      'createdAt', 'updatedAt', 'auditLogs', 'fieldVerification', 'status'
    ]);
    return Object.keys(data)
      .filter(k => !excluded.has(k) && Array.isArray(data[k]) && data[k].length > 0)
      .map(k => ({
        key:   k,
        label: this.camelToTitle(k),
        items: data[k],
      }));
  }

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

  getPhotoDetails(item: any, key: string): any {
    if (!item) return null;
    return item.operationItems?.[key] || item[key];
  }

  getDisplayValue(value: any): string {
    if (value === null || value === undefined || String(value).trim() === '') return 'Not Available';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    return String(value);
  }

  camelToTitle(str: string): string {
    if (!str) return '';
    const result = str.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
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

  openImage(url: string): void {
    if (!url) return;
    const allImages: { url: string; label: string }[] = [];
    if (this.activePopData) {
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
}
