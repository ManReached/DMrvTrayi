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
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-croptype',
  templateUrl: './add-croptype.component.html',
  styleUrls: ['./add-croptype.component.scss'],
})
export class AddCropTypeComponent {
  public data: any;
  addCropTypeForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addCropTypeForm = this._FormBuilder.group({
      name: new FormControl('', [
        Validators.required,
        Validators.pattern("^[a-zA-Z -']+"),
      ]),
      status: new FormControl(true),
    });
  }

  ngOnInit(): void {
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if(this.data) {
      this.addCropTypeForm.get('name')?.patchValue(this.data?.name);
      this.addCropTypeForm.get('id')?.patchValue(this.data?.id);
      this.addCropTypeForm.get('status')?.patchValue(this.data?.status);
    }
  }

  modalclose() {
    this.modalService.close();
  }

  get formData() {
    return this.addCropTypeForm.controls;
  }

  validateForm() {
    for (let i in this.addCropTypeForm.controls)
      this.addCropTypeForm.controls[i].markAsTouched();
  }

  onSubmit(user: any): void {
    console.log(user);
    if (this.addCropTypeForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addCropTypeForm.valid) {
          this._apiservice
            .addCropType(this.addCropTypeForm.value)
            .subscribe( { next: (res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addCropTypeForm.reset();
                this.router.navigate(['/Croptype']);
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
        if (this.addCropTypeForm.valid) {
          this._apiservice
            .editCropType(this.addCropTypeForm.value, this.data?.id)
            .subscribe( { next: (res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addCropTypeForm.reset();
                this.router.navigate(['/Croptype']);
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
