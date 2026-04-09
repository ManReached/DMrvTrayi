import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-faq',
  templateUrl: './add-faq.component.html',
  styleUrls: ['./add-faq.component.scss'],
})
export class AddFaqComponent {
  public data: any;
  addfaqForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;

  constructor(
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addfaqForm = this._FormBuilder.group({
      question: new FormControl('', [Validators.required]),
      answer: new FormControl('', [Validators.required]),
      optionA: new FormControl('', [Validators.required]),
      optionB: new FormControl('', [Validators.required]),
      optionC: new FormControl('', [Validators.required]),
      optionD: new FormControl('', [Validators.required]),
      status: new FormControl(false),
    });
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this?.data) {
      this.addfaqForm.get('question')?.patchValue(this.data?.question);
      this.addfaqForm.get('answer')?.patchValue(this.data?.answer);
      this.addfaqForm.get('id')?.patchValue(this.data?.id);
      this.addfaqForm.get('status')?.patchValue(this.data?.status);
      this.addfaqForm.get('optionA')?.patchValue(this.data?.optionA);
      this.addfaqForm.get('optionB')?.patchValue(this.data?.optionB);
      this.addfaqForm.get('optionC')?.patchValue(this.data?.optionC);
      this.addfaqForm.get('optionD')?.patchValue(this.data?.optionD);
    }
  }

  // FormControl Function
  get formData() {
    return this.addfaqForm.controls;
  }

  // Validate Function
  validateForm() {
    for (let i in this.addfaqForm.controls)
      this.addfaqForm.controls[i].markAsTouched();
  }

  modalcloseSend() {
    this.addfaqForm.reset();
    this.router.navigate(['/qa']);
  }

  // OnSubmit Post APIs Function
  onSubmit(user: any): void {
    if (this.addfaqForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addfaqForm.valid) {
          this._apiservice
            .addfaq(this.addfaqForm.value)
            .subscribe((res: any) => {
              if (res?.status === true) {
                this.addFormSubmitted = false;
                this.addfaqForm.reset();
                this.router.navigate(['/qa']);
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
        if (this.addfaqForm.valid) {
          this._apiservice
            .editfaq(this.addfaqForm.value, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status === true) {
                this.addFormSubmitted = false;
                this.addfaqForm.reset();
                this.router.navigate(['/qa']);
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
