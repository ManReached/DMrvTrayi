import { AfterViewInit, Component, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddRoleComponent } from 'src/app/shared/component/add-role/add-role.component';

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
  addRole() {
    const modalRef = this.ngbModal.open(AddRoleComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadRoles(this.pageIndex,this.pageSize);
      }
    });
  }

  // NgAfterViewInit Function
  ngAfterViewInit() {
    this.dataSourceRole.paginator = this.paginatorSectionRole;
  }

  // Load Role API Call
  loadRoles(pageIndex: any,pageSize: any) {
    this._apiservice.getpagesizeRole(pageIndex,pageSize).subscribe((res: any) => {
      this.dataSourceRole.data = res.data;
      this.count = res.total;
    });
  }

  loadsearchRoles(pageIndex: any,pageSize: any,search: any) {
    this._apiservice.getpagesizeRolesearch(pageIndex,pageSize,search).subscribe((res: any) => {
      this.dataSourceRole.data = res.data;
      this.count = res.total;
    });
  }

  // Get Data API Fcuntion //
  getData() {
    this.loadRoles(this.pageIndex,this.pageSize);
    this.dataSourceRole = new MatTableDataSource<any>();
  }

  openModal(template: TemplateRef<any>, id: any) {
    console.log(id);
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
    console.log(this.idToBeDeleted);
  }

  cancel() {
    this.ngbModal.dismissAll();
  }

  // Delete API Function
  deleteParticularRole() {
    this._apiservice.deleteRole(this.idToBeDeleted).subscribe((res: any) => {
      this.loadRoles(this.pageIndex,this.pageSize);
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
        this.loadRoles(this.pageIndex,this.pageSize);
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
    if(filterValue === '') {
      this.loadRoles(this.pageIndex,this.pageSize);
    }
  }

  applybtn() {
    this.loadsearchRoles(1,this.pageSize,this.filterData);
  }

  cancelfilter() {
    console.log(this.filterData);
    this.filterData = [''];
    this.loadRoles(this.pageIndex,this.pageSize);
  }

  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex+1;
    this.pageSize = event.pageSize;
    this.loadRoles(this.pageIndex,this.pageSize);
  }

}
