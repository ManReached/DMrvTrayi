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
  templateUrl: './add-chemicalname.component.html',
  styleUrls: ['./add-chemicalname.component.scss'],
})
export class AddChemicalNameComponent {
  public data: any;
  addChemicalForm: FormGroup;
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
    this.addChemicalForm = this._FormBuilder.group({
      name: new FormControl('', [
        Validators.required,
        // Validators.pattern("^[a-zA-Z -']+"),
      ]),
      status: new FormControl(true),
    });
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addChemicalForm.get('name')?.patchValue(this.data?.name);
      this.addChemicalForm.get('id')?.patchValue(this.data?.id);
      this.addChemicalForm.get('status')?.patchValue(this.data?.status);

      this.addChemicalForm.get('machineTypeId')?.valueChanges.subscribe((res) => {
        this.changedvalues.machineTypeId = res?.split(',')[0];
        this.changedvalues.machineTypeName = res?.split(',')[1];
      });

      this.addChemicalForm.get('name')?.valueChanges.subscribe((res) => {
        this.changedvalues.name = res;
      });

      this.addChemicalForm.get('machineTypeName')?.valueChanges.subscribe((res) => {
        this.changedvalues.machineTypeName = res;
      });

      this.addChemicalForm.get('id')?.valueChanges.subscribe((res) => {
        this.changedvalues.id = res;
      });

      this.addChemicalForm.get('status')?.valueChanges.subscribe((res) => {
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
  // loadMachineType() {
  //   this._apiservice.getAllActiveMachineType(true).subscribe((res: any) => {
  //     this.DataCroptype = res.data;
  //   });
  // }

  // FormControl Function
  get formData() {
    return this.addChemicalForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addChemicalForm.controls)
      this.addChemicalForm.controls[i].markAsTouched();
  }

  // OnSubmit Post APIs Function
  onSubmit(user: any): void {
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.addChemicalForm.value;
    } else {
      obj = this.addChemicalForm.value;
    }
    if (this.addChemicalForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addChemicalForm.valid) {
          this._apiservice.addMachineChemical(obj).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addChemicalForm.reset();
                this.router.navigate(['/Chemicalname']);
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
        if (this.addChemicalForm.valid) {
          this._apiservice.editChemicalName(this.changedvalues, this.data?.id).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addChemicalForm.reset();
                this.router.navigate(['/Chemicalname']);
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
