import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../services/api.service';
import { SessionService } from '../services/helper/session.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent implements OnInit {
  public showPassword: boolean;
  public showPasswordOnPress: boolean;
  phone: any;
  verifyForm: FormGroup;
  verifyFormSubmitted: boolean;
  loginFormSubmitting: boolean;
  showConfirmPassword = false;
  confirmPasswordType = 'password'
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
    this.phone = localStorage.getItem('uid');
    console.log(this.phone);

    this.verifyFormSubmitted = false;
    this.loginFormSubmitting = false;
    this.verifyForm = this._FormBuilder.group({
      password: ['', [Validators.required]]
      // password: ['', [Validators.required, Validators.pattern(/^(?=.*[a-zA-Z0-9])(?=.*[!@#$%^&*(),.?":{}|<>])[a-zA-Z0-9!@#$%^&*(),.?":{}|<>]{1,8}$/)]]
    });
  }

  // FormControl Function
  get formData() {
    return this.verifyForm.controls;
  }

  get f() {
    return this.verifyForm.controls;
  }

  ngOnInit(): void {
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

  loginDataSubmit() {
    this.verifyFormSubmitted = true;
    if (this.verifyForm.valid) {
      this.loginFormSubmitting = true;

      const loginType = localStorage.getItem('loginType') || 'admin';
      const updateCall = loginType === 'client'
        ? this._apiService.clientUpdate(this.verifyForm.value, this.phone)
        : (loginType === 'warehouseManager'
          ? this._apiService.warehouseManagerUpdate(this.verifyForm.value, this.phone)
          : this._apiService.reset(this.verifyForm.value, this.phone));

      updateCall.subscribe((res: any) => {
        this.loginFormSubmitting = false;
        if (res) {
          console.log(res);
          localStorage.setItem('Token', res.data?.JWT_token);
          this._SessionService.setSesssion({ token: res.data?.JWT_token })
          localStorage.setItem('userDetails', JSON.stringify(res.data));
          localStorage.setItem('uid', JSON.stringify(res.data?.id));
          localStorage.setItem('userPermission', res?.data?.userPermissions);
          this.verifyFormSubmitted = false;
          this.router.navigate(['/login']);
          this.toastrService.success(res.msg);
        }
        else {
          this.verifyFormSubmitted = false;
          this.toastrService.error(res.msg, 'Not Found');
        }
      });
    } else {
      return;
    }
  }
}
