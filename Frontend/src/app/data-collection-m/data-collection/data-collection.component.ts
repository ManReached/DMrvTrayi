import {
  AfterViewInit,
  Component,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-data-collection',
  templateUrl: './data-collection.component.html',
  styleUrls: ['./data-collection.component.scss'],
})
export class DataCollectionComponent implements AfterViewInit {
  displayableRoleColumns = [
    'farmerName',
    'farmerCode',
    'dcName',
    'stateName',
    'districtName',
    'verificationStatus',
    'verificationProgress',
    'actions',
  ];
  
  get isVerificationOfficer(): boolean {
    return localStorage.getItem('loginType') === 'verificationOfficer';
  }
  dataSourceCollection: MatTableDataSource<any> = new MatTableDataSource<any>();
  @ViewChild(MatSort) sort: MatSort;
  emptyData = new MatTableDataSource([{ empty: 'row' }]);
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  idToBeDeleted: any;

  noDataFound: boolean = false;
  User: any;
  Operation: any;
  FilterData: any;
  PostData: any;
  FirstEvent: any;
  SeDisId: any;
  PerMi: any;
  Common: any;
  FinalBlockId: any;
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  filterData: any;

  constructor(
    private router: Router,
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService
  ) {}

  ngOnInit(): void {
    const cached = localStorage.getItem('farmers_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  addFarmer() {
    this.router.navigate(['Farmers/add-farmer']);
  }

  ngAfterViewInit() {
    if (this.sort) {
      this.dataSourceCollection.sort = this.sort;
    }
  }

  setupDataSource(data: any[]) {
    this.dataSourceCollection.data = data || [];
    if (this.sort) {
      this.dataSourceCollection.sort = this.sort;
    }
    this.dataSourceCollection.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'farmerName':
          return (item.farmerName || '').toLowerCase();
        case 'farmerCode':
          return (item.farmerCode || '').toLowerCase();
        case 'dcName':
          return (item.dcName || '').toLowerCase();
        case 'stateName':
          return (item.stateName || '').toLowerCase();
        case 'districtName':
          return (item.districtName || '').toLowerCase();
        case 'verificationStatus':
          const summary = item.verificationSummary;
          const isCompleted = summary && summary.totalResources > 0 && summary.verifiedResources === summary.totalResources;
          return isCompleted ? 'COMPLETED' : 'PENDING';
        case 'verificationProgress':
          return item.verificationSummary?.percentage ?? 0;
        default:
          return item[property];
      }
    };
  }

  loadCollection(pageIndex: any, pageSize: any) {
    this._apiservice
      .getAllFarmerpagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.setupDataSource(res.data);
        this.count = res.total;
      });
  }

  loadCollectionsearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getAllFarmersearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.setupDataSource(res.data);
        this.count = res.total;
      });
  }

  getData() {
    this.loadCollection(this.pageIndex, this.pageSize);
  }

  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
    console.log(this.idToBeDeleted);
  }

  cancel() {
    this.ngbModal.dismissAll();
  }

  // Delete API Function //
  deleteParticularCollection() {
    this._apiservice.deleteFarmer(this.idToBeDeleted).subscribe((res: any) => {
      this.loadCollection(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
  }

  applybtn() {
    this.pageIndex = 1;
    this.loadCollectionsearch(1, this.pageSize, this.filterData);
  }

  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadCollection(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadCollectionsearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadCollection(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('farmers_page_size', String(size));
    if (this.filterData) {
      this.loadCollectionsearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadCollection(this.pageIndex, this.pageSize);
    }
  }

  plotDetailEye(id: any) {
    this.router.navigate(['Farmers/farmer-details'], { queryParams: { id } });
  }

  openFarmerDetails(id: string) {
    this.router.navigate(['Farmers/farmer-details'], { queryParams: { id } });
  }

  /* ── Status & Progress Helpers ── */
  isCompleted(summary: any): boolean {
    return !!(summary && summary.totalResources > 0 && summary.verifiedResources === summary.totalResources);
  }

  getStatusBadgeClass(summary: any): string {
    return this.isCompleted(summary) ? 'badge--verified status--verified' : 'badge--pending status--pending';
  }

  getStatusLabel(summary: any): string {
    return this.isCompleted(summary) ? 'COMPLETED' : 'PENDING';
  }

  getStatusDot(summary: any): string {
    return this.isCompleted(summary) ? '🟢' : '🟠';
  }

  getRemainingCount(summary: any): number {
    if (!summary) return 0;
    return Math.max(0, summary.totalResources - summary.verifiedResources);
  }
}
