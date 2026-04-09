import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../services/api.service';
import { SessionService } from '../services/helper/session.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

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
  )
  {
    this.loginFormSubmitted = false;
    this.loginFormSubmitting = false;
    this.loginForm = this._FormBuilder.group({
      phone: ['', [Validators.required]],
      password: ['', [Validators.required]],
    });
  }

  get f() {
    return this.loginForm.controls;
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

  forgot() {
    this.router.navigate(['/forgot-password']);
  }

  loginDataSubmit() {
    this.loginFormSubmitted = true;
    if (this.loginForm.valid) {
      this.loginFormSubmitting = true;
      this._apiService.login(this.loginForm.value).subscribe((res: any) => {
        console.log(res);
        this.loginFormSubmitting = false;
        if (res) {
          this.phoneid = this.loginForm.get('phone')?.value;
          console.log(res);
          if(res.msg == 'Number/Email Not found') {
            this.toastrService.error(res.msg);
          }
          else if(res.msg == 'Please verify your Number!') {
            this.phoneid = this.loginForm.get('phone')?.value;
            localStorage.setItem('userPhone', this.phoneid);
            this.router.navigate(['/verify-phone']);
          }
          else if(res.msg == 'signIn successfully!') {
            this._SessionService.setSesssion({ token: res.data?.token })
            localStorage.setItem('userDetails', JSON.stringify(res.data));
            localStorage.setItem('uid', JSON.stringify(res.data?.id));
            localStorage.setItem('userPermission',res.data.roleName);
            this.loginFormSubmitted = false;
            this.router.navigate(['/dashboard']);
            this.toastrService.success(res.msg);
          }
        } 
        else {
          console.log('123');
          this.toastrService.error(res.msg , 'Not Found');
          this.loginFormSubmitted = false;
        }
      });
    } 
    else {
      return;
      // this.toastrService.error(res.msg , 'Not Found');
    }
  }

}
