import { Component, ViewEncapsulation } from '@angular/core';
import { UseBulkPendingVerificationService } from 'src/app/services/useBulkPendingVerification.service';

@Component({
  selector: 'app-bulk-pending-confirmation-modal',
  templateUrl: './bulk-pending-confirmation-modal.component.html',
  styleUrls: ['./bulk-pending-confirmation-modal.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class BulkPendingConfirmationModalComponent {
  isOpen$ = this.bulkVerificationService.isOpenModal$;
  isLoading$ = this.bulkVerificationService.isLoading$;
  context$ = this.bulkVerificationService.context$;

  constructor(public bulkVerificationService: UseBulkPendingVerificationService) {}

  onCancel(): void {
    this.bulkVerificationService.closeModal();
  }

  onConfirm(): void {
    this.bulkVerificationService.confirmBulkVerify();
  }

  onBackdropClick(event: MouseEvent): void {
    // Only close backdrop click if not loading
    this.bulkVerificationService.closeModal();
  }
}
