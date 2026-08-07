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
import { AddRoleComponent } from 'src/app/shared/component/add-role/add-role.component';
import { mapLegacyPermissions } from 'src/app/shared/constants/permissions';

@Component({
  selector: 'app-role',
  templateUrl: './role.component.html',
  styleUrls: ['./role.component.scss'],
})
export class RoleComponent implements AfterViewInit {
  displayableRoleColumns = [
    'name',
    'description',
    'userPermissions',
    'status',
    'actions',
  ];
  dataSourceRole: MatTableDataSource<any>;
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

  formatPermissions(permissions: any): string[] {
    return mapLegacyPermissions(permissions);
  }

  ngOnInit(): void {
    const cached = localStorage.getItem('role_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add Role Modal Function
  addRole() {
    const modalRef = this.ngbModal.open(AddRoleComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadRoles(this.pageIndex, this.pageSize);
      }
    });
  }

  // NgAfterViewInit Function
  ngAfterViewInit() {
    this.dataSourceRole.paginator = this.paginatorSectionRole;
  }

  // Load Role API Call
  loadRoles(pageIndex: any, pageSize: any) {
    this._apiservice
      .getpagesizeRole(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceRole.data = res.data;
        this.count = res.total;
      });
  }

  // Search APIs Function
  loadsearchRoles(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getpagesizeRolesearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceRole.data = res.data;
        this.count = res.total;
      });
  }

  // Get Data API Fcuntion //
  getData() {
    this.loadRoles(this.pageIndex, this.pageSize);
    this.dataSourceRole = new MatTableDataSource<any>();
  }

  // Roles Delete Model Open Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Dismiss Model Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Delete API Function
  deleteParticularRole() {
    this._apiservice.deleteRole(this.idToBeDeleted).subscribe((res: any) => {
      this.loadRoles(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion
  updateParticularRole(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddRoleComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadRoles(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadRoles(this.pageIndex, this.pageSize);
    }
  }

  // Apply Function //
  applybtn() {
    this.pageIndex = 1;
    this.loadsearchRoles(1, this.pageSize, this.filterData);
  }

  // Cancel Function //
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadRoles(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadsearchRoles(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadRoles(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('role_page_size', String(size));
    if (this.filterData) {
      this.loadsearchRoles(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadRoles(this.pageIndex, this.pageSize);
    }
  }
}
