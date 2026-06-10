import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-filter-panel',
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss']
})
export class FilterPanelComponent {
  @Input() states: any[] = [];
  @Input() districts: any[] = [];
  @Input() blocks: any[] = [];
  @Input() villages: any[] = [];
  
  @Input() selectedStates: string[] = [];
  @Input() selectedDistricts: string[] = [];
  @Input() selectedBlocks: string[] = [];
  @Input() selectedVillages: string[] = [];

  @Output() stateChange = new EventEmitter<{id: string, event: Event}>();
  @Output() districtChange = new EventEmitter<{id: string, event: Event}>();
  @Output() blockChange = new EventEmitter<{id: string, event: Event}>();
  @Output() villageChange = new EventEmitter<{id: string, event: Event}>();
  @Output() clearAll = new EventEmitter<void>();

  isStateSelected(id: string): boolean {
    return this.selectedStates.includes(id);
  }

  isDistrictSelected(id: string): boolean {
    return this.selectedDistricts.includes(id);
  }

  isBlockSelected(id: string): boolean {
    return this.selectedBlocks.includes(id);
  }

  isVillageSelected(id: string): boolean {
    return this.selectedVillages.includes(id);
  }

  onStateToggle(id: string, event: Event): void {
    this.stateChange.emit({ id, event });
  }

  onDistrictToggle(id: string, event: Event): void {
    this.districtChange.emit({ id, event });
  }

  onBlockToggle(id: string, event: Event): void {
    this.blockChange.emit({ id, event });
  }

  onVillageToggle(id: string, event: Event): void {
    this.villageChange.emit({ id, event });
  }

  onClearFilters(): void {
    this.clearAll.emit();
  }
}
