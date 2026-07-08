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
import { AddSeedComponent } from 'src/app/shared/component/add-seed/add-seed.component';

@Component({
  selector: 'app-seeds',
  templateUrl: './seeds.component.html',
  styleUrls: ['./seeds.component.scss'],
})
export class SeedsComponent implements AfterViewInit {
  viewMode = 'tab2';
  DataCrop: any;
  idToBeDeleted: any;
  tab: any = 0;
  displayableSeedColumns = ['name', 'cropName', 'status', 'actions'];
  emptyData = new MatTableDataSource([{ empty: 'row' }]);
  dataSourceSeed: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  User: any;
  Operation: any;
  FilterData: any;
  PostData: any;
  FirstEvent: any;
  SeDisId: any;
  PerMi: any;
  Common: any;
  FinalBlockId: any;
  dataCropType: any;
  firstCount = 0;
  FirstGetId: any;
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  filterData: any;
  cropIds: any;

  constructor(
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private _session: SessionService
  ) {}

  ngOnInit(): void {
    const cached = localStorage.getItem('seeds_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.loadcrop();
    this.getData();
  }

  addCropModal() {
    const modalRef = this.ngbModal.open(AddSeedComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadSeed(this.cropIds,this.pageIndex, this.pageSize);
      }
    });
  }

  ngAfterViewInit() {
  }

  changeFunction(event: any) {
    console.log(event.target.value);
    this.cropIds = event.target.value;
    this.pageIndex = 1;
    this.loadSeed(this.cropIds,this.pageIndex, this.pageSize);
  }

  loadSeed(cropIds: any,pageIndex: any, pageSize: any) {
    this._apiservice.getseedbyid(cropIds,pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceSeed.data = res.data;
        this.count = res.total;
      });
  }

  loadcrop() {
    this._apiservice.getAllCropActive(true).subscribe((res: any) => {
      this.DataCrop = res.data;
    });
  }



  // loadCropsearch(FirstGetId: any, pageIndex: any, pageSize: any,search: any) {
  //   this._apiservice
  //     .getperticularCropsearch(FirstGetId, pageIndex, pageSize,search)
  //     .subscribe((res: any) => {
  //       this.dataSourceCrop.data = res.data;
  //       this.count = res.total;
  //     });
  // }

  getData() {
    this.loadSeed(this.cropIds,this.pageIndex, this.pageSize);
    this.dataSourceSeed = new MatTableDataSource<any>();
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
  }

  applybtn() {
    // this.loadCropsearch(this.FirstGetId,1, this.pageSize, this.filterData);
  }

  cancelfilter() {
    this.filterData = [''];
    this.loadSeed(this.cropIds,this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    this.loadSeed(this.cropIds, this.pageIndex, this.pageSize);
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('seeds_page_size', String(size));
    this.loadSeed(this.cropIds, this.pageIndex, this.pageSize);
  }

  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
    console.log(this.idToBeDeleted);
  }

  cancel() {
    this.ngbModal.dismissAll();
  }

  // Delete API Function //
  deleteParticularCrop() {
    this._apiservice.deletseed(this.idToBeDeleted).subscribe((res: any) => {
      this.loadSeed(this.cropIds,this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularCrop(data: any) {
    this._session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddSeedComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadSeed(this.cropIds,this.pageIndex, this.pageSize);
      }
      this._session.emptyData();
    });
  }
}
