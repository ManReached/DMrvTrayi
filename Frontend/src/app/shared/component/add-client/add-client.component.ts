import { Component, ViewChild } from '@angular/core';
import {
  FormArray,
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

@Component({
  selector: 'app-add-client',
  templateUrl: './add-client.component.html',
  styleUrls: ['./add-client.component.scss'],
})
export class AddClientComponent {
  @ViewChild('myFileInput') myFileInput: any;
  TokenSend: any;
  public data: any;
  addClientForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  RoleSelectId: any;
  RoleSelectName: any;
  editClientCondition: any;
  url: any;
  imageOriginalName: any;
  imageblobName: any;
  imageDataUrl: any;
  Fname: any;
  editimageName: any;
  image: File;
  AllProjects: any = [];
  SeparateRoles: any;
  NewArrayBlockData: any = [];

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private router: Router,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addClientForm = this._FormBuilder.group({
      fullName: new FormControl('', [
        Validators.required,
        Validators.pattern("^[a-zA-Z -']+"),
      ]),
      email: new FormControl('', [
        Validators.required,
        Validators.pattern(
          /^[a-zA-Z]+[a-zA-Z0-9._]+@[a-zA-Z]+\.[a-zA-Z.]{2,5}$/
        ),
      ]),
      location: new FormControl('', [Validators.required]),
      phone: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(phonepanRegex),
        ])
      ),
      alternatePhone: new FormControl(''),
      password: new FormControl(''),
      // password: new FormControl('', [Validators.pattern(/^(?=.*[a-zA-Z0-9])(?=.*[!@#$%^&*(),.?":{}|<>])[a-zA-Z0-9!@#$%^&*(),.?":{}|<>]{1,8}$/)]),
      projects: new FormControl('', [Validators.required]),
      status: new FormControl(true),
    });
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.loadSeparateRoles();
    this.TokenSend = localStorage.getItem('');
    this.loadProject();
    if (this.data) {
      this.editimageName = this.data.photo?.blobName;
      let proarray: any[''] = [];
      this.data.projects.forEach((element: any) => {
        proarray.push(element.projectId);
        let obj: any = {};
        (obj.projectId = element.projectId), (obj.name = element.name);
        this.NewArrayBlockData.push(obj);
      });
      this.addClientForm.get('projects')?.setValue(proarray);
      this.session.currentMessage.subscribe((message) => (this.data = message));
      this.addClientForm.get('fullName')?.patchValue(this.data?.fullName);
      this.addClientForm.get('email')?.patchValue(this.data?.email);
      this.addClientForm.get('location')?.patchValue(this.data?.location);
      this.addClientForm
        .get('phone')
        ?.patchValue(this.data?.phone.slice(2, 12));
      this.addClientForm
        .get('alternatePhone')
        ?.patchValue(this.data?.alternatePhone.slice(0, 12));
      this.addClientForm.get('blobName')?.patchValue(this.data?.blobName);
      this.addClientForm.get('photo')?.patchValue(this.data?.photo);
      this.addClientForm.get('password')?.patchValue(this.data?.password);
      this.addClientForm.get('status')?.patchValue(this.data?.status);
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
  
  // Project Select Function
  onItemSelect(item: any) {
    let NewProjectArray = [];
    this.NewArrayBlockData = [];
    for (let index = 0; index < item.length; index++) {
      const element = item[index];
      let obj: any = {};
      (obj.projectId = element.id), (obj.name = element.name);
      this.NewArrayBlockData.push(obj);
      NewProjectArray.push(element.id);
    }
    this.addClientForm.get('projects')?.setValue(NewProjectArray);
  }

  // Select All Project Function
  onSelectAll() {
    this.onItemSelect(this.AllProjects);
  }

  // UnSelect All Project Function
  unselectAll() {
    this.addClientForm.get('projects')?.setValue([]);
  }

  // Load Particular Roles APIs Function
  loadSeparateRoles() {
    this._apiservice.particularRoles('client').subscribe((res: any) => {
      this.SeparateRoles = res.data;
      this.RoleSelectId = res.data[0].id;
      this.RoleSelectName = res.data[0].name;
    });
  }

  // Select File Function
  onSelectFile(event: any): void {
    let data = [...event.target.files];
    this.uploadDoc(data);
    this.myFileInput.nativeElement.value = '';
  }

  // Upload File( Image ) Function
  uploadDoc(data: any) {
    this.Fname = data[0].name;
    const reader = new FileReader();
    const [file] = data;
    reader.readAsDataURL(file);
    reader.onload = () => {
      this.url = reader.result;
    };
    var formData: any = new FormData();
    formData.append('image', data[0]);
    this._apiservice.addImages(formData).subscribe((res: any) => {
      this.imageOriginalName = res.data.originalName;
      this.imageblobName = res.data.blobName;
      this.imageDataUrl = res.data.url;
    });
  }

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // Load All Project Function
  loadProject() {
    this._apiservice.getProject().subscribe((res: any) => {
      this.AllProjects = res.data;
    });
  }

  // FormData Control Function
  get formData() {
    return this.addClientForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addClientForm.controls)
      this.addClientForm.controls[i].markAsTouched();
  }

  // OnSubmit Post APIs Function
  onSubmit(user: any): void {
    let obj: any = {};
    if (!this.editClientCondition) {
      obj = this.addClientForm.value;
      obj.roleId = this.RoleSelectId,
      obj.roleName = this.RoleSelectName,
      obj.projects = this.NewArrayBlockData,
      obj.photo = {
          originalName: this.imageOriginalName,
          blobName: this.imageblobName,
          url: this.imageDataUrl,
      };
    } else {
      obj = this.addClientForm.value;
      obj.roleId = this.data?.roleId,
      obj.roleName = this.data?.roleName,
      obj.projects = this.NewArrayBlockData,
      obj.photo = {
          originalName: this.imageOriginalName,
          blobName: this.imageblobName,
          url: this.imageDataUrl,
        };
    }
    if (this.addClientForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addClientForm.valid) {
          this._apiservice.addClient(obj).subscribe({ next : (res: any) => {
            if (res?.status === true) {
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addClientForm.reset();
              this.router.navigate(['/Clients']);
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
        if (this.addClientForm.valid) {
          this._apiservice
            .editClients(obj, this.data?.id)
            .subscribe({ next : (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addClientForm.reset();
                this.router.navigate(['/Clients']);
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
