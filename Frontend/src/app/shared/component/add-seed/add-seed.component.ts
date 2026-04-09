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
  selector: 'app-add-seed',
  templateUrl: './add-seed.component.html',
  styleUrls: ['./add-seed.component.scss'],
})
export class AddSeedComponent {
  FirstSelect = true;
  public data: any;
  addSeedForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;
  DataCroptype: any;
  CropSelectId: any;
  CropSelectName: any;
  editCropCondition: any;
  CropTypeSelectId: any;
  CropTypeSelectName: any;
  DataCrop: any;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addSeedForm = this._FormBuilder.group({
      cropId: new FormControl('', [Validators.required]),
      cropName: new FormControl(''),
      name: new FormControl('', [Validators.required]),
      status: new FormControl(true),
    });
  }

  ngOnInit(): void {
    this.loadcrop();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addSeedForm
        .get('cropId')
        ?.patchValue(this.data.cropId + ',' + this.data.cropName);
      this.addSeedForm.get('cropName')?.patchValue(this.data.cropName);
      this.addSeedForm.get('name')?.patchValue(this.data?.name);
      this.addSeedForm.get('id')?.patchValue(this.data?.id);
      this.addSeedForm.get('status')?.patchValue(this.data?.status);
    }
  }

  changevent(event: any) {
    this.FirstSelect = false;
    this.editCropCondition = event.target.value;
    this.CropSelectId = event.target.value.split(',')[0];
    this.CropSelectName = event.target.value.split(',')[1];
  }

  modalclose() {
    this.modalService.close();
  }

  loadcrop() {
    this._apiservice.getAllCropActive(true).subscribe((res: any) => {
      this.DataCrop = res.data;
    });
  }
  
  get formData() {
    return this.addSeedForm.controls;
  }

  validateForm() {
    for (let i in this.addSeedForm.controls)
      this.addSeedForm.controls[i].markAsTouched();
  }

  onSubmit(user: any): void {
    console.log(user);
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.addSeedForm.value;
      obj.cropId = this.data?.cropId, 
      obj.cropName = this.data?.cropName;
    } else {
      obj = this.addSeedForm.value;
      obj.cropId = this.CropSelectId, 
      obj.cropName = this.CropSelectName;
    }
    if (this.addSeedForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addSeedForm.valid) {
          this._apiservice.addSeed(obj).subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addSeedForm.reset();
              this.router.navigate(['/seeds']);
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
        if (this.addSeedForm.valid) {
          this._apiservice
            .editSeed(obj, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addSeedForm.reset();
                this.router.navigate(['/seeds']);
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
