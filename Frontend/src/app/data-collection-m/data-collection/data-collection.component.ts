import {
  AfterViewInit,
  Component,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddFarmerComponent } from 'src/app/shared/component/add-farmer/add-farmer.component';

@Component({
  selector: 'app-data-collection',
  templateUrl: './data-collection.component.html',
  styleUrls: ['./data-collection.component.scss'],
})
export class DataCollectionComponent implements AfterViewInit {
  displayableRoleColumns = [
    'farmerName',
    'farmerCode',
    'dcName',
    'stateName',
    'districtName',
    'actions',
  ];
  dataSourceCollection: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  emptyData = new MatTableDataSource([{ empty: 'row' }]);
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  idToBeDeleted: any;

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
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  filterData: any;

  constructor(
    private router: Router,
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private _session: SessionService
  ) {}

  ngOnInit(): void {
    this.getData();
  }

  addFarmer() {
    this.router.navigate(['Farmers/add-farmer']);
    this.loadCollection(this.pageIndex, this.pageSize);
  }

  ngAfterViewInit() {
    this.dataSourceCollection.paginator = this.paginatorSectionRole;
  }

  loadCollection(pageIndex: any, pageSize: any) {
    this._apiservice
      .getAllFarmerpagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceCollection.data = res.data;
        this.count = res.total;
      });
  }

  loadCollectionsearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getAllFarmersearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceCollection.data = res.data;
        this.count = res.total;
      });
  }

  getData() {
    this.loadCollection(this.pageIndex, this.pageSize);
    this.dataSourceCollection = new MatTableDataSource<any>();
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
  deleteParticularCollection() {
    this._apiservice.deleteFarmer(this.idToBeDeleted).subscribe((res: any) => {
      this.loadCollection(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularCollection(data: any) {
    console.log(data);
    this._session.setNewUserInfo(data);
    this.router.navigate(['Farmers/add-farmer', data]);
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
  }

  applybtn() {
    this.loadCollectionsearch(1, this.pageSize, this.filterData);
  }

  cancelfilter() {
    this.filterData = '';
    this.loadCollection(this.pageIndex, this.pageSize);
  }

  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadCollection(this.pageIndex, this.pageSize);
  }

  plotDetailPage(id: any) {
    console.log(id);
    this.router.navigate(['Farmers/add-plot-new', id]);
    localStorage.setItem('FarmerId', id);
  }

  plotDetailEye(id: any) {
    localStorage.setItem('FarmerId', id);
    const modalRef = this.ngbModal.open(AddFarmerComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
  }

  openFarmerDetails(id: string) {
    this.router.navigate(['Farmers/farmer-details'], { queryParams: { id } });
  }
}
