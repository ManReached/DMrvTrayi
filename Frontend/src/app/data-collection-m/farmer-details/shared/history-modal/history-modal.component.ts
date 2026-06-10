import { Component, ViewEncapsulation } from '@angular/core';
import { HistoryService } from '../../services/history.service';

@Component({
  selector: 'app-history-modal',
  templateUrl: './history-modal.component.html',
  encapsulation: ViewEncapsulation.None
})
export class HistoryModalComponent {
  constructor(public historyService: HistoryService) {}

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

  formatDateTime(d: string): string {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch { return d; }
  }
}
