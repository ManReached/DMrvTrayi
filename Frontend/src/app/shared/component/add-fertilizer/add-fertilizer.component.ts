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
  templateUrl: './add-fertilizer.component.html',
  styleUrls: ['./add-fertilizer.component.scss'],
})
export class AddFertilizerComponent {
  public data: any;
  addFertilizerForm: FormGroup;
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
    this.addFertilizerForm = this._FormBuilder.group({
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
      this.addFertilizerForm.get('name')?.patchValue(this.data?.name);
      this.addFertilizerForm.get('id')?.patchValue(this.data?.id);
      this.addFertilizerForm.get('status')?.patchValue(this.data?.status);

      this.addFertilizerForm.get('name')?.valueChanges.subscribe((res) => {
        this.changedvalues.name = res;
      });

      this.addFertilizerForm.get('id')?.valueChanges.subscribe((res) => {
        this.changedvalues.id = res;
      });

      this.addFertilizerForm.get('status')?.valueChanges.subscribe((res) => {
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
    return this.addFertilizerForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addFertilizerForm.controls)
      this.addFertilizerForm.controls[i].markAsTouched();
  }

  // OnSubmit Post APIs Function
  onSubmit(user: any): void {
    let obj: any = user;
  
    if (this.addFertilizerForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addFertilizerForm.valid) {
          this._apiservice.addFertilizer(obj).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addFertilizerForm.reset();
                this.router.navigate(['/Fertilizer']);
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
        if (this.addFertilizerForm.valid) {
          this._apiservice
            .editFertilizer(this.changedvalues, this.data?.id)
            .subscribe({
              next: (res: any) => {
                if (res?.status === true) {
                  this.modalService.close(res);
                  this.addFormSubmitted = false;
                  this.addFertilizerForm.reset();
                  this.router.navigate(['/Fertilizer']);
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
