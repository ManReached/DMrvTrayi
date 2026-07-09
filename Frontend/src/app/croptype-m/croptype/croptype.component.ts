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
import { AddCropTypeComponent } from 'src/app/shared/component/add-croptype/add-croptype.component';

@Component({
  selector: 'app-croptype',
  templateUrl: './croptype.component.html',
  styleUrls: ['./croptype.component.scss'],
})
export class CropTypeComponent implements AfterViewInit {
  displayableCropTypeColumns = ['name', 'status', 'actions'];
  dataSourcecroptype: MatTableDataSource<any>;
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
    const cached = localStorage.getItem('crop_type_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add Crop Type Model Function
  addCropModal() {
    const modalRef = this.ngbModal.open(AddCropTypeComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadcroptype(this.pageIndex, this.pageSize);
      }
    });
  }

  // ngAferViewInit Function
  ngAfterViewInit() {
    this.dataSourcecroptype.paginator = this.paginatorSectionRole;
  }

  // Load All Croptype APIs Function
  loadcroptype(pageIndex: any, pageSize: any) {
    this._apiservice
      .getAllCropTypepagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourcecroptype.data = res.data;
        this.count = res.total;
      });
  }

  // Search Croptype Data APIs Function
  loadcroptypesearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getAllCropTypesearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourcecroptype.data = res.data;
        this.count = res.total;
      });
  }

  // Open Model While Delete CropType Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Cancel Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Get Data Function
  getData() {
    this.loadcroptype(this.pageIndex, this.pageSize);
    this.dataSourcecroptype = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularCropType() {
    this._apiservice
      .deleteCropType(this.idToBeDeleted)
      .subscribe((res: any) => {
        this.loadcroptype(this.pageIndex, this.pageSize);
        this.toastrService.success(res.msg, '');
        this.ngbModal.dismissAll();
      });
  }

  // Update Modal Fcuntion //
  updateParticularCroptype(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddCropTypeComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadcroptype(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadcroptype(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter with data Fcuntion //
  applybtn() {
    this.pageIndex = 1;
    this.loadcroptypesearch(1, this.pageSize, this.filterData);
  }

  // Cancel Filter with data Fcuntion //
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadcroptype(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadcroptypesearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadcroptype(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('crop_type_page_size', String(size));
    if (this.filterData) {
      this.loadcroptypesearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadcroptype(this.pageIndex, this.pageSize);
    }
  }
}
