import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-stock-receipt',
  templateUrl: './stock-receipt.component.html',
  styleUrls: ['./stock-receipt.component.scss']
})
export class StockReceiptComponent implements OnInit {
  @ViewChild('addEditModal') addEditModal!: TemplateRef<any>;
  @ViewChild('viewDetailsModal') viewDetailsModal!: TemplateRef<any>;
  @ViewChild('deleteConfirmModal') deleteConfirmModal!: TemplateRef<any>;

  displayedColumns: string[] = ['receiptNumber', 'supplierName', 'invoiceNumber', 'dates', 'warehouse', 'actions'];
  dataSource = new MatTableDataSource<any>();

  warehouses: any[] = [];
  loading = true;
  submitting = false;
  submitted = false;

  pageIndex = 1;
  pageSize = 10;
  totalCount = 0;
  filterData = '';

  selectedItem: any = null;
  idToBeDeleted: any = null;
  formGroup!: FormGroup;
  isEdit = false;

  constructor(
    private apiService: ApiService,
    private toastr: ToastrService,
    private modalService: NgbModal,
    private fb: FormBuilder
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    const cachedSize = localStorage.getItem('stock_receipt_page_size');
    this.pageSize = cachedSize ? parseInt(cachedSize, 10) : 10;
    this.loadWarehouses();
    this.loadData();
  }

  initForm(): void {
    const today = new Date().toISOString().split('T')[0];
    this.formGroup = this.fb.group({
      receiptNumber: [''],
      supplierName: ['', [Validators.required]],
      invoiceNumber: ['', [Validators.required]],
      invoiceDate: [today, [Validators.required]],
      receivedDate: [today, [Validators.required]],
      warehouseId: ['', [Validators.required]],
      remarks: ['']
    });
  }

  isReadOnly(): boolean {
    const details = localStorage.getItem('userDetails') || localStorage.getItem('user');
    if (details) {
      try {
        const parsed = JSON.parse(details);
        const userObj = parsed?.data ?? parsed;
        const role = userObj?.role || userObj?.roleName;
        if (role === 'SuperAdmin' || localStorage.getItem('userPermission') === 'SuperAdmin') {
          return true;
        }
      } catch (e) {}
    }
    return false;
  }

  loadWarehouses(): void {
    this.apiService.getWarehouses(1, 100).subscribe({
      next: (res: any) => { if (res?.data) this.warehouses = res.data; }
    });
  }

  loadData(): void {
    this.loading = true;
    this.apiService.getStockReceipts(this.pageIndex, this.pageSize, this.filterData).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res?.data) {
          this.dataSource.data = Array.isArray(res.data) ? res.data : [];
          this.totalCount = res.total || res.data.length || 0;
        } else {
          this.dataSource.data = [];
          this.totalCount = 0;
        }
      },
      error: (err) => {
        this.loading = false;
        this.toastr.error(err?.error?.error || 'Failed to load stock receipts', 'Error');
      }
    });
  }

  getWarehouseName(id: string): string {
    const item = this.warehouses.find(w => (w.id === id || w._id === id));
    return item ? item.name : id || '—';
  }

  applyFilter(event: Event): void {
    this.filterData = (event.target as HTMLInputElement).value;
    if (!this.filterData) {
      this.pageIndex = 1;
      this.loadData();
    }
  }

  applySearch(): void {
    this.pageIndex = 1;
    this.loadData();
  }

  clearFilter(): void {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadData();
  }

  handlePageChange(page: number): void {
    this.pageIndex = page;
    this.loadData();
  }

  handlePageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('stock_receipt_page_size', String(size));
    this.loadData();
  }

  openAddModal(): void {
    if (this.isReadOnly()) return;
    this.isEdit = false;
    this.submitted = false;
    this.selectedItem = null;
    const today = new Date().toISOString().split('T')[0];
    this.formGroup.reset({ invoiceDate: today, receivedDate: today });
    this.modalService.open(this.addEditModal, { centered: true, size: 'lg' });
  }

  openEditModal(data: any): void {
    if (this.isReadOnly()) return;
    this.isEdit = true;
    this.submitted = false;
    this.selectedItem = data;

    const invDate = data.invoiceDate ? new Date(data.invoiceDate).toISOString().split('T')[0] : '';
    const recDate = data.receivedDate ? new Date(data.receivedDate).toISOString().split('T')[0] : '';

    this.formGroup.patchValue({
      receiptNumber: data.receiptNumber || '',
      supplierName: data.supplierName || '',
      invoiceNumber: data.invoiceNumber || '',
      invoiceDate: invDate,
      receivedDate: recDate,
      warehouseId: data.warehouseId || '',
      remarks: data.remarks || ''
    });
    this.modalService.open(this.addEditModal, { centered: true, size: 'lg' });
  }

  openViewModal(data: any): void {
    this.selectedItem = data;
    this.modalService.open(this.viewDetailsModal, { centered: true, size: 'lg' });
  }

  openDeleteModal(id: any): void {
    if (this.isReadOnly()) return;
    this.idToBeDeleted = id;
    this.modalService.open(this.deleteConfirmModal, { centered: true });
  }

  saveStockReceipt(): void {
    this.submitted = true;
    if (this.formGroup.invalid) return;

    this.submitting = true;
    const payload = { ...this.formGroup.value };
    if (!payload.receiptNumber) {
      delete payload.receiptNumber;
    }

    const editId = this.isEdit ? (this.selectedItem?.id || this.selectedItem?._id) : null;

    this.apiService.saveStockReceipt(payload, editId).subscribe({
      next: (res: any) => {
        this.submitting = false;
        if (res?.status === true || res?.msg?.toLowerCase().includes('success') || !res?.error) {
          this.toastr.success(res?.msg || (this.isEdit ? 'Updated successfully' : 'Created successfully'));
          this.modalService.dismissAll();
          this.loadData();
        } else {
          this.toastr.error(res?.msg || res?.error || 'Operation failed');
        }
      },
      error: (err) => {
        this.submitting = false;
        this.toastr.error(err?.error?.error || err?.error?.msg || 'An error occurred');
      }
    });
  }

  confirmDelete(): void {
    if (!this.idToBeDeleted) return;
    this.apiService.deleteStockReceipt(this.idToBeDeleted).subscribe({
      next: (res: any) => {
        this.toastr.success(res?.msg || 'Deleted successfully');
        this.modalService.dismissAll();
        this.loadData();
      },
      error: (err) => {
        this.toastr.error(err?.error?.error || 'Failed to delete');
        this.modalService.dismissAll();
      }
    });
  }

  dismissModal(): void {
    this.modalService.dismissAll();
  }
}
