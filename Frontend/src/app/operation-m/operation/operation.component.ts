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
  selector: 'app-operation',
  templateUrl: './operation.component.html',
  styleUrls: ['./operation.component.scss'],
})
export class OperationComponent implements AfterViewInit {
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
    // const modalRef = this.ngbModal.open(AddRoleComponent, {
    //   centered: true,
    //   animation: true,
    //   size: 'lg',
    // });
    // modalRef.closed.subscribe((res: any) => {
    //   if (res?.status == 1) {
    //     this.loadRoles();
    //   }
    // });
  }

  // NgAfterViewInit Function
  ngAfterViewInit() {
    this.dataSourceRole.paginator = this.paginatorSectionRole;
  }

  // Load Role API Call
  loadRoles() {
    this._apiservice.getRole().subscribe((res: any) => {
      this.dataSourceRole.data = res.data;
    });
  }

  // Get Data API Fcuntion //
  getData() {
    this.loadRoles();
    // this.dataSourceRole = new MatTableDataSource<any>();
  }

  openModal(template: TemplateRef<any>, _id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = _id;
    console.log(this.idToBeDeleted);
  }

  cancel() {
    this.ngbModal.dismissAll();
  }

  // Delete API Function
  deleteParticularRole() {
    this._apiservice.deleteRole(this.idToBeDeleted).subscribe((res: any) => {
      this.loadRoles();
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
        this.loadRoles();
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSourceRole.filter = filterValue.trim().toLowerCase();
    if (this.dataSourceRole.paginator) {
      this.dataSourceRole.paginator.firstPage();
    }
  }
}
