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
import { OwlOptions } from 'ngx-owl-carousel-o';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddCropComponent } from 'src/app/shared/component/add-crop/add-crop.component';
import { AddFieldComponent } from 'src/app/shared/component/add-field/add-field.component';

@Component({
  selector: 'app-crop',
  templateUrl: './crop.component.html',
  styleUrls: ['./crop.component.scss'],
})
export class CropComponent implements AfterViewInit {
  viewMode = 'tab2';
  idToBeDeleted: any;
  tab: any = 0;
  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: false,
    pullDrag: false,
    dots: false,
    margin: 10,
    navSpeed: 700,
    navText: ['<i class="fa fa-angle-left">', '<i class="fa fa-angle-right">'],
    responsive: {
      0: {
        items: 1,
      },
      400: {
        items: 2,
      },
      740: {
        items: 3,
      },
      940: {
        items: 5,
      },
    },
    nav: true,
  };

  displayableRoleColumns = ['cropTypeName', 'name', 'status', 'actions'];
  dataSourceCrop: MatTableDataSource<any>;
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
  pageSize = 20;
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
    this.loadAllCropType();
    this.getData(this.FirstGetId);
  }

  firstActive(id: any, i: any) {
    this.FirstGetId = id;
    this.getData(this.FirstGetId);
    if (i == 0) {
      this.tab = 0;
      console.log(this.tab);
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

  ngAfterViewInit() {
    this.dataSourceCrop.paginator = this.paginatorSectionRole;
  }

  loadAllCropType() {
    this._apiservice.getAllCropType().subscribe((res: any) => {
      this.dataCropType = res.data;
      this.FirstGetId = res.data[0].id;
      this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
    });
  }

  loadCrop(FirstGetId: any, pageIndex: any, pageSize: any) {
    this._apiservice
      .getperticularCropagesize(FirstGetId, pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceCrop.data = res.data;
        this.count = res.total;
      });
  }

  loadCropsearch(FirstGetId: any, pageIndex: any, pageSize: any,search: any) {
    this._apiservice
      .getperticularCropsearch(FirstGetId, pageIndex, pageSize,search)
      .subscribe((res: any) => {
        this.dataSourceCrop.data = res.data;
        this.count = res.total;
      });
  }

  getData(FirstGetId: any) {
    this.loadCrop(FirstGetId, this.pageIndex, this.pageSize);
    this.dataSourceCrop = new MatTableDataSource<any>();
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if(filterValue === '') {
      this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
    }
  }

  applybtn() {
    this.loadCropsearch(this.FirstGetId,1, this.pageSize, this.filterData);
  }

  cancelfilter() {
    this.filterData = [''];
    this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
  }

  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadCrop(this.FirstGetId, this.pageIndex, this.pageSize);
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
