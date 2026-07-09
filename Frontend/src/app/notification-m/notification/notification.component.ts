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
import { AddNotificationComponent } from 'src/app/shared/component/add-notification/add-notification.component';

@Component({
  selector: 'app-notification',
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.scss'],
})
export class NotificationComponent implements AfterViewInit {
  displayableNotificationColumns = [
    'title',
    'description',
    // 'status',
    'actions',
  ];

  dataSourceNotification: MatTableDataSource<any>;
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
    const cached = localStorage.getItem('notifications_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add Notification Model Function
  addnotification() {
    const modalRef = this.ngbModal.open(AddNotificationComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadNotification(this.pageIndex, this.pageSize);
      }
    });
  }

  // ngAfterViewInit Function
  ngAfterViewInit() {
  }

  // Load All Notification APIs Function
  loadNotification(pageIndex: any, pageSize: any) {
    this._apiservice
      .getNotification(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceNotification.data = res.data;
        this.count = res.total;
      });
  }

  // Search APIs Function
  loadNotificationsearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getNotificationsearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceNotification.data = res.data;
        this.count = res.total;
      });
  }

  // Open Model while Delete Notification Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Cancel Model Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Get Data Function
  getData() {
    this.loadNotification(this.pageIndex, this.pageSize);
    this.dataSourceNotification = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularClient() {
    this._apiservice
      .deletNotification(this.idToBeDeleted)
      .subscribe((res: any) => {
        this.loadNotification(this.pageIndex, this.pageSize);
        this.toastrService.success(res.msg, '');
        this.ngbModal.dismissAll();
      });
  }

  // Update Modal Fcuntion //
  updateParticularClient(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddNotificationComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadNotification(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadNotification(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter Data Function
  applybtn() {
    this.pageIndex = 1;
    this.loadNotificationsearch(1, this.pageSize, this.filterData);
  }

  // Cancel Filter Data Function
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadNotification(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadNotificationsearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadNotification(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('notifications_page_size', String(size));
    if (this.filterData) {
      this.loadNotificationsearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadNotification(this.pageIndex, this.pageSize);
    }
  }
}
