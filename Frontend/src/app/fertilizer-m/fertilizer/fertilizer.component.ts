import {
  AfterViewInit,
  Component,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddFertilizerComponent } from 'src/app/shared/component/add-fertilizer/add-fertilizer.component';

@Component({
  selector: 'app-machinebrand',
  templateUrl: './fertilizer.component.html',
  styleUrls: ['./fertilizer.component.scss'],
})
export class FertilizerComponent implements AfterViewInit {
  displayableBrandsColumns = ['name', 'status', 'actions'];
  dataSourceBrand!: MatTableDataSource<any>;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole!: MatPaginator;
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
    const cached = localStorage.getItem('fertilizers_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add Crop Type Model Function
  addFertilizerModal() {
    const modalRef = this.ngbModal.open(AddFertilizerComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadFerilizer(this.pageIndex, this.pageSize);
      }
    });
  }

  // ngAferViewInit Function
  ngAfterViewInit() {
  }

  // Load All Croptype APIs Function
  loadFerilizer(pageIndex: any, pageSize: any) {
    this._apiservice
      .getAllFertilizerpagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceBrand.data = res.data;
        this.count = res.total;
      });
  }

  // Search Croptype Data APIs Function
  loadFerilizerSearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getAllFertilizersearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceBrand.data = res.data;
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
    this.loadFerilizer(this.pageIndex, this.pageSize);
    this.dataSourceBrand = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularFertilizer() {
    this._apiservice
      .deleteFertilizer(this.idToBeDeleted)
      .subscribe((res: any) => {
        this.loadFerilizer(this.pageIndex, this.pageSize);
        this.toastrService.success(res.msg, '');
        this.ngbModal.dismissAll();
      });
  }

  // Update Modal Fcuntion //
  updateParticularFertilizer(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddFertilizerComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadFerilizer(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadFerilizer(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter with data Fcuntion //
  applybtn() {
    this.pageIndex = 1;
    this.loadFerilizerSearch(1, this.pageSize, this.filterData);
  }

  // Cancel Filter with data Fcuntion //
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadFerilizer(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadFerilizerSearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadFerilizer(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('fertilizers_page_size', String(size));
    if (this.filterData) {
      this.loadFerilizerSearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadFerilizer(this.pageIndex, this.pageSize);
    }
  }
}