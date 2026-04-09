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
  templateUrl: './add-seedname.component.html',
  styleUrls: ['./add-seedname.component.scss'],
})
export class AddSeedTreatmentNameComponent {
  public data: any;
  addSeedNameForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  DataCroptype: any;
  MachineSelectId: any;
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
    this.addSeedNameForm = this._FormBuilder.group({
      seedTreatmentTypeId: new FormControl('', [Validators.required]),
      seedTreatmentTypeName: new FormControl(''),
      name: new FormControl('', [
        Validators.required,
        Validators.pattern("^[a-zA-Z -']+"),
      ]),
      status: new FormControl(true),
    });
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.loadSeedTreatmentTypes();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addSeedNameForm
        .get('seedTreatmentTypeId')
        ?.patchValue(this.data.seedTreatmentTypeId + ',' + this.data.seedTreatmentTypeName);
      this.addSeedNameForm.get('seedTreatmentTypeName')?.patchValue(this.data.seedTreatmentTypeName);
      this.addSeedNameForm.get('name')?.patchValue(this.data?.name);
      this.addSeedNameForm.get('id')?.patchValue(this.data?.id);
      this.addSeedNameForm.get('status')?.patchValue(this.data?.status);

      this.addSeedNameForm.get('seedTreatmentTypeId')?.valueChanges.subscribe((res) => {
        this.changedvalues.seedTreatmentTypeId = res?.split(',')[0];
        this.changedvalues.seedTreatmentTypeName = res?.split(',')[1];
      });

      this.addSeedNameForm.get('name')?.valueChanges.subscribe((res) => {
        this.changedvalues.name = res;
      });

      this.addSeedNameForm.get('seedTreatmentTypeName')?.valueChanges.subscribe((res) => {
        this.changedvalues.seedTreatmentTypeName = res;
      });

      this.addSeedNameForm.get('id')?.valueChanges.subscribe((res) => {
        this.changedvalues.id = res;
      });

      this.addSeedNameForm.get('status')?.valueChanges.subscribe((res) => {
        this.changedvalues.status = res;
      });

    }
  }

  // Change Crop Select Function
  changCropevent(event: any) {
    this.editCropCondition = event.target.value;
    this.MachineSelectId = event.target.value.split(',')[0];
    this.CropSelectName = event.target.value.split(',')[1];
  }

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // Load All CropType APIs Function
  loadSeedTreatmentTypes() {
    this._apiservice.getAllActiveSeedTreatmentType(true).subscribe((res: any) => {
      this.DataCroptype = res.data;
    });
  }

  // FormControl Function
  get formData() {
    return this.addSeedNameForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addSeedNameForm.controls)
      this.addSeedNameForm.controls[i].markAsTouched();
  }

  // OnSubmit Post APIs Function
  onSubmit(user: any): void {
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.addSeedNameForm.value;
      obj.seedTreatmentTypeId = this.data?.seedTreatmentTypeId,
      obj.seedTreatmentTypeName = this.data?.seedTreatmentTypeName;
    } else {
      obj = this.addSeedNameForm.value;
      obj.seedTreatmentTypeId = this.MachineSelectId,
      obj.seedTreatmentTypeName = this.CropSelectName;
    }
    if (this.addSeedNameForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addSeedNameForm.valid) {
          this._apiservice.addSeedTreatmentName(obj).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addSeedNameForm.reset();
                this.router.navigate(['/SeedTreatmentnames']);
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
        if (this.addSeedNameForm.valid) {
          this._apiservice.editSeedTreatmentName(this.changedvalues, this.data?.id).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addSeedNameForm.reset();
                this.router.navigate(['/SeedTreatmentnames']);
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
