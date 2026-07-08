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
import { AddVillageComponent } from 'src/app/shared/component/add-village/add-village.component';
// import { DownloadExcelModalComponent } from './download-excel-modal.component';

@Component({
  selector: 'app-village',
  templateUrl: './village.component.html',
  styleUrls: ['./village.component.scss'],
})
export class VillageComponent implements AfterViewInit {
  displayableVillageColumns = [
    'name',
    'blockName',
    'districtName',
    'stateName',
    'status',
    'actions',
  ];
  dataSourceVillage: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  emptyData = new MatTableDataSource([{ empty: 'row' }]);
  idToBeDeleted: any;
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  filterData: any;
  loading = false;

  // Open Data Filter Modal
  downloadVillages() {
    this.loading = true;
    this._apiservice.downloadVillageExcel({}).subscribe(
      (res: Blob) => {
        // Create blob with correct MIME type
        const blob = new Blob([res], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'villages.xlsx';

        // Append to DOM, click, and remove
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        // Clean up
        window.URL.revokeObjectURL(url);
        this.loading = false;
        this.ngbModal.dismissAll();
      },
      (error) => {
        console.error('Download failed:', error);
        this.loading = false;
        // Show error message to user
      }
    );
  }
  constructor(
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private session: SessionService
  ) {}

  ngOnInit(): void {
    const cached = localStorage.getItem('village_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // AddVillage Model Open Function
  addVillageModal() {
    const modalRef = this.ngbModal.open(AddVillageComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadVillage(this.pageIndex, this.pageSize);
      }
    });
  }

  // ngAfterViewInit Function
  ngAfterViewInit() {
  }

  // Load All Village APIs Function
  loadVillage(pageIndex: any, pageSize: any) {
    this._apiservice
      .getAllVillagepagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceVillage.data = res.data;
        this.count = res.total;
        console.log(this.count);
      });
  }

  // Search Village Data APIs Function
  loadAllVillagesearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getAllVillagesearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceVillage.data = res.data;
        this.count = res.total;
        console.log(this.count);
      });
  }

  // Model Open While Delete Village Function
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
    this.loadVillage(this.pageIndex, this.pageSize);
    this.dataSourceVillage = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularBlock() {
    this._apiservice.deleteVillage(this.idToBeDeleted).subscribe((res: any) => {
      this.loadVillage(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularBlock(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddVillageComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadVillage(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadVillage(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter Data Function
  applybtn() {
    this.pageIndex = 1;
    this.loadAllVillagesearch(1, this.pageSize, this.filterData);
  }

  // Cancel Filter Data Function
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadVillage(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadAllVillagesearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadVillage(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('village_page_size', String(size));
    if (this.filterData) {
      this.loadAllVillagesearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadVillage(this.pageIndex, this.pageSize);
    }
  }
}
