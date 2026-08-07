import {
  Component, Input, Output, EventEmitter,
  HostListener, ViewEncapsulation
} from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { HistoryService } from 'src/app/data-collection-m/farmer-details/services/history.service';
import { VerificationService } from 'src/app/data-collection-m/farmer-details/services/verification.service';

@Component({
  selector: 'app-verification-dropdown',
  templateUrl: './verification-dropdown.component.html',
  styleUrls: ['./verification-dropdown.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class VerificationDropdownComponent {
  @Input() currentStatus: string = 'PENDING';
  @Input() fieldName!: string;
  @Input() recordId!: string;
  @Input() resource!: string;
  @Input() customLogs?: any[];
  @Input() objectId?: string;
  @Input() innerObjectId?: string;

  get isReadOnly(): boolean {
    return !this.currentStatus || this.currentStatus.toUpperCase() === 'READ_ONLY';
  }

  @Output() statusChanged    = new EventEmitter<any>();
  @Output() commentSubmitted = new EventEmitter<any>();

  /* ─── State ──────────────────────────────── */
  loading            = false;
  isDropdownOpen     = false;
  showCommentModal   = false;
  commentsText       = '';
  private _pendingStatus = '';

  /* ─── Status options ─────────────────────── */
  statusOptions = [
    { value: 'VERIFIED',   label: 'Verified',   icon: 'fa-check-circle'  },
    { value: 'PENDING',    label: 'Pending',    icon: 'fa-clock-o'       },
    { value: 'UNVERIFIED', label: 'Unverified', icon: 'fa-times-circle'  },
  ];

  constructor(
    private apiService:          ApiService,
    private toastr:              ToastrService,
    private historyService:      HistoryService,
    private verificationService: VerificationService
  ) {}

  /* ─── Permission ─────────────────────────── */
  get hasVerificationPermission(): boolean {
    const details = localStorage.getItem('userDetails');
    if (details) {
      try {
        const parsed = JSON.parse(details);
        const role   = parsed?.data?.role || parsed?.data?.roleName;
        return role === 'Admin' || role === 'SuperAdmin' || role === 'VerificationOfficer';
      } catch {}
    }
    return false;
  }

  /* ─── Dropdown open / close ──────────────── */
  toggleDropdown(event: MouseEvent): void {
    event.stopPropagation();
    if (!this.hasVerificationPermission || this.loading) return;
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.isDropdownOpen = false;
  }

  /* ─── History ────────────────────────────── */
  onHistoryClick(event: MouseEvent): void {
    event.stopPropagation();
    if (!this.fieldName || !this.recordId || !this.resource) {
      return;
    }
    this.historyService.openHistory(
      this.fieldName,
      this.camelToTitle(this.fieldName),
      this.recordId,
      this.customLogs,
      this.resource,
      this.objectId
    );
  }

  /* ─── Status selection ───────────────────── */
  onStatusSelected(newStatus: string): void {
    this.isDropdownOpen = false;
    const upperStatus = newStatus.toUpperCase();
    if (upperStatus === this.currentStatus.toUpperCase()) return;

    if (upperStatus === 'UNVERIFIED') {
      this._pendingStatus = upperStatus;
      this.commentsText   = '';
      this.showCommentModal = true;
    } else {
      this.updateStatus(upperStatus);
    }
  }

  cancelUnverified(): void {
    this.showCommentModal = false;
    this.commentsText     = '';
    this._pendingStatus   = '';
  }

  submitUnverified(): void {
    if (!this.commentsText || this.commentsText.trim().length < 5) {
      this.toastr.error('Comment is mandatory and must be at least 5 characters');
      return;
    }
    const comment       = this.commentsText.trim();
    this.showCommentModal = false;
    this.updateStatus('UNVERIFIED', comment);
  }

  /* ─── API call ───────────────────────────── */
  updateStatus(status: string, comments: string = ''): void {
    if (this.loading) return;

    if (!this.resource || !this.fieldName || !this.recordId) {
      this.toastr.error('Missing required parameters for verification');
      return;
    }

    const payload = { status: status.toUpperCase(), comments };

    console.log('Parent ID:', this.recordId);
    console.log('Operation Object ID:', this.objectId);
    console.log('Inner Object ID:', this.innerObjectId);
    console.log('Field:', this.fieldName);

    this.loading = true;
    this.apiService
      .verifyFieldDynamic(this.resource, this.fieldName, this.recordId, payload, this.objectId, this.innerObjectId)
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res?.status) {
            const displayStatus = this.statusLabel(status);
            this.toastr.success(`${this.camelToTitle(this.fieldName)} marked as ${displayStatus}`);
            this.currentStatus = status;
            this.statusChanged.emit(res.data);
            if (status === 'UNVERIFIED') {
              this.commentSubmitted.emit({ status, comments });
            }
            this.verificationService.notifyStatusChanged(
              this.resource, this.fieldName, this.recordId, res.data
            );
          } else {
            this.toastr.error(res?.msg || 'Verification failed');
          }
        },
        error: (err: any) => {
          this.loading = false;
          const msg = err?.error?.message || 'You do not have permission to verify fields';
          this.toastr.error(msg);
        }
      });
  }

  /* ─── Icon helpers ───────────────────────── */
  getStatusIcon(status: string): string {
    const iconMap: Record<string, string> = {
      VERIFIED:   'fa-check-circle',
      PENDING:    'fa-clock-o',
      UNVERIFIED: 'fa-times-circle',
    };
    return iconMap[status?.toUpperCase()] || 'fa-question-circle';
  }

  /* ─── Label helpers ──────────────────────── */
  statusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDING:    'Pending',
      VERIFIED:   'Verified',
      UNVERIFIED: 'Unverified',
    };
    return map[status] || status;
  }

  camelToTitle(str: string): string {
    if (!str) return '';
    const result = str.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
}
