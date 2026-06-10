import { Component, Input, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-field-card',
  templateUrl: './field-card.component.html',
  encapsulation: ViewEncapsulation.None
})
export class FieldCardComponent {
  @Input() label!: string;
  @Input() value!: any;
  @Input() fieldName!: string;
  @Input() resource!: string;
  @Input() recordId!: string;
  @Input() verificationStatus: string = 'UNVERIFIED';
  @Input() showVerification: boolean = true;
  @Input() customLogs?: any[];
  @Input() activeTab: string = '';
  @Input() activePopData: any = null;
}
