import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-table-pagination',
  templateUrl: './table-pagination.component.html',
  styleUrls: ['./table-pagination.component.scss']
})
export class TablePaginationComponent {
  @Input() page: number = 1;
  @Input() pageSize: number = 10;
  @Input() totalRecords: number = 0;

  @Output() onPageChange = new EventEmitter<number>();
  @Output() onPageSizeChange = new EventEmitter<number>();

  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.pageSize) || 1;
  }

  getRangeText(): string {
    if (this.totalRecords === 0) {
      return '0-0 of 0';
    }
    const startRange = Math.min((this.page - 1) * this.pageSize + 1, this.totalRecords);
    const endRange = Math.min(this.page * this.pageSize, this.totalRecords);
    return `${startRange}-${endRange} of ${this.totalRecords}`;
  }

  goToPage(newPage: number) {
    if (newPage >= 1 && newPage <= this.totalPages && newPage !== this.page) {
      this.onPageChange.emit(newPage);
    }
  }

  onPageSizeSelect(newSize: number) {
    this.onPageSizeChange.emit(newSize);
  }
}
