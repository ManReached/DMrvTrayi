import { AfterViewInit, Component, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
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
  displayableDistrictColumns = [
    'stateName',
    'name',
    'status',
    'actions',
  ];
  dataSourceDistrict: MatTableDataSource<any>;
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
    const cached = localStorage.getItem('district_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add District Model Open Function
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
  }

  // Model Open while Delete District Fcuntion
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Cancel Model Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Load All District APIs Function
  loadAllDistrict(pageIndex: any,pageSize: any) {
    this._apiservice.getAllDistrictpagesize(pageIndex,pageSize).subscribe((res: any) => {
      this.dataSourceDistrict.data = res.data;
      this.count = res.total;
    });
  }

  // Search District APIs Function
  loadAlldisearch(page: any, pageSize: any, search: any) {
    this._apiservice.getAllDistrictsearch(page, pageSize, search).subscribe((res: any) => {
      this.dataSourceDistrict.data = res.data;
      this.count = res.total;
    });
  }

  // Get Data With ngAfterViewInit Function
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
    this.filterData = filterValue;
    if(filterValue === '') {
      this.loadAllDistrict(this.pageIndex,this.pageSize);
    }
  }

  // Apply Filter Function
  applybtn() {
    this.pageIndex = 1;
    this.loadAlldisearch(1,this.pageSize,this.filterData);
  }

  // Cancel Filter Function
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadAllDistrict(this.pageIndex,this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadAlldisearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadAllDistrict(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('district_page_size', String(size));
    if (this.filterData) {
      this.loadAlldisearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadAllDistrict(this.pageIndex, this.pageSize);
    }
  }
  
}
