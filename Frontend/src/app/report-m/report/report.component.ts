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
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { CsvService } from 'src/app/services/helper/CsvService';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],
})
export class ReportComponent implements AfterViewInit {
  public isLoading = false;
  public buttonDisable = true;
  public buttonFirstDisable = true;
  tab: any = 0;
  emptyData = new MatTableDataSource([{ empty: 'row' }]);
  emptyDataDc = new MatTableDataSource([{ empty: 'row' }]);
  emptyDataProject = new MatTableDataSource([{ emptyPro: 'row' }]);
  displayableRoleColumns = [
    'fullName',
    'CLId',
    'phone',
    'email',
    'project1',
    'roleName',
    // 'action'
  ];
  displayableDataColumns = [
    'fullName',
    'phone',
    'email',
    'stateName',
    'districtName',
    // 'action'
  ];

  displayableFarmerColumns = [
    'farmerName',
    'farmerMobile',
    'farmerCode',
    'stateName',
    'districtName',
    // 'action'
  ];

  displayableProjectColumns = [
    'name',
    'shortName',
    'typeOfPractice',
    'status',
    // 'action'
  ];

  dataSourceDataCollect: MatTableDataSource<any>;
  dataSourceDataCollectDC: MatTableDataSource<any>;
  dataSourceDataCollectFarmer: MatTableDataSource<any>;
  dataSourceDataCollectPro: MatTableDataSource<any>;
  dataSourcePoP: any = [];
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorSectionRole') paginatorSectionRole: MatPaginator;
  @ViewChild('paginatorSectionRoleDc') paginatorSectionRoleDc: MatPaginator;
  @ViewChild('paginatorSectionRoleFarmer')
  paginatorSectionRoleFarmer: MatPaginator;
  @ViewChild('paginatorSectionRolePro') paginatorSectionRolePro: MatPaginator;
  idToBeDeleted: any;
  dataresource: any;
  sendLabel: any;
  dataPlabel: any;
  firstDataPresent = true;
  secondDataPresent = false;
  thirdDataPresent = false;
  fourthDataPresent = false;
  pageSize = 10;
  count = 0;
  clientData: any;
  cropTypesData: any;
  cropData: any;
  IdSelect: any;
  ProjectData: any;
  selectproId: any;
  cultivationYear: any;
  seasonName: any;

  constructor(
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private csv: CsvService,
    private ngbModal: NgbModal
  ) { }

  loginType: any;
  clientId: any;

  ngOnInit(): void {
    this.loginType = localStorage.getItem('loginType');
    this.clientId = localStorage.getItem('uid')?.replace(/['"]+/g, '');

    this.loadAllDResource();
    this.getData();
    this.loadAllClient();
    this.loadAllCropTypes();

    if (this.loginType === 'client') {
      this.IdSelect = this.clientId;
      this.loadProjectData();
    }
  }

  ngAfterViewInit() {
    this.dataSourceDataCollect.paginator = this.paginatorSectionRole;
    this.dataSourceDataCollectDC.paginator = this.paginatorSectionRoleDc;
    this.dataSourceDataCollectFarmer.paginator =
      this.paginatorSectionRoleFarmer;
    this.dataSourceDataCollectPro.paginator = this.paginatorSectionRolePro;
  }

  firstDa: any;
  firstdata = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  enddata = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  startdatewithpop = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  enddatewithpop = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');

  startDate(event: any) {
    this.firstdata = event?.target.value;
    console.log(this.firstdata);
  }

  endDate(event: any) {
    this.enddata = event.target.value;
    if (this.enddata > this.firstdata) {
      this.enddata;
      this.buttonFirstDisable = false;
      console.log(this.firstdata);
    } else if (this.enddata == this.firstdata) {
      this.enddata;
      console.log(this.firstdata);
      this.buttonFirstDisable = false;
    } else {
      this.buttonFirstDisable = true;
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
    this.startdatewithpop = '';
    this.enddatewithpop = '';
    this.ngbModal.dismissAll();
    this.buttonDisable = true;
  }

  loadDataCollector(roles: any) {
    console.log(roles);
    this.firstDa = roles;
    let obj = {
      start: '2023-12-01',
      end: this.enddata,
    };
    this._apiservice.postReport(obj, roles).subscribe((res: any) => {
      if (this.firstDa == 'clients') {
        this.dataSourceDataCollect.data = res.data;
        console.log(this.dataSourceDataCollect.data);
        this.count = res.data?.length;
        this.dataSourceDataCollect.paginator = this.paginatorSectionRole;
      } else if (this.firstDa == 'dataCollector') {
        this.dataSourceDataCollectDC.paginator = this.paginatorSectionRoleDc;
        this.dataSourceDataCollectDC.data = res.data;
        this.count = res.data?.length;
      } else if (this.firstDa == 'farmerDetails') {
        this.dataSourceDataCollectFarmer.paginator =
          this.paginatorSectionRoleFarmer;
        this.dataSourceDataCollectFarmer.data = res.data;
        this.count = res.data?.length;
      } else if (this.firstDa == 'projects') {
        this.dataSourceDataCollectPro.paginator = this.paginatorSectionRolePro;
        this.dataSourceDataCollectPro.data = res.data;
        this.count = res.data?.length;
      } else {
        return;
      }
    });
  }

  loadDataPoP() {
    let obj = {
      projectIds: this.selectproId,
      start: this.startdatewithpop,
      end: this.enddatewithpop,
      // cropTypeId: this.cropTypeId,
      // cropId: this.cropId,
      cultivationYear: this.cultivationYear,
      seasonName: this.seasonName,
    };
    this._apiservice.postdata(obj).subscribe((res: any) => {
      this.dataSourcePoP = res;
      this.isLoading = false;
      this.buttonDisable = false;
    });
  }

  filter() {
    if (this.firstdata == '') {
      this.toastrService.error('Please Select Start Date');
    } else if (this.enddata == '') {
      this.toastrService.error('Please Select End Date');
    }
    if (this.firstDa == 'clients') {
      this.firstDa = 'clients';
    } else {
      this.firstDa = this.sendLabel;
      console.log(this.firstDa);
    }
    let obj = {
      start: this.firstdata,
      end: this.enddata,
    };
    this._apiservice.postReport(obj, this.firstDa).subscribe((res: any) => {
      if (this.firstDa == 'clients') {
        this.buttonFirstDisable = false;
        this.dataSourceDataCollect.data = res.data;
      } else if (this.firstDa == 'dataCollector') {
        this.buttonFirstDisable = false;
        this.dataSourceDataCollectDC.data = res.data;
      } else if (this.firstDa == 'farmerDetails') {
        this.dataSourceDataCollectFarmer.data = res.data;
      } else if (this.firstDa == 'projects') {
        this.dataSourceDataCollectPro.data = res.data;
      }
    });
  }

  hideFirst = false;
  hideSecond = false;

  canceldata() {
    console.log(this.firstdata);
    console.log(this.enddata);
    if (this.firstDa == 'clients') {
      this.loadDataCollector('clients');
      this.firstdata = '';
      this.enddata = '';
      this.hideFirst = true;
      this.hideSecond = true;
      this.buttonFirstDisable = true;
      // this.enddata = '';
    } else if (this.firstDa == 'dataCollector') {
      this.loadDataCollector('dataCollector');
      this.firstdata == '';
      this.enddata == '';
    } else if (this.firstDa == 'farmerDetails') {
      this.loadDataCollector('farmerDetails');
      this.firstdata = '';
      this.enddata = '';
    } else if (this.firstDa == 'projects') {
      this.loadDataCollector('projects');
      this.firstdata = '';
      this.enddata = '';
    }
  }

  loadAllDResource() {
    this._apiservice.getResource().subscribe((res: any) => {
      if (this.loginType === 'client') {
        this.dataresource = [{ name: 'Clients' }, ...res.data];
      } else {
        this.dataresource = res.data.slice(2, 6);
      }
      console.log(this.dataresource);
      this.headerfunction('dataCollector', 1);
    });
  }

  projectIds: any;
  ProValue: any;
  cropTypeId: any;
  cropId: any;

  ClientSelect(event: any) {
    this.IdSelect = event.target.value;
    console.log(this.IdSelect);
    this.ProValue = '';
    this.loadProjectData();
  }
  cultivationYearSelect(event: any) {
    this.cultivationYear = event.target.value;
    console.log(this.cultivationYear);
  }
  seasonSelect(event: any) {
    this.seasonName = event.target.value;
    console.log(this.seasonName);
  }
  cropTypeSelect(event: any) {
    this.cropTypeId = event.target.value;
    console.log(this.cropTypeId);
    this.loadParticularCrops();
  }
  cropSelect(event: any) {
    this.cropId = event.target.value;
    console.log(this.cropId);
  }
  loadAllCropTypes() {
    this._apiservice.getAllCropType().subscribe((res: any) => {
      this.cropTypesData = res.data;
    });
  }
  loadParticularCrops() {
    this._apiservice
      .getperticularCrop(this.cropTypeId)
      .subscribe((res: any) => {
        this.cropData = res.data;
      });
  }

  loadAllClient() {
    this._apiservice.getClientstatus(true).subscribe((res: any) => {
      this.clientData = res.data;
    });
  }

  onItemProjectselect(event: any) {
    // console.log(event,"==event");
    this.selectproId = event.map((item: any) => item.projectId);
    // this.selectproId = event[0]?.projectId;
  }

  loadProjectData() {
    this._apiservice
      .getClientsbyId(this.IdSelect, 1, 10)
      .subscribe((res: any) => {
        this.ProjectData = res.data[0].projects;

        // console.log(this.ProjectData);
      });
  }

  headerfunction(label: any, i: any) {
    this.sendLabel = label;
    if (i == 0) {
      this.tab = 0;
      this.loadDataCollector('clients');
      this.dataSourceDataCollect.paginator = this.paginatorSectionRole;
      this.firstDataPresent = true;
      this.secondDataPresent = false;
      this.thirdDataPresent = false;
      this.fourthDataPresent = false;
    } else if (i == 1) {
      this.tab = i;
      this.dataSourceDataCollectDC.paginator = this.paginatorSectionRoleDc;
      this.loadDataCollector(this.sendLabel);
      this.firstDataPresent = false;
      this.secondDataPresent = true;
      this.thirdDataPresent = false;
      this.fourthDataPresent = false;
    } else if (i == 2) {
      this.tab = i;
      this.dataSourceDataCollectFarmer.paginator =
        this.paginatorSectionRoleFarmer;
      this.loadDataCollector(this.sendLabel);
      this.firstDataPresent = false;
      this.secondDataPresent = false;
      this.thirdDataPresent = true;
      this.fourthDataPresent = false;
    } else if (i == 3) {
      this.tab = i;
      this.dataSourceDataCollectPro.paginator = this.paginatorSectionRolePro;
      this.loadDataCollector(this.sendLabel);
      this.firstDataPresent = false;
      this.secondDataPresent = false;
      this.thirdDataPresent = false;
      this.fourthDataPresent = true;
    }
  }

  getData() {
    this.dataSourceDataCollect = new MatTableDataSource<any>();
    this.dataSourceDataCollectDC = new MatTableDataSource<any>();
    this.dataSourceDataCollectFarmer = new MatTableDataSource<any>();
    this.dataSourceDataCollectPro = new MatTableDataSource<any>();
  }

  // Download PDF Function
  public downloadAsPDF() {
    if (this.firstDa == 'clients') {
      this.csv.handleExportXLSX(this.firstDa, this.dataSourceDataCollect.data);
    } else if (this.firstDa == 'dataCollector') {
      this.csv.handleExportXLSX(
        this.firstDa,
        this.dataSourceDataCollectDC.data
      );
    } else if (this.firstDa == 'farmerDetails') {
      this.csv.handleExportXLSX(
        this.firstDa,
        this.dataSourceDataCollectFarmer.data
      );
    } else if (this.firstDa == 'projects') {
      this.csv.handleExportXLSX(
        this.firstDa,
        this.dataSourceDataCollectPro.data
      );
    }
  }

  async downloadAsPDFss() {
    console.log(this.dataSourcePoP);
    const popdata = await this.loadDataPoP();
    let dateTime: any = new Date();
    dateTime =
      dateTime.getFullYear() +
      '-' +
      (dateTime.getMonth() + 1) +
      '-' +
      dateTime.getDate() +
      '_' +
      dateTime.getHours() +
      '-' +
      dateTime.getMinutes() +
      '-' +
      dateTime.getSeconds();
    let pname = '';
    let projectName: any = this.dataSourcePoP.projectNames.map((item: any) =>
      pname.concat(item, ',')
    );
    this.csv.handleExportXLSXsss(
      `Report_${projectName}_${dateTime}`,
      this.dataSourcePoP
    );
    this.ngbModal.dismissAll();
    this.toastrService.success('Successfully Your POP Report is donwloaded!');
  }

  openModal(template: TemplateRef<any>) {
    const modalRef = this.ngbModal.open(template, { windowClass: 'custom-modal-600' });
  }
}
