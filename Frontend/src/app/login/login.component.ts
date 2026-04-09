import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../services/api.service';
import { SessionService } from '../services/helper/session.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MatTabChangeEvent } from '@angular/material/tabs';
const phonepanRegex = /^(\d{10}|\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3}))$/;

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  firstForm = true;
  public showPassword: boolean;
  public showPasswordOnPress: boolean;
  phoneid: any;
  loginForm: FormGroup;
  loginOtpForm: FormGroup;
  loginFormSubmitted: boolean;
  loginFormSubmitting: boolean;
  userData: any;
  Latitude: any;
  Longitude: any;

  /** Admin | Client toggle */
  userType: 'admin' | 'client' = 'admin';

  constructor(
    private router: Router,
    private _FormBuilder: FormBuilder,
    private _apiService: ApiService,
    private toastrService: ToastrService,
    private ngbModal: NgbModal,
    private _SessionService: SessionService
  ) {
    this.loginFormSubmitted = false;
    this.loginFormSubmitting = false;
    this.loginForm = this._FormBuilder.group({
      phone: [
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(phonepanRegex),
        ])
      ],
      password: ['', [Validators.required]]
    });
    this.loginOtpForm = this._FormBuilder.group({
      phone: [
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(phonepanRegex),
        ])
      ]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  ngOnInit(): void { }

  /** Switch between Admin and Client user types */
  setUserType(type: 'admin' | 'client') {
    this.userType = type;
    this.loginFormSubmitted = false;
    this.loginForm.reset();
    this.loginOtpForm.reset();
  }

  // only number accept function
  numberOnly(event: any): boolean {
    console.log(event.target.value);
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  // Forgot button Function
  forgot() {
    localStorage.setItem('loginType', this.userType);
    this.router.navigate(['/forgot-password']);
  }

  // FormControl Function
  get formData() {
    return this.loginForm.controls;
  }

  // Validate Function
  validateForm() {
    for (let i in this.loginForm.controls)
      this.loginForm.controls[i].markAsTouched();
  }

  // Submit Data with verified Function
  loginDataSubmit(user: any) {
    this.loginFormSubmitted = true;
    if (this.loginForm.valid) {
      this.loginFormSubmitting = true;

      const loginCall = this.userType === 'client'
        ? this._apiService.clientLogin(this.loginForm.value)
        : this._apiService.login(this.loginForm.value);

      loginCall.subscribe({
        next: (res: any) => {
          console.log(res);
          this.loginFormSubmitting = false;
          if (res) {
            this.phoneid = this.loginForm.get('phone')?.value;
            if (res.msg == 'Number/Email Not found') {
              this.toastrService.error(res.msg);
            }
            else if (res.msg == 'InValid Password!') {
              this.toastrService.error(res.msg);
            }
            else if (res.status == false) {
              this.toastrService.error(res.msg);
            }
            else if (res.msg !== 'signIn successfully!') {
              this.toastrService.success(res.msg);
              this.phoneid = this.loginForm.get('phone')?.value;
              localStorage.setItem('userPhone', this.phoneid);
              localStorage.setItem('loginType', this.userType);
              setTimeout(() => {
                this.router.navigate(['/verify-phone']);
              }, 1000);
            }
            else if (res.msg == 'signIn successfully!') {
              this._SessionService.setSesssion({ token: res.data?.token })
              localStorage.setItem('userDetails', JSON.stringify(res.data));
              localStorage.setItem('uid', JSON.stringify(res.data?.data?.id));
              localStorage.setItem('userPermission', res.data?.data?.userPermissions);
              localStorage.setItem('loginType', this.userType);
              console.log(res.data?.data?.userPermissions);
              this.loginFormSubmitted = false;
              this.router.navigate(['/Dashboard']);
              this.toastrService.success(res.msg);
            }
            else {
              this.toastrService.error(res.msg, 'Not Found');
            }
          }
          else {
            this.toastrService.error(res.msg, 'Not Found');
            this.loginFormSubmitted = false;
          }
        },
        error: (error) => {
          this.toastrService.error(error.msg, 'Error');
        },
      });
    }
    else {
      this.validateForm();
    }
  }

  loginOtpSubmit(user: any) {
    this.loginFormSubmitted = true;
    if (this.loginOtpForm.valid) {
      this.loginFormSubmitting = true;

      const otpCall = this.userType === 'client'
        ? this._apiService.clientForgotPhone(this.loginOtpForm.value)
        : this._apiService.forgotPhone(this.loginOtpForm.value);

      otpCall.subscribe({
        next: (res: any) => {
          console.log(res);
          this.loginFormSubmitting = false;
          if (res) {
            this.phoneid = this.loginOtpForm.get('phone')?.value;
            if (res.msg == 'Number/Email Not found') {
              this.toastrService.error(res.msg);
            }
            else if (res.status == false) {
              this.toastrService.error(res.msg);
            }
            else if (res.msg !== 'signIn successfully!') {
              this.toastrService.success(res.msg);
              this.phoneid = this.loginOtpForm.get('phone')?.value;
              localStorage.setItem('userPhone', this.phoneid);
              localStorage.setItem('loginType', this.userType);
              setTimeout(() => {
                this.router.navigate(['/verify-phone']);
              }, 1000);
            }
            else {
              this.toastrService.error(res.msg, 'Not Found');
            }
          }
          else {
            console.log('123');
            this.toastrService.error(res.msg, 'Not Found');
            this.loginFormSubmitted = false;
          }
        },
        error: (error) => {
          this.toastrService.error(error.msg, 'Error');
        },
      });
    }
    else {
      this.validateForm();
    }
  }

}
