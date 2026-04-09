import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../services/api.service';
import { SessionService } from '../services/helper/session.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MatTabChangeEvent } from '@angular/material/tabs';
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
        ])
      ],
      password: ['', [Validators.required]]
    });
    this.loginOtpForm = this._FormBuilder.group({
      phone: [
        '',
        Validators.compose([
          Validators.required,
        ])
      ]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  ngOnInit(): void { }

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

  // Sumit Data with verified Function
  loginDataSubmit(user: any) {
    this.loginFormSubmitted = true;
    console.log('[Login] Form valid:', this.loginForm.valid);
    console.log('[Login] Form errors:', JSON.stringify(this.loginForm.errors));
    console.log('[Login] Form value:', this.loginForm.value);
    Object.keys(this.loginForm.controls).forEach(key => {
      const ctrl = this.loginForm.get(key);
      if (ctrl?.errors) {
        console.log(`[Login] Field '${key}' errors:`, ctrl.errors);
      }
    });
    if (this.loginForm.valid) {
      this.loginFormSubmitting = true;
      console.log('[Login] Calling API login...');
      this._apiService.login(this.loginForm.value).subscribe({
        next: (res: any) => {
          console.log(res);
          this.loginFormSubmitting = false;
          if (res) {
            this.phoneid = this.loginForm.get('phone')?.value;
            console.log(res);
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
              setTimeout(() => {
                this.router.navigate(['/verify-phone']);
              }, 1000);
            }
            else if (res.msg == 'signIn successfully!') {
              this._SessionService.setSesssion({ token: res.data?.token })
              localStorage.setItem('userDetails', JSON.stringify(res.data));
              localStorage.setItem('uid', JSON.stringify(res.data?.data?.id));
              localStorage.setItem('userPermission', res.data?.data?.userPermissions);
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
      this._apiService.forgotPhone(this.loginOtpForm.value).subscribe({
        next: (res: any) => {
          console.log(res);
          this.loginFormSubmitting = false;
          if (res) {
            this.phoneid = this.loginOtpForm.get('phone')?.value;
            console.log(res);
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
