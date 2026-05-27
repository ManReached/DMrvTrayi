import { Component, ViewChild, OnDestroy, OnInit } from '@angular/core';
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

const phonepanRegex = /^(\d{10}|\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3}))$/;

@Component({
  selector: 'app-add-verification-officer',
  templateUrl: './add-verification-officer.component.html',
  styleUrls: ['./add-verification-officer.component.scss'],
})
export class AddVerificationOfficerComponent implements OnInit, OnDestroy {
  @ViewChild('myFileInput') myFileInput: any;
  public data: any;
  addDataForm: FormGroup;
  addFormSubmitted: boolean;
  StateData: any;
  DistrictData: any;
  BlockData: any;
  VillageData: any;
  StateSelectId: any;
  StateSelectName: any;
  DistrictSelectId: any;
  DistrictSelectName: any;
  RoleSelectId: any;
  RoleSelectName: any;
  SeparateRoles: any;
  editDataCondition: any;
  url: any;
  imageOriginalName: any;
  imageblobName: any;
  imageDataUrl: any;
  Fname: any;
  editimageName: any;
  selectedFile: any;
  
  // New profile image variables
  previewUrl: string = '';
  defaultAvatar: string = 'assets/img/default-avatar.png';
  selectedFileName: string = '';
  showImagePreview: boolean = false;
  SelectedBlocks: any[] = [];
  BlockSelectId: any;
  BlockSelectName: any;
  SelectedVillages: any[] = [];
  VillageSelectId: any;
  VillageSelectName: any;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private router: Router,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addDataForm = this._FormBuilder.group({
      fullName: new FormControl('', [
        Validators.required,
        Validators.pattern("^[a-zA-Z -']+"),
      ]),
      email: new FormControl('', [
        Validators.required,
        Validators.pattern(
          /^[a-zA-Z]+[a-zA-Z0-9._]+@[a-zA-Z]+\.[a-zA-Z.]{2,5}$/
        ),
      ]),
      phone: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(phonepanRegex),
        ])
      ),
      password: new FormControl('', [Validators.required]),
      stateId: new FormControl('', [Validators.required]),
      stateName: new FormControl(''),
      districtId: new FormControl('', [Validators.required]),
      districtName: new FormControl(''),
      blockId: new FormControl('', [Validators.required]),
      blockName: new FormControl(''),
      villageId: new FormControl(''),
      villageName: new FormControl(''),
      status: new FormControl(true),
    });
  }

  ngOnInit(): void {
    this.loadState();
    this.loadSeparateRoles();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.editimageName = this.data.photo?.blobName;
      if (this.data.photo?.url) {
        this.previewUrl = this.data.photo.url;
        this.selectedFileName = this.data.photo.originalName || this.data.photo.blobName || 'Existing profile picture';
      }
      this.loadAllDistrict(this.data.stateId);
      this.loadAllBlock(this.data.districtId);

      this.addDataForm.get('fullName')?.patchValue(this.data?.fullName);
      this.addDataForm.get('email')?.patchValue(this.data?.email);
      this.addDataForm.get('phone')?.patchValue(this.data?.phone?.slice(2, 12) || this.data?.phone);
      
      // Make password optional for edit
      this.addDataForm.get('password')?.clearValidators();
      this.addDataForm.get('password')?.updateValueAndValidity();
      
      this.addDataForm.get('stateId')?.patchValue(this.data.stateId + ',' + this.data.stateName);
      this.addDataForm.get('stateName')?.patchValue(this.data.stateName);
      this.addDataForm.get('districtId')?.patchValue(this.data.districtId + ',' + this.data.districtName);
      this.addDataForm.get('districtName')?.patchValue(this.data.districtName);
      this.addDataForm.get('status')?.patchValue(this.data?.status);

      // Pre-fill blocks
      if (Array.isArray(this.data.blocks) && this.data.blocks.length) {
        const blockIds = this.data.blocks.map((b: any) => b.blockId);
        const blockNames = this.data.blocks.map((b: any) => b.blockName);
        this.addDataForm.get('blockId')?.patchValue(blockIds);
        this.addDataForm.get('blockName')?.patchValue(blockNames.join(', '));
        this.SelectedBlocks = this.data.blocks.map((b: any) => ({
          blockId: b.blockId,
          blockName: b.blockName,
        }));
        this.BlockSelectId = blockIds.join(',');
        this.BlockSelectName = blockNames.join(', ');
      }

      // Pre-fill villages
      if (Array.isArray(this.data.villages) && this.data.villages.length) {
        const villageIds = this.data.villages.map((v: any) => v.villageId);
        const villageNames = this.data.villages.map((v: any) => v.villageName);
        this.addDataForm.get('villageId')?.patchValue(villageIds);
        this.addDataForm.get('villageName')?.patchValue(villageNames.join(', '));
        this.SelectedVillages = this.data.villages.map((v: any) => ({
          villageId: v.villageId,
          villageName: v.villageName,
        }));
        this.VillageSelectId = villageIds.join(',');
        this.VillageSelectName = villageNames.join(', ');
      }
    }
  }

  get formData() {
    return this.addDataForm.controls;
  }

  validateForm() {
    for (let i in this.addDataForm.controls)
      this.addDataForm.controls[i].markAsTouched();
  }

  loadSeparateRoles() {
    this._apiservice.particularRoles('VerificationOfficer').subscribe((res: any) => {
      this.SeparateRoles = res.data;
      this.RoleSelectId = res.data[0]?.id;
      this.RoleSelectName = res.data[0]?.name;
    });
  }

  loadState() {
    this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
      this.StateData = res.data;
    });
  }

  loadAllDistrict(stateId: any) {
    this._apiservice.getParticularActiveDistrict(stateId, true).subscribe((res: any) => {
      this.DistrictData = res.data;
    });
  }

  loadAllBlock(districtId: any) {
    this._apiservice.getParticularActiveBlock(districtId, true).subscribe((res: any) => {
      this.BlockData = res.data;
    });
  }

  loadAllVillage(blockId: any) {
    this._apiservice.getAllVillagebyid(blockId, true).subscribe((res: any) => {
      this.VillageData = res.data;
    });
  }

  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  modalclose() {
    this.modalService.close();
  }

  onFileSelected(event: any) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.toastrService.error('Please select a valid image file', 'Error');
      return;
    }

    this.selectedFile = file;
    this.selectedFileName = file.name;

    if (this.previewUrl && this.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(this.previewUrl);
    }

    this.previewUrl = URL.createObjectURL(file);

    // Upload immediately in background to get URL for form submission
    const formData = new FormData();
    formData.append('image', file);
    this._apiservice.addImages(formData).subscribe((res: any) => {
      this.imageOriginalName = res.data.originalName;
      this.imageblobName = res.data.blobName;
      this.imageDataUrl = res.data.url;
    });
  }

  openImagePreview() {
    if (this.previewUrl) {
      this.showImagePreview = true;
    }
  }

  closeImagePreview() {
    this.showImagePreview = false;
  }

  removeProfileImage() {
    if (this.previewUrl && this.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(this.previewUrl);
    }
    this.previewUrl = '';
    this.selectedFile = null;
    this.selectedFileName = '';
    this.imageOriginalName = null;
    this.imageblobName = null;
    this.imageDataUrl = null;
    if (this.myFileInput && this.myFileInput.nativeElement) {
      this.myFileInput.nativeElement.value = '';
    }
  }

  ngOnDestroy(): void {
    if (this.previewUrl && this.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(this.previewUrl);
    }
  }

  changevent(event: any) {
    this.editDataCondition = event.target.value;
    this.StateSelectId = event.target.value.split(',')[0];
    this.StateSelectName = event.target.value.split(',')[1];
    this.DistrictData = [];
    this.BlockData = [];
    this.VillageData = [];
    this.SelectedBlocks = [];
    this.SelectedVillages = [];
    this.loadAllDistrict(this.StateSelectId);
  }

  changDistrictevent(event: any) {
    this.DistrictSelectId = event.target.value.split(',')[0];
    this.DistrictSelectName = event.target.value.split(',')[1];
    this.BlockData = [];
    this.VillageData = [];
    this.SelectedBlocks = [];
    this.SelectedVillages = [];
    if (this.DistrictSelectId) {
      this.loadAllBlock(this.DistrictSelectId);
    }
  }

  changBlockevent(selectedBlocks: any) {
    this.SelectedBlocks = [];
    this.BlockSelectId = '';
    this.BlockSelectName = '';
    this.VillageData = [];
    this.SelectedVillages = [];
    if (!selectedBlocks || selectedBlocks.length === 0) {
      this.addDataForm.get('blockId')?.setValue([]);
      return;
    }
    const blockIds: any[] = [];
    const blockNames: any[] = [];
    for (let index = 0; index < selectedBlocks.length; index++) {
      const element = selectedBlocks[index];
      blockIds.push(element.id);
      blockNames.push(element.name);
      this.SelectedBlocks.push({ blockId: element.id, blockName: element.name });
    }
    this.BlockSelectId = blockIds.join(',');
    this.BlockSelectName = blockNames.join(', ');
    this.addDataForm.get('blockId')?.setValue(blockIds);
    // Load villages for first selected block
    if (blockIds.length > 0) {
      this.loadAllVillage(blockIds[0]);
    }
  }

  onSelectAllBlocks() {
    if (this.BlockData && this.BlockData.length) {
      this.changBlockevent(this.BlockData);
    }
  }

  unselectAllBlocks() {
    this.SelectedBlocks = [];
    this.BlockSelectId = '';
    this.BlockSelectName = '';
    this.addDataForm.get('blockId')?.setValue([]);
  }

  changVillageevent(selectedVillages: any) {
    this.SelectedVillages = [];
    this.VillageSelectId = '';
    this.VillageSelectName = '';
    if (!selectedVillages || selectedVillages.length === 0) {
      this.addDataForm.get('villageId')?.setValue([]);
      return;
    }
    const villageIds: any[] = [];
    const villageNames: any[] = [];
    for (let index = 0; index < selectedVillages.length; index++) {
      const element = selectedVillages[index];
      villageIds.push(element.id);
      villageNames.push(element.name);
      this.SelectedVillages.push({ villageId: element.id, villageName: element.name });
    }
    this.VillageSelectId = villageIds.join(',');
    this.VillageSelectName = villageNames.join(', ');
    this.addDataForm.get('villageId')?.setValue(villageIds);
  }

  onSelectAllVillages() {
    if (this.VillageData && this.VillageData.length) {
      this.changVillageevent(this.VillageData);
    }
  }

  unselectAllVillages() {
    this.SelectedVillages = [];
    this.VillageSelectId = '';
    this.VillageSelectName = '';
    this.addDataForm.get('villageId')?.setValue([]);
  }

  onSubmit(user: any): void {
    if (this.addDataForm.valid) {
      const formVal = this.addDataForm.value;
      const obj: any = {
        fullName: formVal.fullName,
        email: formVal.email,
        phone: formVal.phone,
        password: formVal.password,
        roleId: this.RoleSelectId || this.data?.roleId,
        roleName: 'VerificationOfficer',
        stateId: this.StateSelectId || this.data?.stateId,
        stateName: this.StateSelectName || this.data?.stateName,
        districtId: this.DistrictSelectId || this.data?.districtId,
        districtName: this.DistrictSelectName || this.data?.districtName,
        blocks: this.SelectedBlocks.length ? this.SelectedBlocks : (this.data?.blocks || []),
        villages: this.SelectedVillages.length ? this.SelectedVillages : (this.data?.villages || []),
        photo: {
          originalName: this.imageOriginalName || this.data?.photo?.originalName || '',
          blobName: this.imageblobName || this.data?.photo?.blobName || '',
          url: this.imageDataUrl || this.data?.photo?.url || '',
        },
        status: formVal.status,
      };

      // Ensure password is not updated to empty if it wasn't provided during edit
      if (this.data && !formVal.password) {
         delete obj.password;
      }

      this.addFormSubmitted = true;

      if (!this.data) {
        // Create
        this._apiservice.addVerificationOfficer(obj).subscribe({
          next: (res: any) => {
            if (res?.status === true) {
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addDataForm.reset();
              this.router.navigate(['/VerificationOfficers']);
              this.toastrService.success(res.msg, '');
            } else {
              this.toastrService.error(res.msg, 'Error');
            }
          },
          error: (error) => {
            this.addFormSubmitted = false;
            this.toastrService.error(error.error?.error || 'An error occurred', 'Error');
          },
        });
      } else {
        // Update
        const editId = this.data?.id || this.data?._id;
        this._apiservice.editVerificationOfficer(obj, editId).subscribe({
          next: (res: any) => {
            if (res?.status === true || res?.msg?.toLowerCase().includes('success')) {
              this.modalService.close({ status: true, ...res });
              this.addFormSubmitted = false;
              this.addDataForm.reset();
              this.router.navigate(['/VerificationOfficers']);
              this.toastrService.success(res.msg || 'Updated successfully', '');
            } else {
              this.toastrService.error(res?.msg || 'Failed to update', 'Error');
            }
          },
          error: (error) => {
            this.addFormSubmitted = false;
            this.toastrService.error(error.error?.error || 'An error occurred', 'Error');
          },
        });
      }
    } else {
      this.validateForm();
    }
  }
}
