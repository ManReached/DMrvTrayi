import { AfterViewInit, Component, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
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
  displayableRoleColumns = [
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
  noDataFound: boolean = false;
  idToBeDeleted: any;
  pageIndex = 1;
  pageSize = 10;
  count = 0;

  constructor(
    private router: Router,
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private session : SessionService
  ) {}

  ngOnInit(): void {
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
        this.loadUsers(this.pageIndex,this.pageSize);
      }
    });
  }

  // NgAfterViewInit Function
  ngAfterViewInit() {
    this.dataSourceUser.paginator = this.paginatorSectionRole;
  }

  // Load Role API Call
  loadUsers(pageIndex: any,pageSize: any) {
    this._apiservice.getUserpagesize(pageIndex,pageSize).subscribe((res: any) => {
      this.dataSourceUser.data = res.data;
      this.count = res.total;
    });
  }

  loadsearchUsers(pageIndex: any,pageSize: any,search: any) {
    this._apiservice.getpagesizeUsersearch(pageIndex,pageSize,search).subscribe((res: any) => {
      this.dataSourceUser.data = res.data;
      this.count = res.total;
    });
  }

  // Get Data API Fcuntion //
  getData() {
    this.loadUsers(this.pageIndex,this.pageSize);
    this.dataSourceUser = new MatTableDataSource<any>();
  }

  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
    console.log(this.idToBeDeleted);
  }

  cancel() {
    this.ngbModal.dismissAll();
  }

  // Delete API Function
  deleteParticularRole() {
    this._apiservice.deleteUser(this.idToBeDeleted).subscribe((res: any) => {
      this.loadUsers(this.pageIndex,this.pageSize);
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
    console.log(data);
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadUsers(this.pageIndex,this.pageSize);
      }
      this.session.emptyData();
    });
  }

  filterData: any;

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    console.log(event);
    this.filterData = filterValue;
    console.log(this.filterData);
    if(filterValue === '') {
      this.loadUsers(this.pageIndex,this.pageSize);
    }
  }

  applybtn() {
    this.loadsearchUsers(1,this.pageSize,this.filterData);
  }

  cancelfilter() {
    console.log(this.filterData);
    this.filterData = [''];
    this.loadUsers(this.pageIndex,this.pageSize);
  }
  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex+1;
    this.pageSize = event.pageSize;
    this.loadUsers(this.pageIndex,this.pageSize);
  }
}
