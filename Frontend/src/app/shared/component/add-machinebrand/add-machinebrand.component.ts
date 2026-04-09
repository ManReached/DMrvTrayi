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
  templateUrl: './add-machinebrand.component.html',
  styleUrls: ['./add-machinebrand.component.scss'],
})
export class AddMachineBrandComponent {
  public data: any;
  addMachineTypeForm: FormGroup;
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
    this.addMachineTypeForm = this._FormBuilder.group({
      machineTypeId: new FormControl('', [Validators.required]),
      machineTypeName: new FormControl(''),
      name: new FormControl('', [
        Validators.required,
        Validators.pattern("^[a-zA-Z -']+"),
      ]),
      status: new FormControl(true),
    });
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.loadMachineType();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addMachineTypeForm
        .get('machineTypeId')
        ?.patchValue(this.data.machineTypeId + ',' + this.data.machineTypeName);
      this.addMachineTypeForm.get('machineTypeName')?.patchValue(this.data.machineTypeName);
      this.addMachineTypeForm.get('name')?.patchValue(this.data?.name);
      this.addMachineTypeForm.get('id')?.patchValue(this.data?.id);
      this.addMachineTypeForm.get('status')?.patchValue(this.data?.status);

      this.addMachineTypeForm.get('machineTypeId')?.valueChanges.subscribe((res) => {
        this.changedvalues.machineTypeId = res?.split(',')[0];
        this.changedvalues.machineTypeName = res?.split(',')[1];
      });

      this.addMachineTypeForm.get('name')?.valueChanges.subscribe((res) => {
        this.changedvalues.name = res;
      });

      this.addMachineTypeForm.get('machineTypeName')?.valueChanges.subscribe((res) => {
        this.changedvalues.machineTypeName = res;
      });

      this.addMachineTypeForm.get('id')?.valueChanges.subscribe((res) => {
        this.changedvalues.id = res;
      });

      this.addMachineTypeForm.get('status')?.valueChanges.subscribe((res) => {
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
  loadMachineType() {
    this._apiservice.getAllActiveMachineType(true).subscribe((res: any) => {
      this.DataCroptype = res.data;
    });
  }

  // FormControl Function
  get formData() {
    return this.addMachineTypeForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addMachineTypeForm.controls)
      this.addMachineTypeForm.controls[i].markAsTouched();
  }

  // OnSubmit Post APIs Function
  onSubmit(user: any): void {
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.addMachineTypeForm.value;
      obj.machineTypeId = this.data?.machineTypeId,
      obj.machineTypeName = this.data?.machineTypeName;
    } else {
      obj = this.addMachineTypeForm.value;
      obj.machineTypeId = this.MachineSelectId,
      obj.machineTypeName = this.CropSelectName;
    }
    if (this.addMachineTypeForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addMachineTypeForm.valid) {
          this._apiservice.addMachineBrand(obj).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addMachineTypeForm.reset();
                this.router.navigate(['/Machinebrand']);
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
        if (this.addMachineTypeForm.valid) {
          this._apiservice.editMachineBrand(this.changedvalues, this.data?.id).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addMachineTypeForm.reset();
                this.router.navigate(['/Machinebrand']);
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
