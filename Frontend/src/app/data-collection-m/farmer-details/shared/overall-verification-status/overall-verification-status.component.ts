import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  HostListener,
  ElementRef,
} from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';

export type OverallStatus = 'VERIFIED' | 'PENDING' | 'UNVERIFIED';

interface StatusOption {
  value: OverallStatus;
  label: string;
  icon: string;
  cssClass: string;
}

@Component({
  selector: 'app-overall-verification-status',
  templateUrl: './overall-verification-status.component.html',
  styleUrls: ['./overall-verification-status.component.scss'],
})
export class OverallVerificationStatusComponent implements OnInit {
  /** Current status of the farmer (e.g. "VERIFIED", "PENDING", "UNVERIFIED") */
  @Input() status: string = 'PENDING';

  /** The farmer ID to pass to the API */
  @Input() farmerId!: string;

  /** The resource name to pass to the API (always "farmerDetails") */
  @Input() resource: string = 'farmerDetails';

  /** Whether the current user has permission to edit the status */
  @Input() canEdit: boolean = false;

  /** Emitted after a successful status update so parent can refresh */
  @Output() onStatusUpdated = new EventEmitter<void>();

  // ── Dropdown state ───────────────────────────
  dropdownOpen = false;

  // ── Confirmation modal state ─────────────────
  confirmModalOpen = false;
  pendingStatus: OverallStatus | null = null;

  // ── Loading state ────────────────────────────
  updating = false;

  // ── Status options ───────────────────────────
  readonly statusOptions: StatusOption[] = [
    {
      value: 'VERIFIED',
      label: 'Verified',
      icon: 'fa-check-circle',
      cssClass: 'ovs--verified',
    },
    {
      value: 'PENDING',
      label: 'Pending',
      icon: 'fa-clock-o',
      cssClass: 'ovs--pending',
    },
    {
      value: 'UNVERIFIED',
      label: 'Unverified',
      icon: 'fa-times-circle',
      cssClass: 'ovs--unverified',
    },
  ];

  constructor(
    private apiService: ApiService,
    private toastr: ToastrService,
    private elRef: ElementRef
  ) {}

  ngOnInit(): void {}

  // ─── Helpers ──────────────────────────────────────────────────────────────

  get currentOption(): StatusOption {
    return (
      this.statusOptions.find((o) => o.value === this.normalizedStatus) ||
      this.statusOptions[1]
    );
  }

  get normalizedStatus(): OverallStatus {
    const upper = (this.status || 'PENDING').toUpperCase() as OverallStatus;
    if (['VERIFIED', 'PENDING', 'UNVERIFIED'].includes(upper)) return upper;
    return 'PENDING';
  }

  getOptionByValue(value: OverallStatus): StatusOption {
    return this.statusOptions.find((o) => o.value === value) || this.statusOptions[1];
  }

  get pendingOption(): StatusOption | null {
    if (!this.pendingStatus) return null;
    return this.getOptionByValue(this.pendingStatus);
  }

  // ─── Dropdown ─────────────────────────────────────────────────────────────

  toggleDropdown(event: MouseEvent): void {
    if (!this.canEdit || this.updating) return;
    event.stopPropagation();
    this.dropdownOpen = !this.dropdownOpen;
  }

  closeDropdown(): void {
    this.dropdownOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elRef.nativeElement.contains(event.target)) {
      this.dropdownOpen = false;
    }
  }

  selectStatus(option: StatusOption, event: MouseEvent): void {
    event.stopPropagation();
    this.dropdownOpen = false;

    // Don't show modal if same status selected
    if (option.value === this.normalizedStatus) return;

    this.pendingStatus = option.value;
    this.confirmModalOpen = true;
  }

  // ─── Confirmation Modal ───────────────────────────────────────────────────

  cancelUpdate(): void {
    this.confirmModalOpen = false;
    this.pendingStatus = null;
  }

  confirmUpdate(): void {
    if (!this.pendingStatus || !this.farmerId) return;

    this.confirmModalOpen = false;
    console.log("Status Update Payload", {
      resource: this.resource,
      id: this.farmerId,
      status: this.pendingStatus
    });
    this.updating = true;

    this.apiService.updateResourceStatus(this.resource, this.farmerId, this.pendingStatus!).subscribe({
      next: (res: any) => {
        this.updating = false;
        if (res?.status !== false) {
          this.toastr.success('Status updated successfully', '', { timeOut: 3000 });
          // Optimistically update local status
          this.status = this.pendingStatus!;
          this.pendingStatus = null;
          this.onStatusUpdated.emit();
        } else {
          this.toastr.error(res?.msg || 'Failed to update status', '', { timeOut: 4000 });
          this.pendingStatus = null;
        }
      },
      error: (err: any) => {
        this.updating = false;
        const msg =
          err?.error?.message || err?.error?.msg || 'Unable to update verification status';
        this.toastr.error(msg, '', { timeOut: 4000 });
        this.pendingStatus = null;
      },
    });
  }
}
