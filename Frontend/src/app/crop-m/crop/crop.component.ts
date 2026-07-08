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
import { AddCropComponent } from 'src/app/shared/component/add-crop/add-crop.component';

@Component({
  selector: 'app-crop',
  templateUrl: './crop.component.html',
  styleUrls: ['./crop.component.scss'],
})
export class CropComponent implements AfterViewInit {
  viewMode = 'tab2';
  idToBeDeleted: any;
  tab: any = 0;
  displayableCropColumns = ['cropTypeName', 'name', 'status', 'actions'];
  dataSourceCrop: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  emptyData = new MatTableDataSource([{ empty: 'row' }]);
  dataCropType: any;
  firstCount = 0;
  FirstGetId: any;
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  filterData: any;

  constructor(
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private _session: SessionService
  ) {}

  ngOnInit(): void {
    const cached = localStorage.getItem('crops_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.loadAllCropType();
    this.getData(this.FirstGetId);
  }

  // Crop Type Cliked Function
  firstActive(id: any, i: any) {
    this.FirstGetId = id;
    this.getData(this.FirstGetId);
    if (i == 0) {
      this.tab = 0;
    }
    if (i) {
      this.tab = i;
      console.log(this.tab);
    } else if (i) {
      this.tab = i;
      console.log(this.tab);
    } else if (i) {
      this.tab = i;
      console.log(this.tab);
    } else if (i) {
      this.tab = i;
      console.log(this.tab);
    }
  }

  // Add Crop Name Model Function
  addCropModal() {
    const modalRef = this.ngbModal.open(AddCropComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
      }
    });
  }

  // ngAfterViewInit Function
  ngAfterViewInit() {
    this.dataSourceCrop.paginator = this.paginatorSectionRole;
  }

  // Load All CropType APIs Function
  loadAllCropType() {
    this._apiservice.getAllActiveCropType(true).subscribe((res: any) => {
      this.dataCropType = res.data;
      this.FirstGetId = res.data[0].id;
      this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
    });
  }

  // Load All Crop APIs Function
  loadCrop(FirstGetId: any, pageIndex: any, pageSize: any) {
    this._apiservice
      .getperticularCropagesize(FirstGetId, pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceCrop.data = res.data;
        this.count = res.total;
      });
  }

  // Search Data with CropName APIs Function
  loadCropsearch(FirstGetId: any, pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getperticularCropsearch(FirstGetId, pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceCrop.data = res.data;
        this.count = res.total;
      });
  }

  // Get Data Function
  getData(FirstGetId: any) {
    this.loadCrop(FirstGetId, this.pageIndex, this.pageSize);
    this.dataSourceCrop = new MatTableDataSource<any>();
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter Data Function
  applybtn() {
    this.pageIndex = 1;
    this.loadCropsearch(this.FirstGetId, 1, this.pageSize, this.filterData);
  }

  // Cancel Filter Data Function
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadCropsearch(this.FirstGetId, this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('crops_page_size', String(size));
    if (this.filterData) {
      this.loadCropsearch(this.FirstGetId, this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
    }
  }

  // Open Model while Delete Crop Name Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
    console.log(this.idToBeDeleted);
  }

  // Close Model Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Delete API Function //
  deleteParticularCrop() {
    this._apiservice.deleteCrop(this.idToBeDeleted).subscribe((res: any) => {
      this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularCrop(data: any) {
    this._session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddCropComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
      }
      this._session.emptyData();
    });
  }
}
