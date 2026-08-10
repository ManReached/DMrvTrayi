import { Component, OnInit, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../services/api.service';
import { SessionService } from '../services/helper/session.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MatTabChangeEvent } from '@angular/material/tabs';
const phonepanRegex = /^(\d{10}|\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3}))$/;

export interface RoleOption {
  id: 'admin' | 'client' | 'verificationOfficer' | 'warehouseManager';
  label: string;
  icon: string;
  description: string;
}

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

  /** Admin | Client | verificationOfficer | warehouseManager role */
  userType: 'admin' | 'client' | 'verificationOfficer' | 'warehouseManager' = 'admin';

  isRoleDropdownOpen = false;

  roles: RoleOption[] = [
    {
      id: 'admin',
      label: 'Admin',
      icon: 'fa fa-shield',
      description: 'Full system administration'
    },
    {
      id: 'client',
      label: 'Client',
      icon: 'fa fa-user-o',
      description: 'Client dashboard access'
    },
    {
      id: 'verificationOfficer',
      label: 'Verification Officer',
      icon: 'fa fa-check-square-o',
      description: 'Farmer and document verification'
    },
    {
      id: 'warehouseManager',
      label: 'Warehouse Manager',
      icon: 'fa fa-building-o',
      description: 'Warehouse and inventory management'
    }
  ];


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

  ngOnInit(): void {
    if (this.router.url.includes('/warehouse-manager/login')) {
      this.userType = 'warehouseManager';
    }
  }

  /** Switch between Admin, Client, Verification Officer and Warehouse Manager user types */
  setUserType(type: 'admin' | 'client' | 'verificationOfficer' | 'warehouseManager') {
    this.userType = type;
    this.loginFormSubmitted = false;
    this.loginForm.reset();
    this.loginOtpForm.reset();
  }

  toggleRoleDropdown(): void {
    this.isRoleDropdownOpen = !this.isRoleDropdownOpen;
  }

  selectRole(roleId: 'admin' | 'client' | 'verificationOfficer' | 'warehouseManager'): void {
    this.setUserType(roleId);
    this.isRoleDropdownOpen = false;
  }

  getSelectedRole(): RoleOption {
    return this.roles.find(r => r.id === this.userType) || this.roles[0];
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.role-dropdown-container')) {
      this.isRoleDropdownOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.isRoleDropdownOpen = false;
  }

  // check input based on userType
  checkInput(event: any): boolean {
    if (this.userType === 'verificationOfficer' || this.userType === 'warehouseManager') {
      return true; // allow email characters
    }
    return this.numberOnly(event);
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

  // Resolve the correct login API call based on userType
  private getLoginCall(formValue: any) {
    if (this.userType === 'client') {
      return this._apiService.clientLogin(formValue);
    } else if (this.userType === 'verificationOfficer') {
      return this._apiService.verificationOfficerLogin(formValue);
    } else if (this.userType === 'warehouseManager') {
      return this._apiService.warehouseManagerLogin(formValue);
    } else {
      return this._apiService.login(formValue);
    }
  }

  // Resolve the correct OTP login API call based on userType
  private getOtpCall(formValue: any) {
    if (this.userType === 'client') {
      return this._apiService.clientForgotPhone(formValue);
    } else if (this.userType === 'verificationOfficer') {
      return this._apiService.verificationOfficerLoginWithOTP(formValue);
    } else if (this.userType === 'warehouseManager') {
      return this._apiService.warehouseManagerLoginWithOTP(formValue);
    } else {
      return this._apiService.forgotPhone(formValue);
    }
  }

  // Submit Data with verified Function
  loginDataSubmit(user: any) {
    this.loginFormSubmitted = true;
    if (this.loginForm.valid) {
      this.loginFormSubmitting = true;

      let payload = { ...this.loginForm.value };
      if (payload.phone && payload.phone.includes('@')) {
        payload.email = payload.phone;
        delete payload.phone;
      }

      this.getLoginCall(payload).subscribe({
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
          this.loginFormSubmitting = false;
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

      let payload = { ...this.loginOtpForm.value };
      if (payload.phone && payload.phone.includes('@')) {
        payload.email = payload.phone;
        delete payload.phone;
      }

      this.getOtpCall(payload).subscribe({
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
          this.loginFormSubmitting = false;
          this.toastrService.error(error.msg, 'Error');
        },
      });
    }
    else {
      this.validateForm();
    }
  }

}
