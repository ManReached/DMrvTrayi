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
import { AddStateComponent } from 'src/app/shared/component/add-state/add-state.component';

@Component({
  selector: 'app-state',
  templateUrl: './state.component.html',
  styleUrls: ['./state.component.scss'],
})
export class StateComponent implements AfterViewInit {
  displayableStateColumns = ['name', 'status', 'actions'];
  dataSourceState: MatTableDataSource<any>;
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
    const cached = localStorage.getItem('states_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add State Model Function
  addStateModal() {
    const modalRef = this.ngbModal.open(AddStateComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadState(this.pageIndex, this.pageSize);
      }
    });
  }

  ngAfterViewInit() {
  }

  // Open Delete Model Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Cancel Model Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Load All State Get APIs
  loadState(pageIndex: any, pageSize: any) {
    this._apiservice
      .getAllStatespagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceState.data = res.data;
        this.count = res.total;
      });
  }

  // Search State Function
  loadsearchStates(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getAllStatessearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceState.data = res.data;
        this.count = res.total;
      });
  }

  // Get Data AfterViewInit
  getData() {
    this.loadState(this.pageIndex, this.pageSize);
    this.dataSourceState = new MatTableDataSource<any>();
  }

  // Delete API Integrate Function //
  deleteParticularState() {
    this._apiservice.deleteState(this.idToBeDeleted).subscribe((res: any) => {
      this.loadState(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularState(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddStateComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadState(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadState(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter Function
  applybtn() {
    this.pageIndex = 1;
    this.loadsearchStates(1 ,this.pageSize,this.filterData);
  }

  // Cancel Filter Function
  cancelfilter() {
    console.log(this.filterData);
    this.filterData = '';
    this.pageIndex = 1;
    this.loadState(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadsearchStates(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadState(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('states_page_size', String(size));
    if (this.filterData) {
      this.loadsearchStates(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadState(this.pageIndex, this.pageSize);
    }
  }
  
}
