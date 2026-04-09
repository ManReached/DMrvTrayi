import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-block',
  templateUrl: './add-block.component.html',
  styleUrls: ['./add-block.component.scss'],
})
export class AddBlockComponent {
  public data: any;
  addBlockForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  DistrictList: any;
  editProductCondtion: any;
  StatesId: any;
  StatesName: any;
  FirstDistrict = true;
  FirstState = true;
  dataState: any;
  DisId: any;
  DisName: any;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addBlockForm = this._FormBuilder.group({
      stateId: new FormControl('', [Validators.required]),
      stateName: new FormControl(''),
      districtId: new FormControl('', [Validators.required]),
      districtName: new FormControl(''),
      name: new FormControl('', [Validators.required,Validators.pattern("^[a-zA-Z -']+")]),
      status: new FormControl(false),
    });
  }

  ngOnInit(): void {
    console.log(this.data);
    this.loadAllState();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.loadStateData(this.data?.stateId);
      this.addBlockForm.get('name')?.patchValue(this.data?.name);
      this.addBlockForm
        .get('stateId')
        ?.patchValue(this.data.stateId + ',' + this.data.stateName);
      this.addBlockForm.get('stateName')?.patchValue(this.data.stateName);
      this.addBlockForm
        .get('districtId')
        ?.patchValue(this.data.districtId + ',' + this.data.districtName);
      this.addBlockForm.get('districtName')?.patchValue(this.data.districtName);
      this.addBlockForm.get('id')?.patchValue(this.data?.id);
      this.addBlockForm.get('status')?.patchValue(this.data?.status);
    }
  }

  modalclose() {
    this.modalService.close();
  }

  get formData() {
    return this.addBlockForm.controls;
  }

  validateForm() {
    for (let i in this.addBlockForm.controls)
      this.addBlockForm.controls[i].markAsTouched();
  }

  loadAllState() {
    this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
      this.dataState = res.data;
    });
  }

  changeFunction(event: any) {
    this.FirstDistrict = false;
    this.editProductCondtion = event.target.value;
    this.StatesId = event.target.value.split(',')[0];
    this.StatesName = event.target.value.split(',')[1];
  }

  changeStateFunction(event: any) {
    this.FirstState = false;
    this.DisId = event.target.value.split(',')[0];
    this.DisName = event.target.value.split(',')[1];
    this.loadStateData(this.DisId);
  }

  loadStateData(DisId: any) {
    this._apiservice
      .getParticularActiveDistrict(DisId, true)
      .subscribe((res: any) => {
        this.DistrictList = res.data;
      });
  }

  onSubmit(user: any): void {
    console.log(user);
    let obj: any = {};
    if (!this.editProductCondtion) {
      obj = this.addBlockForm.value;
      obj.stateId = this.data?.stateId,
      obj.stateName = this.data?.stateName,
      obj.districtId = this.data?.districtId,
      obj.districtName = this.data?.districtName;
    } 
    else {
      obj = this.addBlockForm.value;
      obj.stateId = this.DisId,
      obj.stateName = this.DisName,
      obj.districtId = this.StatesId,
      obj.districtName = this.StatesName;
    }
    console.log(obj);
    if (this.addBlockForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addBlockForm.valid) {
          this._apiservice.addBlock(obj).subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addBlockForm.reset();
              this.router.navigate(['/block']);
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
        if (this.addBlockForm.valid) {
          this._apiservice
            .editBlock(obj, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addBlockForm.reset();
                this.router.navigate(['/block']);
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
