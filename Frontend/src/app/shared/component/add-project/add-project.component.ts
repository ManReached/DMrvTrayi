// import { Component } from '@angular/core';
// import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { Router } from '@angular/router';
// import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
// import { ToastrService } from 'ngx-toastr';
// import { ApiService } from 'src/app/services/api.service';
// import { SessionService } from 'src/app/services/helper/session.service';

// @Component({
//   selector: 'app-add-project',
//   templateUrl: './add-project.component.html',
//   styleUrls: ['./add-project.component.scss'],
// })
// export class AddProjectComponent {
//   typeSelect = true;
//   editDataCondition: any;
//   editCropCondition: any;
//   StateSelectId: any;
//   StateSelectName: any;
//   public data: any;
//   loading = true;
//   submitted = false;
//   dataCroptype: any;
//   dataCrop: any;
//   getAllState: any;
//   CroptypeId: any;
//   CroptypeName: any;
//   DistrictId: any;
//   DistrictName: any;
//   dataDistrict: any;
//   CropsId: any;
//   CropsName: any;
//   dataBlocks: any;
//   BlockId: any;
//   BlockName: any;
//   addFormSubmitted: boolean;
//   addProjectForm: FormGroup;
//   dataIntervention: any;
//   personal_step = false;
//   address_step = false;
//   education_step = false;
//   step = 1;
//   editUserCondition: any;
//   CropTypeSelectId: any;
//   CropTypeSelectName: any;
//   stateDisId: any;
//   NewArrayData: any[] = [];
//   NewArrayBlockData: any[] = [];
//   NewArrayInterventionData: any[] = [];
//   NewArrayCropData: any[] = [];
//   disableSecond: any;
//   disableInter: any;

//   constructor(
//     private modalService: NgbActiveModal,
//     private _FormBuilder: FormBuilder,
//     private toastrService: ToastrService,
//     private _apiservice: ApiService,
//     private router: Router,
//     private session: SessionService
//   ) {}

//   formDeclare() {
//     this.addProjectForm = this._FormBuilder.group({
//       name: ['', [Validators.required]],
//       shortName: ['', [Validators.required]],
//       typeOfPractice: ['', [Validators.required]],
//       regions: this._FormBuilder.array([]),
//       crops: this._FormBuilder.array([]),
//       status: [false],
//     });
//   }

//   ngOnInit(): void {
//     console.log(this.data);
//     this.formDeclare();
//     if (this.data) {
//       this.typeSelect = false;
//     }
//     this.session.currentMessage.subscribe((message) => (this.data = message));
//     this.addProjectForm.get('name')?.patchValue(this.data?.name);
//     this.addProjectForm.get('shortName')?.patchValue(this.data?.shortName);
//     this.addProjectForm
//       .get('typeOfPractice')
//       ?.patchValue(this.data?.typeOfPractice);
//     this.addProjectForm.get('status')?.patchValue(this.data?.status);
//     this.addProjectForm.get('id')?.patchValue(this.data?.id);
//     this.addProjectForm.get('regions')?.patchValue(this.data?.regions);
//     this.addProjectForm.get('crops')?.patchValue(this.data?.crops);
//     for (let index = 0; index < this.data?.regions?.length; index++) {
//       const element = this.data?.regions[index];
//       let formGroup=this.addRegionGroup(element)
//       this.addRegionsrows.push(formGroup);
//       if(element.stateId){
//         this.loadDistrict(element.stateId,formGroup);
//       }
//       console.log(formGroup)
//       if(formGroup.get('selectDistricts')?.value){
//         this.loadBlock(formGroup.get('selectDistricts')?.value,formGroup)
//       }

//     }
//     for (let index = 0; index < this.data?.crops?.length; index++) {
//       const elementcr = this.data?.crops[index];
//       let formGroup=this.addCropsGroup(elementcr)
//       this.addCropsrows.push(formGroup);
//       if(elementcr.cropTypeId){
//         this.loadCrop(elementcr.cropTypeId,formGroup);
//       }
//       console.log(formGroup)
//       if(formGroup.get('selectCrops')?.value){
//         this.loadIntervention(formGroup.get('selectCrops')?.value,formGroup)
//       }

//     }
//   }

//   typeEvent(event: any) {
//     this.typeSelect = false;
//   }

//   changSateEvent(event: any,regionForm: any) {
//     this.editDataCondition = event.target.value;
//     let StateSelected = this.getAllState.find((s: any) => s.id == this.editDataCondition);
//     console.log(event.target);
//     regionForm.get('stateName').setValue(StateSelected.name);
//     console.log(StateSelected);
//     this.loadDistrict(StateSelected.id,regionForm);
//   }

//   changCropTypeEvent(event: any,cropForm: any) {
//     this.editCropCondition = event.target.value;
//     let CropSelected = this.dataCroptype.find((c: any) => c.id == this.editCropCondition);
//     console.log(event.target);
//     cropForm.get('cropTypeName').setValue(CropSelected.name);
//     console.log(CropSelected);
//     this.loadCrop(CropSelected.id,cropForm);
//   }

//   onItemDistrictlect(item: any, regionForm : any) {
//     console.log(item);
//     this.NewArrayData = [];
//     const DistrictFinalArray = [];
//     let formArray = regionForm.get('districts') as FormArray;
//     formArray.clear();
//     for (let index = 0; index < item.length; index++) {
//       const elementSecond = item[index];
//       console.log(elementSecond);
//       formArray.push(this.getDistrictform(elementSecond));
//       DistrictFinalArray.push(elementSecond.id);
//     }
//     regionForm.get('selectDistricts').setValue(DistrictFinalArray);
//     this.loadBlock(DistrictFinalArray,regionForm);
//   }

//   onItemCropSelect(item: any, cropForm : any) {
//     this.NewArrayCropData = [];
//     const CropFinalArray = [];
//     let formArray  = cropForm.get('crops') as FormArray;
//     console.log(formArray);
//     formArray.clear();
//     for (let index = 0; index < item.length; index++) {
//       const elementCrop = item[index];
//       console.log(elementCrop);
//       formArray.push(this.getCropform(elementCrop));
//       CropFinalArray.push(elementCrop.id);
//     }
//     cropForm.get('selectCrops').setValue(CropFinalArray);
//     this.loadIntervention(CropFinalArray,cropForm);
//   }

//   onItemInterventionSelect(item: any,cropForm: any) {
//     this.disableInter = item;
//     console.log(item);
//     this.NewArrayInterventionData = [];
//     const InterventionArray = [];
//     let formArray = cropForm.get('interventions') as FormArray;
//     formArray.clear();
//     console.log(formArray);
//     for (let index = 0; index < item.length; index++) {
//       const elementinter = item[index];
//       formArray.push(this.getInterventionform(elementinter));
//       InterventionArray.push(elementinter.id);
//     }
//     console.log(InterventionArray);
//     console.log(formArray);
//     cropForm.get('selectInterventions').setValue(InterventionArray);
//     console.log(cropForm);
//   }


//   onItemBlockselect(item: any, regionForm : any) {
//     this.disableSecond = item;
//     console.log(item);
//     this.NewArrayBlockData = [];
//     const DistrictBlockArray = [];
//     let formArray = regionForm.get('blocks') as FormArray;
//     formArray.clear();
//     for (let index = 0; index < item.length; index++) {
//       const elementSecond = item[index];
//       formArray.push(this.getBlockform(elementSecond));
//       DistrictBlockArray.push(elementSecond.id);
//     }
//     regionForm.get('selectBlocks').setValue(DistrictBlockArray);
//   }

//   unselectAll(regionForm : any) {
//       regionForm.get('selectDistricts').setValue([]);
//   }

//   unselectBlockAll(regionForm : any) {
//     regionForm.get('selectBlocks').setValue([]);
//   }

//   unselectCropAll(cropForm : any) {
//     cropForm.get('selectCrops').setValue([]);
//   }

//   unselectInterAll(cropForm : any) {
//     cropForm.get('selectInterventions').setValue([]);
//   }

//   getDistrictform(elementSecond: any) {
//     return this._FormBuilder.group({
//       stateId: elementSecond.stateId,
//       districtId: elementSecond.id,
//       districtName: elementSecond.name
//     });
//   }

//   getCropform(elementCro: any) {
//     return this._FormBuilder.group({
//       cropTypeId: elementCro.cropTypeId,
//       cropId: elementCro.id,
//       cropName: elementCro.name
//     });
//   }

//   public selectAll() {
//     const selected = this.dataDistrict.map((item: any) => item.name);
//     console.log(selected);
//     this.addProjectForm.get('elementSecond')?.patchValue(selected);
//   }



//   getBlockform(elementSecond: any) {
//     return this._FormBuilder.group({
//       districtId: elementSecond.districtId,
//       blockName: elementSecond.name,
//       blockId: elementSecond.id
//     });
//   }

//   getInterventionform(elementCro: any) {
//     return this._FormBuilder.group({
//       cropId: elementCro.cropId,
//       interventionId: elementCro.id,
//       interventionName: elementCro.name,
//       isBaselineDefault: elementCro.isBaselineDefault
//     });
//   }
  
//   loadState() {
//     this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
//       this.getAllState = res.data;
//     });
//   }

//   loadDistrict(StateSelectId: any,formGroup:FormGroup) {
//     this._apiservice.getParticularActiveDistrict(StateSelectId,true).subscribe((res: any) => {
//         this.dataDistrict = res.data;
//         formGroup.get('districtList')?.setValue(res.data);
//       });
//   }

//   loadBlock(districtArray: any,regionForm:FormGroup) {
//     let finalBlockOjt = {
//       districtIds: districtArray,
//     };
//     this._apiservice.addMultipleBlock(finalBlockOjt,true).subscribe((res: any) => {
//       this.dataBlocks = res.data;
//       regionForm.get('blockList')?.setValue(res.data);
//     });
//   }

//   loadcroptype() {
//     this._apiservice.getAllActiveCropType(true).subscribe((res: any) => {
//       this.dataCroptype = res.data;
//     });
//   }

//   loadCrop(CropSelectId: any,formGroup:FormGroup) {
//     this._apiservice.getperticularActiveCrop(CropSelectId,true).subscribe((res: any) => {
//         this.dataCrop = res.data;
//         formGroup.get('cropList')?.setValue(res.data);
//       });
//   }

//   modalclose() {
//     this.modalService.close();
//   }

//   loadIntervention(CropArray: any,cropForm:FormGroup) {
//     let finalCropNameOjt = {
//       cropIds: CropArray,
//     };
//     this._apiservice.addMultipleIntervention(finalCropNameOjt,true).subscribe((res: any) => {
//         this.dataIntervention = res.data;
//         cropForm.get('interventionList')?.setValue(res.data);
//       });
//   }

//   submit() {
//     let obj: any = this.addProjectForm.value;
//     obj.regions= obj.regions.map((r:any)=>{
//       delete r.blockList;
//       delete r.selectBlocks;
//       delete r.districtList;
//       delete r.selectDistricts;
//       console.log(r);
//       return r;
//     }),
//     obj.crops= obj.crops.map((c:any)=>{
//       delete c.interventionList;
//       delete c.selectInterventions;
//       delete c.cropList;
//       delete c.selectCrops;
//       console.log(c);
//       return c;
//     })
//     console.log(obj.regions)
//     // return;
//     if (!this.data) {
//       this.addFormSubmitted = true;
//       if (this.addProjectForm.valid) {
//         this._apiservice.addProjects(obj).subscribe((res: any) => {
//           if (res?.status == 1) {
//             this.modalService.close(res);
//             this.addFormSubmitted = false;
//             this.addProjectForm.reset();
//             this.router.navigate(['/project']);
//             this.toastrService.success(res.msg, '');
//           } else {
//             this.toastrService.error(res.msg, 'Error');
//           }
//         });
//       } 
//       else {
//         this.addFormSubmitted = false;
//         return;
//       }
//     } else {
//       this.addFormSubmitted = true;
//       if (this.addProjectForm.valid) {
//         this._apiservice
//           .editProject(obj, this.data?.id)
//           .subscribe((res: any) => {
//             if (res?.status == 1) {
//               this.modalService.close(res);
//               this.addFormSubmitted = false;
//               this.addProjectForm.reset();
//               this.router.navigate(['/project']);
//               this.toastrService.success(res.msg, '');
//             } else {
//               this.toastrService.error(res.msg, 'Error');
//             }
//           });
//       } else {
//         this.addFormSubmitted = false;
//         return;
//       }
//     }
//   }

//   next() {
//     if (this.step == 1) {
//       this.personal_step = true;
//       this.step++;
//       this.loadState();
//     } else if (this.step == 2) {
//       this.address_step = true;
//       this.step++;
//       this.loadcroptype();
//       console.log(this.addProjectForm.value);
//     } else if (this.step == 3) {
//       this.education_step = true;
//       this.step++;
//     }
//   }

//   previous() {
//     this.step--;
//     if (this.step == 1) {
//       this.personal_step = false;
//     }
//     if (this.step == 2) {
//       this.education_step = false;
//     }
//   }

//   get addCropsrows() {
//     return <FormArray>this.addProjectForm.get('crops');
//   }

//   get addRegionsrows() {
//     return <FormArray>this.addProjectForm.get('regions');
//   }

//   private addCropsGroup(data?: any): FormGroup {
//     let interventionList=[];
//     let selectedCrop=[]
//     if(data?.crops){
//       selectedCrop=data?.crops.map((c: any) =>   c.cropId)
//     }
//     return this._FormBuilder.group({
//       cropTypeId: [data?.cropTypeId || ''],
//       cropTypeName: [data?.cropTypeName || ''],
//       crops: this._FormBuilder.array(
//         data?.crops ? data?.crops.map((c: any) => {
//         return this._FormBuilder.group({
//           cropTypeId: [c.cropTypeId || ''],
//           cropId: [c.cropId || ''],
//           cropName: [c.cropName || '']
//         });
//       }) : []),
//       interventions: this._FormBuilder.array( data?.interventions ? data?.interventions.map((i: any) => {
//         return this._FormBuilder.group({
//           cropId: [i.cropId || ''],
//           interventionId: [i.interventionId || ''],
//           interventionName: [i.interventionName || '']
//         });
//       }) : []),
//       cropList:[],
//       selectCrops : [selectedCrop],
//       interventionList:[],
//       selectInterventions : [     
//         data?.interventions ? data?.interventions.map((i: any) => {
//         return i.interventionId;
//       }) : []]
//     });
//   }

//   private addRegionGroup(data?: any): FormGroup {
//     let blockList=[];
//     let selectedDistrict=[]
//     if(data?.districts){
//       selectedDistrict=data?.districts.map((d: any) =>   d.districtId)
//     }
//     return this._FormBuilder.group({
//       stateId: [data?.stateId || ''],
//       stateName: [data?.stateName || ''],
//       districts: this._FormBuilder.array(
//         data?.districts ? data?.districts.map((d: any) => {
//         return this._FormBuilder.group({
//           stateId: [d.stateId || ''],
//           districtId: [d.districtId || ''],
//           districtName: [d.districtName || '']
//         });
//       }) : []),
//       blocks: this._FormBuilder.array( data?.blocks ? data?.blocks.map((d: any) => {
//         return this._FormBuilder.group({
//           blockId: [d.blockId || ''],
//           districtId: [d.districtId || ''],
//           blockName: [d.blockName || '']
//         });
//       }) : []),
//       districtList:[],
//       selectDistricts : [selectedDistrict],
//       blockList:[],
//       selectBlocks : [     
//         data?.blocks ? data?.blocks.map((d: any) => {
//         return d.blockId;
//       }) : []]
//     });
//   }

//   addCropsButton(length: any) {
//     this.addCropsrows.push(this.addCropsGroup());
//   }

//   removeservice(index: any): void {
//     const formArray: FormArray = this.addProjectForm.get('crops') as FormArray;
//     formArray.removeAt(index);
//   }

//   addRegionButton(length: number) {
//     this.addRegionsrows.push(this.addRegionGroup());
//   }

//   removeRegionservice(index: any): void {
//     const formArray: FormArray = this.addProjectForm.get(
//       'regions'
//     ) as FormArray;
//     formArray.removeAt(index);
//   }
// }

import { Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-project',
  templateUrl: './add-project.component.html',
  styleUrls: ['./add-project.component.scss'],
})
export class AddProjectComponent {
  typeSelect = true;
  editDataCondition: any;
  editCropCondition: any;
  StateSelectId: any;
  StateSelectName: any;
  public data: any;
  loading = true;
  submitted = false;
  dataCroptype: any;
  dataCrop: any;
  getAllState: any;
  CroptypeId: any;
  CroptypeName: any;
  DistrictId: any;
  DistrictName: any;
  dataDistrict: any;
  CropsId: any;
  CropsName: any;
  dataBlocks: any;
  BlockId: any;
  BlockName: any;
  addFormSubmitted: boolean;
  addProjectForm: FormGroup;
  dataIntervention: any;
  personal_step = false;
  address_step = false;
  education_step = false;
  step = 1;
  editUserCondition: any;
  CropTypeSelectId: any;
  CropTypeSelectName: any;
  stateDisId: any;
  NewArrayData: any[] = [];
  NewArrayBlockData: any[] = [];
  NewArrayInterventionData: any[] = [];
  NewArrayCropData: any[] = [];
  disableSecond: any;
  disableInter: any;
  dataSourcepratice : any;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private router: Router,
    private session: SessionService
  ) {}

  formDeclare() {
    this.addProjectForm = this._FormBuilder.group({
      name: ['', [Validators.required]],
      shortName: ['', [Validators.required]],
      typeOfPractice: ['', [Validators.required]],
      regions: this._FormBuilder.array([],[Validators.required]),
      crops: this._FormBuilder.array([],[Validators.required]),
      status: [false],
    });
  }


  loadPractice() {
    this._apiservice.getpraticeactive(true).subscribe((res: any) => {
        this.dataSourcepratice = res.data;
      });
  }



  ngOnInit(): void {
    this.loadPractice();
    console.log(this.data);
    this.formDeclare();
    if (this.data) {
      this.typeSelect = false;
    }
    this.session.currentMessage.subscribe((message) => (this.data = message));
    this.addProjectForm.get('name')?.patchValue(this.data?.name);
    this.addProjectForm.get('shortName')?.patchValue(this.data?.shortName);
    this.addProjectForm
      .get('typeOfPractice')
      ?.patchValue(this.data?.typeOfPractice);
    this.addProjectForm.get('status')?.patchValue(this.data?.status);
    this.addProjectForm.get('id')?.patchValue(this.data?.id);
    this.addProjectForm.get('regions')?.patchValue(this.data?.regions);
    this.addProjectForm.get('crops')?.patchValue(this.data?.crops);
    for (let index = 0; index < this.data?.regions?.length; index++) {
      const element = this.data?.regions[index];
      let formGroup=this.addRegionGroup(element)
      this.addRegionsrows.push(formGroup);
      if(element.stateId){
        this.loadDistrict(element.stateId,formGroup);
      }
      console.log(formGroup)
      if(formGroup.get('selectDistricts')?.value){
        this.loadBlock(formGroup.get('selectDistricts')?.value,formGroup)
      }

    }
    for (let index = 0; index < this.data?.crops?.length; index++) {
      const elementcr = this.data?.crops[index];
      let formGroup=this.addCropsGroup(elementcr)
      this.addCropsrows.push(formGroup);
      if(elementcr.cropTypeId){
        this.loadCrop(elementcr.cropTypeId,formGroup);
      }
      console.log(formGroup)
      if(formGroup.get('selectCrops')?.value){
        this.loadIntervention(formGroup.get('selectCrops')?.value,formGroup)
      }

    }
  }

  typeEvent(event: any) {
    this.typeSelect = false;
  }

  changSateEvent(event: any,regionForm: any) {
    this.editDataCondition = event.target.value;
    let StateSelected = this.getAllState.find((s: any) => s.id == this.editDataCondition);
    console.log(event.target);
    regionForm.get('stateName').setValue(StateSelected.name);
    console.log(StateSelected);
    this.loadDistrict(StateSelected.id,regionForm);
  }

  changCropTypeEvent(event: any,cropForm: any) {
    this.editCropCondition = event.target.value;
    let CropSelected = this.dataCroptype.find((c: any) => c.id == this.editCropCondition);
    console.log(event.target);
    cropForm.get('cropTypeName').setValue(CropSelected.name);
    console.log(CropSelected);
    this.loadCrop(CropSelected.id,cropForm);
  }

  onItemDistrictlect(item: any, regionForm : any) {
    console.log(item);
    this.NewArrayData = [];
    const DistrictFinalArray = [];
    let formArray = regionForm.get('districts') as FormArray;
    formArray.clear();
    for (let index = 0; index < item.length; index++) {
      const elementSecond = item[index];
      console.log(elementSecond);
      formArray.push(this.getDistrictform(elementSecond));
      DistrictFinalArray.push(elementSecond.id);
    }
    regionForm.get('selectDistricts').setValue(DistrictFinalArray);
    this.loadBlock(DistrictFinalArray,regionForm);
  }

  onItemCropSelect(item: any, cropForm : any) {
    this.NewArrayCropData = [];
    const CropFinalArray = [];
    let formArray  = cropForm.get('crops') as FormArray;
    console.log(formArray);
    formArray.clear();
    for (let index = 0; index < item.length; index++) {
      const elementCrop = item[index];
      console.log(elementCrop);
      formArray.push(this.getCropform(elementCrop));
      CropFinalArray.push(elementCrop.id);
    }
    cropForm.get('selectCrops').setValue(CropFinalArray);
    this.loadIntervention(CropFinalArray,cropForm);
  }

  onItemInterventionSelect(item: any,cropForm: any) {
    this.disableInter = item;
    console.log(item);
    this.NewArrayInterventionData = [];
    const InterventionArray = [];
    let formArray = cropForm.get('interventions') as FormArray;
    formArray.clear();
    console.log(formArray);
    for (let index = 0; index < item.length; index++) {
      const elementinter = item[index];
      formArray.push(this.getInterventionform(elementinter));
      InterventionArray.push(elementinter.id);
    }
    console.log(InterventionArray);
    console.log(formArray);
    cropForm.get('selectInterventions').setValue(InterventionArray);
    console.log(cropForm);
  }


  onItemBlockselect(item: any, regionForm : any) {
    this.disableSecond = item;
    console.log(item);
    this.NewArrayBlockData = [];
    const DistrictBlockArray = [];
    let formArray = regionForm.get('blocks') as FormArray;
    formArray.clear();
    for (let index = 0; index < item.length; index++) {
      const elementSecond = item[index];
      formArray.push(this.getBlockform(elementSecond));
      DistrictBlockArray.push(elementSecond.id);
    }
    regionForm.get('selectBlocks').setValue(DistrictBlockArray);
  }

  unselectAll(regionForm : any) {
      regionForm.get('selectDistricts').setValue([]);
  }

  unselectBlockAll(regionForm : any) {
    regionForm.get('selectBlocks').setValue([]);
  }

  unselectCropAll(cropForm : any) {
    cropForm.get('selectCrops').setValue([]);
  }

  unselectInterAll(cropForm : any) {
    cropForm.get('selectInterventions').setValue([]);
  }

  getDistrictform(elementSecond: any) {
    return this._FormBuilder.group({
      stateId: elementSecond.stateId,
      districtId: elementSecond.id,
      districtName: elementSecond.name
    });
  }

  getCropform(elementCro: any) {
    return this._FormBuilder.group({
      cropTypeId: elementCro.cropTypeId,
      cropId: elementCro.id,
      cropName: elementCro.name
    });
  }

  public selectAll() {
    const selected = this.dataDistrict.map((item: any) => item.name);
    console.log(selected);
    this.addProjectForm.get('elementSecond')?.patchValue(selected);
  }



  getBlockform(elementSecond: any) {
    return this._FormBuilder.group({
      districtId: elementSecond.districtId,
      blockName: elementSecond.name,
      blockId: elementSecond.id
    });
  }

  getInterventionform(elementCro: any) {
    return this._FormBuilder.group({
      cropId: elementCro.cropId,
      interventionId: elementCro.id,
      interventionName: elementCro.name,
      isBaselineDefault: elementCro.isBaselineDefault
    });
  }
  
  loadState() {
    this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
      this.getAllState = res.data;
    });
  }

  loadDistrict(StateSelectId: any,formGroup:FormGroup) {
    this._apiservice.getParticularActiveDistrict(StateSelectId,true).subscribe((res: any) => {
        this.dataDistrict = res.data;
        formGroup.get('districtList')?.setValue(res.data);
      });
  }

  loadBlock(districtArray: any,regionForm:FormGroup) {
    let finalBlockOjt = {
      districtIds: districtArray,
    };
    this._apiservice.addMultipleBlock(finalBlockOjt,true).subscribe((res: any) => {
      this.dataBlocks = res.data;
      regionForm.get('blockList')?.setValue(res.data);
    });
  }

  loadcroptype() {
    this._apiservice.getAllActiveCropType(true).subscribe((res: any) => {
      this.dataCroptype = res.data;
    });
  }

  loadCrop(CropSelectId: any,formGroup:FormGroup) {
    this._apiservice.getperticularActiveCrop(CropSelectId,true).subscribe((res: any) => {
        this.dataCrop = res.data;
        formGroup.get('cropList')?.setValue(res.data);
      });
  }

  modalclose() {
    this.modalService.close();
  }

  loadIntervention(CropArray: any,cropForm:FormGroup) {
    let finalCropNameOjt = {
      cropIds: CropArray,
    };
    this._apiservice.addMultipleIntervention(finalCropNameOjt,true).subscribe((res: any) => {
        this.dataIntervention = res.data;
        cropForm.get('interventionList')?.setValue(res.data);
      });
  }

  submit() {
    let obj: any = this.addProjectForm.value;
    obj.regions= obj.regions.map((r:any)=>{
      delete r.blockList;
      delete r.selectBlocks;
      delete r.districtList;
      delete r.selectDistricts;
      console.log(r);
      return r;
    }),
    obj.crops= obj.crops.map((c:any)=>{
      delete c.interventionList;
      delete c.selectInterventions;
      delete c.cropList;
      delete c.selectCrops;
      console.log(c);
      return c;
    })
    console.log(obj.regions)
    // return;
    if (!this.data) {
      this.addFormSubmitted = true;
      if (this.addProjectForm.valid) {
        this._apiservice.addProjects(obj).subscribe((res: any) => {
          if (res?.status == 1) {
            this.modalService.close(res);
            this.addFormSubmitted = false;
            this.addProjectForm.reset();
            this.router.navigate(['/project']);
            this.toastrService.success(res.msg, '');
          } else {
            this.toastrService.error(res.msg, 'Error');
          }
        });
      } 
      else {
        this.addFormSubmitted = false;
        return;
      }
    } else {
      this.addFormSubmitted = true;
      if (this.addProjectForm.valid) {
        this._apiservice
          .editProject(obj, this.data?.id)
          .subscribe((res: any) => {
            if (res?.status == 1) {
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addProjectForm.reset();
              this.router.navigate(['/project']);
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

  next() {
    if (this.step == 1) {
      this.personal_step = true;
      this.step++;
      this.loadState();
    } else if (this.step == 2) {
      this.address_step = true;
      this.step++;
      this.loadcroptype();
      console.log(this.addProjectForm.value);
    } else if (this.step == 3) {
      this.education_step = true;
      this.step++;
    }
  }

  previous() {
    this.step--;
    if (this.step == 1) {
      this.personal_step = false;
    }
    if (this.step == 2) {
      this.education_step = false;
    }
  }

  get addCropsrows() {
    return <FormArray>this.addProjectForm.get('crops');
  }

  get addRegionsrows() {
    return <FormArray>this.addProjectForm.get('regions');
  }

  private addCropsGroup(data?: any): FormGroup {
    let interventionList=[];
    let selectedCrop=[]
    if(data?.crops){
      selectedCrop=data?.crops.map((c: any) =>   c.cropId)
    }
    return this._FormBuilder.group({
      cropTypeId: [data?.cropTypeId || ''],
      cropTypeName: [data?.cropTypeName || ''],
      crops: this._FormBuilder.array(
        data?.crops ? data?.crops.map((c: any) => {
        return this._FormBuilder.group({
          cropTypeId: [c.cropTypeId || ''],
          cropId: [c.cropId || ''],
          cropName: [c.cropName || '']
        });
      }) : []),
      interventions: this._FormBuilder.array( data?.interventions ? data?.interventions.map((i: any) => {
        return this._FormBuilder.group({
          cropId: [i.cropId || ''],
          interventionId: [i.interventionId || ''],
          interventionName: [i.interventionName || '']
        });
      }) : []),
      cropList:[],
      selectCrops : [selectedCrop],
      interventionList:[],
      selectInterventions : [     
        data?.interventions ? data?.interventions.map((i: any) => {
        return i.interventionId;
      }) : []]
    });
  }

  private addRegionGroup(data?: any): FormGroup {
    let blockList=[];
    let selectedDistrict=[]
    if(data?.districts){
      selectedDistrict=data?.districts.map((d: any) =>   d.districtId)
    }
    return this._FormBuilder.group({
      stateId: [data?.stateId || '',[Validators.required]],
      stateName: [data?.stateName || ''],
      districts: this._FormBuilder.array(
        data?.districts ? data?.districts.map((d: any) => {
        return this._FormBuilder.group({
          stateId: [d.stateId || ''],
          districtId: [d.districtId || '',[Validators.required]],
          districtName: [d.districtName || '']
        });
      }) : [],[Validators.required]),
      blocks: this._FormBuilder.array( data?.blocks ? data?.blocks.map((d: any) => {
        return this._FormBuilder.group({
          blockId: [d.blockId || '',[Validators.required]],
          districtId: [d.districtId || ''],
          blockName: [d.blockName || '']
        });
      }) : [],[Validators.required]),
      districtList:[],
      selectDistricts : [selectedDistrict],
      blockList:[],
      selectBlocks : [     
        data?.blocks ? data?.blocks.map((d: any) => {
        return d.blockId;
      }) : []]
    });
  }

  addCropsButton(length: any) {
    this.addCropsrows.push(this.addCropsGroup());
  }

  removeservice(index: any): void {
    const formArray: FormArray = this.addProjectForm.get('crops') as FormArray;
    formArray.removeAt(index);
  }

  addRegionButton(length: number) {
    this.addRegionsrows.push(this.addRegionGroup());
  }

  removeRegionservice(index: any): void {
    const formArray: FormArray = this.addProjectForm.get(
      'regions'
    ) as FormArray;
    formArray.removeAt(index);
  }
}

