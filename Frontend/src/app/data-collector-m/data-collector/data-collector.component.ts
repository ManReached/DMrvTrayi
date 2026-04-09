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
import { AddDataCollectorComponent } from 'src/app/shared/component/add-data-collector/add-data-collector.component';

@Component({
  selector: 'app-data-collector',
  templateUrl: './data-collector.component.html',
  styleUrls: ['./data-collector.component.scss'],
})
export class DataCollectorComponent implements AfterViewInit {
  displayableRoleColumns = ['fullName', 'email', 'phone', 'status', 'actions'];
  dataSourceDataCollect: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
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

  // Add DC Modal Function
  addDataCollector() {
    const modalRef = this.ngbModal.open(AddDataCollectorComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadDataCollector(this.pageIndex, this.pageSize);
      }
    });
  }

  ngAfterViewInit() {
    this.dataSourceDataCollect.paginator = this.paginatorSectionRole;
  }

  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
    console.log(this.idToBeDeleted);
  }

  cancel() {
    this.ngbModal.dismissAll();
  }

  loadDataCollector(pageIndex: any, pageSize: any) {
    this._apiservice
      .getDataCollectorwithpage(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceDataCollect.data = res.data;
        this.count = res.total;
      });
  }

  loadDataCollectorsearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getDataCollectorsearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceDataCollect.data = res.data;
        this.count = res.total;
      });
  }

  // Delete API Function
  deleteParticularData() {
    this._apiservice
      .deleteDataCollector(this.idToBeDeleted)
      .subscribe((res: any) => {
        this.loadDataCollector(this.pageIndex, this.pageSize);
        this.toastrService.success(res.msg, '');
        this.ngbModal.dismissAll();
      });
  }

  // Update Modal Fcuntion
  updateParticularData(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddDataCollectorComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadDataCollector(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  getData() {
    this.loadDataCollector(this.pageIndex, this.pageSize);
    this.dataSourceDataCollect = new MatTableDataSource<any>();
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadDataCollector(this.pageIndex, this.pageSize);
    }
  }

  applybtn() {
    this.loadDataCollectorsearch(1, this.pageSize, this.filterData);
  }

  cancelfilter() {
    this.filterData = [''];
    this.loadDataCollector(this.pageIndex, this.pageSize);
  }

  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadDataCollector(this.pageIndex, this.pageSize);
  }
}
