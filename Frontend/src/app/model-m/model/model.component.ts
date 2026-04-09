import { AfterViewInit, Component, TemplateRef, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddModelComponent } from 'src/app/shared/component/add-model/add-model.component';

@Component({
  selector: 'app-model',
  templateUrl: './model.component.html',
  styleUrls: ['./model.component.scss'],
})
export class ModelComponent implements AfterViewInit {
  viewMode = 'tab2';
  idToBeDeleted: any;
  tab: any = 0;

  displayableRoleColumns = ['name', 'shortName', 'status', 'actions'];
  dataSourcepratice: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;

  noDataFound: boolean = false;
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

  constructor(
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private _session: SessionService
  ) {}

  ngOnInit(): void {
    this.getData();
  }

  addModal() {
    const modalRef = this.ngbModal.open(AddModelComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadPractice(this.pageIndex, this.pageSize);
      }
    });
  }

  ngAfterViewInit() {
    this.dataSourcepratice.paginator = this.paginatorSectionRole;
  }

  loadPractice(pageIndex: any, pageSize: any) {
    this._apiservice.getpratice(pageIndex, pageSize).subscribe((res: any) => {
        this.dataSourcepratice.data = res.data;
        this.count = res.total;
      });
  }

  loadsearchPractice(pageIndex: any,pageSize: any,search: any) {
    this._apiservice.getpraticesearch(pageIndex,pageSize,search).subscribe((res: any) => {
      this.dataSourcepratice.data = res.data;
      this.count = res.total;
    });
  }

  getData() {
    this.loadPractice(this.pageIndex, this.pageSize);
    this.dataSourcepratice = new MatTableDataSource<any>();
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if(filterValue === '') {
      this.loadPractice(this.pageIndex,this.pageSize);
    }
  }

  applybtn() {
    this.loadsearchPractice(1,this.pageSize,this.filterData);
  }

  cancelfilter() {
    this.filterData = [''];
    this.loadPractice(this.pageIndex, this.pageSize);
  }

  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadPractice(this.pageIndex, this.pageSize);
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
    this._apiservice.deletepratice(this.idToBeDeleted).subscribe((res: any) => {
      this.loadPractice(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularCrop(data: any) {
    this._session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddModelComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadPractice(this.pageIndex, this.pageSize);
      }
      this._session.emptyData();
    });
  }
}
