import { AfterViewInit, Component, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { Router } from '@angular/router';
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
  displayableRoleColumns = [
    'title',
    'description',
    'status',
    'actions',
  ];
  dataSourceNotification: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  noDataFound: boolean = false;
  idToBeDeleted: any;
  pageIndex = 1;
  pageSize = 20;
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

  addnotification() {
    const modalRef = this.ngbModal.open(AddNotificationComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadNotification(this.pageIndex,this.pageSize);
      }
    });
  }

  ngAfterViewInit() {
    this.dataSourceNotification.paginator = this.paginatorSectionRole;
  }
  
  loadNotification(pageIndex: any,pageSize: any) {
    this._apiservice.getNotification(pageIndex,pageSize).subscribe((res: any) => {
      this.dataSourceNotification.data = res.data;
      this.count = res.total;
    });
  }

  loadClientsearch(pageIndex: any,pageSize: any,search: any) {
    this._apiservice.getNotificationsearch(pageIndex,pageSize,search).subscribe((res: any) => {
      this.dataSourceNotification.data = res.data;
      this.count = res.total;
    });
  }

  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
    console.log(this.idToBeDeleted);
  }

  cancel() {
    this.ngbModal.dismissAll();
  }


  getData() {
    this.loadNotification(this.pageIndex,this.pageSize);
    this.dataSourceNotification = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularClient() {
    this._apiservice.deletNotification(this.idToBeDeleted).subscribe((res: any) => {
      this.loadNotification(this.pageIndex,this.pageSize);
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
        this.loadNotification(this.pageIndex,this.pageSize);
      }
      this.session.emptyData();
    });
  }

    // Search Filter Fcuntion //
    applyFilter(event: Event) {
      const filterValue = (event.target as HTMLInputElement).value;
      this.filterData = filterValue;
      if(filterValue === '') {
        this.loadNotification(this.pageIndex,this.pageSize);
      }
    }
  
    applybtn() {
      this.loadClientsearch(1,this.pageSize,this.filterData);
    }
  
    cancelfilter() {
      this.filterData = [''];
      this.loadNotification(this.pageIndex,this.pageSize);
    }
  
    getPageDetails(event: any) {
      this.pageIndex = event.pageIndex+1;
      this.pageSize = event.pageSize;
      this.loadNotification(this.pageIndex,this.pageSize);
    }

}
