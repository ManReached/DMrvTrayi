import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-notification',
  templateUrl: './add-notification.component.html',
  styleUrls: ['./add-notification.component.scss'],
})
export class AddNotificationComponent {
  FirstRole = true;
  public data: any;
  addNotificationForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;
  DataCroptype: any;
  RoleSelectId: any;
  RoleSelectName: any;
  editNotificationCondition: any;
  DataCrop: any;
  dataSourceRole: any;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addNotificationForm = this._FormBuilder.group({
      title: new FormControl('', [Validators.required]),
      description: new FormControl('', [Validators.required]),
      roleId: new FormControl('', [Validators.required]),
      roleName: new FormControl(''),
      status: new FormControl(true),
    });
  }

  ngOnInit(): void {
    this.loadRoles();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addNotificationForm
        .get('roleId')
        ?.patchValue(this.data.roleId + ',' + this.data.roleName);
      this.addNotificationForm.get('roleName')?.patchValue(this.data.roleName);
      this.addNotificationForm.get('title')?.patchValue(this.data?.title);
      this.addNotificationForm
        .get('description')
        ?.patchValue(this.data?.description);
      this.addNotificationForm.get('id')?.patchValue(this.data?.id);
      this.addNotificationForm.get('status')?.patchValue(this.data?.status);
    }
  }

  changeFunction(event: any) {
    this.FirstRole = false;
    this.editNotificationCondition = event.target.value;
    this.RoleSelectId = event.target.value.split(',')[0];
    this.RoleSelectName = event.target.value.split(',')[1];
  }

  modalclose() {
    this.modalService.close();
  }

  // Load Role API Call
  loadRoles() {
    this._apiservice.getRoleActive(true).subscribe((res: any) => {
      this.dataSourceRole = res.data;
    });
  }

  get formData() {
    return this.addNotificationForm.controls;
  }

  validateForm() {
    for (let i in this.addNotificationForm.controls)
      this.addNotificationForm.controls[i].markAsTouched();
  }

  onSubmit(user: any): void {
    console.log(user);
    let obj: any = {};
    if (!this.editNotificationCondition) {
      obj = this.addNotificationForm.value;
      (obj.roleId = this.data?.roleId), (obj.roleName = this.data?.roleName);
    } else {
      obj = this.addNotificationForm.value;
      (obj.roleId = this.RoleSelectId), (obj.roleName = this.RoleSelectName);
    }
    if (this.addNotificationForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addNotificationForm.valid) {
          this._apiservice.addNotification(obj).subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addNotificationForm.reset();
              this.router.navigate(['/notification']);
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
        if (this.addNotificationForm.valid) {
          this._apiservice
            .editNotification(obj, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addNotificationForm.reset();
                this.router.navigate(['/notification']);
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
}
