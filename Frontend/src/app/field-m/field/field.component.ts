import {
  AfterViewInit,
  Component,
  ViewChild,
  TemplateRef,
} from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddFieldComponent } from 'src/app/shared/component/add-field/add-field.component';
import { EditFieldComponent } from 'src/app/shared/component/edit-field/edit-field.component';

@Component({
  selector: 'app-field',
  templateUrl: './field.component.html',
  styleUrls: ['./field.component.scss'],
})
export class FieldComponent implements AfterViewInit {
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
        items: 6,
      },
    },
    nav: true,
  };

  displayableRoleColumns = ['fieldName', 'status', 'actions'];
  dataSourceField: MatTableDataSource<any>;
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

  constructor(
    private router: Router,
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private session: SessionService,
    private _FormBuilder: FormBuilder
  ) {
    this.addFormSubmitted = false;
    this.editFieldMemberForm = this._FormBuilder.group({
      id: [''],
      fields: this._FormBuilder.array([this.addServiceGroup()]),
      status: [false],
    });
  }

  ngOnInit(): void {
    this.loadField(this.indexId);
    this.loadAllCategory();
    this.getData(this.indexId);
  }


  get addFieldsrows() {
    return <FormArray>this.editFieldMemberForm.get('fields');
  }

  removeservice(index: any): void {
    const formArray: FormArray = this.editFieldMemberForm.get('fields') as FormArray;
    formArray.removeAt(index);
  }

  private addServiceGroup(): FormGroup {
    return this._FormBuilder.group({
      fieldName: [''],
      required: [''],
      type: [''],
      requiredName: [''],
      status: [''],
    });
  }

  addFieldButton() {
    this.addFieldsrows.push(this.addServiceGroup());
  }

  // addFieldModal() {
  //   const modalRef = this.ngbModal.open(AddFieldComponent, {
  //     centered: true,
  //     animation: true,
  //     size: 'lg',
  //   });
  //   modalRef.closed.subscribe((res: any) => {
  //     if (res?.status == 1) {
  //       this.loadField(this.indexId);
  //     }
  //   });
  // }

  addFieldModal() {
    this.router.navigate(['field/add-field']);
  }

  firstActive(id: any, i: any) {
    this.FirstGetId = id;
    this.indexId = i;
    this.getData(this.indexId);
    if (i == 0) {
      this.tab = 0;
      console.log(this.tab);
      this.dataSourceField.paginator = this.paginatorSectionRole;
    }
    if (i) {
      this.tab = i;
      console.log(this.tab);
      this.dataSourceField.paginator = this.paginatorSectionRole;
    } else if (i) {
      this.tab = i;
      console.log(this.tab);
      this.dataSourceField.paginator = this.paginatorSectionRole;
    } else if (i) {
      this.tab = i;
      console.log(this.tab);
      this.dataSourceField.paginator = this.paginatorSectionRole;
    } else if (i) {
      this.tab = i;
      console.log(this.tab);
      this.dataSourceField.paginator = this.paginatorSectionRole;
    }
  }

  ngAfterViewInit() {
    this.dataSourceField.paginator = this.paginatorSectionRole;
  }

  loadAllCategory() {
    this._apiservice.getAllCategory().subscribe((res: any) => {
      this.dataCategory = res.data;
    });
  }

  loadField(indexId: any) {
    this._apiservice.getAllCategory().subscribe((res: any) => {
      this.dataSourceField.data = res.data[indexId]?.fields;
      console.log(res);
      console.log(res.data[indexId].id);
      localStorage.setItem('UpdateCategoryId', res.data[indexId].id);
    });
  }

  getData(indexId : any) {
    this.loadField(this.indexId);
    this.dataSourceField = new MatTableDataSource<any>();
  }

  // Update Modal Fcuntion //
  updateParticularField(data: any,_id: any) {
    console.log(data);
    console.log(_id);
    this.session.setNewUserInfo(data);
    // localStorage.setItem('FieldEditData', data);
    // localStorage.setItem('FieldEditData', JSON.stringify(data));
    const modalRef = this.ngbModal.open(EditFieldComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadField(this.indexId);
      }
      this.session.emptyData();
    });
    // this.router.navigate(['field/edit-field', data]);
  }

  openModal(template: TemplateRef<any>, _id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = _id;
    console.log(this.idToBeDeleted);
  }

  cancel() {
    this.ngbModal.dismissAll();
  }

  // Delete API Function //
  deleteParticularField() {
    this._apiservice
      .deleteCategory(this.idToBeDeleted)
      .subscribe((res: any) => {
        this.loadField(this.indexId);
        this.toastrService.success(res.msg, '');
        this.ngbModal.dismissAll();
      });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSourceField.filter = filterValue.trim().toLowerCase();
    if (this.dataSourceField.paginator) {
      this.dataSourceField.paginator.firstPage();
    }
  }

  UpdateField() {
    console.log('vishal')
  }
}
