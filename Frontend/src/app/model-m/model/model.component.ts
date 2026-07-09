import {
  AfterViewInit,
  Component,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddModelComponent } from 'src/app/shared/component/add-model/add-model.component';

@Component({
  selector: 'app-model',
  templateUrl: './model.component.html',
  styleUrls: ['./model.component.scss'],
})
export class ModelComponent implements AfterViewInit {
  displayablePracticeColumns = ['name', 'shortName', 'status', 'actions'];

  get isVerificationOfficer(): boolean {
    return localStorage.getItem('loginType') === 'verificationOfficer';
  }
  dataSourcepratice: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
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
    private _session: SessionService
  ) {}

  // ngOnInit Function
  ngOnInit(): void {
    const cached = localStorage.getItem('practices_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add Practice Model Function
  addModal() {
    const modalRef = this.ngbModal.open(AddModelComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadPractice(this.pageIndex, this.pageSize);
      }
    });
  }

  // ngAfterViewInit Function
  ngAfterViewInit() {
    this.dataSourcepratice.paginator = this.paginatorSectionRole;
  }

  // Load All Practice APIs Function
  loadPractice(pageIndex: any, pageSize: any) {
    this._apiservice.getpratice(pageIndex, pageSize).subscribe((res: any) => {
      this.dataSourcepratice.data = res.data;
      this.count = res.total;
    });
  }

  // Search Data APIs Function
  loadsearchPractice(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getpraticesearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourcepratice.data = res.data;
        this.count = res.total;
      });
  }

  // Get Data Function
  getData() {
    this.loadPractice(this.pageIndex, this.pageSize);
    this.dataSourcepratice = new MatTableDataSource<any>();
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadPractice(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter Data Function
  applybtn() {
    this.pageIndex = 1;
    this.loadsearchPractice(1, this.pageSize, this.filterData);
  }

  // Cancel Filter Data Function
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadPractice(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadsearchPractice(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadPractice(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('practices_page_size', String(size));
    if (this.filterData) {
      this.loadsearchPractice(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadPractice(this.pageIndex, this.pageSize);
    }
  }

  // Model Open While Delete Practice Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Cancel Model Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Delete API Function //
  deleteParticularCrop() {
    this._apiservice.deletepratice(this.idToBeDeleted).subscribe((res: any) => {
      this.loadPractice(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularCrop(data: any) {
    this._session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddModelComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status === true) {
        this.loadPractice(this.pageIndex, this.pageSize);
      }
      this._session.emptyData();
    });
  }
}
