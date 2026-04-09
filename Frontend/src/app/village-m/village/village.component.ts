import { AfterViewInit, Component, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddVillageComponent } from 'src/app/shared/component/add-village/add-village.component';

@Component({
  selector: 'app-village',
  templateUrl: './village.component.html',
  styleUrls: ['./village.component.scss'],
})
export class VillageComponent implements AfterViewInit {
  displayableRoleColumns = [
    'name',
    'blockName',
    'status',
    'actions'
  ];
  dataSourceVillage: MatTableDataSource<any>;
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

  addVillageModal() {
    const modalRef = this.ngbModal.open(AddVillageComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadVillage(this.pageIndex,this.pageSize);
      }
    });
  }

  ngAfterViewInit() {
    this.dataSourceVillage.paginator = this.paginatorSectionRole;
  }

  loadVillage(pageIndex: any,pageSize: any) {
    this._apiservice.getAllVillagepagesize(pageIndex,pageSize).subscribe((res: any) => {
      this.dataSourceVillage.data = res.data;
      this.count = res.total;
    });
  }

  loadAllVillagesearch(pageIndex: any,pageSize: any,search: any) {
    this._apiservice.getAllVillagesearch(pageIndex,pageSize,search).subscribe((res: any) => {
      this.dataSourceVillage.data = res.data;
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
    this.loadVillage(this.pageIndex,this.pageSize);
    this.dataSourceVillage = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularBlock() {
    this._apiservice.deleteVillage(this.idToBeDeleted).subscribe((res: any) => {
      this.loadVillage(this.pageIndex,this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularBlock(data: any) {
    console.log(data);
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddVillageComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadVillage(this.pageIndex,this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if(filterValue === '') {
      this.loadVillage(this.pageIndex,this.pageSize);
    }
  }

  applybtn() {
    this.loadAllVillagesearch(1,this.pageSize,this.filterData);
  }

  cancelfilter() {
    this.filterData = [''];
    this.loadVillage(this.pageIndex,this.pageSize);
  }

  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex+1;
    this.pageSize = event.pageSize;
    this.loadVillage(this.pageIndex,this.pageSize);
  }
}
