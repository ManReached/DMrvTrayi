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
import { AddSeedTreatmentNameComponent } from 'src/app/shared/component/add-seedname/add-seedname.component';

@Component({
  selector: 'app-seedtreatmentnames',
  templateUrl: './seedtreatmentnames.component.html',
  styleUrls: ['./seedtreatmentnames.component.scss'],
})
export class SeedTreatmentNamesComponent implements AfterViewInit {
  displayableSeedNamesColumns = ['seedTreatmentTypeName','name', 'status', 'actions'];
   dataSourceSeedName: MatTableDataSource<any>;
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
     const cached = localStorage.getItem('seed_treatment_names_page_size');
     this.pageSize = cached ? parseInt(cached, 10) : 10;
     this.getData();
   }
 
   // Add Crop Type Model Function
   addSeedNameModal() {
     const modalRef = this.ngbModal.open(AddSeedTreatmentNameComponent, {
       centered: true,
       animation: true,
       size: 'lg',
     });
     modalRef.closed.subscribe((res: any) => {
       if (res?.status == 1) {
         this.loadSeedName(this.pageIndex, this.pageSize);
       }
     });
   }
 
   // ngAferViewInit Function
   ngAfterViewInit() {
   }
 
   // Load All Croptype APIs Function
   loadSeedName(pageIndex: any, pageSize: any) {
     this._apiservice
       .getAllSeedNamespagesize(pageIndex, pageSize)
       .subscribe((res: any) => {
         this.dataSourceSeedName.data = res.data;
         this.count = res.total;
       });
   }
 
   // Search Croptype Data APIs Function
   loadSeedNamesSearch(pageIndex: any, pageSize: any, search: any) {
     this._apiservice
       .getAllSeedNamessearch(pageIndex, pageSize, search)
       .subscribe((res: any) => {
         this.dataSourceSeedName.data = res.data;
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
     this.loadSeedName(this.pageIndex, this.pageSize);
     this.dataSourceSeedName = new MatTableDataSource<any>();
   }
 
   // Delete API Function //
   deleteParticularSeedName() {
     this._apiservice
       .deleteSeedName(this.idToBeDeleted)
       .subscribe((res: any) => {
         this.loadSeedName(this.pageIndex, this.pageSize);
         this.toastrService.success(res.msg, '');
         this.ngbModal.dismissAll();
       });
   }
 
   // Update Modal Fcuntion //
   updateParticularSeedName(data: any) {
     this.session.setNewUserInfo(data);
     const modalRef = this.ngbModal.open(AddSeedTreatmentNameComponent, {
       size: 'lg',
       centered: true,
       animation: true,
     });
     modalRef.componentInstance.data = data;
     modalRef.closed.subscribe((res: any) => {
       if (res?.status == 1) {
         this.loadSeedName(this.pageIndex, this.pageSize);
       }
       this.session.emptyData();
     });
   }
 
   // Search Filter Fcuntion //
   applyFilter(event: Event) {
     const filterValue = (event.target as HTMLInputElement).value;
     this.filterData = filterValue;
     if (filterValue === '') {
       this.loadSeedName(this.pageIndex, this.pageSize);
     }
   }
 
   // Apply Filter with data Fcuntion //
   applybtn() {
     this.pageIndex = 1;
     this.loadSeedNamesSearch(1, this.pageSize, this.filterData);
   }
 
   // Cancel Filter with data Fcuntion //
   cancelfilter() {
     this.filterData = '';
     this.pageIndex = 1;
     this.loadSeedName(this.pageIndex, this.pageSize);
   }
 
   handlePageChange(page: number) {
     this.pageIndex = page;
     if (this.filterData) {
       this.loadSeedNamesSearch(this.pageIndex, this.pageSize, this.filterData);
     } else {
       this.loadSeedName(this.pageIndex, this.pageSize);
     }
   }
 
   handlePageSizeChange(size: number) {
     this.pageSize = size;
     this.pageIndex = 1;
     localStorage.setItem('seed_treatment_names_page_size', String(size));
     if (this.filterData) {
       this.loadSeedNamesSearch(this.pageIndex, this.pageSize, this.filterData);
     } else {
       this.loadSeedName(this.pageIndex, this.pageSize);
     }
   }
 }