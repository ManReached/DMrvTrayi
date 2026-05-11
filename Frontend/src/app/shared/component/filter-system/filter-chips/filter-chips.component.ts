import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface FilterChip {
  id: string;
  label: string;
  value: string;
}

@Component({
  selector: 'app-filter-chips',
  templateUrl: './filter-chips.component.html',
  styleUrls: ['./filter-chips.component.scss']
})
export class FilterChipsComponent {
  @Input() chips: FilterChip[] = [];

  @Output() remove = new EventEmitter<string>();
  @Output() clearAll = new EventEmitter<void>();
}
