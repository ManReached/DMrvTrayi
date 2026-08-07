import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { VerificationBulkUpdateService } from './verificationBulkUpdate.service';
import { RecentlyWorkedService } from './recently-worked.service';
import { calculateVerificationSummary, formatResourceLabel, VerificationSummaryStats } from '../data-collection-m/farmer-details/utils/verificationSummary';

export interface BulkPendingContext {
  resource: string;
  resourceId: string;
  resourceLabel: string;
  stats: VerificationSummaryStats;
}

@Injectable({
  providedIn: 'root'
})
export class UseBulkPendingVerificationService {
  private isOpenModalSubject = new BehaviorSubject<boolean>(false);
  isOpenModal$: Observable<boolean> = this.isOpenModalSubject.asObservable();

  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  isLoading$: Observable<boolean> = this.isLoadingSubject.asObservable();

  private contextSubject = new BehaviorSubject<BulkPendingContext | null>(null);
  context$: Observable<BulkPendingContext | null> = this.contextSubject.asObservable();

  constructor(
    private bulkUpdateService: VerificationBulkUpdateService,
    private toastr: ToastrService,
    private recentlyWorkedService: RecentlyWorkedService
  ) {}

  /**
   * Opens the confirmation modal for bulk pending verification.
   */
  openModal(
    resource: string,
    resourceId: string,
    resourceLabel?: string,
    fields: Array<{ key: string; status: string }> = []
  ): void {
    if (!resource || !resourceId) {
      this.toastr.error('Unable to initiate bulk update: missing resource context.');
      return;
    }

    const stats = calculateVerificationSummary(fields);
    if (stats.pending <= 0) {
      this.toastr.info('There are no pending fields to verify.');
      return;
    }

    const formattedLabel = formatResourceLabel(resource, resourceLabel);

    this.contextSubject.next({
      resource,
      resourceId,
      resourceLabel: formattedLabel,
      stats
    });
    this.isOpenModalSubject.next(true);
  }

  /**
   * Closes the confirmation modal if API is not currently executing.
   */
  closeModal(): void {
    if (this.isLoadingSubject.value) return; // Prevent closing modal while request is in flight
    this.isOpenModalSubject.next(false);
  }

  /**
   * Confirms and executes bulk pending fields verification.
   */
  confirmBulkVerify(): void {
    const ctx = this.contextSubject.value;
    if (!ctx || this.isLoadingSubject.value) return;

    this.isLoadingSubject.next(true);

    this.bulkUpdateService.bulkFieldUpdate(ctx.resource, ctx.resourceId).subscribe({
      next: (res: any) => {
        this.isLoadingSubject.next(false);
        if (res?.status) {
          const verifiedCount = ctx.stats.pending;
          const msg = res?.msg || `Successfully verified ${verifiedCount} pending field${verifiedCount === 1 ? '' : 's'}.`;
          this.toastr.success(msg);

          // Extract updated data document returned from backend
          const updatedData = res.data;
          let farmerId = updatedData?.farmerId || updatedData?.farmer || ctx.resourceId;
          if (ctx.resource === 'farmerDetails') {
            farmerId = updatedData?.id || updatedData?._id || ctx.resourceId;
          }
          this.recentlyWorkedService.recordActivity(farmerId, {
            resourceName: ctx.resource,
            resourceId: ctx.resourceId,
            resourceLabel: ctx.resourceLabel,
          });

          this.bulkUpdateService.notifyBulkSuccess(ctx.resource, ctx.resourceId, updatedData, msg);

          this.isOpenModalSubject.next(false);
        } else {
          const errMsg = res?.msg || 'Bulk verification failed. Please try again.';
          this.toastr.error(errMsg);
          // Keep modal open so user can retry without losing state
        }
      },
      error: (err: any) => {
        this.isLoadingSubject.next(false);
        const errMsg = err?.error?.message || err?.error?.msg || 'Failed to complete bulk verification. Please try again.';
        this.toastr.error(errMsg);
        // Keep modal open so user can retry
      }
    });
  }
}
