import { Component, Input, Output, EventEmitter } from '@angular/core';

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
  @Input() verificationStatus: string = 'PENDING';
  @Input() customLogs?: any[];
  @Input() activeTab: string = '';
  @Input() activePopData: any = null;

  @Output() statusChanged = new EventEmitter<any>();
  @Output() viewHistory = new EventEmitter<void>();
}
