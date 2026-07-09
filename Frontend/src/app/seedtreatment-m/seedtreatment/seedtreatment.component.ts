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
import { AddSeedTreatmentComponent } from 'src/app/shared/component/add-seedtreatment/add-seedtreatment.component';

@Component({
  selector: 'app-machinebrand',
  templateUrl: './seedtreatment.component.html',
  styleUrls: ['./seedtreatment.component.scss'],
})
export class SeedtreatmentComponent implements AfterViewInit {
  displayedSeedTreatmentColumns = ['name', 'status', 'actions'];
  dataSourceSeedTreatment!: MatTableDataSource<any>;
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
    const cached = localStorage.getItem('seed_treatment_types_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add Crop Type Model Function
  addSeedTreatmentModal() {
    const modalRef = this.ngbModal.open(AddSeedTreatmentComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadSeedtreatment(this.pageIndex, this.pageSize);
      }
    });
  }

  // ngAferViewInit Function
  ngAfterViewInit() {
  }

  // Load All Croptype APIs Function
  loadSeedtreatment(pageIndex: any, pageSize: any) {
    this._apiservice
      .getAllSeedTreatmentpagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceSeedTreatment.data = res.data;
        this.count = res.total;
      });
  }

  // Search Croptype Data APIs Function
  loadSeedtreatmentsearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getAllSeedTreatmentsearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceSeedTreatment.data = res.data;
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
    this.loadSeedtreatment(this.pageIndex, this.pageSize);
    this.dataSourceSeedTreatment = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularSeedTreatment() {
    this._apiservice
      .deleteSeedTreatment(this.idToBeDeleted)
      .subscribe((res: any) => {
        this.loadSeedtreatment(this.pageIndex, this.pageSize);
        this.toastrService.success(res.msg, '');
        this.ngbModal.dismissAll();
      });
  }

  // Update Modal Fcuntion //
  updateParticularSeedTreatment(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddSeedTreatmentComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadSeedtreatment(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadSeedtreatment(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter with data Fcuntion //
  applybtn() {
    this.pageIndex = 1;
    this.loadSeedtreatmentsearch(1, this.pageSize, this.filterData);
  }

  // Cancel Filter with data Fcuntion //
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadSeedtreatment(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadSeedtreatmentsearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadSeedtreatment(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('seed_treatment_types_page_size', String(size));
    if (this.filterData) {
      this.loadSeedtreatmentsearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadSeedtreatment(this.pageIndex, this.pageSize);
    }
  }
}