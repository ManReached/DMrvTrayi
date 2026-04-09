import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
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
  LocaSelect = true;
  ThirdSelect = true;
  public data: any;
  addClientForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;
  dropdownSettings: IDropdownSettings = {};
  dataDistrict: any;
  DataCollector: any;
  RoleSelectId: any;
  RoleSelectName: any;
  AllRoles: any;
  editClientCondition: any;
  url: any;
  imageOriginalName: any;
  imageblobName: any;
  imageDataUrl: any;
  Fname: any;
  editimageName: any;
  image: File;
  AllProjects: any;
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
      fullName: new FormControl('', [Validators.required]),
      email: new FormControl(
        '',
        [
          Validators.required,
          Validators.pattern(
            /^[a-zA-Z]+[a-zA-Z0-9._]+@[a-zA-Z]+\.[a-zA-Z.]{2,5}$/
          ),
        ],
      ),
      location: new FormControl('', [Validators.required]),
      phone: new FormControl('',Validators.compose([Validators.required,Validators.pattern(phonepanRegex),])),
      alternatePhone: new FormControl('',Validators.compose([Validators.required,Validators.pattern(phonepanRegex),])),
      password: new FormControl(''),
      projects: new FormControl('', [Validators.required]),
      status: new FormControl(false),
    });
  }

  changes: any;

  ngOnInit(): void {
    this.FirstShow(); 
    this.loadSeparateRoles();
    this.TokenSend = localStorage.getItem('');
    console.log(this.data);
    this.loadDistrictDropdown();
    this.loadDataCollector();
    this.loadRoles();
    if (this.data) {
      this.LocaSelect = false;
      this.editimageName = this.data.photo?.blobName;
      console.log(this.editimageName);
      let proarray : any[''] = [];
      this.data.projects.forEach((element: any) => {
        proarray.push(element.projectId);
        let obj : any = {};
        obj.projectId = element.projectId,
        obj.name = element.name
        this.NewArrayBlockData.push(obj);
      });
      console.log(proarray)
      this.addClientForm.get('projects')?.setValue(proarray);
    }
    this.session.currentMessage.subscribe((message) => (this.data = message));
    this.addClientForm.get('fullName')?.patchValue(this.data?.fullName);
    this.addClientForm.get('email')?.patchValue(this.data?.email);
    this.addClientForm.get('location')?.patchValue(this.data?.location);
    if(this.data) {
      this.addClientForm.get('phone')?.patchValue(this.data?.phone.slice(2, 12));
      this.addClientForm
      .get('alternatePhone')
      ?.patchValue(this.data?.alternatePhone.slice(0, 12));
    }
    this.addClientForm.get('blobName')?.patchValue(this.data?.blobName);
    this.addClientForm.get('photo')?.patchValue(this.data?.photo);
    this.addClientForm.get('password')?.patchValue(this.data?.password);
    this.addClientForm.get('status')?.patchValue(this.data?.status);
  }

  // only number accept function
  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  FirstShow() {
    this.dropdownSettings = {
      idField: 'id',
      textField: 'name',
      enableCheckAll: true,
    };
    this.loadProject();
  }

  onItemSelect(item: any) {
    let NewProjectArray = [];
    console.log('onItemSelect', item);
    this.NewArrayBlockData = [];
    for (let index = 0; index < item.length; index++) {
      const element = item[index];
      console.log(element);
      let obj : any = {};
      obj.projectId = element.id,
      obj.name = element.name
      this.NewArrayBlockData.push(obj);
      NewProjectArray.push(element.id);
    }
    this.addClientForm.get('projects')?.setValue(NewProjectArray);
  }

  onItemDeSelect(item: any) {
    console.log('onItem DeSelect', item);
  }

  onDropDownClose() {
    console.log('dropdown closed');
  }


  onSelectAll() {
    this.onItemSelect(this.AllProjects);
  }

  unselectAll() {
    this.addClientForm.get('projects')?.setValue([]);
  }

  loadSeparateRoles() {
    this._apiservice.particularRoles('client').subscribe((res: any) => {
      this.SeparateRoles = res.data;
      this.RoleSelectId = res.data[0].id;
      this.RoleSelectName = res.data[0].name;
    });
  }

  onSelectFile(event: any): void {
    let data = [...event.target.files];
    this.uploadDoc(data);
    this.myFileInput.nativeElement.value = '';
  }

  uploadDoc(data: any) {
    console.log(data);
    this.Fname = data[0].name;
    console.log(this.Fname);
    const reader = new FileReader();
    const [file] = data;
    reader.readAsDataURL(file);
    reader.onload = () => {
      this.url = reader.result;
    }
     var formData: any = new FormData();
     formData.append('image', data[0]);
     this._apiservice.addImages(formData).subscribe((res: any) => {
     this.imageOriginalName = res.data.originalName;
     this.imageblobName = res.data.blobName;
     this.imageDataUrl = res.data.url;
     console.log(this.imageDataUrl);
    });
  }

  modalclose() {
    this.modalService.close();
  }

  loadRoles() {
    this._apiservice.getRole().subscribe((res: any) => {
      this.AllRoles = res.data;
    });
  }

  loadProject() {
    this._apiservice.getProject().subscribe((res: any) => {
      this.AllProjects = res.data;
    });
  }

  locationevent(event: any) {
    this.LocaSelect = false;
    console.log(event.target.value);
  }

  loadDistrictDropdown() {
    this._apiservice.getAllDistrict().subscribe((res: any) => {
      this.dataDistrict = res.data;
    });
  }

  loadDataCollector() {
    this._apiservice.getDataCollector().subscribe((res: any) => {
      this.DataCollector = res.data;
    });
  }

  FCEvent(event: any) {
    this.ThirdSelect = false;
  }

  get formData() {
    return this.addClientForm.controls;
  }

  validateForm() {
    for (let i in this.addClientForm.controls)
      this.addClientForm.controls[i].markAsTouched();
  }

  onSubmit(user: any): void {
    console.log(user);
    let obj: any = {};
    if (!this.editClientCondition) {
      obj = this.addClientForm.value;
      obj.roleId = this.RoleSelectId, 
      obj.roleName = this.RoleSelectName,
      obj.projects = this.NewArrayBlockData,
      obj.photo = {
        originalName : this.imageOriginalName,
        blobName : this.imageblobName,
        url : this.imageDataUrl
      }
    } else {
      obj = this.addClientForm.value;
      obj.roleId = this.data?.roleId, 
      obj.roleName = this.data?.roleName,
      obj.projects = this.NewArrayBlockData,
      obj.photo = {
        originalName : this.imageOriginalName,
        blobName : this.imageblobName,
        url : this.imageDataUrl
      }
    }
    if (this.addClientForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addClientForm.valid) {
          this._apiservice.addClient(obj).subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addClientForm.reset();
              this.router.navigate(['/client']);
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
      else if(this.data){
        this.addFormSubmitted = true;
        if (this.addClientForm.valid) {
          this._apiservice
            .editClients(obj, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addClientForm.reset();
                this.router.navigate(['/client']);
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
    } 
    else {
      this.validateForm();
    }
  }
}
