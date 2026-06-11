import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
import Swal from 'sweetalert2';

const emailRegex = /^[a-zA-Z]+[a-zA-Z0-9._]+@[a-zA-Z]+\.[a-zA-Z.]{2,5}$/;
const phoneRegex = /^[0-9]{12}$/; // Fixed: Changed from 12 to 10 digits

@Component({
  selector: 'app-add-data-collector-transfer',
  templateUrl: './add-data-collector-transfer.component.html',
  styleUrls: ['./add-data-collector-transfer.component.scss'],
})
export class AddDataCollectorTransferComponent {
  public data: any;
  addDataForm: FormGroup;
  addFormSubmitted: boolean = false;
  loading = false;
  dataCollectors: any[] = [];
  farmers: any[] = [];
  AllFarmers: any[] = [];
  filteredFarmers: any[] = []; // For filtered farmers
  NewArrayFarmerData: any[] = []; // Added to store selected farmers with details
  
  showFilters: boolean = false;
  states: any[] = [];
  districts: any[] = [];
  blocks: any[] = [];
  villages: any[] = [];
  selectedStates: string[] = [];
  selectedDistricts: string[] = [];
  selectedBlocks: string[] = [];
  selectedVillages: string[] = [];
  selectedDataCollectorId: string = '';
  searchQuery: string = '';

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private router: Router,
    private session: SessionService
  ) {
    this.addDataForm = this._FormBuilder.group({
      dc_transfer_from_id: new FormControl('', [Validators.required]),
      dc_transfer_to_id: new FormControl('', [Validators.required]),
      dc_transfer_from_phone_number: new FormControl('', [
        Validators.required,
        Validators.pattern(phoneRegex),
      ]),
      dc_transfer_to_phone_number: new FormControl('', [
        Validators.required,
        Validators.pattern(phoneRegex),
      ]),
      dc_transfer_from_email: new FormControl('', [
        Validators.required,
        Validators.pattern(emailRegex),
      ]),
      dc_transfer_to_email: new FormControl('', [
        Validators.required,
        Validators.pattern(emailRegex),
      ]),
      farmers: new FormControl([], [Validators.required]), // Added farmers control
      status: new FormControl(true),
    });
  }

  ngOnInit(): void {
    this.loadDataCollectors();
    this.loadAllFarmers(); // Load all farmers initially
    this.loadStates(); // Load states for filter
    this.session.currentMessage.subscribe((message) => (this.data = message));
  }

  // Load states for filter
  loadStates(): void {
    this._apiservice.getAllStates().subscribe((res: any) => {
      this.states = res.data || [];
    });
  }

  // Load districts based on selected states
  loadDistricts(stateIds: string[]): void {
    if (stateIds.length > 0) {
      // Load districts for all selected states
      const districtPromises = stateIds.map(stateId => 
        this._apiservice.getParticularDistrict(stateId).toPromise()
      );
      
      Promise.all(districtPromises).then((responses: any[]) => {
        this.districts = [];
        responses.forEach(res => {
          if (res?.data) {
            this.districts = [...this.districts, ...res.data];
          }
        });
        // Remove duplicates based on id
        this.districts = this.districts.filter((district, index, self) => 
          index === self.findIndex(d => d.id === district.id)
        );
      });
    } else {
      this.districts = [];
      this.blocks = [];
      this.villages = [];
      this.selectedDistricts = [];
      this.selectedBlocks = [];
      this.selectedVillages = [];
    }
  }

  // Load blocks based on selected districts
  loadBlocks(districtIds: string[]): void {
    if (districtIds.length > 0) {
      const blockPromises = districtIds.map(districtId => 
        this._apiservice.getParticularBlock(districtId).toPromise()
      );
      
      Promise.all(blockPromises).then((responses: any[]) => {
        this.blocks = [];
        responses.forEach(res => {
          if (res?.data) {
            this.blocks = [...this.blocks, ...res.data];
          }
        });
        // Remove duplicates based on id
        this.blocks = this.blocks.filter((block, index, self) => 
          index === self.findIndex(b => b.id === block.id)
        );
      });
    } else {
      this.blocks = [];
      this.villages = [];
      this.selectedBlocks = [];
      this.selectedVillages = [];
    }
  }

  // Load villages based on selected blocks
  loadVillages(blockIds: string[]): void {
    if (blockIds.length > 0) {
      const villagePromises = blockIds.map(blockId => 
        this._apiservice.getAllVillagebyid(blockId, true).toPromise()
      );
      
      Promise.all(villagePromises).then((responses: any[]) => {
        this.villages = [];
        responses.forEach(res => {
          if (res?.data) {
            this.villages = [...this.villages, ...res.data];
          }
        });
        // Remove duplicates based on id
        this.villages = this.villages.filter((village, index, self) => 
          index === self.findIndex(v => v.id === village.id)
        );
      });
    } else {
      this.villages = [];
      this.selectedVillages = [];
    }
  }

  // Toggle filter visibility
  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  // Handle filter changes for multiple selection
  onStateChange(stateId: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    if (isChecked) {
      this.selectedStates.push(stateId);
    } else {
      this.selectedStates = this.selectedStates.filter(id => id !== stateId);
    }
    this.loadDistricts(this.selectedStates);
    this.applyFilters();
  }

  onDistrictChange(districtId: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    if (isChecked) {
      this.selectedDistricts.push(districtId);
    } else {
      this.selectedDistricts = this.selectedDistricts.filter(id => id !== districtId);
    }
    this.loadBlocks(this.selectedDistricts);
    this.applyFilters();
  }

  onBlockChange(blockId: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    if (isChecked) {
      this.selectedBlocks.push(blockId);
    } else {
      this.selectedBlocks = this.selectedBlocks.filter(id => id !== blockId);
    }
    this.loadVillages(this.selectedBlocks);
    this.applyFilters();
  }

  onVillageChange(villageId: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    if (isChecked) {
      this.selectedVillages.push(villageId);
    } else {
      this.selectedVillages = this.selectedVillages.filter(id => id !== villageId);
    }
    this.applyFilters();
  }

  // Check if item is selected
  isStateSelected(stateId: string): boolean {
    return this.selectedStates.includes(stateId);
  }

  isDistrictSelected(districtId: string): boolean {
    return this.selectedDistricts.includes(districtId);
  }

  isBlockSelected(blockId: string): boolean {
    return this.selectedBlocks.includes(blockId);
  }

  isVillageSelected(villageId: string): boolean {
    return this.selectedVillages.includes(villageId);
  }

  // Apply filters to farmers list
  applyFilters(): void {
    if (!this.selectedDataCollectorId) {
      this.filteredFarmers = [];
      return;
    }

    let filtered = [...this.farmers];

    if (this.selectedStates.length > 0) {
      filtered = filtered.filter(farmer => 
        this.selectedStates.includes(farmer.stateId?.toString())
      );
    }

    if (this.selectedDistricts.length > 0) {
      filtered = filtered.filter(farmer => 
        this.selectedDistricts.includes(farmer.districtId?.toString())
      );
    }

    if (this.selectedBlocks.length > 0) {
      filtered = filtered.filter(farmer => 
        this.selectedBlocks.includes(farmer.blockId?.toString())
      );
    }

    if (this.selectedVillages.length > 0) {
      filtered = filtered.filter(farmer => 
        this.selectedVillages.includes(farmer.villageId?.toString())
      );
    }

    if (this.searchQuery && this.searchQuery.trim() !== '') {
      const q = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(farmer => {
        const name = (farmer.farmerName || farmer.name || '').toLowerCase();
        const phone = (farmer.farmerMobile || farmer.phone || '').toLowerCase();
        const village = (farmer.villageName || farmer.village || '').toLowerCase();
        return name.includes(q) || phone.includes(q) || village.includes(q);
      });
    }

    this.filteredFarmers = filtered;
  }

  onSearchQueryChange(query: string): void {
    this.searchQuery = query;
    this.applyFilters();
  }

  // Clear all filters
  clearFilters(): void {
    this.selectedStates = [];
    this.selectedDistricts = [];
    this.selectedBlocks = [];
    this.selectedVillages = [];
    this.districts = [];
    this.blocks = [];
    this.villages = [];
    this.searchQuery = '';
    this.filteredFarmers = [...this.farmers];
  }

  // Load Data Collectors for dropdown
  loadDataCollectors(): void {
    this._apiservice.getActiveDataCollector(true).subscribe((res: any) => {
      this.dataCollectors = res.data;
    });
  }

  // Load Farmers for dropdown based on DC ID
  loadFarmers(dcId: any): void {
    this._apiservice.getAllFarmerDcId(dcId).subscribe((res: any) => {
      const loadedFarmers = res.data || [];
      this.farmers = loadedFarmers;
      this.filteredFarmers = loadedFarmers;
      this.selectedDataCollectorId = dcId;

      // Load plots count dynamically for each farmer
      loadedFarmers.forEach((farmer: any) => {
        farmer.plotsCount = 0;
        this._apiservice.getPlotsByFarmerId(farmer.id).subscribe((plotRes: any) => {
          if (plotRes?.status && plotRes.data) {
            farmer.plotsCount = plotRes.data.length;
          }
        });
      });

      // Reset farmer selection when source DC changes
      this.addDataForm.get('farmers')?.setValue([]);
      this.NewArrayFarmerData = [];
      // Clear filters when DC changes
      this.clearFilters();
    });
  }

  // Load all farmers
  loadAllFarmers(): void {
    this._apiservice.getAllFarmer().subscribe((res: any) => {
      this.AllFarmers = res.data || [];
    });
  }

  // Handle farmer selection (similar to client component project selection)
  onItemSelect(item: any): void {
    let NewFarmerArray: any[] = [];
    this.NewArrayFarmerData = [];
    
    for (let index = 0; index < item.length; index++) {
      const element = item[index];
      let obj: any = {};
      obj.farmerId = element.id;
      obj.name = element.name || element.farmerName;
      obj.phone = element.phone;
      obj.email = element.email;
      this.NewArrayFarmerData.push(obj);
      NewFarmerArray.push(element.id);
    }
    this.addDataForm.get('farmers')?.setValue(NewFarmerArray);
  }

  // Select all farmers
  onSelectAll(): void {
    this.onItemSelect(this.filteredFarmers); // Use filtered farmers
  }

  // Unselect all farmers
  unselectAll(): void {
    this.addDataForm.get('farmers')?.setValue([]);
    this.NewArrayFarmerData = [];
  }

  // Form Data Function
  get formData() {
    return this.addDataForm.controls;
  }

  // Validate Form Function
  validateForm(): void {
    for (let i in this.addDataForm.controls) {
      this.addDataForm.controls[i].markAsTouched();
    }
  }

  // Only number accept function
  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  // Handle dropdown change events
  onSourceDataCollectorChange(event: any): void {
    const selectedValue = event.target.value;
    if (selectedValue) {
      const [id, name] = selectedValue.split(',');
      const selectedCollector = this.dataCollectors.find((dc) => dc.id == id);
      if (selectedCollector) {
        this.addDataForm.patchValue({
          dc_transfer_from_phone_number: selectedCollector.phone || '',
          dc_transfer_from_email: selectedCollector.email || '',
        });
        this.loadFarmers(selectedCollector.id);
      }
    }
  }

  onTargetDataCollectorChange(event: any): void {
    const selectedValue = event.target.value;
    if (selectedValue) {
      const [id, name] = selectedValue.split(',');
      const selectedCollector = this.dataCollectors.find((dc) => dc.id == id);
      if (selectedCollector) {
        this.addDataForm.patchValue({
          dc_transfer_to_phone_number: selectedCollector.phone || '',
          dc_transfer_to_email: selectedCollector.email || '',
        });
      }
    }
  }

  // Model Close Function
  modalclose(): void {
    this.modalService.close();
  }

  checkBeforeAdd(): void {
    console.log('Form value:', this.addDataForm.value);
    console.log('Form valid:', this.addDataForm.valid);
    console.log('Form errors:', this.addDataForm.errors);
    Object.keys(this.addDataForm.controls).forEach(key => {
      console.log(`${key} valid:`, this.addDataForm.get(key)?.valid, '- Errors:', this.addDataForm.get(key)?.errors, '- Value:', this.addDataForm.get(key)?.value);
    });

    if (this.addDataForm.valid) {
      const formValue = this.addDataForm.value;
      
      // Check if source and target are the same
      if (formValue.dc_transfer_from_id === formValue.dc_transfer_to_id) {
        this.toastrService.error(
          'Source and Target Data Collector cannot be the same',
          'Validation Error'
        );
        return;
      }

      // Check if farmers are selected
      if (!formValue.farmers || formValue.farmers.length === 0) {
        this.toastrService.error(
          'Please select at least one farmer to transfer',
          'Validation Error'
        );
        return;
      }

      const sourceCollector = this.dataCollectors.find(
        (dc) => dc.id == formValue.dc_transfer_from_id.split(',')[0]
      );
      const targetCollector = this.dataCollectors.find(
        (dc) => dc.id == formValue.dc_transfer_to_id.split(',')[0]
      );

      Swal.fire({
        title: 'Confirm Data Collector Transfer',
        html: `
        <div class="text-left">
          <p><strong>⚠️ This process is irreversible!</strong></p>
          <p>Please verify the transfer details:</p>
          <br>
          <p><strong>From:</strong> ${sourceCollector?.fullName || 'Unknown'}</p>
          <p><strong>To:</strong> ${targetCollector?.fullName || 'Unknown'}</p>
          <p><strong>Farmers to Transfer:</strong> ${this.NewArrayFarmerData.length} farmer(s)</p>
          <br>
          <p>All selected farmers will be transferred to the target data collector.</p>
          <p><strong>Are you sure you want to proceed?</strong></p>
        </div>
      `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, Transfer!',
        cancelButtonText: 'Cancel',
        reverseButtons: true,
      }).then((result) => {
        if (result.isConfirmed) {
          this.onSubmit();
        }
      });
    } else {
      this.validateForm();
      this.toastrService.error(
        'Please fill all required fields correctly',
        'Validation Error'
      );
    }
  }

  // OnSubmit Transfer API Function
  onSubmit(): void {
    if (this.addDataForm.valid) {
      this.addFormSubmitted = true;
      this.loading = true;

      const formValue = this.addDataForm.value;

      // Extract IDs from the selected values
      const sourceId = formValue.dc_transfer_from_id.split(',')[0];
      const targetId = formValue.dc_transfer_to_id.split(',')[0];
      const sourceName = formValue.dc_transfer_from_id.split(',')[1];
      const targetName = formValue.dc_transfer_to_id.split(',')[1];

      const transferData = {
        dc_transfer_from_id: sourceId,
        dc_transfer_to_id: targetId,
        dc_transfer_from_name: sourceName,
        dc_transfer_to_name: targetName,
        dc_transfer_from_phone_number: formValue.dc_transfer_from_phone_number,
        dc_transfer_to_phone_number: formValue.dc_transfer_to_phone_number,
        dc_transfer_from_email: formValue.dc_transfer_from_email,
        dc_transfer_to_email: formValue.dc_transfer_to_email,
        farmers: this.NewArrayFarmerData, // Send detailed farmer data
        status: formValue.status,
      };

      this._apiservice.transferDataCollector(transferData).subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res?.status === true) {
            this.modalService.close(res);
            this.addFormSubmitted = false;
            this.addDataForm.reset();
            this.toastrService.success(
              res.msg || 'Transfer completed successfully',
              'Success'
            );
          } else {
            this.toastrService.error(res.msg || 'Transfer failed', 'Error');
          }
        },
        error: (error) => {
          this.loading = false;
          this.addFormSubmitted = false;
          this.toastrService.error(
            error.error?.error || 'An error occurred',
            'Error'
          );
        },
      });
    } else {
      this.validateForm();
    }
  }
}