import { Component } from '@angular/core';
import {
  FormBuilder,
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
const phonepanRegex = /^(\d{10}|\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3}))$/;
const alterRegex = /^(\d{10}|\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3}))$/;

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss'],
})
export class AddUserComponent {
  addUserForm: FormGroup;
  showPassword: boolean = false;
  showPasswordOnPress: boolean = false;
  RoleId: any;
  RoleName: any;
  Roles: any;
  public data: any;
  loading = true;
  submitted = false;
  editUserCondition: any;
  addFormSubmitted: boolean;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private session: SessionService,
    private router: Router
  ) {
    this.addFormSubmitted = false;
    this.formFunction();
  }

  noWhitespaceValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const isWhitespace = (control.value || '').trim().length === 0;
      return isWhitespace ? { whitespace: true } : null;
    };
  }

  // FromControl Add Function
  formFunction() {
    this.addUserForm = this._FormBuilder.group({
      id: new FormControl(''),
      fullName: ['', [Validators.required]],
      email: new FormControl('', [
        Validators.required,
        Validators.email,
        Validators.pattern(
          '^[a-zA-Z]+[a-zA-Z0-9._%+-]+@[a-zA-Z.-]+.[a-zA-Z.]{2,5}$'
        ),
      ]),
      // password: new FormControl('', [Validators.required]),
      // password: new FormControl('', [Validators.required, Validators.pattern(/^(?=.*[a-zA-Z0-9])(?=.*[!@#$%^&*(),.?":{}|<>])[a-zA-Z0-9!@#$%^&*(),.?":{}|<>]{1,8}$/)]),
      phone: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(phonepanRegex),
        ])
      ),
      photo: new FormControl(''),
      roleId: new FormControl('', [Validators.required]),
      roleName: new FormControl(''),
      status: new FormControl(true),
    });
  }

  ngOnInit(): void {
    this.loadRoles();
    console.log(this.data)
    if (this.data) {
      this.session.currentMessage.subscribe((message) => (this.data = message));
      this.addUserForm.get('id')?.patchValue(this.data.id);
      this.addUserForm.get('fullName')?.patchValue(this.data.fullName);
      this.addUserForm
        .get('roleId')
        ?.patchValue(this.data.roleId + ',' + this.data.roleName+ ','+this.data.userPermissions);
      this.addUserForm.get('roleName')?.patchValue(this.data.roleName);
      this.addUserForm.get('email')?.patchValue(this.data.email);
      this.addUserForm.get('userPermissions')?.patchValue(this.data.userPermissions);
      this.addUserForm.get('password')?.patchValue('123456');
      this.addUserForm.get('phone')?.patchValue(this.data.phone.slice(2, 12));
      this.addUserForm.get('status')?.patchValue(this.data.status);
    }
  }

  // Form Add Control Function
  get formData() {
    return this.addUserForm.controls;
  }

  // Validation Add Function
  validateForm() {
    for (let i in this.addUserForm.controls)
      this.addUserForm.controls[i].markAsTouched();
  }

  // Load All Roles APIs Function
  loadRoles() {
    this._apiservice.getRoleActive(true).subscribe((res: any) => {
      this.Roles = res.data;
    });
  }

  wholeData: any;

  // Select Role Dropdown Function
  changeFunction(event: any) {
    this.editUserCondition = event.target.value;
    this.RoleId = event.target.value.split(',')[0];
    this.RoleName = event.target.value.split(',')[1];
    this.wholeData = event.target.value.split(',').slice(2,50);
    console.log(this.wholeData);
    console.log(this.RoleId);
    console.log(this.RoleName);
  }

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // only number accept function
  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  // Post APIs Integrate Submit & Edit Function
  onSubmit(user: any): void {
    let obj: any = {};
    if (!this.editUserCondition) {
      obj = this.addUserForm.value;
      obj.password = '123456',
      obj.roleId = this.data?.roleId, obj.roleName = this.data?.role;
      obj.userPermissions = [this.data?.role];
    } else {
      obj = this.addUserForm.value;
      obj.password = '123456',
      obj.roleId = this.RoleId,
      obj.roleName = this.RoleName,
      obj.userPermissions = this.wholeData;
    }
    if (this.addUserForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addUserForm.valid) {
          this._apiservice.addUser(obj).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addUserForm.reset();
                this.router.navigate(['/User']);
                this.toastrService.success(res.msg, '');
              } else {
                this.toastrService.error(res.msg, 'Error');
              }
            },
            error: (error) => {
              this.toastrService.error(error.error.error, 'Error');
            },
          });
        } else {
          this.addFormSubmitted = false;
        }
      } else if (this.data) {
        this.addFormSubmitted = true;
        if (this.addUserForm.valid) {
          this._apiservice.editUser(obj, this.data?.id).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addUserForm.reset();
                this.router.navigate(['/User']);
                this.toastrService.success(res.msg, '');
              } else {
                this.toastrService.error(res.msg, 'Error');
              }
            },
            error: (error) => {
              this.toastrService.error(error.error.error, 'Error');
            },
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
