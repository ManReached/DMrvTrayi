import { Component, Input, ViewEncapsulation } from '@angular/core';
import { UseBulkPendingVerificationService } from 'src/app/services/useBulkPendingVerification.service';

@Component({
  selector: 'app-bulk-pending-action',
  templateUrl: './bulk-pending-action.component.html',
  styleUrls: ['./bulk-pending-action.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class BulkPendingActionComponent {
  @Input() pendingCount: number = 0;
  @Input() resource: string = '';
  @Input() resourceId: string = '';
  @Input() resourceLabel: string = '';
  @Input() fields: Array<{ key: string; status: string }> = [];
  @Input() disabled: boolean = false;

  constructor(public bulkVerificationService: UseBulkPendingVerificationService) {}

  onVerifyAllPending(): void {
    if (this.pendingCount <= 0 || this.disabled) return;
    this.bulkVerificationService.openModal(
      this.resource,
      this.resourceId,
      this.resourceLabel,
      this.fields
    );
  }
}
