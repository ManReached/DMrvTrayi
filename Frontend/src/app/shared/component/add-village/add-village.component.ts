import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-village',
  templateUrl: './add-village.component.html',
  styleUrls: ['./add-village.component.scss'],
})
export class AddVillageComponent {
  public data: any;
  addVillageForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  DistrictList: any;
  BlockList: any;
  editProductCondtion: any;
  dataState: any;
  StateselectId: any;
  StateselectName: any;
  DistrcitselectId: any;
  DistrcitselectName: any;
  BlocksId: any;
  BlocksName: any;


  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addVillageForm = this._FormBuilder.group({
      stateId: new FormControl('', [Validators.required]),
      stateName: new FormControl(''),
      districtId: new FormControl('', [Validators.required]),
      districtName: new FormControl(''),
      blockId: new FormControl('', [Validators.required]),
      blockName: new FormControl(''),
      name: new FormControl('', [Validators.required,Validators.pattern("^[a-zA-Z -']+")]),
      status: new FormControl(false)
    });
  }

  ngOnInit(): void {
    this.loadAllState();
    if (this?.data) {
      this.session.currentMessage.subscribe((message) => (this.data = message));
      this.addVillageForm.get('name')?.patchValue(this.data?.name);
      this.addVillageForm.get('stateId')?.patchValue(this.data?.stateId + ',' + this.data.stateName);
      this.addVillageForm.get('stateName')?.patchValue(this.data?.stateName);
      this.loadStateData(this.data?.stateId);
      this.addVillageForm.get('districtId')?.patchValue(this.data?.districtId + ',' + this.data.districtName);
      this.addVillageForm.get('districtName')?.patchValue(this.data?.districtName);
      this.loadBlockData(this.data?.districtId);
      this.addVillageForm.get('blockId')?.patchValue(this.data?.blockId + ',' + this.data.blockName);
      this.addVillageForm.get('blockName')?.patchValue(this.data?.blockName);
      this.addVillageForm.get('id')?.patchValue(this.data?.id);
      this.addVillageForm.get('status')?.patchValue(this.data?.status);
    }
  }

  modalclose() {
    this.modalService.close();
  }

  get formData() {
    return this.addVillageForm.controls;
  }

  validateForm() {
    for (let i in this.addVillageForm.controls)
      this.addVillageForm.controls[i].markAsTouched();
  }

  loadAllState() {
    this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
      this.dataState = res.data;
    });
  }

  changeFunction(event: any) {
    this.editProductCondtion = event.target.value;
    this.DistrcitselectId = event.target.value.split(',')[0];
    this.DistrcitselectName = event.target.value.split(',')[1];
    this.loadBlockData(this.DistrcitselectId);
  }

  changeStateFunction(event: any) {
    this.StateselectId = event.target.value.split(',')[0];
    this.StateselectName = event.target.value.split(',')[1];
    this.loadStateData(this.StateselectId);
  }

  changeBlockFunction(event: any) {
    this.BlocksId = event.target.value.split(',')[0];
    this.BlocksName = event.target.value.split(',')[1];
  }

  loadStateData(StateselectId: any) {
    this._apiservice
      .getParticularActiveDistrict(StateselectId, true)
      .subscribe((res: any) => {
        this.DistrictList = res.data;
      });
  }

  loadBlockData(StatesId: any) {
    this._apiservice
      .getParticularActiveBlock(StatesId, true)
      .subscribe((res: any) => {
        this.BlockList = res.data;
      });
  }

  onSubmit(user: any): void {
    console.log(user);
    let obj: any = {};
    if (!this.editProductCondtion) {
      obj = this.addVillageForm.value;
      obj.stateId = this.data?.stateId,
      obj.stateName = this.data?.stateName,
      obj.districtId = this.data?.districtId,
      obj.districtName = this.data?.districtName,
      obj.blockId = this.data?.blockId,
      obj.blockName = this.data?.blockName;
    } 
    else {
      obj = this.addVillageForm.value;
      obj.stateId = this.StateselectId,
      obj.stateName = this.StateselectName,
      obj.districtId = this.DistrcitselectId,
      obj.districtName = this.DistrcitselectName,
      obj.blockId = this.BlocksId,
      obj.blockName = this.BlocksName;
    }
    console.log(obj);
    if (this.addVillageForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addVillageForm.valid) {
          this._apiservice.addVillage(obj).subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addVillageForm.reset();
              this.router.navigate(['/village']);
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
        if (this.addVillageForm.valid) {
          this._apiservice
            .editVillage(obj, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addVillageForm.reset();
                this.router.navigate(['/village']);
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
