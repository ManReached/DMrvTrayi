import { Component, Input, ViewEncapsulation } from '@angular/core';
import { VerificationService } from '../../services/verification.service';
import { HistoryService } from '../../services/history.service';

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
  @Input() verificationStatus: string = 'UNVERIFIED';
  @Input() customLogs?: any[];
  @Input() activeTab: string = '';
  @Input() activePopData: any = null;

  constructor(
    private verificationService: VerificationService,
    private historyService: HistoryService
  ) {}

  onStatusChanged(updatedData: any): void {
    console.log('TAB', this.activeTab || this.resource);
    console.log('RESOURCE', this.resource);
    console.log('FIELD', this.fieldName);
    console.log('RECORD ID', this.activePopData?.id || this.recordId);
    console.log('FIELD VERIFICATION', this.activePopData?.fieldVerification);
    console.log('AUDIT LOGS', this.activePopData?.auditLogs);

    this.verificationService.notifyStatusChanged(
      this.resource,
      this.fieldName,
      this.recordId,
      updatedData
    );
  }

  onViewHistory(): void {
    console.log('TAB', this.activeTab || this.resource);
    console.log('RESOURCE', this.resource);
    console.log('FIELD', this.fieldName);
    console.log('RECORD ID', this.activePopData?.id || this.recordId);
    console.log('FIELD VERIFICATION', this.activePopData?.fieldVerification);
    console.log('AUDIT LOGS', this.activePopData?.auditLogs);

    this.historyService.openHistory(
      this.fieldName,
      this.camelToTitle(this.fieldName),
      this.recordId,
      this.customLogs,
      this.resource
    );
  }

  private camelToTitle(str: string): string {
    if (!str) return '';
    const result = str.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
}
