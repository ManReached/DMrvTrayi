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
import { AddUserComponent } from 'src/app/shared/component/add-user/add-user.component';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss'],
})
export class UserComponent implements AfterViewInit {
  displayableUsersColumns = [
    'fullName',
    'email',
    'roleName',
    'phone',
    'status',
    'actions',
  ];
  dataSourceUser: MatTableDataSource<any>;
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
    private session: SessionService
  ) {}

  ngOnInit(): void {
    const cached = localStorage.getItem('user_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add Role Modal Function
  addUser() {
    const modalRef = this.ngbModal.open(AddUserComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadUsers(this.pageIndex, this.pageSize);
      }
    });
  }

  // NgAfterViewInit Function
  ngAfterViewInit() {
    this.dataSourceUser.paginator = this.paginatorSectionRole;
  }

  // Load Role API Call
  loadUsers(pageIndex: any, pageSize: any) {
    this._apiservice
      .getUserpagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceUser.data = res.data;
        this.count = res.total;
      });
  }

  // Search APIs integrate Function
  loadsearchUsers(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getpagesizeUsersearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceUser.data = res.data;
        this.count = res.total;
      });
  }

  // Get Data API Fcuntion //
  getData() {
    this.loadUsers(this.pageIndex, this.pageSize);
    this.dataSourceUser = new MatTableDataSource<any>();
  }

  // Open Model delete prompt Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Cancel Fcuntion
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Delete API Function
  deleteParticularRole() {
    this._apiservice.deleteUser(this.idToBeDeleted).subscribe((res: any) => {
      this.loadUsers(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion
  updateParticularRole(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddUserComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadUsers(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadUsers(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter Data Fcuntion
  applybtn() {
    this.pageIndex = 1;
    this.loadsearchUsers(1, this.pageSize, this.filterData);
  }

  // Cancel Filter Data Fcuntion
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadUsers(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadsearchUsers(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadUsers(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('user_page_size', String(size));
    if (this.filterData) {
      this.loadsearchUsers(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadUsers(this.pageIndex, this.pageSize);
    }
  }
}
