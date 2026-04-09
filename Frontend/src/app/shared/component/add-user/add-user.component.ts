import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
// import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';
// import { CommonService } from 'src/app/services/common.service';
// import { DataShareService } from 'src/app/services/data-share.service';
// import { ROLES__URLS } from 'src/core/configurations/url';
// import { HttpMethod } from 'src/core/enums/http-handler.enum';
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
  selectRole = false;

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

  formFunction() {
    this.addUserForm = this._FormBuilder.group({
      id: new FormControl(''),
      fullName: new FormControl('', [Validators.required]),
      email: new FormControl('', [
        Validators.required,
        Validators.email,
        Validators.pattern(
          '^[a-zA-Z]+[a-zA-Z0-9._%+-]+@[a-zA-Z.-]+.[a-zA-Z.]{2,5}$'
        ),
      ]),
      password: new FormControl('', [Validators.required]),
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
      status: false,
    });
  }

  ngOnInit(): void {
    this.loadRoles();
    if (this.data) {
      this.session.currentMessage.subscribe((message) => (this.data = message));
      this.selectRole = false;
      this.addUserForm.get('id')?.patchValue(this.data.id);
      this.addUserForm.get('fullName')?.patchValue(this.data.fullName);
      this.addUserForm
        .get('roleId')
        ?.patchValue(this.data.roleId + ',' + this.data.roleName);
      this.addUserForm.get('roleName')?.patchValue(this.data.roleName);
      this.addUserForm.get('email')?.patchValue(this.data.email);
      this.addUserForm.get('password')?.patchValue('123456');
      this.addUserForm.get('phone')?.patchValue(this.data.phone.slice(2, 12));
      this.addUserForm.get('status')?.patchValue(this.data.status);
    }
  }

  get formData() {
    return this.addUserForm.controls;
  }

  validateForm() {
    for (let i in this.addUserForm.controls)
      this.addUserForm.controls[i].markAsTouched();
  }

  loadRoles() {
    this._apiservice.getRoleActive(true).subscribe((res: any) => {
      this.Roles = res.data;
    });
  }

  changeFunction(event: any) {
    this.editUserCondition = event.target.value;
    this.RoleId = event.target.value.split(',')[0];
    this.RoleName = event.target.value.split(',')[1];
    this.selectRole = false;
  }

  modalclose() {
    this.modalService.close();
  }

  onSubmit(user: any): void {
    console.log(user);
    let obj: any = {};
    if (!this.editUserCondition) {
      obj = this.addUserForm.value;
      obj.roleId = this.data?.roleId, 
      obj.roleName = this.data?.role;
      obj.userPermissions = [this.data?.role];
    } else {
      obj = this.addUserForm.value;
      obj.roleId = this.RoleId,
      obj.roleName = this.RoleName,
      obj.userPermissions = [this.RoleName];
    }
    if (this.addUserForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addUserForm.valid) {
          this._apiservice.addUser(obj).subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addUserForm.reset();
              this.router.navigate(['/user']);
              this.toastrService.success(res.msg, '');
            } else {
              this.toastrService.error(res.msg, 'Error');
            }
          });
        } else {
          this.addFormSubmitted = false;
          // return;
        }
      } else if (this.data) {
        this.addFormSubmitted = true;
        if (this.addUserForm.valid) {
          this._apiservice
            .editUser(obj, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addUserForm.reset();
                this.router.navigate(['/user']);
                this.toastrService.success(res.msg, '');
              } else {
                this.toastrService.error(res.msg, 'Error');
              }
            });
        } else {
          this.addFormSubmitted = false;
          // return;
        }
      }
    } else {
      this.validateForm();
    }
  }

  // only number accept function
  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }
}
