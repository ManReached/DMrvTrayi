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
import { ExportService, ExportJob } from 'src/app/services/export.service';
import { HttpEventType, HttpEvent } from '@angular/common/http';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],
})
export class ReportComponent implements AfterViewInit {
  public isLoading = false;
  public isExporting = false;
  public isPOPExporting = false;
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
  @ViewChild('reportWithPOPModal') reportWithPOPModal: TemplateRef<any>;
  idToBeDeleted: any;
  dataresource: any;
  sendLabel: any;
  dataPlabel: any;
  firstDataPresent = true;
  secondDataPresent = false;
  thirdDataPresent = false;
  fourthDataPresent = false;
  pageSize = 10;

  pagination = {
    clients: { pageIndex: 1, pageSize: 10, count: 0 },
    dataCollector: { pageIndex: 1, pageSize: 10, count: 0 },
    farmerDetails: { pageIndex: 1, pageSize: 10, count: 0 },
    projects: { pageIndex: 1, pageSize: 10, count: 0 },
    states: { pageIndex: 1, pageSize: 10, count: 0 },
    districts: { pageIndex: 1, pageSize: 10, count: 0 },
    blocks: { pageIndex: 1, pageSize: 10, count: 0 },
    villages: { pageIndex: 1, pageSize: 10, count: 0 }
  };
  clientData: any;
  cropTypesData: any;
  cropData: any;
  IdSelect: any;
  ProjectData: any;
  selectproId: any;
  cultivationYear: any;
  seasonName: any;

  // New Filter State
  isFilterExpanded = false;
  isAdvancedExpanded = false;
  searchQuery = '';
  activeChips: any[] = [];

  states: any[] = [];
  districts: any[] = [];
  blocks: any[] = [];
  villages: any[] = [];
  collectors: any[] = [];

  selectedState: any = '';
  selectedDistrict: any = '';
  selectedBlock: any = '';
  selectedVillage: any = '';
  selectedCollector: any = '';
  selectedStatus: any = '';
  farmerCodes: string = '';

  // Report With POP Form
  popForm: any = {
    IdSelect: '',
    ProjectData: [],
    ProValue: [],
    selectproId: [],
    cultivationYear: '',
    seasonName: '',
    startDate: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
    endDate: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
    states: [],
    districts: [],
    blocks: [],
    villages: [],
    collectors: [],
    selectedState: '',
    selectedDistrict: '',
    selectedBlock: '',
    selectedVillage: '',
    selectedCollector: ''
  };

  constructor(
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private csv: CsvService,
    private ngbModal: NgbModal,
    private exportService: ExportService
  ) { }

  loginType: any;
  clientId: any;
  ngOnInit(): void {
    this.loginType = localStorage.getItem('loginType');
    this.clientId = localStorage.getItem('uid')?.replace(/['"]+/g, '');

    const cachedDc = localStorage.getItem('report_dc_page_size');
    this.pagination.dataCollector.pageSize = cachedDc ? parseInt(cachedDc, 10) : 10;
    
    const cachedFarmer = localStorage.getItem('report_farmer_page_size');
    this.pagination.farmerDetails.pageSize = cachedFarmer ? parseInt(cachedFarmer, 10) : 10;
    
    const cachedPro = localStorage.getItem('report_project_page_size');
    this.pagination.projects.pageSize = cachedPro ? parseInt(cachedPro, 10) : 10;

    this.loadAllDResource();
    this.getData();
    this.loadAllClient();
    this.loadAllCropTypes();
    this.loadFilterData();

    if (this.loginType === 'client') {
      this.IdSelect = this.clientId;
      this.loadProjectData();
    }
  }
  ngAfterViewInit() {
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
    const currentPagination = this.pagination[roles as keyof typeof this.pagination];
    let obj = {
      // start: this.firstdata,
      start: "",
      end: this.enddata,
      stateId: this.selectedState ? [this.selectedState] : [],
      districtId: this.selectedDistrict ? [this.selectedDistrict] : [],
      blockId: this.selectedBlock ? [this.selectedBlock] : [],
      villageId: this.selectedVillage ? [this.selectedVillage] : [],
      dcId: this.selectedCollector ? [this.selectedCollector] : [],
      projectIds: this.selectproId?.map((p: any) => p.projectId || p.id || p) || []
    };
    this._apiservice.postReport(obj, roles, currentPagination.pageIndex, currentPagination.pageSize).subscribe((res: any) => {
      console.log('API RESPONSE:', res);
      console.log('res.data.length:', res.data?.length);
      console.log('res.totalCount:', res.totalCount);
      if (this.firstDa == 'clients') {
        this.dataSourceDataCollect.data = res.data;
        console.log(this.dataSourceDataCollect.data);
        this.pagination.clients.count = res.totalCount || 0;
        console.log('pagination.clients.count:', this.pagination.clients.count);
      } else if (this.firstDa == 'dataCollector') {
        this.dataSourceDataCollectDC.data = res.data;
        this.pagination.dataCollector.count = res.totalCount || 0;
        console.log('pagination.dataCollector.count:', this.pagination.dataCollector.count);
      } else if (this.firstDa == 'farmerDetails') {
        this.dataSourceDataCollectFarmer.data = res.data;
        this.pagination.farmerDetails.count = res.totalCount || 0;
        console.log('pagination.farmerDetails.count:', this.pagination.farmerDetails.count);
      } else if (this.firstDa == 'projects') {
        this.dataSourceDataCollectPro.data = res.data;
        this.pagination.projects.count = res.totalCount || 0;
        console.log('pagination.projects.count:', this.pagination.projects.count);
      } else {
        return;
      }
    });
  }

  loadDataPoP() {
    const projectIds = this.selectproId?.map(
      (project: any) => project.projectId || project.id || project
    ) || [];

    const requestBody = {
      projectIds: projectIds,
      cultivationYear: String(this.cultivationYear || ""),
      seasonName: String(this.seasonName || ""),
      farmerNames: [],
      farmerMobiles: [],
      stateId: this.selectedState ? [this.selectedState] : [],
      districtId: this.selectedDistrict ? [this.selectedDistrict] : [],
      blockId: this.selectedBlock ? [this.selectedBlock] : [],
      villageId: this.selectedVillage ? [this.selectedVillage] : [],
      dcId: this.selectedCollector ? [this.selectedCollector] : [],
      start: this.firstdata || formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
      end: this.enddata || formatDate(new Date(), 'yyyy-MM-dd', 'en-US')
    };

    console.log('=== POP Data Preview Payload ===', requestBody);

    this._apiservice.postdata(requestBody).subscribe((res: any) => {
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
    const currentPagination = this.pagination[this.firstDa as keyof typeof this.pagination];
    currentPagination.pageIndex = 1;
    let obj = {
      start: this.firstdata,
      end: this.enddata,
      stateId: this.selectedState ? [this.selectedState] : [],
      districtId: this.selectedDistrict ? [this.selectedDistrict] : [],
      blockId: this.selectedBlock ? [this.selectedBlock] : [],
      villageId: this.selectedVillage ? [this.selectedVillage] : [],
      dcId: this.selectedCollector ? [this.selectedCollector] : [],
      projectIds: this.selectproId?.map((p: any) => p.projectId || p.id || p) || []
    };
    this._apiservice.postReport(obj, this.firstDa, currentPagination.pageIndex, currentPagination.pageSize).subscribe((res: any) => {
      if (this.firstDa == 'clients') {
        this.buttonFirstDisable = false;
        this.dataSourceDataCollect.data = res.data;
        this.pagination.clients.count = res.totalCount || 0;
      } else if (this.firstDa == 'dataCollector') {
        this.buttonFirstDisable = false;
        this.dataSourceDataCollectDC.data = res.data;
        this.pagination.dataCollector.count = res.totalCount || 0;
      } else if (this.firstDa == 'farmerDetails') {
        this.dataSourceDataCollectFarmer.data = res.data;
        this.pagination.farmerDetails.count = res.totalCount || 0;
      } else if (this.firstDa == 'projects') {
        this.dataSourceDataCollectPro.data = res.data;
        this.pagination.projects.count = res.totalCount || 0;
      }
    });
  }

  onPageChange(event: any, resource: string) {
    const currentPagination = this.pagination[resource as keyof typeof this.pagination];
    currentPagination.pageIndex = event.pageIndex + 1;
    currentPagination.pageSize = event.pageSize;
    this.loadDataCollector(resource);
  }

  handlePageChange(page: number, resource: string) {
    const currentPagination = this.pagination[resource as keyof typeof this.pagination];
    currentPagination.pageIndex = page;
    this.loadDataCollector(resource);
  }

  handlePageSizeChange(size: number, resource: string) {
    const currentPagination = this.pagination[resource as keyof typeof this.pagination];
    currentPagination.pageSize = size;
    currentPagination.pageIndex = 1;
    if (resource === 'dataCollector') {
      localStorage.setItem('report_dc_page_size', String(size));
    } else if (resource === 'farmerDetails') {
      localStorage.setItem('report_farmer_page_size', String(size));
    } else if (resource === 'projects') {
      localStorage.setItem('report_project_page_size', String(size));
    }
    this.loadDataCollector(resource);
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
    this.selectproId = event;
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
      this.pagination.clients.pageIndex = 1;
      this.loadDataCollector('clients');
      this.firstDataPresent = true;
      this.secondDataPresent = false;
      this.thirdDataPresent = false;
      this.fourthDataPresent = false;
    } else if (i == 1) {
      this.tab = i;
      this.pagination.dataCollector.pageIndex = 1;
      this.loadDataCollector(this.sendLabel);
      this.firstDataPresent = false;
      this.secondDataPresent = true;
      this.thirdDataPresent = false;
      this.fourthDataPresent = false;
    } else if (i == 2) {
      this.tab = i;
      this.pagination.farmerDetails.pageIndex = 1;
      this.loadDataCollector(this.sendLabel);
      this.firstDataPresent = false;
      this.secondDataPresent = false;
      this.thirdDataPresent = true;
      this.fourthDataPresent = false;
    } else if (i == 3) {
      this.tab = i;
      this.pagination.projects.pageIndex = 1;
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

  // Download PDF/XLSX Function
  public downloadAsPDF() {
    if (!this.firstDa) return;
    this.isExporting = true;
    const currentPagination = this.pagination[this.firstDa as keyof typeof this.pagination];
    const totalSize = currentPagination.count || 1000;
    let obj = {
      start: '2023-12-01',
      end: this.enddata,
    };
    this._apiservice.postReport(obj, this.firstDa, 1, totalSize).subscribe((res: any) => {
      this.csv.handleExportXLSX(this.firstDa, res.data);
      this.isExporting = false;
      this.toastrService.success('Export successful!');
    }, (error) => {
      console.error('Export failed:', error);
      this.isExporting = false;
      this.toastrService.error('Export failed. Please try again.');
    });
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

  // --- New Filter Logic ---
  loadFilterData() {
    console.log('=== loadFilterData ===');
    this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
      console.log('States API response:', res);
      console.log('States data:', res.data);
      this.states = res.data;
      console.log('this.states after assignment:', this.states);
    });
    this._apiservice.getActiveDataCollector(true).subscribe((res: any) => {
      console.log('Data Collectors API response:', res);
      this.collectors = res.data;
      console.log('this.collectors after assignment:', this.collectors);
    });
  }

  onStateChange(event: any) {
    this.selectedState = event.target.value;
    this.selectedDistrict = '';
    this.selectedBlock = '';
    this.selectedVillage = '';
    if (this.selectedState) {
      this._apiservice.getParticularActiveDistrict(this.selectedState, true).subscribe((res: any) => this.districts = res.data);
    } else {
      this.districts = [];
    }
  }

  onDistrictChange(event: any) {
    this.selectedDistrict = event.target.value;
    this.selectedBlock = '';
    this.selectedVillage = '';
    if (this.selectedDistrict) {
      this._apiservice.getParticularActiveBlock(this.selectedDistrict, true).subscribe((res: any) => this.blocks = res.data);
    } else {
      this.blocks = [];
    }
  }

  onBlockChange(event: any) {
    this.selectedBlock = event.target.value;
    this.selectedVillage = '';
    if (this.selectedBlock) {
      this._apiservice.getAllVillagebyid(this.selectedBlock, true).subscribe((res: any) => this.villages = res.data);
    } else {
      this.villages = [];
    }
  }

  toggleFilters() {
    this.isFilterExpanded = !this.isFilterExpanded;
  }

  toggleAdvanced() {
    this.isAdvancedExpanded = !this.isAdvancedExpanded;
    if (this.isAdvancedExpanded && !this.isFilterExpanded) {
      this.isFilterExpanded = true;
    }
  }

  applyFilters() {
    this.updateActiveChips();
    this.filter(); // Call existing filter logic
    if (this.IdSelect && this.cultivationYear && this.seasonName && this.selectproId) {
      this.loadDataPoP();
    }
  }

  resetFilters() {
    this.IdSelect = this.loginType === 'client' ? this.clientId : '';
    this.cultivationYear = '';
    this.seasonName = '';
    this.ProValue = [];
    this.selectproId = [];
    this.firstdata = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
    this.enddata = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
    this.selectedState = '';
    this.selectedDistrict = '';
    this.selectedBlock = '';
    this.selectedVillage = '';
    this.selectedCollector = '';
    this.selectedStatus = '';
    this.farmerCodes = '';
    this.cropTypeId = '';
    this.activeChips = [];
    this.applyFilters();
  }

  updateActiveChips() {
    const chips = [];
    if (this.IdSelect && this.loginType !== 'client') {
      const client = this.clientData.find((c: any) => c.id === this.IdSelect);
      if (client) chips.push({ id: 'client', label: 'Client', value: client.fullName });
    }
    if (this.cultivationYear) chips.push({ id: 'year', label: 'Year', value: this.cultivationYear });
    if (this.seasonName) chips.push({ id: 'season', label: 'Season', value: this.seasonName });
    if (this.selectedState) {
      const state = this.states.find((s: any) => s.id === this.selectedState);
      if (state) chips.push({ id: 'state', label: 'State', value: state.stateName });
    }
    // Add more chips as needed...
    this.activeChips = chips;
  }

  removeChip(id: string) {
    if (id === 'client') this.IdSelect = '';
    if (id === 'year') this.cultivationYear = '';
    if (id === 'season') this.seasonName = '';
    if (id === 'state') this.selectedState = '';
    this.applyFilters();
  }

  onExport(type: string) {
    if (this.isExporting) return;
    if (type === 'xlsx') {
      this.downloadAsPDF();
    } else if (type === 'csv') {
      this.downloadAsCSV();
    } else if (type === 'pdf') {
      this.downloadAsPDFReport();
    }
  }

  public downloadAsCSV() {
    if (!this.firstDa) return;
    this.isExporting = true;
    const currentPagination = this.pagination[this.firstDa as keyof typeof this.pagination];
    const totalSize = currentPagination.count || 1000;
    let obj = {
      start: '2023-12-01',
      end: this.enddata,
    };
    this._apiservice.postReport(obj, this.firstDa, 1, totalSize).subscribe((res: any) => {
      this.csv.downloadCsvFunction(this.firstDa, res.data);
      this.isExporting = false;
      this.toastrService.success('Export successful!');
    }, (error) => {
      console.error('Export failed:', error);
      this.isExporting = false;
      this.toastrService.error('Export failed. Please try again.');
    });
  }

  public downloadAsPDFReport() {
    if (!this.firstDa) return;
    this.isExporting = true;
    const currentPagination = this.pagination[this.firstDa as keyof typeof this.pagination];
    const totalSize = currentPagination.count || 1000;
    let obj = {
      start: '2023-12-01',
      end: this.enddata,
    };
    let columns: string[] = [];
    if (this.firstDa == 'clients') {
      columns = this.displayableRoleColumns;
    } else if (this.firstDa == 'dataCollector') {
      columns = this.displayableDataColumns;
    } else if (this.firstDa == 'farmerDetails') {
      columns = this.displayableFarmerColumns;
    } else if (this.firstDa == 'projects') {
      columns = this.displayableProjectColumns;
    }
    this._apiservice.postReport(obj, this.firstDa, 1, totalSize).subscribe((res: any) => {
      this.csv.handleExportPDF(this.firstDa, res.data, columns);
      this.isExporting = false;
      this.toastrService.success('Export successful!');
    }, (error) => {
      console.error('Export failed:', error);
      this.isExporting = false;
      this.toastrService.error('Export failed. Please try again.');
    });
  }

  onSearch(query: string) {
    this.searchQuery = query;
    // Implement search logic if needed, or use MatTable filtering
    if (this.secondDataPresent) this.dataSourceDataCollectDC.filter = query.trim().toLowerCase();
    if (this.thirdDataPresent) this.dataSourceDataCollectFarmer.filter = query.trim().toLowerCase();
    if (this.fourthDataPresent) this.dataSourceDataCollectPro.filter = query.trim().toLowerCase();
  }

  openReportWithPOPModal() {
    this.initPOPForm();
    this.ngbModal.open(this.reportWithPOPModal, {
      windowClass: 'custom-modal-xl',
      scrollable: false,
      backdrop: 'static',
      keyboard: false
    });
  }

  initPOPForm() {
    console.log('=== initPOPForm ===');
    this.popForm = {
      IdSelect: this.loginType === 'client' ? this.clientId : '',
      ProjectData: [],
      ProValue: [],
      selectproId: [],
      cultivationYear: '',
      seasonName: '',
      startDate: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
      endDate: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
      states: [...this.states],
      districts: [],
      blocks: [],
      villages: [],
      collectors: [...this.collectors],
      selectedState: '',
      selectedDistrict: '',
      selectedBlock: '',
      selectedVillage: '',
      selectedCollector: ''
    };
    console.log('popForm initialized:', this.popForm);
    console.log('popForm.states:', this.popForm.states);
    console.log('popForm.collectors:', this.popForm.collectors);
    if (this.loginType === 'client') {
      this.loadPOPProjectData();
    }
  }

  resetPOPForm() {
    this.initPOPForm();
  }

  popClientSelect(event: any) {
    console.log('=== popClientSelect ===', event.target.value);
    this.popForm.IdSelect = event.target.value;
    this.popForm.ProValue = [];
    this.popForm.selectproId = [];
    this.loadPOPProjectData();
  }

  loadPOPProjectData() {
    console.log('=== loadPOPProjectData ===');
    if (!this.popForm.IdSelect) return;
    this._apiservice
      .getClientsbyId(this.popForm.IdSelect, 1, 10)
      .subscribe((res: any) => {
        console.log('Projects API response:', res);
        this.popForm.ProjectData = res.data[0].projects;
        console.log('popForm.ProjectData after assignment:', this.popForm.ProjectData);
      });
  }

  popProjectSelect(event: any) {
    console.log('=== popProjectSelect ===', event);
    this.popForm.selectproId = event;
  }

  popStateChange(event: any) {
    console.log('=== popStateChange ===', event.target.value);
    this.popForm.selectedState = event.target.value;
    this.popForm.selectedDistrict = '';
    this.popForm.selectedBlock = '';
    this.popForm.selectedVillage = '';
    if (this.popForm.selectedState) {
      console.log('Fetching districts for state:', this.popForm.selectedState);
      this._apiservice.getParticularActiveDistrict(this.popForm.selectedState, true).subscribe((res: any) => {
        console.log('Districts API response:', res);
        this.popForm.districts = res.data;
        console.log('popForm.districts after assignment:', this.popForm.districts);
      });
    } else {
      this.popForm.districts = [];
    }
  }

  popDistrictChange(event: any) {
    console.log('=== popDistrictChange ===', event.target.value);
    this.popForm.selectedDistrict = event.target.value;
    this.popForm.selectedBlock = '';
    this.popForm.selectedVillage = '';
    if (this.popForm.selectedDistrict) {
      console.log('Fetching blocks for district:', this.popForm.selectedDistrict);
      this._apiservice.getParticularActiveBlock(this.popForm.selectedDistrict, true).subscribe((res: any) => {
        console.log('Blocks API response:', res);
        this.popForm.blocks = res.data;
        console.log('popForm.blocks after assignment:', this.popForm.blocks);
      });
    } else {
      this.popForm.blocks = [];
    }
  }

  popBlockChange(event: any) {
    console.log('=== popBlockChange ===', event.target.value);
    this.popForm.selectedBlock = event.target.value;
    this.popForm.selectedVillage = '';
    if (this.popForm.selectedBlock) {
      console.log('Fetching villages for block:', this.popForm.selectedBlock);
      this._apiservice.getAllVillagebyid(this.popForm.selectedBlock, true).subscribe((res: any) => {
        console.log('Villages API response:', res);
        this.popForm.villages = res.data;
        console.log('popForm.villages after assignment:', this.popForm.villages);
      });
    } else {
      this.popForm.villages = [];
    }
  }

  exportPOPReport(type: string) {
    const projectIds = this.popForm.selectproId?.map(
      (project: any) => project.projectId || project.id || project
    ) || [];

    const requestBody = {
      projectIds: projectIds,
      cultivationYear: String(this.popForm.cultivationYear || ""),
      seasonName: String(this.popForm.seasonName || ""),
      farmerNames: [],
      farmerMobiles: [],
      stateId: this.popForm.selectedState ? [this.popForm.selectedState] : [],
      districtId: this.popForm.selectedDistrict ? [this.popForm.selectedDistrict] : [],
      blockId: this.popForm.selectedBlock ? [this.popForm.selectedBlock] : [],
      villageId: this.popForm.selectedVillage ? [this.popForm.selectedVillage] : [],
      dcId: this.popForm.selectedCollector ? [this.popForm.selectedCollector] : [],
      start: this.popForm.startDate,
      end: this.popForm.endDate
    };

    console.log('=== Final POP Export Payload ===', requestBody);

    const clientId = this.popForm.IdSelect || this.clientId;

    this.ngbModal.dismissAll();

    const job = this.exportService.addJob({
      name: 'POP Report Export',
      status: 'preparing',
      message: 'Generating XLSX export...'
    });

    const abortController = new AbortController();

    this._apiservice.postFarmersReportsWithPOPs(requestBody, clientId, { signal: abortController.signal }).subscribe({
      next: (event: HttpEvent<Blob>) => {
        switch (event.type) {
          case HttpEventType.Sent:
            this.exportService.updateJob(job.id, {
              status: 'exporting',
              message: 'Downloading XLSX...'
            });
            break;

          case HttpEventType.DownloadProgress:
            const elapsedSeconds = (Date.now() - (job.startTime || Date.now())) / 1000;
            const downloadedBytes = event.loaded;
            const totalBytes = event.total || 0;

            let progress = 0;
            let estimatedTime = 'Estimating...';
            let downloadSpeed = 0;

            if (totalBytes > 0) {
              progress = Math.round((downloadedBytes / totalBytes) * 100);
              downloadSpeed = downloadedBytes / elapsedSeconds;
              const remainingBytes = totalBytes - downloadedBytes;
              const remainingSeconds = remainingBytes / downloadSpeed;

              if (remainingSeconds < 60) {
                estimatedTime = `About ${Math.ceil(remainingSeconds)}s remaining`;
              } else {
                const minutes = Math.ceil(remainingSeconds / 60);
                estimatedTime = `About ${minutes} minute${minutes > 1 ? 's' : ''} remaining`;
              }
            } else {
              progress = Math.min(95, Math.round(elapsedSeconds * 5));
              estimatedTime = 'Processing...';
            }

            this.exportService.updateJob(job.id, {
              progress,
              downloadedBytes,
              totalBytes,
              downloadSpeed,
              elapsedTime: elapsedSeconds,
              estimatedTime
            });
            break;

          case HttpEventType.Response:
            this.handlePOPExportResponse(event.body as Blob, type);
            this.exportService.updateJob(job.id, {
              status: 'success',
              message: 'XLSX downloaded successfully',
              progress: 100
            });
            break;
        }
      },
      error: (error) => {
        if (error.name === 'AbortError') {
          this.exportService.updateJob(job.id, {
            status: 'cancelled',
            message: 'Export cancelled'
          });
        } else {
          console.error('POP Report export failed:', error);
          this.exportService.updateJob(job.id, {
            status: 'failed',
            message: 'Something went wrong.'
          });
        }
      }
    });
  }

  handlePOPExportResponse(response: Blob, type: string) {
    let fileName = `POP_Report_${formatDate(new Date(), 'yyyy-MM-dd_HH-mm-ss', 'en-US')}`;
    let extension = '';
    let mimeType = '';

    if (type === 'xlsx') {
      extension = 'xlsx';
      mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    }

    const url = window.URL.createObjectURL(new Blob([response], { type: mimeType }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}
