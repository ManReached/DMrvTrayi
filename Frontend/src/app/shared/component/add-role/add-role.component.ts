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

@Component({
  selector: 'app-add-role',
  templateUrl: './add-role.component.html',
  styleUrls: ['./add-role.component.scss'],
})
export class AddRoleComponent {
  public data: any;
  changedvalues: any = {};
  addRoleForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  heroes = [
    'Dashboard',
    'Profile',
    'Regions',
    'Practice',
    'Projects',
    'Clients',
    'DataCollectors',
    'Farmers',
    'Configurations',
    'MasterScreens',
    // 'Farmers Q&A',
    'Reports',
    'Notifications',
    "DataCollectorTransfer",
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
      name: new FormControl('', [Validators.required,Validators.pattern("^[a-zA-Z -']+")]),
      description: new FormControl('', [
        Validators.required,
        Validators.maxLength(150),
        Validators.pattern('^[a-zA-Z ]*$'),
      ]),
      userPermissions: new FormControl('', [Validators.required]),
      defaultPages: new FormControl(''),
      status: new FormControl(true),
    });
  }

  ngOnInit(): void {
    if (this?.data) {
      this.session.currentMessage.subscribe((message) => (this.data = message));
      this.addRoleForm.get('name')?.patchValue(this.data?.name);
      this.addRoleForm.get('id')?.patchValue(this.data?.id);
      this.addRoleForm.get('description')?.patchValue(this.data?.description);
      this.addRoleForm.get('status')?.patchValue(this.data?.status);
      this.addRoleForm.get('userPermissions')?.patchValue(this.data?.userPermissions);
      this.addRoleForm.get('defaultPages')?.patchValue(this.data?.defaultPages);


      this.addRoleForm.get('name')?.valueChanges.subscribe((res) => {
        this.changedvalues.name = res;
      });
      this.addRoleForm.get('id')?.valueChanges.subscribe((res) => {
        this.changedvalues.id = res;
      });
      this.addRoleForm.get('description')?.valueChanges.subscribe((res) => {
        this.changedvalues.description = res;
      });
      this.addRoleForm.get('status')?.valueChanges.subscribe((res) => {
        this.changedvalues.status = res;
      });
      this.addRoleForm.get('userPermissions')?.valueChanges.subscribe((res) => {
        this.changedvalues.userPermissions = res;
      });
      this.addRoleForm.get('defaultPages')?.valueChanges.subscribe((res) => {
        this.changedvalues.defaultPages = res;
      });
    }
  }

  // Unselect All Permission Function
  unselectAll() {
    this.addRoleForm.get('userPermissions')?.setValue([]);
  }

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // Select All Permission Function
  onSelectAll() {
    this.addRoleForm.get('userPermissions')?.setValue([...this.heroes]);
  }

  // FromControl Function
  get formData() {
    return this.addRoleForm.controls;
  }

  // Validate Function
  validateForm() {
    for (let i in this.addRoleForm.controls)
      this.addRoleForm.controls[i].markAsTouched();
  }

  // Onsubmit Function Post and Edit APIs
  onSubmit(user: any): void {
    if (this.addRoleForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addRoleForm.valid) {
          this._apiservice
            .addRole(this.addRoleForm.value)
            .subscribe((res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addRoleForm.reset();
                this.router.navigate(['/Role']);
                this.toastrService.success(res.msg, '');
              } else {
                this.toastrService.error(res.msg, 'Error');
              }
            });
        } else {
          this.addFormSubmitted = false;
        }
      } else if (this.data) {
        this.addFormSubmitted = true;
        if (this.addRoleForm.valid) {
          this._apiservice
            .editRole(this.changedvalues, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addRoleForm.reset();
                this.router.navigate(['/Role']);
                this.toastrService.success(res.msg, '');
              } else {
                this.toastrService.error(res.msg, 'Error');
              }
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
