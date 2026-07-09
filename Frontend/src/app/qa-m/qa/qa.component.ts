import {
  AfterViewInit,
  Component,
  ViewChild,
  TemplateRef,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-qa',
  templateUrl: './qa.component.html',
  styleUrls: ['./qa.component.scss'],
})
export class QaComponent implements AfterViewInit {
  displayableQaColumns = ['question', 'answer', 'status', 'actions'];
  dataSourceFaq: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  emptyData = new MatTableDataSource([{ empty: 'row' }]);
  idToBeDeleted: any;
  pageIndex = 1;
  pageSize = 10;
  count = 0;

  constructor(
    private router: Router,
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private session: SessionService
  ) {}

  ngOnInit(): void {
    const cached = localStorage.getItem('qa_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add FAQ Model Function
  addQa() {
    this.router.navigate(['qa/add-faq']);
  }

  ngAfterViewInit() {
  }

  // Load All FAQ APIs Function
  loadFAQ(pageIndex: any, pageSize: any) {
    this._apiservice.getfaq(pageIndex, pageSize).subscribe((res: any) => {
      this.dataSourceFaq.data = res.data;
      this.count = res.total;
    });
  }

  // Open Model while Delete FAQ Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  // Cancel Model Close Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Get Data Function
  getData() {
    this.loadFAQ(this.pageIndex, this.pageSize);
    this.dataSourceFaq = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularClient() {
    this._apiservice.deletfaq(this.idToBeDeleted).subscribe((res: any) => {
      this.loadFAQ(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularClient(data: any) {
    this.session.setNewUserInfo(data);
    this.router.navigate(['qa/add-faq', data]);
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSourceFaq.filter = filterValue.trim().toLowerCase();
    if (this.dataSourceFaq.paginator) {
      this.dataSourceFaq.paginator.firstPage();
    }
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    this.loadFAQ(this.pageIndex, this.pageSize);
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('qa_page_size', String(size));
    this.loadFAQ(this.pageIndex, this.pageSize);
  }
}
