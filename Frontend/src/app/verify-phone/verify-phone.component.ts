import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../services/api.service';
import { SessionService } from '../services/helper/session.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-verify-phone',
  templateUrl: './verify-phone.component.html',
  styleUrls: ['./verify-phone.component.scss'],
})
export class VerifyPhoneComponent implements OnInit {
  public showPassword: boolean;
  public showPasswordOnPress: boolean;
  phone: any;
  verifyForm: FormGroup;
  verifyFormSubmitted: boolean;
  loginFormSubmitting: boolean;
  userData: any;
  Latitude: any;
  Longitude: any;

  /** Read the user type saved at login time */
  loginType: string;

  constructor(
    private router: Router,
    private _FormBuilder: FormBuilder,
    private _apiService: ApiService,
    private toastrService: ToastrService,
    private ngbModal: NgbModal,
    private _SessionService: SessionService
  ) {
    this.phone = localStorage.getItem('userPhone');
    this.loginType = localStorage.getItem('loginType') || 'admin';
    console.log(this.phone, 'loginType:', this.loginType);

    this.verifyFormSubmitted = false;
    this.loginFormSubmitting = false;
    this.verifyForm = this._FormBuilder.group({
      phone: [this.phone, [Validators.required]],
      otp: ['', [Validators.required]],
    });
  }

  get f() {
    return this.verifyForm.controls;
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

  /** Resolve the correct verify API based on loginType */
  private getVerifyCall(formValue: any) {
    if (this.loginType === 'client') {
      return this._apiService.clientVerifyNumber(formValue);
    } else if (this.loginType === 'verificationOfficer') {
      return this._apiService.verificationOfficerVerifyNumber(formValue);
    } else if (this.loginType === 'warehouseManager') {
      if (formValue.phone && formValue.phone.includes('@')) {
        return this._apiService.warehouseManagerVerifyEmail({ email: formValue.phone, otp: formValue.otp });
      }
      return this._apiService.warehouseManagerVerifyNumber(formValue);
    } else {
      return this._apiService.verify(formValue);
    }
  }

  loginDataSubmit() {
    this.verifyFormSubmitted = true;
    if (this.verifyForm.valid) {
      this.loginFormSubmitting = true;

      this.getVerifyCall(this.verifyForm.value).subscribe((res: any) => {
        this.loginFormSubmitting = false;
        if (res.msg !== 'Invalid OTP!') {
          console.log(res);
          localStorage.setItem('Token', res.data?.token);
          this._SessionService.setSesssion({ token: res.data?.token }); // Fix: Interceptor needs lowercase 'token'
          localStorage.setItem('userDetails', JSON.stringify(res.data));
          localStorage.setItem('uid', res.data?.data?.id);
          this.verifyFormSubmitted = false;
          this.router.navigate(['/reset-password']);
          this.toastrService.success(res.msg);
        }
        else {
          this.verifyFormSubmitted = false;
          this.toastrService.error(res.msg, 'Not Found');
        }
      });
    }
  }
}
