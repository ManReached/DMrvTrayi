import { Component } from '@angular/core';
import {
  FormArray,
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
  selector: 'app-add-intervention',
  templateUrl: './add-intervention.component.html',
  styleUrls: ['./add-intervention.component.scss'],
})
export class AddInterventionComponent {
  FirstSelect = true;
  SecondSelect = true;
  editCropCondition: any;
  CropTypeSelectId: any;
  CropTypeSelectName: any;
  CropSelectId: any;
  CropSelectName: any;
  CategorySelectId: any;
  CategorySelectName: any;
  dataCroptype: any;
  public data: any;
  addInteventionForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;
  FirstGetId: any;
  dataCrop: any;
  activitiesData: any;
  dataCategory: any;
  editDataCondition: any;
  NewArrayData: any[] = [];

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addInteventionForm = this._FormBuilder.group({
      name: new FormControl('', [Validators.required]),
      cropTypeId: new FormControl('', [Validators.required]),
      cropTypeName: new FormControl(''),
      cropId: new FormControl('', [Validators.required]),
      cropName: new FormControl(''),
      pop: this._FormBuilder.array([]),
      status: new FormControl(false),
      isBaselineDefault: new FormControl(false),
    });
  }

  ngOnInit(): void {
    this.loadcroptype();
    this.loadAllCategory();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addInteventionForm.get('name')?.patchValue(this.data?.name);
      this.addInteventionForm
        .get('cropTypeId')
        ?.patchValue(this.data.cropTypeId + ',' + this.data.cropTypeName);
      this.addInteventionForm
        .get('cropTypeName')
        ?.patchValue(this.data.cropTypeName);
      this.addInteventionForm
        .get('cropId')
        ?.patchValue(this.data.cropId + ',' + this.data.cropName);
      this.addInteventionForm.get('cropName')?.patchValue(this.data.cropName);
      this.addInteventionForm.get('id')?.patchValue(this.data?.id);
      this.addInteventionForm.get('status')?.patchValue(this.data?.status);
      this.addInteventionForm
        .get('isBaselineDefault')
        ?.patchValue(this.data?.isBaselineDefault);

      this.editCrop(this.data.cropTypeId);
      for (let index = 0; index < this.data?.pop?.length; index++) {
        const element = this.data?.pop[index];
        let formGroup = this.addServiceGroup(element);
        this.addPoProws.push(formGroup);
        if (element.popId) {
          this.loadActivities(element.popId, formGroup);
        }
      }
    }
  }

  get formData() {
    return this.addInteventionForm.controls;
  }

  validateForm() {
    for (let i in this.addInteventionForm.controls)
      this.addInteventionForm.controls[i].markAsTouched();
  }

  modalclose() {
    this.modalService.close();
  }

  loadcroptype() {
    this._apiservice.getAllActiveCropType(true).subscribe((res: any) => {
      this.dataCroptype = res.data;
    });
  }

  loadCrop(FirstGetId: any) {
    this._apiservice
      .getperticularActiveCrop(FirstGetId, true)
      .subscribe((res: any) => {
        this.dataCrop = res.data;
      });
  }

  editCrop(CropTypeSelectId: any) {
    this._apiservice
      .getperticularCrop(CropTypeSelectId)
      .subscribe((res: any) => {
        this.dataCrop = res.data;
      });
  }

  changCropTypevent(event: any) {
    this.FirstSelect = false;
    this.editCropCondition = event.target.value;
    this.CropTypeSelectId = event.target.value.split(',')[0];
    this.loadCrop(this.CropTypeSelectId);
    this.CropTypeSelectName = event.target.value.split(',')[1];
  }

  changCropevent(event: any) {
    this.SecondSelect = false;
    this.CropSelectId = event.target.value.split(',')[0];
    this.CropSelectName = event.target.value.split(',')[1];
  }

  changSrnoevent(event: any) {
    this.CropTypeSelectId = event.target.value.split(',')[0];
    this.CropTypeSelectName = event.target.value.split(',')[1];
  }

  changCategoryevent(event: any, popForm: any) {
    this.editDataCondition = event.target.value;
    let PopSelected = this.dataCategory.find(
      (s: any) => s.id == this.editDataCondition
    );
    console.log(event.target);
    popForm.get('popName').setValue(PopSelected.modelName);
    console.log(PopSelected);
    this.loadActivities(PopSelected.id, popForm);
  }

  onItemActivityselect(item: any, popForm: any) {
    console.log(item);
    this.NewArrayData = [];
    const ActivityFinalArray = [];
    popForm.get('activities').setValue([]);

    for (let index = 0; index < item.length; index++) {
      const elementSecond = item[index];

      ActivityFinalArray.push(elementSecond.fieldName);
    }
    popForm.get('activities').setValue(ActivityFinalArray);
  }

  getActivityform(elementSecond: any) {
    return this._FormBuilder.group({
      fieldName: elementSecond.fieldName,
    });
  }

  unselectAll(popForm: any) {
    popForm.get('activities').setValue([]);
  }
  clearFormArray(formArray: FormArray) {
    for (let i = 0; i < formArray?.controls?.length; i++) {
      formArray.removeAt(i);
    }
  }
  loadAllCategory() {
    this._apiservice.getAllCategory().subscribe((res: any) => {
      this.dataCategory = res.data;
    });
  }

  // only number accept function
  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  loadActivities(CategorySelectId: any, formGroup: FormGroup) {
    this._apiservice
      .particularActiveCategory(CategorySelectId, true)
      .subscribe((res: any) => {
        this.activitiesData = res.data[0]?.fields;
        console.log(this.activitiesData);
        formGroup.get('activityList')?.setValue(this.activitiesData);
      });
  }

  get addPoProws() {
    return <FormArray>this.addInteventionForm.get('pop');
  }

  removeservice(index: any): void {
    const formArray: FormArray = this.addInteventionForm.get(
      'pop'
    ) as FormArray;
    formArray.removeAt(index);
  }

  private addServiceGroup(data?: any): FormGroup {
    let selectedDistrict = [];
    return this._FormBuilder.group({
      sno: [data?.sno || ''],
      popId: [data?.popId || ''],
      popName: [data?.popName || ''],
      shortName: [data?.shortName || ''],
      status: [data?.status || ''],
      activities: [data?.activities],
      activityList: [],
    });
  }

  addPoPButton(length: any) {
    console.log(length);
    this.addPoProws.push(this.addServiceGroup(this.data));
  }

  // onSubmit(user: any) {
  //   console.log(user);
  //   let obj: any = this.addInteventionForm.value;
  //   const activityFirstArray = [];
  //   for (let index = 0; index < obj.pop.length; index++) {
  //     const element = obj.pop[index];
  //     activityFirstArray.push({
  //       popId: element.popId,
  //       popName: element.popName,
  //       shortName: element.shortName,
  //       sno: element.sno,
  //       status: element.status,
  //       activities: element.activities,
  //     });
  //   }
  //   console.log(activityFirstArray);
  //   let objNew = {
  //     cropId: this.CropSelectId,
  //     cropName: this.CropSelectName,
  //     cropTypeId: this.CropTypeSelectId,
  //     cropTypeName: this.CropTypeSelectName,
  //     isBaselineDefault: obj.isBaselineDefault,
  //     name: obj.name,
  //     pop: activityFirstArray,
  //     status: obj.status,
  //   };
  //   (obj.pop = obj.pop.map((r: any) => {
  //     delete r.activityList;
  //     return r;
  //   })),
  //     (obj.cropTypeId = this.CropTypeSelectId),
  //     (obj.cropTypeName = this.CropTypeSelectName),
  //     (obj.cropId = this.CropSelectId),
  //     (obj.cropName = this.CropSelectName);
  //   if (!this.data) {
  //     this.addFormSubmitted = true;
  //     if (this.addInteventionForm.valid) {
  //       this._apiservice.addIntervention(objNew).subscribe((res: any) => {
  //         if (res?.status == 1) {
  //           this.modalService.close(res);
  //           this.addFormSubmitted = false;
  //           this.addInteventionForm.reset();
  //           this.router.navigate(['/intervention']);
  //           this.toastrService.success(res.msg, '');
  //         } else {
  //           this.toastrService.error(res.msg, 'Error');
  //         }
  //       });
  //     } else {
  //       this.addFormSubmitted = false;
  //       return;
  //     }
  //   } else {
  //     this.addFormSubmitted = true;
  //     if (this.addInteventionForm.valid) {
  //       this._apiservice
  //         .editIntervention(objNew, this.data?.id)
  //         .subscribe((res: any) => {
  //           if (res?.status == 1) {
  //             console.log(res);
  //             this.modalService.close(res);
  //             this.addFormSubmitted = false;
  //             this.addInteventionForm.reset();
  //             this.router.navigate(['/intervention']);
  //             this.toastrService.success(res.msg, '');
  //           } else {
  //             this.toastrService.error(res.msg, 'Error');
  //           }
  //         });
  //     } else {
  //       this.addFormSubmitted = false;
  //       return;
  //     }
  //   }
  // }

  onSubmit(user: any): void {
    console.log(user);
    let obj: any = this.addInteventionForm.value;
    const activityFirstArray = [];
    for (let index = 0; index < obj.pop.length; index++) {
      const element = obj.pop[index];
      activityFirstArray.push({
        popId: element.popId,
        popName: element.popName,
        shortName: element.shortName,
        sno: element.sno,
        status: element.status,
        activities: element.activities,
      });
    }
    console.log(activityFirstArray);
    let objNew = {
      cropId: this.CropSelectId,
      cropName: this.CropSelectName,
      cropTypeId: this.CropTypeSelectId,
      cropTypeName: this.CropTypeSelectName,
      isBaselineDefault: obj.isBaselineDefault,
      name: obj.name,
      pop: activityFirstArray,
      status: obj.status,
    };
    obj.pop = obj.pop.map((r: any) => {
      delete r.activityList;
      return r;
    }),
      obj.cropTypeId = this.CropTypeSelectId,
      obj.cropTypeName = this.CropTypeSelectName,
      obj.cropId = this.CropSelectId,
      obj.cropName = this.CropSelectName;
    if (this.addInteventionForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addInteventionForm.valid) {
          this._apiservice.addIntervention(objNew).subscribe((res: any) => {
            if (res?.status === true) {
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addInteventionForm.reset();
              this.router.navigate(['/intervention']);
              this.toastrService.success(res.msg, '');
            } else {
              this.toastrService.error(res.msg, 'Error');
            }
          });
        } else {
          this.addFormSubmitted = false;
          return;
        }
      } else {
        this.addFormSubmitted = true;
        if (this.addInteventionForm.valid) {
          this._apiservice
            .editIntervention(objNew, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addInteventionForm.reset();
                this.router.navigate(['/intervention']);
                this.toastrService.success(res.msg, '');
              } else {
                this.toastrService.error(res.msg, 'Error');
              }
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
