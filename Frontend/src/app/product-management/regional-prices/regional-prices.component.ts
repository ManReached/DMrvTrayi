import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-regional-prices',
  templateUrl: './regional-prices.component.html',
  styleUrls: ['./regional-prices.component.scss']
})
export class RegionalPricesComponent implements OnInit {
  @ViewChild('addEditModal') addEditModal!: TemplateRef<any>;
  @ViewChild('viewDetailsModal') viewDetailsModal!: TemplateRef<any>;
  @ViewChild('deleteConfirmModal') deleteConfirmModal!: TemplateRef<any>;

  displayedColumns: string[] = ['variant', 'location', 'mrp', 'sellingPrice', 'discount', 'status', 'actions'];
  dataSource = new MatTableDataSource<any>();

  variants: any[] = [];
  states: any[] = [];
  districts: any[] = [];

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
    const cachedSize = localStorage.getItem('regional_price_page_size');
    this.pageSize = cachedSize ? parseInt(cachedSize, 10) : 10;
    this.loadDropdownData();
    this.loadData();
  }

  initForm(): void {
    this.formGroup = this.fb.group({
      productVariantId: ['', [Validators.required]],
      stateId: ['', [Validators.required]],
      stateName: [''],
      districtId: ['', [Validators.required]],
      districtName: [''],
      mrp: [0, [Validators.required, Validators.min(0)]],
      sellingPrice: [0, [Validators.required, Validators.min(0)]],
      discountPercentage: [0, [Validators.min(0), Validators.max(100)]],
      discountAmount: [0, [Validators.min(0)]],
      status: [true]
    });

    // Auto-calculate discount or update state/district names
    this.formGroup.get('stateId')?.valueChanges.subscribe(val => {
      if (val) {
        const parts = val.split(',');
        const sId = parts[0];
        const sName = parts[1] || '';
        this.formGroup.patchValue({ stateName: sName }, { emitEvent: false });
        this.loadDistricts(sId);
      }
    });

    this.formGroup.get('districtId')?.valueChanges.subscribe(val => {
      if (val) {
        const parts = val.split(',');
        const dName = parts[1] || '';
        this.formGroup.patchValue({ districtName: dName }, { emitEvent: false });
      }
    });

    this.formGroup.get('mrp')?.valueChanges.subscribe(() => this.calculateDiscount());
    this.formGroup.get('sellingPrice')?.valueChanges.subscribe(() => this.calculateDiscount());
  }

  calculateDiscount(): void {
    const mrp = Number(this.formGroup.get('mrp')?.value) || 0;
    const sp = Number(this.formGroup.get('sellingPrice')?.value) || 0;
    if (mrp > 0 && sp >= 0) {
      const discAmt = Math.max(0, mrp - sp);
      const discPct = Math.min(100, Math.max(0, (discAmt / mrp) * 100));
      this.formGroup.patchValue({
        discountAmount: Number(discAmt.toFixed(2)),
        discountPercentage: Number(discPct.toFixed(2))
      }, { emitEvent: false });
    }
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
    this.apiService.getProductVariants(1, 100).subscribe({
      next: (res: any) => { if (res?.data) this.variants = res.data; }
    });
    this.apiService.getAllActiveStates(true).subscribe({
      next: (res: any) => { if (res?.data) this.states = res.data; }
    });
  }

  loadDistricts(stateId: string): void {
    if (!stateId) return;
    this.apiService.getParticularActiveDistrict(stateId, true).subscribe({
      next: (res: any) => { if (res?.data) this.districts = res.data; }
    });
  }

  loadData(): void {
    this.loading = true;
    this.apiService.getRegionalPrices(this.pageIndex, this.pageSize, this.filterData).subscribe({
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
        this.toastr.error(err?.error?.error || 'Failed to load regional prices', 'Error');
      }
    });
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
    localStorage.setItem('regional_price_page_size', String(size));
    this.loadData();
  }

  openAddModal(): void {
    if (this.isReadOnly()) return;
    this.isEdit = false;
    this.submitted = false;
    this.selectedItem = null;
    this.formGroup.reset({ mrp: 0, sellingPrice: 0, discountPercentage: 0, discountAmount: 0, status: true });
    this.modalService.open(this.addEditModal, { centered: true, size: 'lg' });
  }

  openEditModal(data: any): void {
    if (this.isReadOnly()) return;
    this.isEdit = true;
    this.submitted = false;
    this.selectedItem = data;

    if (data.stateId) {
      this.loadDistricts(data.stateId);
    }

    this.formGroup.patchValue({
      productVariantId: data.productVariantId || '',
      stateId: (data.stateId && data.stateName) ? `${data.stateId},${data.stateName}` : (data.stateId || ''),
      stateName: data.stateName || '',
      districtId: (data.districtId && data.districtName) ? `${data.districtId},${data.districtName}` : (data.districtId || ''),
      districtName: data.districtName || '',
      mrp: data.mrp ?? 0,
      sellingPrice: data.sellingPrice ?? 0,
      discountPercentage: data.discountPercentage ?? 0,
      discountAmount: data.discountAmount ?? 0,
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

  saveRegionalPrice(): void {
    this.submitted = true;
    if (this.formGroup.invalid) return;

    this.submitting = true;
    const formVal = this.formGroup.value;

    const sId = formVal.stateId ? formVal.stateId.split(',')[0] : '';
    const sName = formVal.stateName || (formVal.stateId ? formVal.stateId.split(',')[1] : '');
    const dId = formVal.districtId ? formVal.districtId.split(',')[0] : '';
    const dName = formVal.districtName || (formVal.districtId ? formVal.districtId.split(',')[1] : '');

    const payload = {
      ...formVal,
      stateId: sId,
      stateName: sName,
      districtId: dId,
      districtName: dName
    };

    const editId = this.isEdit ? (this.selectedItem?.id || this.selectedItem?._id) : null;

    this.apiService.saveRegionalPrice(payload, editId).subscribe({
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
    this.apiService.deleteRegionalPrice(this.idToBeDeleted).subscribe({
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
