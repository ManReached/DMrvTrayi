import { Component } from '@angular/core';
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

@Component({
  selector: 'app-add-seed',
  templateUrl: './add-seed.component.html',
  styleUrls: ['./add-seed.component.scss'],
})
export class AddSeedComponent {
  public data: any;
  addSeedForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  DataCroptype: any;
  CropSelectId: any;
  CropSelectName: any;
  editCropCondition: any;
  CropTypeSelectId: any;
  CropTypeSelectName: any;
  DataCrop: any;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addSeedForm = this._FormBuilder.group({
      cropId: new FormControl('', [Validators.required]),
      cropName: new FormControl(''),
      name: new FormControl('', [Validators.required]),
      status: new FormControl(true),
    });
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.loadcrop();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addSeedForm
        .get('cropId')
        ?.patchValue(this.data.cropId + ',' + this.data.cropName);
      this.addSeedForm.get('cropName')?.patchValue(this.data.cropName);
      this.addSeedForm.get('name')?.patchValue(this.data?.name);
      this.addSeedForm.get('id')?.patchValue(this.data?.id);
      this.addSeedForm.get('status')?.patchValue(this.data?.status);
    }
  }

  // Crop Select option Function
  changevent(event: any) {
    this.editCropCondition = event.target.value;
    this.CropSelectId = event.target.value.split(',')[0];
    this.CropSelectName = event.target.value.split(',')[1];
  }

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // Load All Crop APIs Function
  loadcrop() {
    this._apiservice.getAllCropActive(true).subscribe((res: any) => {
      this.DataCrop = res.data;
    });
  }

  // FormData Control Function
  get formData() {
    return this.addSeedForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addSeedForm.controls)
      this.addSeedForm.controls[i].markAsTouched();
  }

  // OnSubmit Post & Edit APIs Function
  onSubmit(user: any): void {
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.addSeedForm.value;
      (obj.cropId = this.data?.cropId), (obj.cropName = this.data?.cropName);
    } else {
      obj = this.addSeedForm.value;
      (obj.cropId = this.CropSelectId), (obj.cropName = this.CropSelectName);
    }
    if (this.addSeedForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addSeedForm.valid) {
          this._apiservice.addSeed(obj).subscribe((res: any) => {
            if (res?.status === true) {
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addSeedForm.reset();
              this.router.navigate(['/Seeds']);
              this.toastrService.success(res.msg, '');
            } else {
              this.toastrService.error(res.msg, 'Error');
            }
          });
        } else {
          this.addFormSubmitted = false;
        }
      } else if (this.data) {
        this.addFormSubmitted = true;
        if (this.addSeedForm.valid) {
          this._apiservice
            .editSeed(obj, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addSeedForm.reset();
                this.router.navigate(['/Seeds']);
                this.toastrService.success(res.msg, '');
              } else {
                this.toastrService.error(res.msg, 'Error');
              }
            });
        } else {
          this.addFormSubmitted = false;
        }
      }
    } else {
      this.validateForm();
    }
  }
}
