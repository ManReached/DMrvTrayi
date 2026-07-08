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
import { AddProjectComponent } from 'src/app/shared/component/add-project/add-project.component';

@Component({
  selector: 'app-project',
  templateUrl: './project.component.html',
  styleUrls: ['./project.component.scss'],
})
export class ProjectComponent implements AfterViewInit {
  displayableProjectColumns = [
    'name',
    'typeOfPractice',
    'crops',
    'interventions',
    'status',
    'actions',
  ];

  get isVerificationOfficer(): boolean {
    return localStorage.getItem('loginType') === 'verificationOfficer';
  }
  dataSourceProjects: MatTableDataSource<any>;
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
    const cached = localStorage.getItem('projects_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add Project Model Open Function
  addProject() {
    const modalRef = this.ngbModal.open(AddProjectComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadProject(this.pageIndex, this.pageSize);
      }
    });
  }

  // ngAfterViewInit Function
  ngAfterViewInit() {
  }

  // Load All Project APIs Function
  loadProject(pageIndex: any, pageSize: any) {
    this._apiservice
      .getProjectpagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceProjects.data = res.data;
        this.count = res.total;
      });
  }

  // Search Project Data APIs Function
  loadAllProjectsearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getProjectsearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceProjects.data = res.data;
        this.count = res.total;
      });
  }

  // Get All Data Function
  getData() {
    this.loadProject(this.pageIndex, this.pageSize);
    this.dataSourceProjects = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularClient(_id: any) {
    this._apiservice.deleteClients(_id).subscribe((res: any) => {
      this.loadProject(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
    });
  }

  // Update Modal Fcuntion //
  updateParticularProject(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddProjectComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadProject(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Open Model While Delete Project Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Delete API Function //
  deleteParticularProject() {
    this._apiservice.deleteProject(this.idToBeDeleted).subscribe((res: any) => {
      this.loadProject(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Cancel Model Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadProject(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter Project Data Function
  applybtn() {
    this.pageIndex = 1;
    this.loadAllProjectsearch(1, this.pageSize, this.filterData);
  }

  // Cancel Filter Project Data Function
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadProject(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadAllProjectsearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadProject(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('projects_page_size', String(size));
    if (this.filterData) {
      this.loadAllProjectsearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadProject(this.pageIndex, this.pageSize);
    }
  }
}
