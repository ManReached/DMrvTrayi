import {
  AfterViewInit,
  Component,
  ViewChild,
  TemplateRef,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import { AddClientComponent } from 'src/app/shared/component/add-client/add-client.component';
import { formatDate } from '@angular/common';
import { CsvService } from 'src/app/services/helper/CsvService';

@Component({
  selector: 'app-client',
  templateUrl: './client.component.html',
  styleUrls: ['./client.component.scss'],
})
export class ClientComponent implements AfterViewInit {
  startdatewithpop = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  enddatewithpop = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  displayableClientColumns = [
    'fullName',
    'location',
    'email',
    'phone',
    'status',
    'actions',
  ];
  dataSourceClient: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  emptyData = new MatTableDataSource([{ empty: 'row' }]);
  public isLoading = false;
  idToBeDeleted: any;
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  filterData: any;
  dataSourcePoP: any = [];
  public buttonDisable = true;
  ClientReportId: any;
  
  constructor(
    private ngbModal: NgbModal,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private session: SessionService,
    private csv: CsvService
  ) {}

  ngOnInit(): void {
    const cached = localStorage.getItem('clients_page_size');
    this.pageSize = cached ? parseInt(cached, 10) : 10;
    this.getData();
  }

  // Add Client Model Open Function
  addClient() {
    const modalRef = this.ngbModal.open(AddClientComponent, {
      centered: true,
      animation: true,
      size: 'lg',
    });
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadClient(this.pageIndex, this.pageSize);
      }
    });
  }

  // ngAfterViewInit Function
  ngAfterViewInit() {
    this.dataSourceClient.paginator = this.paginatorSectionRole;
  }

  // Load All Client Data APIs Function
  loadClient(pageIndex: any, pageSize: any) {
    this._apiservice
      .getClientspagesize(pageIndex, pageSize)
      .subscribe((res: any) => {
        this.dataSourceClient.data = res.data;
        this.count = res.total;
      });
  }

  // Search Client Data APIs Function
  loadClientsearch(pageIndex: any, pageSize: any, search: any) {
    this._apiservice
      .getClientsearch(pageIndex, pageSize, search)
      .subscribe((res: any) => {
        this.dataSourceClient.data = res.data;
        this.count = res.total;
      });
  }

  // Open Model while Delete Client Function
  openModal(template: TemplateRef<any>, id: any) {
    const modalRef = this.ngbModal.open(template);
    this.idToBeDeleted = id;
  }

  reportbtn(templateParti: TemplateRef<any>,id: any) {
    this.ClientReportId = id;
    const modalRef = this.ngbModal.open(templateParti);
  }

  // Close Model Function
  cancel() {
    this.ngbModal.dismissAll();
  }

  // Get Data Function
  getData() {
    this.loadClient(this.pageIndex, this.pageSize);
    this.dataSourceClient = new MatTableDataSource<any>();
  }

  // Delete API Function //
  deleteParticularClient() {
    this._apiservice.deleteClients(this.idToBeDeleted).subscribe((res: any) => {
      this.loadClient(this.pageIndex, this.pageSize);
      this.toastrService.success(res.msg, '');
      this.ngbModal.dismissAll();
    });
  }

  // Update Modal Fcuntion //
  updateParticularClient(data: any) {
    this.session.setNewUserInfo(data);
    const modalRef = this.ngbModal.open(AddClientComponent, {
      size: 'lg',
      centered: true,
      animation: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.closed.subscribe((res: any) => {
      if (res?.status == 1) {
        this.loadClient(this.pageIndex, this.pageSize);
      }
      this.session.emptyData();
    });
  }

  // Search Filter Fcuntion //
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterData = filterValue;
    if (filterValue === '') {
      this.loadClient(this.pageIndex, this.pageSize);
    }
  }

  // Apply Filter Data Function
  applybtn() {
    this.pageIndex = 1;
    this.loadClientsearch(1, this.pageSize, this.filterData);
  }

  // Cancel Filter Data Function
  cancelfilter() {
    this.filterData = '';
    this.pageIndex = 1;
    this.loadClient(this.pageIndex, this.pageSize);
  }

  handlePageChange(page: number) {
    this.pageIndex = page;
    if (this.filterData) {
      this.loadClientsearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadClient(this.pageIndex, this.pageSize);
    }
  }

  handlePageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1;
    localStorage.setItem('clients_page_size', String(size));
    if (this.filterData) {
      this.loadClientsearch(this.pageIndex, this.pageSize, this.filterData);
    } else {
      this.loadClient(this.pageIndex, this.pageSize);
    }
  }

  startDatewithpopSeperatefunction(event: any) {
    this.startdatewithpop = event?.target.value;
  }

  endDatewithpopSeperatefunction(event: any) {
    // this.isLoading = true;
    // this.enddatewithpop = event.target.value;
    // console.log(this.enddatewithpop);
    // this.loadDataPoP();
    this.enddatewithpop = event.target.value;
    if (this.enddatewithpop > this.startdatewithpop) {
      this.enddatewithpop;
      this.isLoading = true;
      this.buttonDisable = false;
      console.log(this.startdatewithpop);
      this.loadDataPoP();
    }
    else if (this.enddatewithpop == this.startdatewithpop) {
      this.enddatewithpop;
      this.isLoading = true;  
      console.log(this.startdatewithpop);
      this.buttonDisable = false;
      this.loadDataPoP();
    } 
    else {
      this.buttonDisable = true;
      // this.isLoading = true;
      this.enddatewithpop = '';
      this.toastrService.error('End Date should be Greater than Start Date');
      this.loadDataPoP();
    }
  }

  loadDataPoP() {
    const requestBody = {
      projectIds: [],
      cultivationYear: "",
      seasonName: "",
      farmerNames: [],
      farmerMobiles: [],
      stateId: [],
      districtId: [],
      blockId: [],
      villageId: [],
      dcId: [],
      start: this.startdatewithpop,
      end: this.enddatewithpop
    };

    console.log('=== Client POP Data Preview Payload ===', requestBody);

    this._apiservice.postPartidata(requestBody, this.ClientReportId).subscribe((res: any) => {
      this.dataSourcePoP = res;
      this.isLoading = false;
      this.buttonDisable = false;
    });
  }

  cancelmodal() {
    this.ngbModal.dismissAll();
  }

  async downloadAsPDFSeperate() {
    const popdata = await this.loadDataPoP();
    this.csv.handleExportXLSXsss(
      'Report Data with POP List',
      this.dataSourcePoP
    );
    this.ngbModal.dismissAll();
    this.toastrService.success('Successfully Your POP Report is donwloaded!');
  }


}
