import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-farmer-table',
  templateUrl: './farmer-table.component.html',
  styleUrls: ['./farmer-table.component.scss']
})
export class FarmerTableComponent implements OnChanges {
  @Input() farmers: any[] = [];
  @Input() selectedFarmerIds: any[] = [];
  @Output() selectionChange = new EventEmitter<any[]>();

  currentPage = 1;
  pageSize = 5;
  pageSizeOptions = [5, 10, 20, 50];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['farmers']) {
      this.currentPage = 1; // Reset to page 1 when data changes
    }
  }

  get totalPages(): number {
    return Math.ceil(this.farmers.length / this.pageSize) || 1;
  }

  get paginatedFarmers(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.farmers.slice(start, end);
  }

  isFarmerSelected(id: string): boolean {
    return (this.selectedFarmerIds || []).includes(id);
  }

  get isAllSelectedOnCurrentPage(): boolean {
    const pageFarmers = this.paginatedFarmers;
    if (pageFarmers.length === 0) return false;
    return pageFarmers.every(f => this.isFarmerSelected(f.id));
  }

  toggleSelectAllPage(event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    let newSelections = [...(this.selectedFarmerIds || [])];
    const pageFarmers = this.paginatedFarmers;

    if (isChecked) {
      pageFarmers.forEach(f => {
        if (!newSelections.includes(f.id)) {
          newSelections.push(f.id);
        }
      });
    } else {
      const pageIds = pageFarmers.map(f => f.id);
      newSelections = newSelections.filter(id => !pageIds.includes(id));
    }

    const selectedObjects = this.farmers.filter(f => newSelections.includes(f.id));
    this.selectionChange.emit(selectedObjects);
  }

  toggleSelectFarmer(farmer: any, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    let newSelections = [...(this.selectedFarmerIds || [])];

    if (isChecked) {
      if (!newSelections.includes(farmer.id)) {
        newSelections.push(farmer.id);
      }
    } else {
      newSelections = newSelections.filter(id => id !== farmer.id);
    }

    const selectedObjects = this.farmers.filter(f => newSelections.includes(f.id));
    this.selectionChange.emit(selectedObjects);
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  onPageSizeChange(event: any): void {
    this.pageSize = parseInt(event.target.value);
    this.currentPage = 1;
  }

  get pageNumbers(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  min(a: number, b: number): number {
    return Math.min(a, b);
  }
}
