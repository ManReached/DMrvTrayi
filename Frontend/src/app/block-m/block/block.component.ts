import { AfterViewInit, Component, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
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
  displayableRoleColumns = [
    'name',
    'districtName',
    'stateName',
    'status',
    'actions',
  ];
  dataSourceBlock: MatTableDataSource<any>;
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

  addBlockModal() {
    const modalRef = this.ngbModal.open(AddBlockComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadBlock(this.pageIndex,this.pageSize);
      }
    });
  }

  ngAfterViewInit() {
    this.dataSourceBlock.paginator = this.paginatorSectionRole;
  }

  loadBlock(pageIndex: any,pageSize: any) {
    this._apiservice.getAllBlockpagesize(pageIndex,pageSize).subscribe((res: any) => {
      this.dataSourceBlock.data = res.data;
      this.count = res.total;
    });
  }

  loadAllBlocksearch(pageIndex: any,pageSize: any,search: any) {
    this._apiservice.getAllBlocksearch(pageIndex,pageSize,search).subscribe((res: any) => {
      this.dataSourceBlock.data = res.data;
      this.count = res.total;
    });
  }

  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
    console.log(this.idToBeDeleted);
  }

  cancel() {
    this.ngbModal.dismissAll();
  }


  getData() {
    this.loadBlock(this.pageIndex,this.pageSize);
    this.dataSourceBlock = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularBlock() {
    this._apiservice.deleteBlock(this.idToBeDeleted).subscribe((res: any) => {
      this.loadBlock(this.pageIndex,this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularBlock(data: any) {
    console.log(data);
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddBlockComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadBlock(this.pageIndex,this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if(filterValue === '') {
      this.loadBlock(this.pageIndex,this.pageSize);
    }
  }

  applybtn() {
    this.loadAllBlocksearch(1,this.pageSize,this.filterData);
  }

  cancelfilter() {
    this.filterData = [''];
    this.loadBlock(this.pageIndex,this.pageSize);
  }

  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex+1;
    this.pageSize = event.pageSize;
    this.loadBlock(this.pageIndex,this.pageSize);
  }
}
