import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-filter-toolbar',
  templateUrl: './filter-toolbar.component.html',
  styleUrls: ['./filter-toolbar.component.scss']
})
export class FilterToolbarComponent {
  @Input() title: string = '';
  @Input() showSearch: boolean = true;
  @Input() searchPlaceholder: string = 'Search...';
  @Input() filterActive: boolean = false;

  @Output() search = new EventEmitter<string>();
  @Output() toggleFilters = new EventEmitter<void>();
  @Output() moreOptions = new EventEmitter<void>();

  onSearch(event: any) {
    this.search.emit(event.target.value);
  }
}
