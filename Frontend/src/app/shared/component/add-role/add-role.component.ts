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
  selector: 'app-add-role',
  templateUrl: './add-role.component.html',
  styleUrls: ['./add-role.component.scss'],
})
export class AddRoleComponent {
  public data: any;
  addRoleForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  heroes = [
    'Dashboard',
    'Profile',
    'Regions',
    'Projects',
    'Clients',
    'Data Collectors',
    'Farmers',
    'Interventions',
    'Farmers Q&A',
    'Reports',
    'Notifications',
  ];

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addRoleForm = this._FormBuilder.group({
      name: new FormControl('', [Validators.required]),
      description: new FormControl('', [
        Validators.required,
        Validators.maxLength(150),
        Validators.pattern('^[a-zA-Z ]*$'),
      ]),
      userPermissions: new FormControl('', [Validators.required]),
      defaultPages: new FormControl(''),
      status: new FormControl(false),
    });
  }

  ngOnInit(): void {
    if (this?.data) {
      this.session.currentMessage.subscribe((message) => (this.data = message));
      this.addRoleForm.get('name')?.patchValue(this.data?.name);
      this.addRoleForm.get('id')?.patchValue(this.data?.id);
      this.addRoleForm.get('description')?.patchValue(this.data?.description);
      this.addRoleForm.get('status')?.patchValue(this.data?.status);
      this.addRoleForm
        .get('userPermissions')
        ?.patchValue(this.data?.userPermissions);
      this.addRoleForm.get('defaultPages')?.patchValue(this.data?.defaultPages);
    }
  }

  unselectAll() {
    this.addRoleForm.get('userPermissions')?.setValue([]);
  }

  modalclose() {
    this.modalService.close();
  }

  onSelectAll() {
    this.addRoleForm.get('userPermissions')?.setValue([...this.heroes]);
  }

  get formData() {
    return this.addRoleForm.controls;
  }

  validateForm() {
    for (let i in this.addRoleForm.controls)
      this.addRoleForm.controls[i].markAsTouched();
  }

  onSubmit(user: any): void {
    console.log(user);
    if (this.addRoleForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addRoleForm.valid) {
          this._apiservice
            .addRole(this.addRoleForm.value)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addRoleForm.reset();
                this.router.navigate(['/role']);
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
        if (this.addRoleForm.valid) {
          this._apiservice
            .editRole(this.addRoleForm.value, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addRoleForm.reset();
                this.router.navigate(['/role']);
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
