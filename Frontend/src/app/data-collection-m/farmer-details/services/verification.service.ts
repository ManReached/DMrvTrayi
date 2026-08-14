import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { VerificationStoreService } from 'src/app/services/verificationStore.service';
import { RecentlyWorkedService } from 'src/app/services/recently-worked.service';
import { isFieldVerifiable, getFieldVerificationEntry, normalizeVerificationStatus } from '../utils/verification.utils';
export { calculateVerificationStatistics, extractLeafVerificationFields, BASELINE_POP_DISPLAYED_FIELDS, VerificationStatistics, ResourceTabSummary, LeafVerificationField } from './verification-helpers';
export { isFieldVerifiable, getFieldVerificationEntry, isReadOnlyField, resolveFieldStatus, normalizeVerificationStatus } from '../utils/verification.utils';


@Injectable({
  providedIn: 'root'
})
export class VerificationService {
  private modalOpenSource = new BehaviorSubject<boolean>(false);
  modalOpen$ = this.modalOpenSource.asObservable();

  fieldName = '';
  status = '';
  entityId = '';
  resourceName = '';
  commentsText = '';
  actionLabel = '';

  private statusChangedSource = new Subject<{ resource: string; fieldName: string; entityId: string; data: any }>();
  statusChanged$ = this.statusChangedSource.asObservable();

  constructor(
    private apiService: ApiService,
    private toastr: ToastrService,
    private verificationStoreService: VerificationStoreService,
    private recentlyWorkedService: RecentlyWorkedService
  ) {}

  openCommentsModal(fieldName: string, status: string, entityId: string, resourceName: string): void {
    this.fieldName = fieldName;
    this.status = status;
    this.entityId = entityId;
    this.resourceName = resourceName;
    this.commentsText = '';
    this.actionLabel = this.statusLabel(status);
    this.modalOpenSource.next(true);
  }

  closeCommentsModal(): void {
    this.modalOpenSource.next(false);
  }

  notifyStatusChanged(resource: string, fieldName: string, entityId: string, data: any): void {
    this.statusChangedSource.next({ resource, fieldName, entityId, data });
    this.verificationStoreService.notifyVerificationChanged(resource, entityId);
  }

  confirmVerification(): void {
    if (!this.entityId || !this.resourceName || !this.fieldName) {
      this.toastr.error('Missing required parameters for verification');
      return;
    }

    const payload = {
      status: this.status,
      comments: this.commentsText,
    };

    this.apiService.verifyFieldDynamic(this.resourceName, this.fieldName, this.entityId, payload).subscribe({
      next: (res: any) => {
        if (res?.status) {
          const displayStatus = this.statusLabel(this.status);
          this.toastr.success(`${this.camelToTitle(this.fieldName)} marked as ${displayStatus}`);
          
          let farmerId = res.data?.farmerId || res.data?.farmer || this.entityId;
          if (this.resourceName === 'farmerDetails') {
            farmerId = res.data?.id || res.data?._id || this.entityId;
          }
          this.recentlyWorkedService.recordActivity(farmerId, {
            resourceName: this.resourceName,
            resourceId: this.entityId,
            lastVisitedField: this.fieldName,
          });

          this.statusChangedSource.next({
            resource: this.resourceName,
            fieldName: this.fieldName,
            entityId: this.entityId,
            data: res.data
          });
        } else {
          this.toastr.error(res?.msg || 'Verification failed');
        }
        this.closeCommentsModal();
      },
      error: (err) => {
        const msg = err?.error?.message || 'You do not have permission to verify fields';
        this.toastr.error(msg);
        this.closeCommentsModal();
      },
    });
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

  camelToTitle(str: string): string {
    if (!str) return '';
    const result = str.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
  }

  getFieldStatus(key: string, activeTab: string, activePopData: any, farmer: any, operationItems?: any): string {
    if (operationItems && operationItems.fieldVerification) {
      if (!isFieldVerifiable(operationItems, key)) return 'READ_ONLY';
      const statusObj = getFieldVerificationEntry(operationItems, key);
      return normalizeVerificationStatus((statusObj as Record<string, unknown>)?.['status']);
    }

    if (activeTab === 'farmers') {
      if (!farmer?.fieldVerification || !isFieldVerifiable(farmer, key)) return 'READ_ONLY';
      const statusObj = getFieldVerificationEntry(farmer, key);
      return normalizeVerificationStatus((statusObj as Record<string, unknown>)?.['status']);
    } else if (activeTab === 'farm') {
      const target = activePopData || farmer;
      if (!target?.fieldVerification || !isFieldVerifiable(target, key)) return 'READ_ONLY';
      const statusObj = getFieldVerificationEntry(target, key);
      return normalizeVerificationStatus((statusObj as Record<string, unknown>)?.['status']);
    } else {
      if (!activePopData?.fieldVerification || !isFieldVerifiable(activePopData, key)) return 'READ_ONLY';
      const statusObj = getFieldVerificationEntry(activePopData, key);
      return normalizeVerificationStatus((statusObj as Record<string, unknown>)?.['status']);
    }
  }
}
