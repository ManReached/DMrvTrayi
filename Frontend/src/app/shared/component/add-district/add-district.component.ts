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
  selector: 'app-add-district',
  templateUrl: './add-district.component.html',
  styleUrls: ['./add-district.component.scss'],
})
export class AddDistrictComponent {
  public data: any;
  addDistrictForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  editProductCondtion: any;
  StatesId: any;
  StatesName: any;
  StateList: any = [];
  changedvalues: any = {};


  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addDistrictForm = this._FormBuilder.group({
      name: new FormControl('', [
        Validators.required,
        Validators.pattern("^[a-zA-Z -']+"),
      ]),
      stateId: new FormControl('', [Validators.required]),
      stateName: new FormControl(''),
      status: new FormControl(true),
    });
  }

  // FormData Control Function
  get formData() {
    return this.addDistrictForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addDistrictForm.controls)
      this.addDistrictForm.controls[i].markAsTouched();
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.loadStateData();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this?.data) {
      this.addDistrictForm.get('name')?.patchValue(this.data?.name);
      this.addDistrictForm.get('stateId')?.patchValue(this.data?.stateId + ',' + this.data?.stateName);
      this.addDistrictForm.get('stateName')?.patchValue(this.data?.stateName);
      this.addDistrictForm.get('id')?.patchValue(this.data?.id);
      this.addDistrictForm.get('status')?.patchValue(this.data?.status);
      this.addDistrictForm.get('name')?.valueChanges.subscribe((res) => {
        this.changedvalues.name = res;
      });
      this.addDistrictForm.get('stateId')?.valueChanges.subscribe((res) => {
        this.changedvalues.stateId = res.split(',')[0];
        this.changedvalues.stateName = res.split(',')[1];
      });
      this.addDistrictForm.get('stateName')?.valueChanges.subscribe((res) => {
        this.changedvalues.stateName = res;
      });
      this.addDistrictForm.get('id')?.valueChanges.subscribe((res) => {
        this.changedvalues.id = res;
      });
      this.addDistrictForm.get('status')?.valueChanges.subscribe((res) => {
        this.changedvalues.status = res;
      });
    }
  }

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // Chnage Function Select State
  changeFunction(event: any) {
    this.editProductCondtion = event.target.value;
    this.StatesId = event.target.value.split(',')[0];
    this.StatesName = event.target.value.split(',')[1];
  }

  // Load State APIs Function
  loadStateData() {
    this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
      this.StateList = res.data;
    });
  }

  // OnSubmit Post & EDIT APIs Function
  onSubmit(user: any): void {
    let obj: any = {}; 
    if (!this.editProductCondtion) {
      obj = this.addDistrictForm.value;
      obj.stateId = this.data?.stateId,
      obj.stateName = this.data?.stateName;
    } else {
      obj = this.addDistrictForm.value;
      obj.stateId = this.StatesId, 
      obj.stateName = this.StatesName;
    }
    if (this.addDistrictForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addDistrictForm.valid) {
          this._apiservice.addDistrict(obj).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addDistrictForm.reset();
                this.router.navigate(['/District']);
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
          return;
        }
      } else {
        this.addFormSubmitted = true;
        if (this.addDistrictForm.valid) {
          this._apiservice.editDistrict(this.changedvalues, this.data?.id).subscribe({
            next: (res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addDistrictForm.reset();
                this.router.navigate(['/District']);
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
          return;
        }
      }
    } else {
      this.validateForm();
    }
  }
  
}
