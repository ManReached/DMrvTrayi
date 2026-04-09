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
import { AddClientComponent } from 'src/app/shared/component/add-client/add-client.component';

@Component({
  selector: 'app-client',
  templateUrl: './client.component.html',
  styleUrls: ['./client.component.scss'],
})
export class ClientComponent implements AfterViewInit {
  displayableRoleColumns = [
    'fullName',
    'location',
    'email',
    'phone',
    'status',
    'actions',
  ];
  dataSourceClient: MatTableDataSource<any>;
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
    const modalRef = this.ngbModal.open(AddClientComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadClient(this.pageIndex,this.pageSize);
      }
    });
  }

  ngAfterViewInit() {
    this.dataSourceClient.paginator = this.paginatorSectionRole;
  }
  
  loadClient(pageIndex: any,pageSize: any) {
    this._apiservice.getClientspagesize(pageIndex,pageSize).subscribe((res: any) => {
      this.dataSourceClient.data = res.data;
      this.count = res.total;
    });
  }

  loadClientsearch(pageIndex: any,pageSize: any,search: any) {
    this._apiservice.getClientsearch(pageIndex,pageSize,search).subscribe((res: any) => {
      this.dataSourceClient.data = res.data;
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
    this.loadClient(this.pageIndex,this.pageSize);
    this.dataSourceClient = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularClient() {
    this._apiservice.deleteClients(this.idToBeDeleted).subscribe((res: any) => {
      this.loadClient(this.pageIndex,this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularClient(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddClientComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadClient(this.pageIndex,this.pageSize);
      }
      this.session.emptyData();
    });
  }

    // Search Filter Fcuntion //
    applyFilter(event: Event) {
      const filterValue = (event.target as HTMLInputElement).value;
      this.filterData = filterValue;
      if(filterValue === '') {
        this.loadClient(this.pageIndex,this.pageSize);
      }
    }
  
    applybtn() {
      this.loadClientsearch(1,this.pageSize,this.filterData);
    }
  
    cancelfilter() {
      this.filterData = [''];
      this.loadClient(this.pageIndex,this.pageSize);
    }
  
    getPageDetails(event: any) {
      this.pageIndex = event.pageIndex+1;
      this.pageSize = event.pageSize;
      this.loadClient(this.pageIndex,this.pageSize);
    }

}
