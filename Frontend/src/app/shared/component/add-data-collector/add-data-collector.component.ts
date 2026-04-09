import { Component, ViewChild } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
const phonepanRegex = /^(\d{10}|\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3}))$/;

@Component({
  selector: 'app-add-data-collector',
  templateUrl: './add-data-collector.component.html',
  styleUrls: ['./add-data-collector.component.scss'],
})
export class AddDataCollectorComponent {
  @ViewChild('myFileInput') myFileInput: any;
  public data: any;
  addDataForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  DistrictData: any;
  StateData: any;
  StateSelectId: any;
  StateSelectName: any;
  DistrictSelectId: any;
  DistrictSelectName: any;
  RoleSelectId: any;
  RoleSelectName: any;
  editDataCondition: any;
  url: any;
  imageOriginalName: any;
  imageblobName: any;
  imageDataUrl: any;
  Fname: any;
  image: File;
  editimageName: any;
  AllProjects: any;
  SeparateRoles: any;
  BlockSelectId: any;
  BlockSelectName: any;
  BlockData: any;
  NewArrayBlockData: any = [];
  SelectedBlocks: any[] = [];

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
      stateId: new FormControl('', [Validators.required]),
      stateName: new FormControl(''),
      districtId: new FormControl('', [Validators.required]),
      districtName: new FormControl(''),
      blockId: new FormControl('', [Validators.required]),
      blockName: new FormControl(''),
      phone: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(phonepanRegex),
        ])
      ),
      projects: new FormControl('', [Validators.required]),
      status: new FormControl(true),
    });
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.loadState();
    // this.loadProject();
    this.loadSeparateRoles();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.editimageName = this.data.photo?.blobName;
        this.loadAllDistrict(this.data.stateId);
        this.loadAllBlock(this.data.districtId);
      let proarray: any[''] = [];
      this.data.projects.forEach((element: any) => {
        proarray.push(element.projectId);
        let obj: any = {};
        (obj.projectId = element.projectId), (obj.name = element.name);
        this.NewArrayBlockData.push(obj);
      });
      this.addDataForm.get('projects')?.setValue(proarray);
      this.addDataForm.get('fullName')?.patchValue(this.data?.fullName);
      this.addDataForm.get('email')?.patchValue(this.data?.email);
      this.addDataForm.get('DCId')?.patchValue(this.data?.DCId);
      this.addDataForm.get('roleId')?.patchValue(this.data.roleId + ',' + this.data.roleName);
      this.addDataForm.get('roleName')?.patchValue(this.data.roleName);
      this.addDataForm.get('stateId')?.patchValue(this.data.stateId + ',' + this.data.stateName);
      this.addDataForm.get('stateName')?.patchValue(this.data.stateName);
      this.addDataForm.get('districtId')?.patchValue(this.data.districtId + ',' + this.data.districtName);
      this.addDataForm.get('districtName')?.patchValue(this.data.districtName);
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
      } else {
        this.addDataForm.get('blockId')?.patchValue([this.data.blockId]);
        this.addDataForm.get('blockName')?.patchValue(this.data?.blockName);
        this.SelectedBlocks = [
          {
            blockId: this.data.blockId,
            blockName: this.data.blockName,
          },
        ];
        this.BlockSelectId = this.data.blockId;
        this.BlockSelectName = this.data.blockName;
      }
      console.log(this.data?.districtName);
      console.log(this.data?.blockName);
      this.addDataForm.get('phone')?.patchValue(this.data?.phone.slice(2, 12));
      this.addDataForm.get('password')?.patchValue(this.data?.password);
      this.addDataForm.get('status')?.patchValue(this.data?.status);
      const initialBlockIdsForProject = Array.isArray(this.data.blocks) && this.data.blocks.length
        ? this.data.blocks.map((b: any) => b.blockId).join(',')
        : this.data.blockId;
      this.loadProject(this.data?.stateId,this.data?.districtId,initialBlockIdsForProject);
    }
  }

  // Load All Project APIs Function
  loadProject(StateSelectId: any,DistrictSelectId: any, BlockSelectId: any) {
    this._apiservice.getActiveProjectbyStateDisBlock(true,StateSelectId,DistrictSelectId,BlockSelectId).subscribe((res: any) => {
      this.AllProjects = res.data;
    });
  }

  onItemSelect(item: any) {
    let NewProjectArray = [];
    this.NewArrayBlockData = [];
    for (let index = 0; index < item.length; index++) {
      const element = item[index];
      let obj: any = {};
      (obj.projectId = element.id), (obj.name = element.name);
      this.NewArrayBlockData.push(obj);
      NewProjectArray.push(element.id);
    }
    this.addDataForm.get('projects')?.setValue(NewProjectArray);
  }

  // Select All Project Function
  onSelectAll() {
    this.onItemSelect(this.AllProjects);
  }

  // UnSelect All Project Function
  unselectAll() {
    this.addDataForm.get('projects')?.setValue([]);
  }

  // Form Data Function
  get formData() {
    return this.addDataForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addDataForm.controls)
      this.addDataForm.controls[i].markAsTouched();
  }

  // Load Seperate Roles APIs Function
  loadSeparateRoles() {
    let d = ('data collector').replace
    this._apiservice.particularRoles('data collector').subscribe((res: any) => {
      this.SeparateRoles = res.data;
      this.RoleSelectId = res.data[0]?.id;
      this.RoleSelectName = res.data[0]?.name;
    });
  }

  // Load All State APIs Function
  loadState() {
    this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
      this.StateData = res.data;
    });
  }

  // only number accept function
  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // Select File Function
  onSelectFile(event: any): void {
    let data = [...event.target.files];
    this.uploadImages(data);
    this.myFileInput.nativeElement.value = '';
  }

  // Upload Image APIs Function
  uploadImages(data: any) {
    this.Fname = data[0].name;
    const reader = new FileReader();
    const [file] = data;
    reader.readAsDataURL(file);
    reader.onload = () => {
      this.url = reader.result;
    };
    var formData: any = new FormData();
    formData.append('image', data[0]);
    this._apiservice.addImages(formData).subscribe((res: any) => {
      this.imageOriginalName = res.data.originalName;
      this.imageblobName = res.data.blobName;
      this.imageDataUrl = res.data.url;
    });
  }

  // Change State Select Function
  changevent(event: any) {
    this.editDataCondition = event.target.value;
    this.StateSelectId = event.target.value.split(',')[0];
    this.StateSelectName = event.target.value.split(',')[1];
    this.loadAllDistrict(this.StateSelectId);
  }

  // Change District Select Function
  changDistrictevent(event: any) {
    this.DistrictSelectId = event.target.value.split(',')[0];
    this.DistrictSelectName = event.target.value.split(',')[1];
    console.log(this.DistrictSelectId);
    console.log(this.DistrictSelectName);
    if(this.DistrictSelectId) {
      this.loadAllBlock(this.DistrictSelectId);
    }
  }

  // Change Block Select Function
  changBlockevent(selectedBlocks: any) {
    this.SelectedBlocks = [];
    this.BlockSelectId = '';
    this.BlockSelectName = '';
    if (!selectedBlocks || selectedBlocks.length === 0) {
      this.addDataForm.get('blockId')?.setValue([]);
      if (this?.data) {
        this.addDataForm.get('projects')?.setValue('');
      }
      return;
    }
    const blockIds: any[] = [];
    const blockNames: any[] = [];
    for (let index = 0; index < selectedBlocks.length; index++) {
      const element = selectedBlocks[index];
      blockIds.push(element.id);
      blockNames.push(element.name);
      this.SelectedBlocks.push({
        blockId: element.id,
        blockName: element.name,
      });
    }
    this.BlockSelectId = blockIds.join(',');
    this.BlockSelectName = blockNames.join(', ');
    this.addDataForm.get('blockId')?.setValue(blockIds);
    if (this?.data) {
      this.addDataForm.get('projects')?.setValue('');
    }
    this.loadProject(this.StateSelectId,this.DistrictSelectId,this.BlockSelectId);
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
    if (this?.data) {
      this.addDataForm.get('projects')?.setValue('');
    }
  }

  // Load All District APIs Function
  loadAllDistrict(StateSelectId: any) {
    this._apiservice
      .getParticularActiveDistrict(StateSelectId, true)
      .subscribe((res: any) => {
        this.DistrictData = res.data;
      });
  }

  // Load All Block APIs Function
  loadAllBlock(DistrictSelectId: any) {
    this._apiservice
      .getParticularActiveBlock(DistrictSelectId,true)
      .subscribe((res: any) => {
        this.BlockData = res.data;
      });
  }

  // OnSubmit Post & Edit APIs Function
  onSubmit(user: any): void {
    let obj: any = {};
    if (!this.editDataCondition) {
      obj = this.addDataForm.value;
      obj.roleId = this.data?.roleId,
      obj.roleName = this.data?.roleName,
      obj.stateId = this.data?.stateId,
      obj.stateName = this.data?.stateName,
      obj.districtId = this.data?.districtId,
      obj.districtName = this.data?.districtName,
      obj.blockId = this.data?.blockId,
      obj.blockName = this.data?.blockName,
      obj.blocks = this.SelectedBlocks,
      obj.projects = this.NewArrayBlockData,
      obj.password = '123456',
      obj.photo = {
          originalName: this.imageOriginalName,
          blobName: this.imageblobName,
          url: this.imageDataUrl,
      };
    } else {
      obj = this.addDataForm.value;
      obj.blockId = this.BlockSelectId,
      obj.blockName = this.BlockSelectName,
      obj.blocks = this.SelectedBlocks,
      obj.roleId = this.RoleSelectId,
      obj.roleName = this.RoleSelectName,
      obj.stateId = this.StateSelectId,
      obj.stateName = this.StateSelectName,
      obj.districtId = this.DistrictSelectId,
      obj.districtName = this.DistrictSelectName,
      obj.projects = this.NewArrayBlockData,
      obj.password = '123456',
      obj.photo = {
          originalName: this.imageOriginalName,
          blobName: this.imageblobName,
          url: this.imageDataUrl,
      }
    }
    if (this.addDataForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addDataForm.valid) {
          this._apiservice.addDataCollector(obj).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addDataForm.reset();
                this.router.navigate(['/DataCollectors']);
                this.toastrService.success(res.msg, '');
              } else {
                this.toastrService.error(res.msg, 'Error');
              }
            },
            error: (error) => {
              this.toastrService.error(error.error.error, 'Error');
            },
          });
        } else {
          this.addFormSubmitted = false;
          return;
        }
      } else {
        this.addFormSubmitted = true;
        if (this.addDataForm.valid) {
          this._apiservice.editDataCollector(obj, this.data?.id).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addDataForm.reset();
                this.router.navigate(['/DataCollectors']);
                this.toastrService.success(res.msg, '');
              } else {
                this.toastrService.error(res.msg, 'Error');
              }
            },
            error: (error) => {
              this.toastrService.error(error.error.error, 'Error');
            },
          });
        } else {
          this.addFormSubmitted = false;
          return;
        }
      }
    } else {
      this.validateForm();
    }
  }
}
