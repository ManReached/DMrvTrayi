import { AfterViewInit, Component, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddFaqComponent } from 'src/app/shared/component/add-faq/add-faq.component';

@Component({
  selector: 'app-qa',
  templateUrl: './qa.component.html',
  styleUrls: ['./qa.component.scss'],
})
export class QaComponent implements AfterViewInit {
  displayableRoleColumns = [
    'question',
    'answer',
    'status',
    'actions',
  ];
  dataSourceFaq: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  noDataFound: boolean = false;
  idToBeDeleted: any;
  pageIndex = 1;
  pageSize = 20;
  count = 0;
  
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

  addClient() {
    this.router.navigate(['qa/add-faq']);
    // const modalRef = this.ngbModal.open(AddFaqComponent, {
    //   centered: true,
    //   animation: true,
    //   size: 'lg',
    // });
    // modalRef.closed.subscribe((res: any) => {
    //   if (res?.status == 1) {
    //     this.loadFAQ(this.pageIndex,this.pageSize);
    //   }
    // });
  }

  ngAfterViewInit() {
    this.dataSourceFaq.paginator = this.paginatorSectionRole;
  }

  loadFAQ(pageIndex: any,pageSize: any) {
    this._apiservice.getfaq(pageIndex,pageSize).subscribe((res: any) => {
      this.dataSourceFaq.data = res.data;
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
    this.loadFAQ(this.pageIndex,this.pageSize);
    this.dataSourceFaq = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularClient() {
    this._apiservice.deletfaq(this.idToBeDeleted).subscribe((res: any) => {
      this.loadFAQ(this.pageIndex,this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularClient(data: any) {
    this.session.setNewUserInfo(data);
    this.router.navigate(['qa/add-faq',data]);
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSourceFaq.filter = filterValue.trim().toLowerCase();
    if (this.dataSourceFaq.paginator) {
      this.dataSourceFaq.paginator.firstPage();
    }
  }

  getPageDetails(event: any) {
    this.pageIndex = event.pageIndex+1;
    this.pageSize = event.pageSize;
    this.loadFAQ(this.pageIndex,this.pageSize);
  }

}
