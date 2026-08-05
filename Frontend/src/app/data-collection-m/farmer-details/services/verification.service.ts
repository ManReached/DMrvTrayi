import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
export { calculateVerificationStatistics, extractLeafVerificationFields, BASELINE_POP_DISPLAYED_FIELDS, VerificationStatistics, LeafVerificationField } from './verification-helpers';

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
    private toastr: ToastrService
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
      const fv = operationItems.fieldVerification;
      const hasKey = typeof fv.get === 'function' ? fv.has(key) : Object.prototype.hasOwnProperty.call(fv, key);
      if (!hasKey) return 'READ_ONLY';
      const statusObj = typeof fv.get === 'function' ? fv.get(key) : fv[key];
      return statusObj?.status || 'PENDING';
    }

    if (activeTab === 'farmers') {
      if (!farmer?.fieldVerification) return 'PENDING';
      const fv = farmer.fieldVerification;
      const statusObj = typeof fv.get === 'function' ? fv.get(key) : fv[key];
      return statusObj?.status || 'PENDING';
    } else if (activeTab !== 'farm') {
      if (!activePopData?.fieldVerification) return 'PENDING';
      const fv = activePopData.fieldVerification;
      const statusObj = typeof fv.get === 'function' ? fv.get(key) : fv[key];
      return statusObj?.status || 'PENDING';
    }
    return 'PENDING';
  }
}
