import { Component, Input, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-verification-status',
  templateUrl: './verification-status.component.html',
  encapsulation: ViewEncapsulation.None
})
export class VerificationStatusComponent {
  @Input() resource!: string;
  @Input() fieldName!: string;
  @Input() recordId!: string;
  @Input() objectId?: string;
  @Input() innerObjectId?: string;
  @Input() verificationStatus: string = 'PENDING';
  @Input() customLogs?: any[];
  @Input() activeTab: string = '';
  @Input() activePopData: any = null;

  onStatusChanged(updatedData: any): void {
    // Status changes are handled inside VerificationDropdownComponent and broadcasted via VerificationService
  }
}
