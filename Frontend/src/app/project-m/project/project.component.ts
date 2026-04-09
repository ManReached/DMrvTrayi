import {
  AfterViewInit,
  Component,
  ViewChild,
  TemplateRef,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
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
  displayableRoleColumns = [
    'name',
    'typeOfPractice',
    'crops',
    'interventions',
    'status',
    'actions',
  ];
  dataSourceProjects: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  noDataFound: boolean = false;
  idToBeDeleted: any;
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  filterData: any;

  constructor(
    private router: Router,
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private session: SessionService
  ) {}

  ngOnInit(): void {
    this.getData();
  }

  addClient() {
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

  ngAfterViewInit() {
    this.dataSourceProjects.paginator = this.paginatorSectionRole;
  }

  loadProject(pageIndex: any, pageSize: any) {
    this._apiservice
      .getProjectpagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceProjects.data = res.data;
        this.count = res.total;
      });
  }

  loadAllProjectsearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getProjectsearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceProjects.data = res.data;
        this.count = res.total;
      });
  }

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

  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
    console.log(this.idToBeDeleted);
  }

  // Delete API Function //
  deleteParticularProject() {
    this._apiservice.deleteProject(this.idToBeDeleted).subscribe((res: any) => {
      this.loadProject(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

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

  applybtn() {
    this.loadAllProjectsearch(1, this.pageSize, this.filterData);
  }

  cancelfilter() {
    this.filterData = [''];
    this.loadProject(this.pageIndex, this.pageSize);
  }

  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadProject(this.pageIndex, this.pageSize);
  }
}
