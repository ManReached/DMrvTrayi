import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { VerificationStatistics } from '../data-collection-m/farmer-details/services/verification-helpers';

export interface ResourceSummaryEvent {
  resource: string;
  resourceId?: string;
  stats?: VerificationStatistics;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class VerificationStoreService {
  private tabSummariesSubject = new BehaviorSubject<Record<string, VerificationStatistics>>({});
  public tabSummaries$: Observable<Record<string, VerificationStatistics>> = this.tabSummariesSubject.asObservable();

  private summaryInvalidatedSubject = new Subject<ResourceSummaryEvent>();
  public summaryInvalidated$: Observable<ResourceSummaryEvent> = this.summaryInvalidatedSubject.asObservable();

  /**
   * Updates or sets cached statistics for a given tab resource key.
   */
  setTabSummary(tabKey: string, stats: VerificationStatistics): void {
    const current = this.tabSummariesSubject.getValue();
    const updated = { ...current, [tabKey]: stats };
    this.tabSummariesSubject.next(updated);
  }

  /**
   * Clears the tab summaries store.
   */
  clearTabSummaries(): void {
    this.tabSummariesSubject.next({});
  }

  /**
   * Notifies all reactive subscribers that verification state has changed.
   */
  notifyVerificationChanged(resource: string, resourceId?: string, stats?: VerificationStatistics): void {
    this.summaryInvalidatedSubject.next({
      resource,
      resourceId,
      stats,
      timestamp: Date.now()
    });
  }
}
