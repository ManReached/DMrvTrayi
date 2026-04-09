import { Component, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormArray,
  FormControl,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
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
  FirstSelect = true;
  SecondSelect = true;
  ThirdSelect = true;
  public data: any;
  AllRoles: any;
  addDataForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;
  dropdownSettings: IDropdownSettings = {};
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
  FourthSelect = true;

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
      fullName: new FormControl('', [Validators.required]),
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
      status: new FormControl(false),
    });
  }

  NewArrayBlockData: any = [];

  loadProject() {
    this._apiservice.getActiveProject(true).subscribe((res: any) => {
      this.AllProjects = res.data;
    });
  }

  onItemSelect(item: any) {
    let NewProjectArray = [];
    console.log('onItemSelect', item);
    this.NewArrayBlockData = [];
    for (let index = 0; index < item.length; index++) {
      const element = item[index];
      console.log(element);
      let obj: any = {};
      (obj.projectId = element.id), (obj.name = element.name);
      this.NewArrayBlockData.push(obj);
      NewProjectArray.push(element.id);
    }
    this.addDataForm.get('projects')?.setValue(NewProjectArray);
  }

  onSelectAll() {
    this.onItemSelect(this.AllProjects);
  }

  unselectAll() {
    this.addDataForm.get('projects')?.setValue([]);
  }

  onItemDeSelect(item: any) {
    console.log('onItem DeSelect', item);
  }

  onDropDownClose() {
    console.log('dropdown closed');
  }

  get formData() {
    return this.addDataForm.controls;
  }

  validateForm() {
    for (let i in this.addDataForm.controls)
      this.addDataForm.controls[i].markAsTouched();
  }

  ngOnInit(): void {
    console.log(this.data);
    this.loadState();
    this.loadRoles();
    this.loadProject();
    this.loadSeparateRoles();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.editimageName = this.data.photo?.blobName;
      console.log(this.editimageName);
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
      this.addDataForm
        .get('roleId')
        ?.patchValue(this.data.roleId + ',' + this.data.roleName);
      this.addDataForm.get('roleName')?.patchValue(this.data.roleName);
      this.addDataForm
        .get('stateId')
        ?.patchValue(this.data.stateId + ',' + this.data.stateName);
      this.addDataForm.get('stateName')?.patchValue(this.data.stateName);
      this.addDataForm
        .get('districtId')
        ?.patchValue(this.data.districtId + ',' + this.data.districtName);
      this.addDataForm.get('districtName')?.patchValue(this.data.districtName);
      this.addDataForm
        .get('blockId')
        ?.patchValue(this.data.blockId + ',' + this.data?.blockName);
      this.addDataForm.get('blockName')?.patchValue(this.data?.blockName);
      if (this.data) {
        this.addDataForm
          .get('phone')
          ?.patchValue(this.data?.phone.slice(2, 12));
      }
      this.addDataForm.get('password')?.patchValue(this.data?.password);
      this.addDataForm.get('status')?.patchValue(this.data?.status);
    }
  }

  loadSeparateRoles() {
    this._apiservice.particularRoles('data Collector').subscribe((res: any) => {
      this.SeparateRoles = res.data;
      this.RoleSelectId = res.data[0]?.id;
      this.RoleSelectName = res.data[0]?.name;
    });
  }

  loadRoles() {
    this._apiservice.getRole().subscribe((res: any) => {
      this.AllRoles = res.data;
    });
  }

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

  modalclose() {
    this.modalService.close();
  }

  onSelectFile(event: any): void {
    let data = [...event.target.files];
    this.uploadImages(data);
    this.myFileInput.nativeElement.value = '';
  }

  uploadImages(data: any) {
    console.log(data);
    this.Fname = data[0].name;
    console.log(this.Fname);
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
      console.log(this.imageDataUrl);
    });
  }

  changevent(event: any) {
    this.SecondSelect = false;
    this.editDataCondition = event.target.value;
    this.StateSelectId = event.target.value.split(',')[0];
    this.StateSelectName = event.target.value.split(',')[1];
    this.loadAllDistrict(this.StateSelectId);
  }

  changBlockevent(event: any) {
    this.FourthSelect = false;
    this.BlockSelectId = event.target.value.split(',')[0];
    this.BlockSelectName = event.target.value.split(',')[1];
    console.log(this.BlockSelectId);
    console.log(this.BlockSelectName);
  }

  loadAllDistrict(StateSelectId: any) {
    this._apiservice
      .getParticularActiveDistrict(StateSelectId, true)
      .subscribe((res: any) => {
        this.DistrictData = res.data;
      });
  }

  changDistrictevent(event: any) {
    this.ThirdSelect = false;
    this.DistrictSelectId = event.target.value.split(',')[0];
    this.DistrictSelectName = event.target.value.split(',')[1];
    this.loadAllBlock(this.DistrictSelectId);
  }

  loadAllBlock(DistrictSelectId: any) {
    this._apiservice
      .getParticularActiveBlock(DistrictSelectId, true)
      .subscribe((res: any) => {
        this.BlockData = res.data;
      });
  }

  onSubmit(user: any): void {
    console.log(user);
    let obj: any = {};
    if (!this.editDataCondition) {
      obj = this.addDataForm.value;
      (obj.roleId = this.data?.roleId),
        (obj.roleName = this.data?.roleName),
        (obj.stateId = this.data?.stateId),
        (obj.stateName = this.data?.stateName),
        (obj.districtId = this.data?.districtId),
        (obj.districtName = this.data?.districtName),
        (obj.blockId = this.data?.blockId),
        (obj.blockName = this.data?.blockName),
        (obj.projects = this.NewArrayBlockData),
        (obj.password = '123456'),
        (obj.photo = {
          originalName: this.imageOriginalName,
          blobName: this.imageblobName,
          url: this.imageDataUrl,
        });
    } else {
      obj = this.addDataForm.value;
      (obj.roleId = this.RoleSelectId),
        (obj.roleName = this.RoleSelectName),
        (obj.stateId = this.StateSelectId),
        (obj.stateName = this.StateSelectName),
        (obj.districtId = this.DistrictSelectId),
        (obj.districtName = this.DistrictSelectName),
        (obj.projects = this.NewArrayBlockData),
        (obj.password = '123456'),
        (obj.photo = {
          originalName: this.imageOriginalName,
          blobName: this.imageblobName,
          url: this.imageDataUrl,
        }),
        (obj.blockId = this.BlockSelectId),
        (obj.blockName = this.BlockSelectName);
    }
    if (this.addDataForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addDataForm.valid) {
          this._apiservice.addDataCollector(obj).subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addDataForm.reset();
              this.router.navigate(['/data-collector']);
              this.toastrService.success(res.msg, '');
            } else {
              this.toastrService.error(res.msg, 'Error');
            }
          });
        } else {
          this.addFormSubmitted = false;
          // return;
        }
      } else if (this.data) {
        this.addFormSubmitted = true;
        if (this.addDataForm.valid) {
          this._apiservice
            .editDataCollector(obj, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addDataForm.reset();
                this.router.navigate(['/data-collector']);
                this.toastrService.success(res.msg, '');
              } else {
                this.toastrService.error(res.msg, 'Error');
              }
            });
        } else {
          this.addFormSubmitted = false;
          // return;
        }
      }
    } else {
      this.validateForm();
    }
  }
}
