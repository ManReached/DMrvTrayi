import {
  AfterViewInit,
  Component,
  OnInit,
  OnDestroy,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { RecentlyWorkedService, RecentlyWorkedItem } from 'src/app/services/recently-worked.service';

export type StatusFilterType = 'ALL' | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'RECENTLY_WORKED';

@Component({
  selector: 'app-data-collection',
  templateUrl: './data-collection.component.html',
  styleUrls: ['./data-collection.component.scss'],
})
export class DataCollectionComponent implements OnInit, OnDestroy, AfterViewInit {
  displayableRoleColumns = [
    'farmerName',
    'farmerCode',
    'dcName',
    'stateName',
    'districtName',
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

  noDataFound = false;
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  filterData: string = '';

  // ── Status Filters & State Management ──
  activeFilterTab: StatusFilterType = 'ALL';
  allFarmersMaster: any[] = [];
  mostRecentFarmer: RecentlyWorkedItem | null = null;
  recentlyWorkedList: RecentlyWorkedItem[] = [];
  isBannerDismissed: boolean = false;
  dynamicCounts = {
    all: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    recentlyWorked: 0,
  };

  private recentlyWorkedSub!: Subscription;

  constructor(
    private router: Router,
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    public recentlyWorkedService: RecentlyWorkedService
  ) {}

  ngOnInit(): void {
    const cached = localStorage.getItem('farmers_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;

    this.recentlyWorkedSub = this.recentlyWorkedService.items$.subscribe((items) => {
      this.recentlyWorkedList = items || [];
      this.mostRecentFarmer = this.recentlyWorkedService.getMostRecentFarmer();
      this.checkBannerDismissalState();
      this.updateFilterCounts();
      this.applyCombinedFilterAndSort();
    });

    this.getData();
  }

  private getDismissedStorageKey(): string {
    const officerId = localStorage.getItem('uid')?.replace(/['"]+/g, '') || 'default';
    return `vo_continue_dismissed_${officerId}`;
  }

  checkBannerDismissalState(): void {
    if (!this.mostRecentFarmer) {
      this.isBannerDismissed = false;
      return;
    }
    try {
      const raw = localStorage.getItem(this.getDismissedStorageKey());
      if (raw) {
        const dismissedData = JSON.parse(raw);
        if (dismissedData.farmerId === this.mostRecentFarmer.farmerId) {
          this.isBannerDismissed = true;
          return;
        }
      }
    } catch (e) {
      console.warn('Error reading banner dismissal state', e);
    }
    this.isBannerDismissed = false;
  }

  dismissBanner(): void {
    this.isBannerDismissed = true;
    if (this.mostRecentFarmer) {
      try {
        localStorage.setItem(
          this.getDismissedStorageKey(),
          JSON.stringify({
            farmerId: this.mostRecentFarmer.farmerId,
            dismissedAt: new Date().toISOString(),
          })
        );
      } catch (e) {
        console.warn('Error saving banner dismissal state', e);
      }
    }
  }

  ngOnDestroy(): void {
    if (this.recentlyWorkedSub) {
      this.recentlyWorkedSub.unsubscribe();
    }
  }

  ngAfterViewInit() {
    if (this.sort) {
      this.dataSourceCollection.sort = this.sort;
    }
  }

  addFarmer() {
    this.router.navigate(['Farmers/add-farmer']);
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
          return this.getDerivedStatus(item);
        case 'verificationProgress':
          return item.verificationSummary?.percentage ?? 0;
        default:
          return item[property];
      }
    };
  }

  loadCollection(pageIndex: any, pageSize: any) {
    // Fetch larger page size or page data for filtering and client sorting
    this._apiservice
      .getAllFarmerpagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.allFarmersMaster = res.data || [];
        this.count = res.total || this.allFarmersMaster.length;
        this.updateFilterCounts();
        this.applyCombinedFilterAndSort();
      });
  }

  loadCollectionsearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getAllFarmersearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.allFarmersMaster = res.data || [];
        this.count = res.total || this.allFarmersMaster.length;
        this.updateFilterCounts();
        this.applyCombinedFilterAndSort();
      });
  }

  getData() {
    this.loadCollection(this.pageIndex, this.pageSize);
    this.dataSourceCollection = new MatTableDataSource<any>();
  }

  openModal(template: TemplateRef<any>, id: any) {
    this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  cancel() {
    this.ngbModal.dismissAll();
  }

  deleteParticularCollection() {
    this._apiservice.deleteFarmer(this.idToBeDeleted).subscribe((res: any) => {
      this.loadCollection(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // ── Filter Chips & Combined Search Flow ──
  setFilterTab(tab: StatusFilterType): void {
    this.activeFilterTab = tab;
    this.applyCombinedFilterAndSort();
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    this.applyCombinedFilterAndSort();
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

  updateFilterCounts(): void {
    let pending = 0;
    let inProgress = 0;
    let completed = 0;

    (this.allFarmersMaster || []).forEach((f) => {
      const st = this.getDerivedStatus(f);
      if (st === 'PENDING') pending++;
      else if (st === 'IN_PROGRESS') inProgress++;
      else if (st === 'COMPLETED') completed++;
    });

    this.dynamicCounts = {
      all: this.allFarmersMaster.length,
      pending,
      inProgress,
      completed,
      recentlyWorked: this.recentlyWorkedList.length,
    };
  }

  applyCombinedFilterAndSort(): void {
    let result = [...(this.allFarmersMaster || [])];

    // 1. Filter by Active Filter Chip
    if (this.activeFilterTab === 'PENDING') {
      result = result.filter((f) => this.getDerivedStatus(f) === 'PENDING');
    } else if (this.activeFilterTab === 'IN_PROGRESS') {
      result = result.filter((f) => this.getDerivedStatus(f) === 'IN_PROGRESS');
    } else if (this.activeFilterTab === 'COMPLETED') {
      result = result.filter((f) => this.getDerivedStatus(f) === 'COMPLETED');
    } else if (this.activeFilterTab === 'RECENTLY_WORKED') {
      const rwIds = new Set(this.recentlyWorkedList.map((item) => item.farmerId));
      result = result.filter((f) => rwIds.has(f.id || f._id));
    }

    // 2. Filter by Search Query
    if (this.filterData && this.filterData.trim() !== '') {
      const search = this.filterData.trim().toLowerCase();
      result = result.filter((f) => {
        const name = (f.farmerName || '').toLowerCase();
        const code = (f.farmerCode || '').toLowerCase();
        const dc = (f.dcName || '').toLowerCase();
        const state = (f.stateName || '').toLowerCase();
        const district = (f.districtName || '').toLowerCase();
        return (
          name.includes(search) ||
          code.includes(search) ||
          dc.includes(search) ||
          state.includes(search) ||
          district.includes(search)
        );
      });
    }

    // 3. Priority Default Sorting:
    // 1. Currently Worked Farmer
    // 2. Recently Worked
    // 3. In Progress
    // 4. Pending
    // 5. Completed
    const rwMap = new Map<string, RecentlyWorkedItem>();
    this.recentlyWorkedList.forEach((item) => rwMap.set(item.farmerId, item));
    const mostRecentId = this.mostRecentFarmer?.farmerId;

    result.sort((a, b) => {
      const aId = a.id || a._id;
      const bId = b.id || b._id;

      const aRank = this.getSortPriorityRank(a, aId, mostRecentId, rwMap);
      const bRank = this.getSortPriorityRank(b, bId, mostRecentId, rwMap);

      if (aRank !== bRank) {
        return aRank - bRank;
      }

      // Secondary Sort: Last Worked or Last Updated descending
      const aTime = rwMap.get(aId)?.lastWorkedAt || a.updatedAt || a.createdAt || '';
      const bTime = rwMap.get(bId)?.lastWorkedAt || b.updatedAt || b.createdAt || '';
      return new Date(bTime).getTime() - new Date(aTime).getTime();
    });

    this.setupDataSource(result);
  }

  private getSortPriorityRank(
    farmer: any,
    id: string,
    mostRecentId?: string,
    rwMap?: Map<string, RecentlyWorkedItem>
  ): number {
    if (mostRecentId && id === mostRecentId) return 1; // Currently Worked Farmer
    if (rwMap && rwMap.has(id)) return 2; // Recently Worked
    const status = this.getDerivedStatus(farmer);
    if (status === 'IN_PROGRESS') return 3;
    if (status === 'PENDING') return 4;
    if (status === 'COMPLETED') return 5;
    return 6;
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

  // ── Continue Verification Card & Resume Badge Helpers ──
  continueVerification(): void {
    if (!this.mostRecentFarmer) return;
    const queryParams: any = { id: this.mostRecentFarmer.farmerId };
    if (this.mostRecentFarmer.resourceName) {
      queryParams.resource = this.mostRecentFarmer.resourceName;
    }
    if (this.mostRecentFarmer.lastVisitedSection) {
      queryParams.section = this.mostRecentFarmer.lastVisitedSection;
    }
    if (this.mostRecentFarmer.lastVisitedField) {
      queryParams.field = this.mostRecentFarmer.lastVisitedField;
    }
    this.router.navigate(['Farmers/farmer-details'], { queryParams });
  }

  isResumeFarmer(row: any): boolean {
    if (!this.mostRecentFarmer) return false;
    const rowId = row.id || row._id;
    return rowId === this.mostRecentFarmer.farmerId;
  }

  getContinueFarmerSummary(): { verified: number; total: number; percentage: number } {
    if (!this.mostRecentFarmer) return { verified: 0, total: 0, percentage: 0 };
    const found = this.allFarmersMaster.find((f) => (f.id || f._id) === this.mostRecentFarmer?.farmerId);
    if (found?.verificationSummary) {
      return {
        verified: found.verificationSummary.verifiedResources || 0,
        total: found.verificationSummary.totalResources || 0,
        percentage: found.verificationSummary.percentage || 0,
      };
    }
    return {
      verified: this.mostRecentFarmer.verifiedResources || 0,
      total: this.mostRecentFarmer.totalResources || 0,
      percentage: this.mostRecentFarmer.percentage || 0,
    };
  }

  formatLastWorked(isoString?: string): string {
    if (!isoString) return 'Recently';
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return 'Recently';
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = d.toDateString() === yesterday.toDateString();

    const timeStr = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
    if (isToday) return `Today • ${timeStr}`;
    if (isYesterday) return `Yesterday • ${timeStr}`;
    return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} • ${timeStr}`;
  }

  // ── Dynamic Status Definitions ──
  getDerivedStatus(row: any): 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' {
    const summary = row?.verificationSummary;
    if (!summary || !summary.totalResources) return 'PENDING';
    const verified = summary.verifiedResources || 0;
    const total = summary.totalResources || 0;
    if (total > 0 && verified === total) return 'COMPLETED';
    if (verified > 0 && verified < total) return 'IN_PROGRESS';
    return 'PENDING';
  }

  isCompleted(summary: any): boolean {
    return this.getDerivedStatus({ verificationSummary: summary }) === 'COMPLETED';
  }

  getStatusBadgeClass(summaryOrRow: any): string {
    const summary = summaryOrRow?.verificationSummary ? summaryOrRow.verificationSummary : summaryOrRow;
    const status = this.getDerivedStatus({ verificationSummary: summary });
    if (status === 'COMPLETED') return 'badge--completed status--completed';
    if (status === 'IN_PROGRESS') return 'badge--in-progress status--in-progress';
    return 'badge--pending status--pending';
  }

  getStatusLabel(summaryOrRow: any): string {
    const summary = summaryOrRow?.verificationSummary ? summaryOrRow.verificationSummary : summaryOrRow;
    const status = this.getDerivedStatus({ verificationSummary: summary });
    if (status === 'COMPLETED') return 'COMPLETED';
    if (status === 'IN_PROGRESS') return 'IN PROGRESS';
    return 'PENDING';
  }

  getStatusDot(summaryOrRow: any): string {
    const summary = summaryOrRow?.verificationSummary ? summaryOrRow.verificationSummary : summaryOrRow;
    const status = this.getDerivedStatus({ verificationSummary: summary });
    if (status === 'COMPLETED') return '🟢';
    if (status === 'IN_PROGRESS') return '🔵';
    return '🟠';
  }

  getRemainingCount(summary: any): number {
    if (!summary) return 0;
    return Math.max(0, summary.totalResources - summary.verifiedResources);
  }
}
