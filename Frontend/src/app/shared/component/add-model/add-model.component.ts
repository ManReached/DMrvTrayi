import { Component } from '@angular/core';
import {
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
  selector: 'app-add-model',
  templateUrl: './add-model.component.html',
  styleUrls: ['./add-model.component.scss'],
})
export class AddModelComponent {
  public data: any;
  addPracticeForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addPracticeForm = this._FormBuilder.group({
      name: new FormControl('', [Validators.required]),
      shortName: new FormControl('', [
        Validators.required,
        Validators.pattern("^[a-zA-Z -']+"),
      ]),
      status: new FormControl(true),
    });
  }

  // FormControl Function
  get formData() {
    return this.addPracticeForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addPracticeForm.controls)
      this.addPracticeForm.controls[i].markAsTouched();
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addPracticeForm.get('name')?.patchValue(this.data?.name);
      this.addPracticeForm.get('shortName')?.patchValue(this.data.shortName);
      this.addPracticeForm.get('id')?.patchValue(this.data?.id);
      this.addPracticeForm.get('status')?.patchValue(this.data?.status);
    }
  }

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // OnSubmit Post APIs Function
  onSubmit(user: any): void {
    if (this.addPracticeForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addPracticeForm.valid) {
          this._apiservice
            .addPractice(this.addPracticeForm.value)
            .subscribe((res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addPracticeForm.reset();
                this.router.navigate(['/Practice']);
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
        if (this.addPracticeForm.valid) {
          this._apiservice
            .editPractice(this.addPracticeForm.value, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addPracticeForm.reset();
                this.router.navigate(['/Practice']);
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
