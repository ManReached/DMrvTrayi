import {
  AfterViewInit,
  Component,
  ViewChild,
  TemplateRef,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddVerificationOfficerComponent } from 'src/app/shared/component/add-verification-officer/add-verification-officer.component';
import { ViewVerificationOfficerComponent } from 'src/app/shared/component/view-verification-officer/view-verification-officer.component';

@Component({
  selector: 'app-verification-officer',
  templateUrl: './verification-officer.component.html',
  styleUrls: ['./verification-officer.component.scss'],
})
export class VerificationOfficerComponent implements AfterViewInit {
  displayableColumns = [
    'profile',
    'phone',
    'stateName',
    'districtName',
    'blocks',
    'villages',
    'status',
    'actions',
  ];
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSection') paginatorSection: MatPaginator;
  emptyData = new MatTableDataSource([{ empty: 'row' }]);
  idToBeDeleted: any;
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  filterData: any;

  constructor(
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private session: SessionService
  ) {}

  ngOnInit(): void {
    this.getData();
  }

  ngAfterViewInit() {}

  // Open Add Modal
  addVerificationOfficer() {
    const modalRef = this.ngbModal.open(AddVerificationOfficerComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == true) {
        this.loadData(this.pageIndex, this.pageSize);
      }
    });
  }

  // Open Delete Confirmation Modal
  openModal(template: TemplateRef<any>, id: any) {
    this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Close Modal
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Load List Data
  loadData(pageIndex: any, pageSize: any) {
    this._apiservice.getVerificationOfficers(pageIndex, pageSize).subscribe((res: any) => {
      this.dataSource.data = res.data;
      this.count = res.total;
    });
  }

  // Load Search Results
  loadSearchData(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getVerificationOfficersSearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSource.data = res.data;
        this.count = res.total;
      });
  }

  // Delete
  deleteParticularData() {
    if (!this.idToBeDeleted) {
       this.toastrService.error('Invalid ID', 'Error');
       return;
    }
    this._apiservice
      .deleteVerificationOfficer(this.idToBeDeleted)
      .subscribe({
        next: (res: any) => {
          this.loadData(this.pageIndex, this.pageSize);
          this.toastrService.success(res?.msg || 'Deleted successfully', '');
          this.ngbModal.dismissAll();
        },
        error: (error) => {
          this.toastrService.error(error.error?.error || error.error?.msg || 'Failed to delete', 'Error');
          this.ngbModal.dismissAll();
        }
      });
  }

  // Open Edit Modal
  updateParticularData(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddVerificationOfficerComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == true) {
        this.loadData(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Open View Modal
  viewParticularData(data: any) {
    const modalRef = this.ngbModal.open(ViewVerificationOfficerComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
  }

  // Initial Data Load
  getData() {
    this.dataSource = new MatTableDataSource<any>();
    this.loadData(this.pageIndex, this.pageSize);
  }

  // Search Filter
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadData(this.pageIndex, this.pageSize);
    }
  }

  // Apply Search Button
  applybtn() {
    this.loadSearchData(1, this.pageSize, this.filterData);
  }

  // Cancel Search
  cancelfilter() {
    this.filterData = '';
    this.loadData(this.pageIndex, this.pageSize);
  }

  // Pagination
  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadData(this.pageIndex, this.pageSize);
  }
}
