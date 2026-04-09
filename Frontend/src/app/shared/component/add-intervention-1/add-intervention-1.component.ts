import { Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-intervention-1',
  templateUrl: './add-intervention-1.component.html',
  styleUrls: ['./add-intervention-1.component.scss'],
})
export class AddIntervention1Component {
  FirstSelect = true;
  SecondSelect = true;
  dropdownSettings: IDropdownSettings = {};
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
      name: ['', [Validators.required]],
      cropTypeId: ['', [Validators.required]],
      cropTypeName: [''],
      cropId: ['', [Validators.required]],
      cropName: [''],
      pop: this._FormBuilder.array([]),
      status: [false],
      isBaselineDefault: [false]
    });
  }

  ngOnInit(): void {
    console.log(this.data);
    this.dropdownSettings = {
      idField: 'fieldName',
      textField: 'fieldName',
      enableCheckAll: false,
    };
    
    this.loadcroptype();
    console.log(this.dataCategory);
    this.loadAllCategory();
    this.FirstShow();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if(this.data) {
      this.SecondSelect = false;
      this.FirstSelect = false;
    }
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

    // this.addInteventionForm
    // .get('popId')
    // ?.patchValue(this.data.popId + ',' + this.data.popName);
    // this.addInteventionForm.get('popName')?.patchValue(this.data.popName);

    this.editCrop(this.data.cropTypeId);
    this.addInteventionForm.get('id')?.patchValue(this.data?.id);
    this.addInteventionForm.get('status')?.patchValue(this.data?.status);
    this.addInteventionForm.get('isBaselineDefault')?.patchValue(this.data?.isBaselineDefault);
    if (this.data) {
      if(this.data?.pop.length) {
        // this.addPoPButton(this.data.cropTypeId);
        console.log(this.addPoPButton(this.data.cropTypeId));
      }
      for (let index = 0; index < this.data.pop.length; index++) {
        const element = this.data.pop[index];
        const PoPID = element.popId;
        // console.log(PoPID);
        this._apiservice.particularCategory(PoPID).subscribe((res: any) => {
          this.activitiesData = res.data[length]?.fields;
          // this.data.pop[index].activities = res.data[length].fields;
        });

        // for (let indexes = 0; indexes < this.dataCategory.length; indexes++) {
        //   const element = this.dataCategory[indexes];
        //   if(PoPID == element.id) {
        //     this.addPoProws.controls[index].get('popId')?.setValue(element.popId.value+','+element.popName.value);
        //   }
        // }
      }

      this.addInteventionForm.get('pop')?.patchValue(this.data?.pop.map((floorData: any) => {
          return {
            ...this.editServiceGroup(floorData).value,
          };  
        })
      );
     
    }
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
    this._apiservice.getperticularActiveCrop(FirstGetId,true).subscribe((res: any) => {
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

  changCategoryevent(event: any) {
    this.CategorySelectId = event.target.value.split(',')[0];
    console.log(this.CategorySelectId);
    this.CategorySelectName = event.target.value.split(',')[1];
    this.loadActivities(this.CategorySelectId);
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
    
  loadActivities(CategorySelectId: any) {
    this._apiservice
      .particularCategory(CategorySelectId)
      .subscribe((res: any) => {
        this.activitiesData = res.data[length].fields;
      });
  }

  editActivities(CategorySelectId: any) {
    this._apiservice
      .particularCategory(this.data?.pop.popId)
      .subscribe((res: any) => {
        this.activitiesData = res.data[length].fields;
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
    return this._FormBuilder.group({
      sno: [data?.sno || ''],
      popId: [data?.popId || ''],
      popName: [data?.popName || ''],
      shortName: [data?.shortName || ''],
      activities: [data?.activities || ''],
      status: [data?.status || '']
    });
  }

  private editServiceGroup(data?: any): FormGroup {
    return this._FormBuilder.group({
      sno: [data?.sno || ''],
      popId: [data?.popId+','+data?.popName || ''],
      popName: [data?.popName || ''],
      shortName: [data?.shortName || ''],
      activities: [data?.activities || ''],
      status: [data?.status || '']
    });
  }

  addPoPButton(length: any) {
    console.log(length);
    this.addPoProws.push(this.addServiceGroup(this.data));
  }

  FirstShow() {
    this.dropdownSettings = {
      // singleSelection: false,
      // defaultOpen: false,
      idField: "fieldName",
      textField: "fieldName",
      // selectAllText: "Select All",
      // unSelectAllText: "UnSelect All",

    };
  }

  submit() {
    let obj: any = {};
    let PoPArray = [];
    var FinalPoP = this.addPoProws;
    for (let index = 0; index < FinalPoP.controls.length; index++) {
      const element = FinalPoP.controls[index] as FormGroup;
      const PoPelment = element.controls;
      const SerialNumner = PoPelment.sno.value;
      const PoPID = PoPelment.popId.value.split(',')[0];
      const PoPNAME = PoPelment.popId.value.split(',')[1];
      let pop: any = {};
        pop.sno = element.controls.sno.value,
        pop.shortName = element.controls.shortName.value,
        pop.status = element.controls.status.value,
        pop.activities = element.controls.activities.value,
        pop.popId = element.controls.popId.value.split(',')[0],
        pop.popName = element.controls.popId.value.split(',')[1];
        PoPArray.push(pop);
    }
    if (!this.editCropCondition) {
        obj = this.addInteventionForm.value;
        obj.cropTypeId = this.data?.cropTypeId,
        obj.cropTypeName = this.data?.cropTypeName,
        obj.cropId = this.data?.cropId,
        obj.cropName = this.data?.cropName;
        obj.pop = PoPArray;
    } else {
        obj.name = this.addInteventionForm.controls.name.value,
        obj.cropTypeId = this.CropTypeSelectId,
        obj.cropTypeName = this.CropTypeSelectName,
        obj.cropId = this.CropSelectId,
        obj.cropName = this.CropSelectName,
        obj.pop = PoPArray;
    }
    if (!this.data) {
      console.log(obj);
      this.addFormSubmitted = true;
      if (this.addInteventionForm.valid) {
        this._apiservice.addIntervention(obj).subscribe((res: any) => {
          if (res?.status == 1) {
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
    else {
      this.addFormSubmitted = true;
      if (this.addInteventionForm.valid) {
        this._apiservice.editIntervention(obj,this.data?.id).subscribe((res: any) => {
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
  }
}
