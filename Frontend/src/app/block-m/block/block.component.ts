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
import { AddBlockComponent } from 'src/app/shared/component/add-block/add-block.component';

@Component({
  selector: 'app-block',
  templateUrl: './block.component.html',
  styleUrls: ['./block.component.scss'],
})
export class BlockComponent implements AfterViewInit {
  displayableBlockColumns = [
    'name',
    'districtName',
    'stateName',
    'status',
    'actions',
  ];
  dataSourceBlock: MatTableDataSource<any>;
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
    this.getData();
  }

  // AddBlock Model Open Function
  addBlockModal() {
    const modalRef = this.ngbModal.open(AddBlockComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadBlock(this.pageIndex, this.pageSize);
      }
    });
  }

  ngAfterViewInit() {
    this.dataSourceBlock.paginator = this.paginatorSectionRole;
  }

  // Load All Block APIs Function
  loadBlock(pageIndex: any, pageSize: any) {
    this._apiservice
      .getAllBlockpagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceBlock.data = res.data;
        this.count = res.total;
      });
  }

  // Search Data Filter Function
  loadAllBlocksearch(page : any, pageSize: any, search: any) {
    this._apiservice
      .getAllBlocksearch(page, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceBlock.data = res.data;
        this.count = res.total;
      });
  }

  // Model Open While Delete Block Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Cancel Model Fcuntion
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Get Data AfterViewInit Function
  getData() {
    this.loadBlock(this.pageIndex, this.pageSize);
    this.dataSourceBlock = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularBlock() {
    this._apiservice.deleteBlock(this.idToBeDeleted).subscribe((res: any) => {
      this.loadBlock(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularBlock(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddBlockComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadBlock(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadBlock(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter Data Function
  applybtn() {
    this.loadAllBlocksearch(1, this.pageSize,this.filterData);
  }

  // Cancel Filter Data Function
  cancelfilter() {
    this.filterData = '';
    this.loadBlock(this.pageIndex, this.pageSize);
  }

  // Pagination Function
  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadBlock(this.pageIndex, this.pageSize);
  }
  getPageDetailsFilterData(event: any) {
    this.pageIndex = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadAllBlocksearch(this.pageIndex, this.pageSize,this.filterData);
  }
  
}
