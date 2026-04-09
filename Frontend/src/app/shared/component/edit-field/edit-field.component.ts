// import { Component } from '@angular/core';
// import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
// import { Router } from '@angular/router';
// import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
// import { ToastrService } from 'ngx-toastr';
// import { Subscription } from 'rxjs';
// import { ApiService } from 'src/app/services/api.service';
// import { SessionService } from 'src/app/services/helper/session.service';

// @Component({
//   selector: 'app-edit-field',
//   templateUrl: './edit-field.component.html',
//   styleUrls: ['./edit-field.component.scss'],
// })
// export class EditFieldComponent {
//   UpdateCategoryId: any;
//   addFieldForm: FormGroup;
//   addFormSubmitted: boolean;
//   loading = true;
//   submitted = false;
//   public data: any;
//   editData: any;

//   constructor(
//     private modalService: NgbActiveModal,
//     private _FormBuilder: FormBuilder,
//     private toastrService: ToastrService,
//     private router: Router,
//     private _apiservice: ApiService,
//     private session: SessionService
//   ) {
//     this.addFormSubmitted = false;
//     this.addFieldForm = this._FormBuilder.group({
//       id: [''],
//       // modelName: ['', [Validators.required]],
//       fields: this._FormBuilder.array([this.addServiceGroup()]),
//       status: [false],
//     });
//   }

//   ngOnInit(): void {
//     console.log(this.data);
//     console.log(this.data._id);
//     console.log(this.data.fieldName);
//     this.UpdateCategoryId = this.data._id;
//     // this.seeFieldData();
//     this.session.currentMessage.subscribe((message) => (this.data = message));
//     this.addFieldForm.get('modelName')?.patchValue(this.data?.modelName);
//     this.addFieldForm.get('id')?.patchValue(this.data?.id);
//     this.addFieldForm.get('status')?.patchValue(this.data?.status);
//     this.addFieldForm.get('fields')?.patchValue(this.data?.fields.map((floorData: any) => {
//         console.log(floorData);
//         return {
//           ...this.addServiceGroup(floorData).value,
//         };
//       })
//     );
//     // console.log(this.addServiceGroup(floorData).value);
//   }

//   // seeFieldData() {
//   //   this._apiservice.particularCategory(this.UpdateCategoryId).subscribe((res: any) => {
//   //     this.editData = res.data;
//   //     console.log(this.editData);

//   //     this.addFieldButton(this.editData[0]?.fields.length);
//   //     console.log(this.editData[0]?.fields.length);
//   //     for (let index = 0; index < this.editData.length.fields; index++) {
//   //       const element = this.editData[index];
//   //       console.log(element);
//   //     }
//   //     console.log(this.editData[0]?.fields);
//   //     this.addFieldForm.get('fields')?.patchValue(this.editData[0]?.fields.map((floorData: any) => {
//   //       console.log(floorData);
//   //       return {
//   //         ...this.addServiceGroup(floorData).value,
//   //       };
//   //     })
//   //   );
//   //   })
//   // }
//   get addFieldsrows() {
//     return <FormArray>this.addFieldForm.get('fields');
//   }

//   removeservice(index: any): void {
//     const formArray: FormArray = this.addFieldForm.get('fields') as FormArray;
//     formArray.removeAt(index);
//   }

//   private addServiceGroup(data?: any): FormGroup {
//     return this._FormBuilder.group({
//       fieldName: [data?.fieldName || '', Validators.required],
//       required: [data?.required || '', Validators.required],
//       type: [data?.type || '', Validators.required],
//       requiredName: [data?.requiredName || '', Validators.required],
//       status: [data?.status || ''],
//     });
//   }

//   addFieldButton(length: any) {
//     console.log(length);
//     this.addFieldsrows.push(this.addServiceGroup());
//   }

//   submit() {
//     if (!this.data) {
//       this.addFormSubmitted = true;
//       if (this.addFieldForm.valid) {
//         this._apiservice
//           .addCategory(this.addFieldForm.value)
//           .subscribe((res: any) => {
//             if (res?.status == 1) {
//               console.log(res);
//               this.modalService.close(res);
//               this.addFormSubmitted = false;
//               this.addFieldForm.reset();
//               this.router.navigate(['/field']);
//               this.toastrService.success(res.msg, '');
//             } else {
//               this.toastrService.error(res.msg, 'Error');
//             }
//           });
//       } else {
//         this.addFormSubmitted = false;
//         return;
//       }
//     } else {
//       this.addFormSubmitted = true;
//       if (this.addFieldForm.valid) {
//         this._apiservice
//           .editCategory(this.addFieldForm.value, this.UpdateCategoryId)
//           .subscribe((res: any) => {
//             if (res?.status == 1) {
//               console.log(res);
//               this.modalService.close(res);
//               this.addFormSubmitted = false;
//               this.addFieldForm.reset();
//               this.router.navigate(['/field']);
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
// }

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-edit-field',
  templateUrl: './edit-field.component.html',
  styleUrls: ['./edit-field.component.scss'],
})
export class EditFieldComponent implements OnInit {
  nestedForm: FormGroup;
  showArray = false;
  changeName: any;
  data: any;
  UpdateCategoryId: any;
  FarData: any;
  EditTimeId: any;
  loadParticularDataCategory: any;

  constructor(
    private fb: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService,
    private modalService: NgbActiveModal
  ) {
    this.nestedForm = this.fb.group({
      fields: this.fb.array([]),
      status: [false],
    });
  }

  ngOnInit() {
    this.EditTimeId = localStorage.getItem('UpdateCategoryId');
    console.log(this?.data);
    if (this.EditTimeId) {
      this.loadParticularData();
    }
    console.log(this.data?.arrayItems);
    this.session.currentMessage.subscribe((message) => (this.data = message));
    // this.nestedForm.get('modelName')?.patchValue(this.data?.modelName);
    this.nestedForm.get('id')?.patchValue(this.data?.id);
    // this.nestedForm.get('status')?.patchValue(this.data?.status);
    // this.nestedForm.get('type')?.patchValue(this.data?.type);
    // this.nestedForm.get('required')?.patchValue(this.data?.required);
    // if (this?.data) {
    //   this.addFirstLevelItem(this.data?.length);
    //   console.log(this.data?.arrayItems.length);
    //   this.nestedForm.get('arrayItems')?.patchValue(this.data?.arrayItems.map((floorData: any) => {
    //       return {
    //         ...this.createSecondLevelItem(floorData).value,
    //       };
    //     })
    //   );
    // }
  }

  loadParticularData() {
    this._apiservice
      .particularCategory(this.EditTimeId)
      .subscribe((res: any) => {
        this.loadParticularDataCategory = res.data;
        console.log(this.loadParticularDataCategory);
        this.addFirstLevelItem(this.loadParticularDataCategory?.fields);
        // if (this?.loadParticularDataCategory) {
        //   for (let index = 0; index < this.loadParticularDataCategory.length.fields; index++) {
        //     const element = this.loadParticularDataCategory[index];
        //     console.log(element);
        //     console.log(this.loadParticularDataCategory[index]?.fields);
        //     this.nestedForm.get('fields')?.patchValue(
        //       this.loadParticularDataCategory[index]?.fields.map((floorData: any) => {
        //         console.log(floorData);
        //         return {
        //           ...this.createFirstLevelItem(floorData).value,
        //         };
        //       })
        //     );
        //   }
        // }
      });
  }

  modalclose() {
    this.modalService.close();
  }


  private createFirstLevelItem(data?: any): FormGroup {
    return this.fb.group({
      fieldName: [this.data?.fieldName || '', Validators.required],
      required: [this.data?.required || '', Validators.required],
      type: [this.data?.type || '', Validators.required],
      status: [this.data?.status]
    });
  }

  createSecondLevelItem(data?: any): FormGroup {
    return this.fb.group({
      type: [this.data?.type || '', Validators.required],
      objectItems: this.fb.array([this.createThirdLevelItem()]),
    });
  }

  createThirdLevelItem(data?: any): FormGroup {
    return this.fb.group({
      fieldName: ['', Validators.required],
      type: ['', Validators.required],
      required: ['', Validators.required],
      status: [''],
    });
  }

  firstLevelControls(): FormArray {
    return this.nestedForm.get('fields') as FormArray;
  }

  secondLevelControls(firstLevelIndex: number): FormArray {
    return this.firstLevelControls()
      .at(firstLevelIndex)
      .get('arrayItems') as FormArray;
  }

  thirdLevelControls(
    firstLevelIndex: number,
    secondLevelIndex: number
  ): FormArray {
    return this.secondLevelControls(firstLevelIndex)
      .at(secondLevelIndex)
      .get('objectItems') as FormArray;
  }

  addFirstLevelItem(length: any) {
    console.log(length);
    const firstLevelArray = this.firstLevelControls();
    firstLevelArray.push(this.createFirstLevelItem());
    // firstLevelArray.push(firstLevelArray);
    // console.log(firstLevelArray);
  }

  addSecondLevelItem(firstLevelIndex: number) {
    const secondLevelArray = this.secondLevelControls(firstLevelIndex);
    secondLevelArray.push(this.createSecondLevelItem());
    console.log(secondLevelArray);
  }

  addThirdLevelItem(firstLevelIndex: number, secondLevelIndex: number) {
    const thirdLevelArray = this.thirdLevelControls(
      firstLevelIndex,
      secondLevelIndex
    );
    thirdLevelArray.push(this.createThirdLevelItem());
    console.log(thirdLevelArray);
  }

  removeFirstLevelItem(index: number) {
    const firstLevelArray = this.firstLevelControls();
    firstLevelArray.removeAt(index);
  }

  removeSecondLevelItem(firstLevelIndex: number, secondLevelIndex: number) {
    const secondLevelArray = this.secondLevelControls(firstLevelIndex);
    secondLevelArray.removeAt(secondLevelIndex);
  }

  removeThirdLevelItem(
    firstLevelIndex: number,
    secondLevelIndex: number,
    thirdLevelIndex: number
  ) {
    const thirdLevelArray = this.thirdLevelControls(
      firstLevelIndex,
      secondLevelIndex
    );
    thirdLevelArray.removeAt(thirdLevelIndex);
  }

  typeEvent(event: any, index: any, fields: any) {
    console.log(index);
    this.changeName = event.target.value;
    if (event.target.value == 'Array') {
      fields.addControl(
        'arrayItems',
        this.fb.array([this.createSecondLevelItem()])
      );
    }
    console.log(event.target.value);
  }

  onSubmit() {
    this._apiservice
      .editCategory(this.nestedForm.value, this.EditTimeId)
      .subscribe((res: any) => {
        console.log(res);
        if (res?.status == 1) {
          console.log(res);
          this.modalService.close(res);
          this.nestedForm.reset();
          this.router.navigate(['/field']);
          this.toastrService.success(res.msg, '');
        } else {
          this.toastrService.error(res.msg, 'Error');
        }
      });
  }
}
