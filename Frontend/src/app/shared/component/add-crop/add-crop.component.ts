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
  selector: 'app-add-crop',
  templateUrl: './add-crop.component.html',
  styleUrls: ['./add-crop.component.scss'],
})
export class AddCropComponent {
  public data: any;
  addCropForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  DataCroptype: any;
  CropSelectId: any;
  editCropCondition: any;
  CropSelectName: any;
  changedvalues: any = {};

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addCropForm = this._FormBuilder.group({
      cropTypeId: new FormControl('', [Validators.required]),
      cropTypeName: new FormControl(''),
      name: new FormControl('', [
        Validators.required,
        Validators.pattern("^[a-zA-Z -']+"),
      ]),
      status: new FormControl(true),
    });
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.loadcroptype();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addCropForm
        .get('cropTypeId')
        ?.patchValue(this.data.cropTypeId + ',' + this.data.cropTypeName);
      this.addCropForm.get('cropTypeName')?.patchValue(this.data.cropTypeName);
      this.addCropForm.get('name')?.patchValue(this.data?.name);
      this.addCropForm.get('id')?.patchValue(this.data?.id);
      this.addCropForm.get('status')?.patchValue(this.data?.status);

      this.addCropForm.get('cropTypeId')?.valueChanges.subscribe((res) => {
        this.changedvalues.cropTypeId = res?.split(',')[0];
        this.changedvalues.cropTypeName = res?.split(',')[1];
      });

      this.addCropForm.get('name')?.valueChanges.subscribe((res) => {
        this.changedvalues.name = res;
      });

      this.addCropForm.get('cropTypeName')?.valueChanges.subscribe((res) => {
        this.changedvalues.cropTypeName = res;
      });

      this.addCropForm.get('id')?.valueChanges.subscribe((res) => {
        this.changedvalues.id = res;
      });

      this.addCropForm.get('status')?.valueChanges.subscribe((res) => {
        this.changedvalues.status = res;
      });

    }
  }

  // Change Crop Select Function
  changCropevent(event: any) {
    this.editCropCondition = event.target.value;
    this.CropSelectId = event.target.value.split(',')[0];
    this.CropSelectName = event.target.value.split(',')[1];
  }

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // Load All CropType APIs Function
  loadcroptype() {
    this._apiservice.getAllActiveCropType(true).subscribe((res: any) => {
      this.DataCroptype = res.data;
    });
  }

  // FormControl Function
  get formData() {
    return this.addCropForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addCropForm.controls)
      this.addCropForm.controls[i].markAsTouched();
  }

  // OnSubmit Post APIs Function
  onSubmit(user: any): void {
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.addCropForm.value;
      obj.cropTypeId = this.data?.cropTypeId,
      obj.cropTypeName = this.data?.cropTypeName;
    } else {
      obj = this.addCropForm.value;
      obj.cropTypeId = this.CropSelectId,
      obj.cropTypeName = this.CropSelectName;
    }
    if (this.addCropForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addCropForm.valid) {
          this._apiservice.addCrop(obj).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addCropForm.reset();
                this.router.navigate(['/Crop']);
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
        }
      } else if (this.data) {
        this.addFormSubmitted = true;
        if (this.addCropForm.valid) {
          this._apiservice.editCrop(this.changedvalues, this.data?.id).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addCropForm.reset();
                this.router.navigate(['/Crop']);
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
        }
      }
    } else {
      this.validateForm();
    }
  }
}
