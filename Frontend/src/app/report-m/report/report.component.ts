import { formatDate } from '@angular/common';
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
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { CsvService } from 'src/app/services/helper/csv.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],
})
export class ReportComponent implements AfterViewInit {
  public isLoading = false;
  public buttonDisable = true;
  tab: any = 0;
  displayableRoleColumns = [
    'fullName',
    'CLId',
    'phone',
    'email',
    'project1',
    'roleName',
  ];
  displayableDataColumns = [
    'fullName',
    'phone',
    'email',
    'stateName',
    'districtName',
  ]

  displayableFarmerColumns = [
    'farmerName',
    'farmerMobile',
    'farmerCode',
    'stateName',
    'districtName',
  ]

  displayableProjectColumns = [
    'name',
    'shortName',
    'typeOfPractice',
    'status'
  ]

  dataSourceDataCollect: MatTableDataSource<any>;
  dataSourcePoP: any = [];
  // dataSourcePoP: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  idToBeDeleted: any;
  dataresource: any;
  sendLabel: any;
  dataPlabel: any;
  pageIndex = 1;
  pageSize = 10;
  count = 0;
  firstDataPresent = true;
  secondDataPresent = false;
  thirdDataPresent = false;
  fourthDataPresent = false;


  constructor(
    private router: Router,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private session: SessionService,
    private csv: CsvService,
    // private modalService: NgbActiveModal,
    private ngbModal : NgbModal
  ) {}

  ngOnInit(): void {
    this.getData();
    this.loadAllDResource();
    // this.loadDataPoP();
  }

  ngAfterViewInit() {
    this.dataSourceDataCollect.paginator = this.paginatorSectionRole;
  }

  firstDa: any;
  firstdata = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  enddata = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  startdatewithpop = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  enddatewithpop = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');

  startDate(event: any) {
    this.firstdata = event?.target.value;
  }

  // endDate(event: any) {
  //   this.enddata = event?.target.value;
  // }

  endDate(event: any) {
    this.enddata = event.target.value;
    if (this.enddata > this.firstdata) {
      this.enddata;
    } else {
      this.enddata = '';
      this.toastrService.error('End Date should be Greater than Start Date');
    }
  }

  startDatewithpopfunction(event: any) {
    this.startdatewithpop = event?.target.value;
  }

  endDatewithpopfunction(event: any) {
    this.isLoading = true;
    this.enddatewithpop = event.target.value;
    console.log(this.enddatewithpop);
    this.loadDataPoP();
  }

  cancelmodal() {
    this.ngbModal.dismissAll();
  }

  loadDataCollector(roles: any) {
    console.log(roles);
    this.firstDa = roles;
    let obj = {
      start: '2023-12-01',
      end: this.enddata,
    };
    this._apiservice.postReport(obj, roles).subscribe((res: any) => {
      this.dataSourceDataCollect.data = res.data;
      console.log(this.dataSourceDataCollect.data);
    });
  }

  loadDataPoP() {
    let obj = {
      start: this.startdatewithpop,
      end: this.enddatewithpop,
    };
    this._apiservice.postdata(obj).subscribe((res: any) => {
      this.dataSourcePoP = res;
      this.isLoading = false;
      this.buttonDisable = false;
      console.log(this.dataSourcePoP);
    });
  }

  filter() {
    if (this.firstDa == 'clients') {
      this.firstDa = 'clients';
    } else {
      this.firstDa = this.sendLabel;
    }
    let obj = {
      start: this.firstdata,
      end: this.enddata,
    };
    this._apiservice.postReport(obj, this.firstDa).subscribe((res: any) => {
        this.dataSourceDataCollect.data = res.data;
    });
  }

  canceldata() {
    this.loadDataCollector('clients');
    this.firstdata = '';
    this.enddata = '';
  }

  loadAllDResource() {
    this._apiservice.getResource().subscribe((res: any) => {
      this.dataresource = res.data.slice(2, 6);
      console.log(this.dataresource);
      this.headerfunction(this.firstDa, 0);
    });
  }

  headerfunction(label: any, i: any) {
    this.sendLabel = label;
    if (i == 0) {
      this.tab = 0;
      console.log(this.tab);
      this.loadDataCollector('clients');
      this.firstDataPresent = true;
      this.secondDataPresent = false;
      this.thirdDataPresent = false;
      this.fourthDataPresent = false;
    }
    else if(i == 1) {
      this.tab = i;
      console.log(this.tab);
      this.loadDataCollector(this.sendLabel);
      this.firstDataPresent = false;
      this.secondDataPresent = true;
      this.thirdDataPresent = false;
      this.fourthDataPresent = false;
    } else if(i == 2) {
      this.tab = i;
      console.log(this.tab);
      this.loadDataCollector(this.sendLabel);
      this.firstDataPresent = false;
      this.secondDataPresent = false;
      this.thirdDataPresent = true;
      this.fourthDataPresent = false;
    }
    else if(i == 3) {
      this.tab = i;
      console.log(this.tab);
      this.loadDataCollector(this.sendLabel);
      this.firstDataPresent = false;
      this.secondDataPresent = false;
      this.thirdDataPresent = false;
      this.fourthDataPresent = true;
    }
  }

  onItemLabelelect(item: any) {
    console.log(item);
  }
  getData() {
    this.dataSourceDataCollect = new MatTableDataSource<any>();
  }

  // Download PDF Function
  public downloadAsPDF() {
    this.csv.handleExportXLSX(this.firstDa, this.dataSourceDataCollect.data);
  }

  async downloadAsPDFss() {
    console.log(this.dataSourcePoP);
    const popdata = await this.loadDataPoP();
    this.csv.handleExportXLSXsss('Report Data with POP List', this.dataSourcePoP);
    this.ngbModal.dismissAll();
    this.toastrService.success('Successfully Your POP Report is donwloaded!')
  }

  // getPageDetails(event: any) {
  //   this.pageIndex = event.pageIndex+1;
  //   this.pageSize = event.pageSize;
  //   // this.loadDataCollector(this.pageIndex,this.pageSize);
  // }
 
  openModal(template: TemplateRef<any>) {
    const modalRef = this.ngbModal.open(template);
  }

  wholedatadownload() {

  }

  cancelpopup() {

  }

}
