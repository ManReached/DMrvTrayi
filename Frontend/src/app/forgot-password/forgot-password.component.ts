import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../services/api.service';
import { SessionService } from '../services/helper/session.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
const phonepanRegex = /^(\d{10}|\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3}))$/;

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent implements OnInit {
  public showPassword: boolean;
  public showPasswordOnPress: boolean;
  ForgotForm: FormGroup;
  verifyFormSubmitted: boolean;
  loginFormSubmitting: boolean;
  userData: any;
  loginType: string;
  phoneid: any;

  constructor(
    private router: Router,
    private _FormBuilder: FormBuilder,
    private _apiService: ApiService,
    private toastrService: ToastrService,
    private ngbModal: NgbModal,
    private _SessionService: SessionService
  ) {
    this.verifyFormSubmitted = false;
    this.loginFormSubmitting = false;
    this.loginType = localStorage.getItem('loginType') || 'admin';
    this.ForgotForm = this._FormBuilder.group({
      phone: [
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(phonepanRegex),
        ]),
      ],
    });
  }

  get f() {
    return this.ForgotForm.controls;
  }

  ngOnInit(): void {}

  NumberData: any;

  // only number accept function
  numberOnly(event: any): boolean {
    console.log(event.target.value);
    this.NumberData = event.target.value;
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  backPage() {
    this.router.navigate(['/login']);
  }

  forgotSubmit() {
    this.verifyFormSubmitted = true;
    if (this.ForgotForm.valid) {
      this.loginFormSubmitting = true;

      const forgotCall = this.loginType === 'client'
        ? this._apiService.clientForgotPhone(this.ForgotForm.value)
        : this._apiService.forgotPhone(this.ForgotForm.value);

      forgotCall.subscribe({
        next: (res: any) => {
          this.loginFormSubmitting = false;
          if (res.status === true) {
            console.log(res);
            if (res.msg == 'Number/Email Not found') {
              this.toastrService.error(res.msg);
            } else {
              this.toastrService.success(res.msg);
              this.phoneid = this.ForgotForm.get('phone')?.value;
              localStorage.setItem('userPhone', this.phoneid);
              this.router.navigate(['/verify-phone']);
            }
          } else {
            this.verifyFormSubmitted = false;
            this.toastrService.error(res.msg, 'Not Found');
          }
        },
        error: (error) => {
          this.toastrService.error(error.error.error, 'Error');
        },
      });
    } else {
      // return;
    }
  }
}
