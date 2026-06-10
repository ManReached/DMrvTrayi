import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-field-verification-status',
  templateUrl: './field-verification-status.component.html',
  styleUrls: ['./field-verification-status.component.scss']
})
export class FieldVerificationStatusComponent {
  @Input() resource!: string;
  @Input() fieldName!: string;
  @Input() recordId!: string;
  @Input() objectId?: string;
  @Input() verificationStatus: string = 'UNVERIFIED';

  @Output() statusChanged = new EventEmitter<any>();
  @Output() viewHistory = new EventEmitter<void>();

  loading = false;

  constructor(
    private apiService: ApiService,
    private toastr: ToastrService
  ) {}

  toggleStatus(event: MouseEvent): void {
    event.stopPropagation();
    if (this.loading) return;

    console.log({
      resource: this.resource,
      fieldName: this.fieldName,
      recordId: this.recordId,
      objectId: this.objectId,
      verificationStatus: this.verificationStatus
    });

    const isCurrentlyVerified = this.verificationStatus?.toUpperCase() === 'VERIFIED';
    const nextStatus = isCurrentlyVerified ? 'UNVERIFIED' : 'VERIFIED';

    const payload = {
      status: nextStatus,
      comments: ''
    };

    if (!this.resource || !this.fieldName || !this.recordId) {
      this.toastr.error('Missing required parameters for verification');
      return;
    }

    this.loading = true;
    this.apiService.verifyFieldDynamic(this.resource, this.fieldName, this.recordId, payload, this.objectId).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res?.status) {
          const displayStatus = nextStatus === 'VERIFIED' ? 'Verified' : 'Unverified';
          this.toastr.success(`${this.camelToTitle(this.fieldName)} marked as ${displayStatus}`);
          this.statusChanged.emit(res.data);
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

  onHistoryClick(event: MouseEvent): void {
    event.stopPropagation();
    this.viewHistory.emit();
  }

  camelToTitle(str: string): string {
    if (!str) return '';
    const result = str.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
}
