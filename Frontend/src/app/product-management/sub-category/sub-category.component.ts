import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-sub-category',
  templateUrl: './sub-category.component.html',
  styleUrls: ['./sub-category.component.scss']
})
export class SubCategoryComponent implements OnInit {
  @ViewChild('addEditModal') addEditModal!: TemplateRef<any>;
  @ViewChild('viewDetailsModal') viewDetailsModal!: TemplateRef<any>;
  @ViewChild('deleteConfirmModal') deleteConfirmModal!: TemplateRef<any>;

  displayedColumns: string[] = ['name', 'code', 'categoryName', 'description', 'status', 'actions'];
  dataSource = new MatTableDataSource<any>();

  categories: any[] = [];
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
    const cachedSize = localStorage.getItem('sub_category_page_size');
    this.pageSize = cachedSize ? parseInt(cachedSize, 10) : 10;
    this.loadCategories();
    this.loadData();
  }

  initForm(): void {
    this.formGroup = this.fb.group({
      categoryId: ['', [Validators.required]],
      name: ['', [Validators.required]],
      code: ['', [Validators.required]],
      description: [''],
      status: [true]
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

  loadCategories(): void {
    this.apiService.getProductCategories(1, 100).subscribe({
      next: (res: any) => {
        if (res?.data) {
          this.categories = Array.isArray(res.data) ? res.data : [];
        }
      }
    });
  }

  loadData(): void {
    this.loading = true;
    this.apiService.getProductSubCategories(this.pageIndex, this.pageSize, this.filterData).subscribe({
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
        this.toastr.error(err?.error?.error || 'Failed to load sub categories', 'Error');
      }
    });
  }

  getCategoryName(catId: string): string {
    const cat = this.categories.find(c => (c.id === catId || c._id === catId));
    return cat ? cat.name : catId || '—';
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
    localStorage.setItem('sub_category_page_size', String(size));
    this.loadData();
  }

  openAddModal(): void {
    if (this.isReadOnly()) return;
    this.isEdit = false;
    this.submitted = false;
    this.selectedItem = null;
    this.formGroup.reset({ status: true });
    this.modalService.open(this.addEditModal, { centered: true, size: 'lg' });
  }

  openEditModal(data: any): void {
    if (this.isReadOnly()) return;
    this.isEdit = true;
    this.submitted = false;
    this.selectedItem = data;
    this.formGroup.patchValue({
      categoryId: data.categoryId || '',
      name: data.name || '',
      code: data.code || '',
      description: data.description || '',
      status: data.status ?? true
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

  saveSubCategory(): void {
    this.submitted = true;
    if (this.formGroup.invalid) return;

    this.submitting = true;
    const payload = this.formGroup.value;
    const editId = this.isEdit ? (this.selectedItem?.id || this.selectedItem?._id) : null;

    this.apiService.saveProductSubCategory(payload, editId).subscribe({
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
    this.apiService.deleteProductSubCategory(this.idToBeDeleted).subscribe({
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
