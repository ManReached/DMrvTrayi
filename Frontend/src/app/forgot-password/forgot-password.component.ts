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
    this.ForgotForm = this._FormBuilder.group({
      phone: ['',Validators.compose([Validators.required,Validators.pattern(phonepanRegex),]),],
    });
  }

  get f() {
    return this.ForgotForm.controls;
  }

  ngOnInit(): void {}

  // only number accept function
  numberOnly(event: any): boolean {
    console.log(event.target.value);
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  forgotSubmit() {
    this.verifyFormSubmitted = true;
    if (this.ForgotForm.valid) {
      this.loginFormSubmitting = true;
      this._apiService
        .forgotPhone(this.ForgotForm.value)
        .subscribe((res: any) => {
          this.loginFormSubmitting = false;
          if (res) {
            console.log(res);
            if(res.msg == 'Number/Email Not found') {
              this.toastrService.error(res.msg);
            }
            else {
              this.phoneid = this.ForgotForm.get('phone')?.value;
              localStorage.setItem('userPhone', this.phoneid);
              this.router.navigate(['/verify-phone']);
            }
            // else if(res.msg == 'Please verify OTP') {
            //   this._SessionService.setSesssion({ token: res.data?.token })
            //   localStorage.setItem('userDetails', JSON.stringify(res.data));
            //   localStorage.setItem('uid', JSON.stringify(res.data?.id));
            //   localStorage.setItem('userPermission',res.data.roleName);
            //   this.verifyFormSubmitted = false;
            //   // this.router.navigate(['/dashboard']);
            //   this.toastrService.success(res.msg);
            // }
            // this._SessionService.setSesssion({ token: res.data?.token })
            // localStorage.setItem('userDetails', JSON.stringify(res.data));
            // localStorage.setItem('uid', JSON.stringify(res.data?.id));
            // this.verifyFormSubmitted = false;
            // this.router.navigate(['/dashboard']);
            // this.toastrService.success(res.msg);
          } 
          // else {
          //   this.verifyFormSubmitted = false;
          //   this.toastrService.error(res.msg, 'Not Found');
          // }
        });
    } else {
      return;
    }
  }
}
