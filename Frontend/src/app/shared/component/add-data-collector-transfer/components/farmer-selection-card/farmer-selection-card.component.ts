import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-farmer-selection-card',
  templateUrl: './farmer-selection-card.component.html',
  styleUrls: ['./farmer-selection-card.component.scss']
})
export class FarmerSelectionCardComponent {
  @Input() parentForm!: FormGroup;
  @Input() selectedDataCollectorId: string = '';
  @Input() selectedFarmerIds: any[] = [];
  @Input() showFilters: boolean = false;
  
  @Input() states: any[] = [];
  @Input() districts: any[] = [];
  @Input() blocks: any[] = [];
  @Input() villages: any[] = [];
  
  @Input() selectedStates: string[] = [];
  @Input() selectedDistricts: string[] = [];
  @Input() selectedBlocks: string[] = [];
  @Input() selectedVillages: string[] = [];
  
  @Input() filteredFarmers: any[] = [];

  searchQuery: string = '';

  @Output() searchChange = new EventEmitter<string>();
  @Output() toggleFilters = new EventEmitter<void>();
  @Output() stateChange = new EventEmitter<{id: string, event: Event}>();
  @Output() districtChange = new EventEmitter<{id: string, event: Event}>();
  @Output() blockChange = new EventEmitter<{id: string, event: Event}>();
  @Output() villageChange = new EventEmitter<{id: string, event: Event}>();
  @Output() clearAllFilters = new EventEmitter<void>();
  @Output() selectionChange = new EventEmitter<any[]>();

  onToggleFilters(): void {
    this.toggleFilters.emit();
  }

  onStateChange(data: any): void {
    this.stateChange.emit(data);
  }

  onDistrictChange(data: any): void {
    this.districtChange.emit(data);
  }

  onBlockChange(data: any): void {
    this.blockChange.emit(data);
  }

  onVillageChange(data: any): void {
    this.villageChange.emit(data);
  }

  onClearAll(): void {
    this.clearAllFilters.emit();
  }

  onSearchChange(query: string): void {
    this.searchChange.emit(query);
  }

  onItemSelect(selectedFarmers: any[]): void {
    // Emit the selected farmer objects
    this.selectionChange.emit(selectedFarmers || []);
  }
}
