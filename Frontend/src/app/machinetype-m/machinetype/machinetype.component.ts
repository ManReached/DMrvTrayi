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
import { AddMachineTypeComponent } from 'src/app/shared/component/add-machine/add-machine.component';

@Component({
  selector: 'app-croptype',
  templateUrl: './machinetype.component.html',
  styleUrls: ['./machinetype.component.scss'],
})
export class MachineTypeComponent implements AfterViewInit {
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
    const cached = localStorage.getItem('machine_types_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add Crop Type Model Function
  addMachineTypeModal() {
    const modalRef = this.ngbModal.open(AddMachineTypeComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadMachineType(this.pageIndex, this.pageSize);
      }
    });
  }

  // ngAferViewInit Function
  ngAfterViewInit() {
  }

  // Load All Croptype APIs Function
  loadMachineType(pageIndex: any, pageSize: any) {
    this._apiservice
      .getAllMachineTypepagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourcecroptype.data = res.data;
        this.count = res.total;
      });
  }

  // Search Croptype Data APIs Function
  loadmachinetypesearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getAllMachineTypesearch(pageIndex, pageSize, search)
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
    this.loadMachineType(this.pageIndex, this.pageSize);
    this.dataSourcecroptype = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularMachineType() {
    this._apiservice
      .deleteMachineType(this.idToBeDeleted)
      .subscribe((res: any) => {
        this.loadMachineType(this.pageIndex, this.pageSize);
        this.toastrService.success(res.msg, '');
        this.ngbModal.dismissAll();
      });
  }

  // Update Modal Fcuntion //
  updateParticularMachineType(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddMachineTypeComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadMachineType(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadMachineType(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter with data Fcuntion //
  applybtn() {
    this.pageIndex = 1;
    this.loadmachinetypesearch(1, this.pageSize, this.filterData);
  }

  // Cancel Filter with data Fcuntion //
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadMachineType(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadmachinetypesearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadMachineType(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('machine_types_page_size', String(size));
    if (this.filterData) {
      this.loadmachinetypesearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadMachineType(this.pageIndex, this.pageSize);
    }
  }
}
