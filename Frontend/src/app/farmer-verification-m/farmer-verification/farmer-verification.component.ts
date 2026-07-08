import {
  Component,
  ElementRef,
  ViewChild,
  OnInit,
  AfterViewInit
} from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

type VerificationStep = 'upload' | 'mapping' | 'verification' | 'download';

interface FarmerResult {
  rowNumber: number;
  excelFarmerName: string;
  status: 'MATCHED' | 'NOT MATCHED';
  farmerCode?: string;
  similarityScore?: number;
}

interface VerificationStats {
  total: number;
  matched: number;
  unmatched: number;
  duplicate: number;
  invalid: number;
}

@Component({
  selector: 'app-farmer-verification',
  templateUrl: './farmer-verification.component.html',
  styleUrls: ['./farmer-verification.component.scss']
})
export class FarmerVerificationComponent implements OnInit, AfterViewInit {

  @ViewChild('fileInput')
  fileInput!: ElementRef<HTMLInputElement>;

  selectedFile: File | null = null;
  uploading = false;

  currentStep: VerificationStep = 'upload';
  isLoading = false;
  uploadProgress = 0;

  uploadedFile: File | null = null;
  excelHeaders: string[] = [];

  mappingForm: FormGroup;
  requiredFields = [
    { key: 'farmerNameColumn', label: 'Farmer Name', required: true },
    { key: 'farmerMobileColumn', label: 'Mobile Number', required: true }
  ];

  verificationResults: FarmerResult[] = [];
  verificationStats: VerificationStats = { total: 0, matched: 0, unmatched: 0, duplicate: 0, invalid: 0 };
  verifiedExcelBlob: Blob | null = null;

  farmer_verification_current_page: number = 1;
  farmer_verification_page_size: number = 25;
  farmer_verification_page_size_options: number[] = [25, 50, 100];
  farmer_verification_search_query: string = '';
  farmer_verification_status_filter: string = 'All';
  farmer_verification_paginated_results: FarmerResult[] = [];
  farmer_verification_filtered_results: FarmerResult[] = [];
  Math = Math;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private toastr: ToastrService
  ) {
    this.mappingForm = this.fb.group({});
    console.log('Farmer Verification Initialized');
  }

  ngOnInit(): void {
    this.requiredFields.forEach(field => {
      const validators = field.required ? [Validators.required] : [];
      this.mappingForm.addControl(field.key, this.fb.control('', validators));
    });
    const cached = localStorage.getItem('farmer_verification_page_size');
    this.farmer_verification_page_size = cached ? parseInt(cached, 10) : 25;
  }

  ngAfterViewInit(): void {
    console.log('View Initialized');
    console.log('File Input =>', this.fileInput);
  }

  //-----------------------------------
  // OPEN FILE PICKER - STABLE VERSION
  //-----------------------------------
  openFilePicker(): void {
    console.log('===================');
    console.log('OPEN FILE PICKER');
    console.log('===================');
    console.log('fileInput =>', this.fileInput);

    if (!this.fileInput) {
      console.error('FILE INPUT NOT FOUND');
      return;
    }

    const input = this.fileInput.nativeElement;
    console.log('nativeElement =>', input);
    input.value = '';
    input.click();
    console.log('FILE PICKER TRIGGERED');
  }

  //-----------------------------------
  // DRAG & DROP HANDLER
  //-----------------------------------
  handleDrop(event: DragEvent): void {
    console.log('======================');
    console.log('FILE DROPPED');
    console.log('======================');
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.onFileSelected({ target: { files: event.dataTransfer.files } });
    }
  }

  //-----------------------------------
  // FILE SELECT HANDLER
  //-----------------------------------
  onFileSelected(event: any): void {
    console.log('======================');
    console.log('FILE SELECT EVENT');
    console.log('======================');
    const file = event.target.files?.[0];
    console.log('SELECTED FILE =>', file);

    if (!file) {
      console.error('NO FILE CHOSEN');
      return;
    }

    // VALIDATE FILE TYPE
    const allowedExtensions = ['.xlsx', '.xls'];
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      this.toastr.error('Please upload valid Excel file (.xlsx or .xls)');
      return;
    }

    // VALIDATE FILE SIZE
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      this.toastr.error('File size exceeds 10MB');
      return;
    }

    this.uploadedFile = file;
    console.log('FILE VALIDATION SUCCESS');
    this.readExcelHeaders(file);
  }

  //-----------------------------------
  // READ EXCEL HEADERS
  //-----------------------------------
  readExcelHeaders(file: File): void {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

        if (jsonData.length > 0 && Array.isArray(jsonData[0])) {
          this.excelHeaders = jsonData[0].filter(header => header && header.toString().trim() !== '');
          console.log('Excel headers:', this.excelHeaders);
          this.currentStep = 'mapping';
        } else {
          this.toastr.error('Could not find headers in the Excel file');
        }
      } catch (error) {
        console.error('Error reading Excel file:', error);
        this.toastr.error('Error reading Excel file. Please check if it is not corrupted.');
      }
    };
    reader.readAsArrayBuffer(file);
  }

  //-----------------------------------
  // NAVIGATION HELPERS
  //-----------------------------------
  goToUpload(): void {
    this.currentStep = 'upload';
    this.uploadedFile = null;
    this.excelHeaders = [];
    this.mappingForm.reset();
    this.verificationResults = [];
    this.verificationStats = { total: 0, matched: 0, unmatched: 0, duplicate: 0, invalid: 0 };
  }

  //-----------------------------------
  // SUBMIT MAPPING
  //-----------------------------------
  submitMapping(): void {
    if (this.mappingForm.invalid) {
      this.toastr.error('Please map all required fields');
      return;
    }
    this.verifyFarmers();
  }

  //-----------------------------------
  // API CALL TO VERIFY FARMERS
  //-----------------------------------
  verifyFarmers(): void {
    if (!this.uploadedFile) {
      return;
    }

    this.isLoading = true;
    this.currentStep = 'verification';

    const columnMapping = this.mappingForm.value;
    console.log('Column mapping:', columnMapping);

    this.apiService.verifyFarmersExcel(this.uploadedFile, columnMapping, 'json').subscribe({
      next: (response: any) => {
        console.log('API Response:', response);
        this.processVerificationResponse(response);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Upload Error:', error);
        let errorMessage = 'Error verifying farmers. Please try again.';
        if (error.status === 400) {
          errorMessage = error.error?.msg || 'Bad request. Please check your file and mapping.';
        } else if (error.status === 401) {
          errorMessage = 'Unauthorized. Please log in again.';
        } else if (error.status === 403) {
          errorMessage = 'Forbidden. You do not have permission to perform this action.';
        } else if (error.status === 500) {
          errorMessage = 'Internal server error. Please try again later.';
        }
        this.toastr.error(errorMessage);
        this.isLoading = false;
        this.currentStep = 'mapping';
      }
    });
  }

  //-----------------------------------
  // PROCESS VERIFICATION RESPONSE
  //-----------------------------------
  processVerificationResponse(response: any): void {
    if (response.status && response.data) {
      this.verificationResults = response.data || [];
      console.log('Verification results:', this.verificationResults);
      this.verificationStats = {
        total: this.verificationResults.length,
        matched: this.verificationResults.filter(r => r.status === 'MATCHED').length,
        unmatched: this.verificationResults.filter(r => r.status === 'NOT MATCHED').length,
        duplicate: 0,
        invalid: 0
      };
      console.log('Verification stats:', this.verificationStats);
      this.farmer_verification_current_page = 1;
      this.farmer_verification_search_query = '';
      this.farmer_verification_status_filter = 'All';
      this.farmer_verification_apply_filters();
      this.currentStep = 'download';
    } else {
      this.toastr.error('Invalid response from server');
    }
  }

  //-----------------------------------
  // FILTER AND SEARCH
  //-----------------------------------
  farmer_verification_apply_filters(): void {
    this.farmer_verification_filtered_results = this.verificationResults.filter(result => {
      const matchesStatus = this.farmer_verification_status_filter === 'All' || result.status === this.farmer_verification_status_filter;
      const matchesSearch = !this.farmer_verification_search_query || 
        (result.excelFarmerName?.toLowerCase().includes(this.farmer_verification_search_query.toLowerCase())) ||
        (result.farmerCode?.toLowerCase().includes(this.farmer_verification_search_query.toLowerCase())) ||
        (result.status?.toLowerCase().includes(this.farmer_verification_search_query.toLowerCase()));
      return matchesStatus && matchesSearch;
    });
    this.farmer_verification_update_pagination();
  }

  //-----------------------------------
  // PAGINATION UPDATE
  //-----------------------------------
  farmer_verification_update_pagination(): void {
    const start = (this.farmer_verification_current_page - 1) * this.farmer_verification_page_size;
    const end = start + this.farmer_verification_page_size;
    this.farmer_verification_paginated_results = this.farmer_verification_filtered_results.slice(start, end);
  }

  //-----------------------------------
  // PAGE CHANGE HANDLERS
  //-----------------------------------
  handlePageChange(page: number): void {
    this.farmer_verification_current_page = page;
    this.farmer_verification_update_pagination();
  }

  handlePageSizeChange(size: number): void {
    this.farmer_verification_page_size = size;
    this.farmer_verification_current_page = 1;
    localStorage.setItem('farmer_verification_page_size', String(size));
    this.farmer_verification_update_pagination();
  }

  farmer_verification_get_total_pages(): number {
    return Math.ceil(this.farmer_verification_filtered_results.length / this.farmer_verification_page_size);
  }

  farmer_verification_get_page_numbers(): number[] {
    const totalPages = this.farmer_verification_get_total_pages();
    const pages: number[] = [];
    const currentPage = this.farmer_verification_current_page;
    
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
      } else if (currentPage >= totalPages - 2) {
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        for (let i = currentPage - 2; i <= currentPage + 2; i++) {
          pages.push(i);
        }
      }
    }
    return pages;
  }

  //-----------------------------------
  // TRACK BY FUNCTION
  //-----------------------------------
  farmer_verification_track_by(index: number, item: any): number {
    return item.rowNumber;
  }

  //-----------------------------------
  // DOWNLOAD FUNCTIONS
  //-----------------------------------
  downloadVerifiedExcel(): void {
    if (!this.uploadedFile) {
      return;
    }
    this.isLoading = true;
    const columnMapping = this.mappingForm.value;
    this.apiService.verifyFarmersExcel(this.uploadedFile, columnMapping, 'excel').subscribe({
      next: (event: any) => {
        if (event.type === 4) {
          const blob = new Blob([event.body], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          });
          saveAs(blob, `Verified_Farmers_${new Date().toISOString().split('T')[0]}.xlsx`);
          this.isLoading = false;
          this.toastr.success('Verified Excel downloaded successfully!');
        }
      },
      error: (error) => {
        console.error('Download error:', error);
        this.toastr.error('Error downloading verified Excel');
        this.isLoading = false;
      }
    });
  }

  downloadUnmatched(): void {
    const unmatched = this.verificationResults.filter(r => r.status === 'NOT MATCHED');
    this.downloadResultsAsExcel(unmatched, 'Unmatched_Farmers');
  }

  downloadCompleteReport(): void {
    this.downloadResultsAsExcel(this.verificationResults, 'Farmer_Verification_Report');
  }

  downloadResultsAsExcel(data: FarmerResult[], filename: string): void {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Results');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
    this.toastr.success(`${filename} downloaded successfully!`);
  }

  //-----------------------------------
  // STATUS HELPERS
  //-----------------------------------
  getStatusClass(status: string): string {
    switch (status) {
      case 'MATCHED':
        return 'badge-success';
      case 'NOT MATCHED':
        return 'badge-danger';
      default:
        return 'badge-warning';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'MATCHED':
        return 'Matched';
      case 'NOT MATCHED':
        return 'Unmatched';
      default:
        return status;
    }
  }
}
