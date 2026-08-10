import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-product-batch',
  templateUrl: './product-batch.component.html',
  styleUrls: ['./product-batch.component.scss']
})
export class ProductBatchComponent implements OnInit {
  @ViewChild('addEditModal') addEditModal!: TemplateRef<any>;
  @ViewChild('viewDetailsModal') viewDetailsModal!: TemplateRef<any>;
  @ViewChild('deleteConfirmModal') deleteConfirmModal!: TemplateRef<any>;

  displayedColumns: string[] = ['batchNumber', 'product', 'variant', 'dates', 'receivedQuantity', 'availableQuantity', 'actions'];
  dataSource = new MatTableDataSource<any>();

  stockItems: any[] = [];
  inventories: any[] = [];
  products: any[] = [];
  variants: any[] = [];
  filteredVariants: any[] = [];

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
    const cachedSize = localStorage.getItem('batch_page_size');
    this.pageSize = cachedSize ? parseInt(cachedSize, 10) : 10;
    this.loadDropdownData();
    this.loadData();
  }

  initForm(): void {
    const today = new Date().toISOString().split('T')[0];
    const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    this.formGroup = this.fb.group({
      stockReceiptItemId: ['', [Validators.required]],
      inventoryId: ['', [Validators.required]],
      productId: ['', [Validators.required]],
      productVariantId: ['', [Validators.required]],
      batchNumber: ['', [Validators.required]],
      manufacturingDate: [today, [Validators.required]],
      expiryDate: [nextYear, [Validators.required]],
      receivedQuantity: [1, [Validators.required, Validators.min(1)]],
      availableQuantity: [1, [Validators.required, Validators.min(0)]]
    });

    this.formGroup.get('productId')?.valueChanges.subscribe(pId => {
      if (pId) {
        this.filteredVariants = this.variants.filter(v => v.productId === pId);
      } else {
        this.filteredVariants = this.variants;
      }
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

  loadDropdownData(): void {
    this.apiService.getStockReceiptItems(1, 100).subscribe({
      next: (res: any) => { if (res?.data) this.stockItems = res.data; }
    });
    this.apiService.getProductInventories(1, 100).subscribe({
      next: (res: any) => { if (res?.data) this.inventories = res.data; }
    });
    this.apiService.getProducts(1, 100).subscribe({
      next: (res: any) => { if (res?.data) this.products = res.data; }
    });
    this.apiService.getProductVariants(1, 100).subscribe({
      next: (res: any) => {
        if (res?.data) {
          this.variants = res.data;
          this.filteredVariants = res.data;
        }
      }
    });
  }

  loadData(): void {
    this.loading = true;
    this.apiService.getProductBatches(this.pageIndex, this.pageSize, this.filterData).subscribe({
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
        this.toastr.error(err?.error?.error || 'Failed to load product batches', 'Error');
      }
    });
  }

  getProductName(id: string): string {
    const item = this.products.find(p => (p.id === id || p._id === id));
    return item ? item.name : id || '—';
  }

  getVariantName(id: string): string {
    const item = this.variants.find(v => (v.id === id || v._id === id));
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
    localStorage.setItem('batch_page_size', String(size));
    this.loadData();
  }

  openAddModal(): void {
    if (this.isReadOnly()) return;
    this.isEdit = false;
    this.submitted = false;
    this.selectedItem = null;
    const today = new Date().toISOString().split('T')[0];
    const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    this.formGroup.reset({ manufacturingDate: today, expiryDate: nextYear, receivedQuantity: 1, availableQuantity: 1 });
    this.filteredVariants = this.variants;
    this.modalService.open(this.addEditModal, { centered: true, size: 'lg' });
  }

  openEditModal(data: any): void {
    if (this.isReadOnly()) return;
    this.isEdit = true;
    this.submitted = false;
    this.selectedItem = data;

    const mfgDate = data.manufacturingDate ? new Date(data.manufacturingDate).toISOString().split('T')[0] : '';
    const expDate = data.expiryDate ? new Date(data.expiryDate).toISOString().split('T')[0] : '';

    this.formGroup.patchValue({
      stockReceiptItemId: data.stockReceiptItemId || '',
      inventoryId: data.inventoryId || '',
      productId: data.productId || '',
      productVariantId: data.productVariantId || '',
      batchNumber: data.batchNumber || '',
      manufacturingDate: mfgDate,
      expiryDate: expDate,
      receivedQuantity: data.receivedQuantity ?? 1,
      availableQuantity: data.availableQuantity ?? 1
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

  saveProductBatch(): void {
    this.submitted = true;
    if (this.formGroup.invalid) return;

    this.submitting = true;
    const payload = this.formGroup.value;
    const editId = this.isEdit ? (this.selectedItem?.id || this.selectedItem?._id) : null;

    this.apiService.saveProductBatch(payload, editId).subscribe({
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
    this.apiService.deleteProductBatch(this.idToBeDeleted).subscribe({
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
