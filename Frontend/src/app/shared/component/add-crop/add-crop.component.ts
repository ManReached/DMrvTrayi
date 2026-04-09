import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-crop',
  templateUrl: './add-crop.component.html',
  styleUrls: ['./add-crop.component.scss'],
})
export class AddCropComponent {
  FirstSelect = true;
  public data: any;
  addCropForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;
  DataCroptype: any;
  CropSelectId: any;
  editCropCondition: any;
  CropSelectName: any;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addCropForm = this._FormBuilder.group({
      cropTypeId: new FormControl('', [Validators.required]),
      cropTypeName: new FormControl(''),
      name: new FormControl('', [Validators.required]),
      status: new FormControl(true),
    });
  }

  ngOnInit(): void {
    this.loadcroptype();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addCropForm
        .get('cropTypeId')
        ?.patchValue(this.data.cropTypeId + ',' + this.data.cropTypeName);
      this.addCropForm.get('cropTypeName')?.patchValue(this.data.cropTypeName);
      this.addCropForm.get('name')?.patchValue(this.data?.name);
      this.addCropForm.get('id')?.patchValue(this.data?.id);
      this.addCropForm.get('status')?.patchValue(this.data?.status);
    }
  }

  changCropevent(event: any) {
    this.FirstSelect = false;
    this.editCropCondition = event.target.value;
    this.CropSelectId = event.target.value.split(',')[0];
    this.CropSelectName = event.target.value.split(',')[1];
  }

  modalclose() {
    this.modalService.close();
  }

  loadcroptype() {
    this._apiservice.getAllActiveCropType(true).subscribe((res: any) => {
      this.DataCroptype = res.data;
    });
  }

  get formData() {
    return this.addCropForm.controls;
  }

  validateForm() {
    for (let i in this.addCropForm.controls)
      this.addCropForm.controls[i].markAsTouched();
  }

  onSubmit(user: any): void {
    console.log(user);
    let obj: any = {};
      if (!this.editCropCondition) {
        obj = this.addCropForm.value;
        obj.cropTypeId = this.data?.cropTypeId,
        obj.cropTypeName = this.data?.cropTypeName;
      } else {
        obj = this.addCropForm.value;
        obj.cropTypeId = this.CropSelectId,
        obj.cropTypeName = this.CropSelectName;
      }
    if (this.addCropForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addCropForm.valid) {
          this._apiservice
            .addCrop(this.addCropForm.value)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addCropForm.reset();
                this.router.navigate(['/crop']);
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
        if (this.addCropForm.valid) {
          this._apiservice
            .editCrop(this.addCropForm.value, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addCropForm.reset();
                this.router.navigate(['/crop']);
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
