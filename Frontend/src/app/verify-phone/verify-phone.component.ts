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

  constructor(
    private router: Router,
    private _FormBuilder: FormBuilder,
    private _apiService: ApiService,
    private toastrService: ToastrService,
    private ngbModal: NgbModal,
    private _SessionService: SessionService
  )
  {
    this.phone = localStorage.getItem('userPhone');
    console.log(this.phone);

    this.verifyFormSubmitted = false;
    this.loginFormSubmitting = false;
    this.verifyForm = this._FormBuilder.group({
      phone: [this.phone, [Validators.required]],
      otp: ['', [Validators.required]]
    });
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
      this._apiService.verify(this.verifyForm.value).subscribe((res: any) => {
        this.loginFormSubmitting = false;
        if (res) {
          // this.phoneid = this.loginForm.get('phone')?.value;
          console.log(res);
            this._SessionService.setSesssion({ token: res.data?.token })
            // this._SessionService.setSesssion({ email: res.data.email })
            localStorage.setItem('userDetails', JSON.stringify(res.data));
            localStorage.setItem('uid', JSON.stringify(res.data?.id));
            this.verifyFormSubmitted = false;
            this.router.navigate(['/dashboard']);
            this.toastrService.success(res.msg);
          }
        else {
          this.verifyFormSubmitted = false;
          this.toastrService.error(res.msg , 'Not Found');
        }
      });
    } else {
      return;
    }
  }
}
