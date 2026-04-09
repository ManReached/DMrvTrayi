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
    this.addVillageForm = this._FormBuilder.group({
      stateId: new FormControl('', [Validators.required]),
      stateName: new FormControl(''),
      districtId: new FormControl('', [Validators.required]),
      districtName: new FormControl(''),
      blockId: new FormControl('', [Validators.required]),
      blockName: new FormControl(''),
      name: new FormControl('', [
        Validators.required,
        Validators.pattern("^[a-zA-Z -']+"),
      ]),
      status: new FormControl(true),
    });
  }

  // ngOnInit Function
  ngOnInit(): void {
    this.loadAllState();
    // if (this?.data) {
    //   this.session.currentMessage.subscribe((message) => (this.data = message));
    //   this.addVillageForm.get('name')?.patchValue(this.data?.name);
    //   this.addVillageForm
    //     .get('stateId')
    //     ?.patchValue(this.data?.stateId + ',' + this.data.stateName);
    //   this.addVillageForm.get('stateName')?.patchValue(this.data?.stateName);
    //   this.loadDistrictData(this.data?.stateId);
    //   this.addVillageForm
    //     .get('districtId')
    //     ?.patchValue(this.data?.districtId + ',' + this.data.districtName);
    //   this.addVillageForm
    //     .get('districtName')
    //     ?.patchValue(this.data?.districtName);
    //   this.loadBlockData(this.data?.districtId);
    //   this.addVillageForm
    //     .get('blockId')
    //     ?.patchValue(this.data?.blockId + ',' + this.data.blockName);
    //   this.addVillageForm.get('blockName')?.patchValue(this.data?.blockName);
    //   this.addVillageForm.get('id')?.patchValue(this.data?.id);
    //   this.addVillageForm.get('status')?.patchValue(this.data?.status);
    // }
    if (this.data) {
      console.log(this.data);
      this.addVillageForm.get('name')?.patchValue(this.data?.name);
      this.addVillageForm.get('stateId')?.patchValue(this.data?.stateId + ',' + this.data?.stateName);
      this.addVillageForm.get('stateName')?.patchValue(this.data?.stateName);
      this.loadDistrictData(this.data?.stateId);
      this.addVillageForm.get('districtId')?.patchValue(this.data?.districtId + ',' + this.data?.districtName);
      this.addVillageForm.get('districtName')?.patchValue(this.data?.districtName);
      this.loadBlockData(this.data?.districtId);
      this.addVillageForm.get('blockId')?.patchValue(this.data?.blockId + ',' + this.data?.blockName);
      this.addVillageForm.get('blockName')?.patchValue(this.data?.blockName);
      this.addVillageForm.get('id')?.patchValue(this.data?.id);
      this.addVillageForm.get('status')?.patchValue(this.data?.status);

      this.addVillageForm.get('name')?.valueChanges.subscribe((res) => {
        this.changedvalues.name = res;
      });

      this.addVillageForm.get('stateId')?.valueChanges.subscribe((res) => {
        this.changedvalues.stateId = res?.split(',')[0];
        this.changedvalues.stateName = res?.split(',')[1];
      });

      this.addVillageForm.get('stateName')?.valueChanges.subscribe((res) => {
        this.changedvalues.stateName = res;
      });

      this.addVillageForm.get('districtId')?.valueChanges.subscribe((res) => {
        this.changedvalues.districtId = res?.split(',')[0];
        this.changedvalues.districtName = res?.split(',')[1];
      });

      this.addVillageForm.get('districtName')?.valueChanges.subscribe((res) => {
        this.changedvalues.districtName = res;
      });

      this.addVillageForm.get('blockId')?.valueChanges.subscribe((res) => {
        this.changedvalues.blockId = res?.split(',')[0];
        this.changedvalues.blockName = res?.split(',')[1];
      });

      this.addVillageForm.get('blockName')?.valueChanges.subscribe((res) => {
        this.changedvalues.blockName = res;
      });

      this.addVillageForm.get('id')?.valueChanges.subscribe((res) => {
        this.changedvalues.id = res;
      });

      this.addVillageForm.get('status')?.valueChanges.subscribe((res) => {
        this.changedvalues.status = res;
      });

    }
  }

  // Model Close Function
  modalclose() {
    this.modalService.close();
  }

  // FormControl Function
  get formData() {
    return this.addVillageForm.controls;
  }

  // Validate Form Function
  validateForm() {
    for (let i in this.addVillageForm.controls)
      this.addVillageForm.controls[i].markAsTouched();
  }

  // Load All State APIs Function
  loadAllState() {
    this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
      this.dataState = res.data;
    });
  }

  // Change District Function
  changeFunction(event: any) {
    this.editProductCondtion = event.target.value;
    this.DistrcitselectId = event.target.value.split(',')[0];
    this.DistrcitselectName = event.target.value.split(',')[1];
    this.loadBlockData(this.DistrcitselectId);
  }

  // Change State Function
  changeStateFunction(event: any) {
    this.StateselectId = event.target.value.split(',')[0];
    this.StateselectName = event.target.value.split(',')[1];
    this.loadDistrictData(this.StateselectId);
  }

  // Change Block Function
  changeBlockFunction(event: any) {
    this.BlocksId = event.target.value.split(',')[0];
    this.BlocksName = event.target.value.split(',')[1];
  }

  // Load All Active District APIs Function
  loadDistrictData(StateselectId: any) {
    this._apiservice
      .getParticularActiveDistrict(StateselectId, true)
      .subscribe((res: any) => {
        this.DistrictList = res.data;
      });
  }

  // Load All Active District APIs Function
  loadBlockData(StatesId: any) {
    this._apiservice
      .getParticularActiveBlock(StatesId, true)
      .subscribe((res: any) => {
        this.BlockList = res.data;
      });
  }

  // OnSubmit Post & Edit APIs Function
  onSubmit(user: any): void {
    let obj: any = {};
    if (!this.editProductCondtion) {
      obj = this.addVillageForm.value;
      (obj.stateId = this.data?.stateId),
        (obj.stateName = this.data?.stateName),
        (obj.districtId = this.data?.districtId),
        (obj.districtName = this.data?.districtName),
        (obj.blockId = this.data?.blockId),
        (obj.blockName = this.data?.blockName);
    } else {
      obj = this.addVillageForm.value;
      (obj.stateId = this.StateselectId),
        (obj.stateName = this.StateselectName),
        (obj.districtId = this.DistrcitselectId),
        (obj.districtName = this.DistrcitselectName),
        (obj.blockId = this.BlocksId),
        (obj.blockName = this.BlocksName);
    }
    if (this.addVillageForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addVillageForm.valid) {
          this._apiservice.addVillage(obj).subscribe((res: any) => {
            if (res?.status === true) {
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addVillageForm.reset();
              this.router.navigate(['/Village']);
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
        if (this.addVillageForm.valid) {
          this._apiservice
            .editVillage(this.changedvalues, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status === true) {
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addVillageForm.reset();
                this.router.navigate(['/Village']);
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
