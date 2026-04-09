import { AfterViewInit, Component, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AddCategoryComponent } from 'src/app/shared/component/add-category/add-category.component';
import { AddClientComponent } from 'src/app/shared/component/add-client/add-client.component';
import { AddDropdownComponent } from 'src/app/shared/component/add-dropdown/add-dropdown.component';

@Component({
  selector: 'app-dropdown',
  templateUrl: './dropdown.component.html',
  styleUrls: ['./dropdown.component.scss'],
})
export class DropdownComponent implements AfterViewInit {
  displayableRoleColumns = ['name', 'fieldname', 'status', 'actions'];
  dataSourceRole: MatTableDataSource<any>;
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
    private toastrService: ToastrService
  ) {}

  ngOnInit(): void {
    this.getData();
  }

  addClient() {
    const modalRef = this.ngbModal.open(AddDropdownComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        // this.loadRoles();
      }
    });
  }

  ngAfterViewInit() {
    this.dataSourceRole.paginator = this.paginatorSectionRole;
  }

  loadRoles() {
    console.log('123');
  }

  getData() {
    this.loadRoles();
    this.dataSourceRole = new MatTableDataSource<any>();
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSourceRole.filter = filterValue.trim().toLowerCase();
    if (this.dataSourceRole.paginator) {
      this.dataSourceRole.paginator.firstPage();
    }
  }
}
