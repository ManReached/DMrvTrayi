export class PaginationHelper {
  page = 1;
  pageSize = 10;
  totalRecords = 0;
  storageKey: string;
  onChanged: () => void;

  constructor(moduleKey: string, onChanged: () => void, defaultPageSize: number = 10) {
    this.storageKey = `${moduleKey}_page_size`;
    this.onChanged = onChanged;
    const cached = localStorage.getItem(this.storageKey);
    if (cached) {
      const parsed = parseInt(cached, 10);
      if ([10, 20, 30, 40, 50].includes(parsed)) {
        this.pageSize = parsed;
      }
    } else {
      this.pageSize = defaultPageSize;
    }
  }

  handlePageChange(newPage: number) {
    this.page = newPage;
    this.onChanged();
  }

  handlePageSizeChange(newSize: number) {
    this.pageSize = newSize;
    this.page = 1;
    localStorage.setItem(this.storageKey, newSize.toString());
    this.onChanged();
  }

  resetPagination() {
    this.page = 1;
  }
}
