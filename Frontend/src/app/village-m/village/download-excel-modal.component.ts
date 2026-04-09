import {
  Component,
  EventEmitter,
  Inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-download-excel-modal',
  templateUrl: './download-excel-modal.component.html',
  styleUrls: ['./download-excel-modal.component.scss'],
})
export class DownloadExcelModalComponent implements OnInit {
  states: any[] = [];
  districts: any[] = [];
  blocks: any[] = [];

  selectedStates: any[] = [];
  selectedDistricts: any[] = [];
  selectedBlocks: any[] = [];

  loading = false;

  constructor(
    public activeModal: NgbActiveModal,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.fetchStates();
  }

  fetchStates() {
    this.apiService.getAllStates().subscribe((res: any) => {
      this.states = res.data;
    });
  }

  onStateChange() {
    this.apiService
      .getParticularDistrict(this.selectedStates)
      .subscribe((res: any) => {
        this.districts = res.data;
      });
  }

  onDistrictChange() {
    this.apiService
      .getParticularBlock(this.selectedDistricts)
      .subscribe((res: any) => {
        this.blocks = res.data;
      });
  }

  downloadExcel() {
    this.loading = true;
    this.apiService
      .downloadVillageExcel({
        stateIds: this.selectedStates,
        districtIds: this.selectedDistricts,
        blockIds: this.selectedBlocks,
      })
      .subscribe(
        (res: any) => {
          const blob = new Blob([res], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'villages.xlsx';
          a.click();
          window.URL.revokeObjectURL(url);
          this.loading = false;
          this.activeModal.close();
        },
        () => {
          this.loading = false;
        }
      );
  }

  cancel() {
    this.activeModal.dismiss();
  }
  modalclose() {
    this.activeModal.dismiss();
  }
  get selectedStatesLabel(): string {
    return this.selectedStates.length
      ? this.states
          .filter((s) => this.selectedStates.includes(s.id))
          .map((s) => s.name)
          .join(', ')
      : 'Select State(s)';
  }

  get selectedDistrictsLabel(): string {
    return this.selectedDistricts.length
      ? this.districts
          .filter((d) => this.selectedDistricts.includes(d.id))
          .map((d) => d.name)
          .join(', ')
      : 'Select District(s)';
  }

  get selectedBlocksLabel(): string {
    return this.selectedBlocks.length
      ? this.blocks
          .filter((b) => this.selectedBlocks.includes(b.id))
          .map((b) => b.name)
          .join(', ')
      : 'Select Block(s)';
  }
}
