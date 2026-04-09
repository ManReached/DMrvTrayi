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
import { AddDataCollectorTransferComponent } from 'src/app/shared/component/add-data-collector-transfer/add-data-collector-transfer.component';

@Component({
  selector: 'app-data-collector-transfer',
  templateUrl: './data-collector-transfer.component.html',
  styleUrls: ['./data-collector-transfer.component.scss'],
})
export class DataCollectorTransferComponent implements AfterViewInit {
 displayableDataColumns = ['Source DC Name', 'Target DC Name', 'Source DC Phone', 'Target DC Phone', 'status'];

  dataSourceDataCollect: MatTableDataSource<any>;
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
    this.getData();
  }

  // Add DC Modal Function
  addDataCollector() {
    const modalRef = this.ngbModal.open(AddDataCollectorTransferComponent, {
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

  // ngAfterViewInit Function
  ngAfterViewInit() {
    this.dataSourceDataCollect.paginator = this.paginatorSectionRole;
  }

  // Model Open While Delete DC Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Model Close Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Load All DC APIs Function
  loadDataCollector(pageIndex: any, pageSize: any) {
    this._apiservice
      .getDCtransferWithpage(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceDataCollect.data = res.data;
        this.count = res.total;
      });
  }

  // Search Data & Filter APIs Function
  loadDataCollectorsearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getDcTransferSearch(pageIndex, pageSize, search)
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
    const modalRef = this.ngbModal.open(AddDataCollectorTransferComponent, {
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

  // Get Data Function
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

  // Apply Filter Data Function
  applybtn() {
    this.loadDataCollectorsearch(1, this.pageSize, this.filterData);
  }

  // Cancel Filter Data Function
  cancelfilter() {
    this.filterData = '';
    this.loadDataCollector(this.pageIndex, this.pageSize);
  }

  // Pagination Function
  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadDataCollector(this.pageIndex, this.pageSize);
  }
}
