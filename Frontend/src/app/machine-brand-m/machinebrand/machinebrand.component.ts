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
import { AddMachineBrandComponent } from 'src/app/shared/component/add-machinebrand/add-machinebrand.component';

@Component({
  selector: 'app-machinebrand',
  templateUrl: './machinebrand.component.html',
  styleUrls: ['./machinebrand.component.scss'],
})
export class MachineBrandComponent implements AfterViewInit {
  displayableBrandsColumns = ['machineTypeName','name', 'status', 'actions'];
   dataSourceBrand: MatTableDataSource<any>;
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
 
   // Add Crop Type Model Function
   addBrandModal() {
     const modalRef = this.ngbModal.open(AddMachineBrandComponent, {
       centered: true,
       animation: true,
       size: 'lg',
     });
     modalRef.closed.subscribe((res: any) => {
       if (res?.status == 1) {
         this.loadBrand(this.pageIndex, this.pageSize);
       }
     });
   }
 
   // ngAferViewInit Function
   ngAfterViewInit() {
     this.dataSourceBrand.paginator = this.paginatorSectionRole;
   }
 
   // Load All Croptype APIs Function
   loadBrand(pageIndex: any, pageSize: any) {
     this._apiservice
       .getAllBrandspagesize(pageIndex, pageSize)
       .subscribe((res: any) => {
         this.dataSourceBrand.data = res.data;
         this.count = res.total;
       });
   }
 
   // Search Croptype Data APIs Function
   loadBrandSearch(pageIndex: any, pageSize: any, search: any) {
     this._apiservice
       .getAllBrandsTypesearch(pageIndex, pageSize, search)
       .subscribe((res: any) => {
         this.dataSourceBrand.data = res.data;
         this.count = res.total;
       });
   }
 
   // Open Model While Delete CropType Function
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
     this.loadBrand(this.pageIndex, this.pageSize);
     this.dataSourceBrand = new MatTableDataSource<any>();
   }
 
   // Delete API Function //
   deleteParticularBrand() {
     this._apiservice
       .deleteBrand(this.idToBeDeleted)
       .subscribe((res: any) => {
         this.loadBrand(this.pageIndex, this.pageSize);
         this.toastrService.success(res.msg, '');
         this.ngbModal.dismissAll();
       });
   }
 
   // Update Modal Fcuntion //
   updateParticularBrand(data: any) {
     this.session.setNewUserInfo(data);
     const modalRef = this.ngbModal.open(AddMachineBrandComponent, {
       size: 'lg',
       centered: true,
       animation: true,
     });
     modalRef.componentInstance.data = data;
     modalRef.closed.subscribe((res: any) => {
       if (res?.status == 1) {
         this.loadBrand(this.pageIndex, this.pageSize);
       }
       this.session.emptyData();
     });
   }
 
   // Search Filter Fcuntion //
   applyFilter(event: Event) {
     const filterValue = (event.target as HTMLInputElement).value;
     this.filterData = filterValue;
     if (filterValue === '') {
       this.loadBrand(this.pageIndex, this.pageSize);
     }
   }
 
   // Apply Filter with data Fcuntion //
   applybtn() {
     this.loadBrandSearch(1, this.pageSize, this.filterData);
   }
 
   // Cancel Filter with data Fcuntion //
   cancelfilter() {
     this.filterData = '';
     this.loadBrand(this.pageIndex, this.pageSize);
   }
 
   // Pagination Fcuntion //
   getPageDetails(event: any) {
     this.pageIndex = event.pageIndex + 1;
     this.pageSize = event.pageSize;
     this.loadBrand(this.pageIndex, this.pageSize);
   }
 }
 