import {
  AfterViewInit,
  Component,
  ViewChild,
  TemplateRef,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddInterventionComponent } from 'src/app/shared/component/add-intervention/add-intervention.component';

@Component({
  selector: 'app-intervention',
  templateUrl: './intervention.component.html',
  styleUrls: ['./intervention.component.scss'],
})
export class InterventionComponent implements AfterViewInit {
  CropTypeSelectId: any;
  CropTypeSelectName: any;
  CropSelectId: any;
  CropSelectName: any;

  dataCropTypeData: any;
  dataCrop: any;

  addFormSubmitted: boolean;
  editFieldMemberForm: FormGroup;
  dataIds: any;
  idToBeDeleted: any;
  viewMode = 'tab1';
  caData: any;
  FirstGetId: any;
  tab: any = 0;
  indexId: any = 0;
  dataCategory: any;

  displayableRoleColumns = [
    'name',
    'cropName',
    'cropTypeName',
    'status',
    'actions',
  ];
  dataSourceIntervention: MatTableDataSource<any>;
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
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  filterData: any;

  constructor(
    private router: Router,
    private ngbModal: NgbModal,
    private _apiservice: ApiService,
    private toastrService: ToastrService,
    private session: SessionService
  ) {}

  ngOnInit(): void {
    this.getData(this.indexId);
    this.loadAllCropType();
  }

  changCropTypeCropevent(event: any) {
    this.CropTypeSelectId = event.target.value.split(',')[0];
    this.CropTypeSelectName = event.target.value.split(',')[1];
    console.log(this.CropTypeSelectId);
    console.log(this.CropTypeSelectName);
    this.loadCrop(this.CropTypeSelectId);
  }

  changCropevent(event: any) {
    this.CropSelectId = event.target.value.split(',')[0];
    this.CropSelectName = event.target.value.split(',')[1];
    console.log(this.CropSelectId);
    console.log(this.CropSelectName);
    this.loadIntervention(this.CropSelectName,this.CropTypeSelectId,this.pageIndex,this.pageSize);
  }

  loadAllCropType() {
    this._apiservice.getAllActiveCropType(true).subscribe((res: any) => {
      this.dataCropTypeData = res.data;
      console.log(this.dataCropTypeData);
    });
  }

  loadCrop(FirstGetId: any) {
    this._apiservice.getperticularActiveCrop(FirstGetId, true).subscribe((res: any) => {
        this.dataCrop = res.data;
    });
  }

  loadIntervention(CropSelectName: any,CropTypeSelectId: any,pageIndex: any,pageSize: any) {
    this._apiservice.getinterventionActivepagesize(CropSelectName,CropTypeSelectId,pageIndex,pageSize).subscribe((res: any) => {
        this.dataSourceIntervention.data = res.data;
        this.count = res.total;
    });
  }

  loadInterventionsearch(CropTypeSelectId: any,CropSelectName: any,pageIndex: any,pageSize: any,search: any) {
    this._apiservice.getinterventionActivesearch(CropTypeSelectId,CropSelectName,true,pageIndex,pageSize,search).subscribe((res: any) => {
        this.dataSourceIntervention.data = res.data;
        this.count = res.total;
    });
  }

  addInterventionModal() {
    const modalRef = this.ngbModal.open(AddInterventionComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status === true) {
        console.log(res.status);
        this.loadIntervention(this.CropTypeSelectId,this.CropSelectName,this.pageIndex,this.pageSize);
        this.dataCropTypeData = [];
        this.dataCrop = [];
      }
    });
  }

  ngAfterViewInit() {
    this.dataSourceIntervention.paginator = this.paginatorSectionRole;
  }

  getData(indexId: any) {
    this.dataSourceIntervention = new MatTableDataSource<any>();
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadIntervention(this.CropSelectName, this.CropTypeSelectId, this.pageIndex, this.pageSize);
    }
  }

  applybtn() {
    this.loadInterventionsearch(this.CropTypeSelectId,this.CropSelectName,1,this.pageSize,this.filterData);
  }

  cancelfilter() {
    this.filterData = [''];
    this.loadIntervention(this.CropSelectName,this.CropTypeSelectId,this.pageIndex,this.pageSize);
  }

  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadIntervention(this.CropSelectId,this.CropSelectName,this.pageIndex,this.pageSize);
  }

  updateParticularIntervention(data: any) {
    console.log(data);
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddInterventionComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status === true) {
        this.loadIntervention(this.CropTypeSelectId,this.CropSelectName,this.pageIndex,this.pageSize);
        this.dataCropTypeData = [];
        this.dataCrop = [];
      }
      this.session.emptyData();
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

  // Delete API Function //
  deleteParticularIntervention() {
    this._apiservice
      .deleteIntervention(this.idToBeDeleted)
      .subscribe((res: any) => {
        this.toastrService.success(res.msg, '');
        this.ngbModal.dismissAll();
        this.loadIntervention(this.CropTypeSelectId,this.CropSelectName,this.pageIndex,this.pageSize);
        this.dataCropTypeData = [];
        this.dataCrop = [];
      });
  }
}
