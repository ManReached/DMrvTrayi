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
  selector: 'app-add-fertilizer',
  templateUrl: './add-seedtreatment.component.html',
  styleUrls: ['./add-seedtreatment.component.scss'],
})
export class AddSeedTreatmentComponent {
  public data: any;
  addSeedTreatmentForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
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
    this.addSeedTreatmentForm = this._FormBuilder.group({
      name: new FormControl('', [
        Validators.required,
        Validators.pattern("^[a-zA-Z -']+"),
      ]),
      status: new FormControl(true),
    });
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addSeedTreatmentForm.get('name')?.patchValue(this.data?.name);
      this.addSeedTreatmentForm.get('id')?.patchValue(this.data?.id);
      this.addSeedTreatmentForm.get('status')?.patchValue(this.data?.status);

      this.addSeedTreatmentForm.get('name')?.valueChanges.subscribe((res) => {
        this.changedvalues.name = res;
      });

      this.addSeedTreatmentForm.get('id')?.valueChanges.subscribe((res) => {
        this.changedvalues.id = res;
      });

      this.addSeedTreatmentForm.get('status')?.valueChanges.subscribe((res) => {
        this.changedvalues.status = res;
      });
    }
  }

  // Change Crop Select Function

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // Load All CropType APIs Function

  // FormControl Function
  get formData() {
    return this.addSeedTreatmentForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addSeedTreatmentForm.controls)
      this.addSeedTreatmentForm.controls[i].markAsTouched();
  }

  // OnSubmit Post APIs Function
  onSubmit(user: any): void {
    let obj: any = user;
  
    if (this.addSeedTreatmentForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addSeedTreatmentForm.valid) {
          this._apiservice.addSeedTreatment(obj).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addSeedTreatmentForm.reset();
                this.router.navigate(['/SeedTreatment']);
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
        console.log(this.data,"data")
        this.addFormSubmitted = true;
        if (this.addSeedTreatmentForm.valid) {
          this._apiservice
            .editSeedTreatment(this.changedvalues, this.data?.id)
            .subscribe({
              next: (res: any) => {
                if (res?.status === true) {
                  this.modalService.close(res);
                  this.addFormSubmitted = false;
                  this.addSeedTreatmentForm.reset();
                  this.router.navigate(['/SeedTreatment']);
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
