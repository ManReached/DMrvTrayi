import { Component, Input, Output, EventEmitter, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-verification-field-filters',
  templateUrl: './verification-field-filters.component.html',
  styleUrls: ['./verification-field-filters.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class VerificationFieldFiltersComponent {
  @Input() fields: Array<{ key: string, status: string }> = [];
  @Input() readOnlyCount: number = 0;
  @Input() activeFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY' = 'ALL';
  @Input() resource: string = '';
  @Input() resourceId: string = '';
  @Input() resourceLabel: string = '';
  @Output() filterChange = new EventEmitter<'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY'>();

  get countAll(): number {
    return this.fields ? this.fields.length : 0;
  }

  get countVerified(): number {
    return this.fields ? this.fields.filter(f => f.status === 'VERIFIED').length : 0;
  }

  get countPending(): number {
    return this.fields ? this.fields.filter(f => f.status === 'PENDING').length : 0;
  }

  get countUnverified(): number {
    return this.fields ? this.fields.filter(f => f.status === 'UNVERIFIED').length : 0;
  }

  get countReadOnly(): number {
    if (this.readOnlyCount > 0) return this.readOnlyCount;
    return this.fields ? this.fields.filter(f => f.status === 'READ_ONLY').length : 0;
  }

  setFilter(filter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'READ_ONLY'): void {
    this.filterChange.emit(filter);
  }
}
