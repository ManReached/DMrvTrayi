import { AfterViewInit, Component, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddDistrictComponent } from 'src/app/shared/component/add-district/add-district.component';

@Component({
  selector: 'app-district',
  templateUrl: './district.component.html',
  styleUrls: ['./district.component.scss'],
})
export class DistrictComponent implements AfterViewInit {
  displayableRoleColumns = [
    'stateName',
    'name',
    'status',
    'actions',
  ];
  dataSourceDistrict: MatTableDataSource<any>;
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

  addloadAllDistrict() {
    const modalRef = this.ngbModal.open(AddDistrictComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadAllDistrict(this.pageIndex,this.pageSize);
      }
    });
  }

  ngAfterViewInit() {
    this.dataSourceDistrict.paginator = this.paginatorSectionRole;
  }

  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
    console.log(this.idToBeDeleted);
  }

  cancel() {
    this.ngbModal.dismissAll();
  }

  loadAllDistrict(pageIndex: any,pageSize: any) {
    this._apiservice.getAllDistrictpagesize(pageIndex,pageSize).subscribe((res: any) => {
      this.dataSourceDistrict.data = res.data;
      this.count = res.total;
    });
  }

  loadAlldisearch(pageIndex: any,pageSize: any,search: any) {
    this._apiservice.getAllDistrictsearch(1,pageSize,search).subscribe((res: any) => {
      this.dataSourceDistrict.data = res.data;
      this.count = res.total;
    });
  }

  getData() {
    this.loadAllDistrict(this.pageIndex,this.pageSize);
    this.dataSourceDistrict = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularDistrict() {
    this._apiservice.deleteDistrict(this.idToBeDeleted).subscribe((res: any) => {
      this.loadAllDistrict(this.pageIndex,this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularDistrict(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddDistrictComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadAllDistrict(this.pageIndex,this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    console.log(event);
    this.filterData = filterValue;
    if(filterValue === '') {
      this.loadAllDistrict(this.pageIndex,this.pageSize);
    }
  }

  applybtn() {
    this.loadAlldisearch(1,this.pageSize,this.filterData);
  }

  cancelfilter() {
    console.log(this.filterData);
    this.filterData = [''];
    this.loadAllDistrict(this.pageIndex,this.pageSize);
  }
  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex+1;
    this.pageSize = event.pageSize;
    this.loadAllDistrict(this.pageIndex,this.pageSize);
  }
}
