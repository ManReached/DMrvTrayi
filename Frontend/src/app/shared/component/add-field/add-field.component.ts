import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-add-field',
  templateUrl: './add-field.component.html',
  styleUrls: ['./add-field.component.scss'],
})
export class AddFieldComponent implements OnInit {
  nestedForm: FormGroup;
  showArray = false;
  changeName: any;

  constructor(
    private fb: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService
  ) {
    this.nestedForm = this.fb.group({
      modelName: ['', [Validators.required]],
      fields: this.fb.array([this.createFirstLevelItem()]),
      status: [false]
    });
  }


  ngOnInit() {
  }

  createFirstLevelItem(): FormGroup {
    return this.fb.group({
      fieldName: ['', Validators.required],
      required: ['', Validators.required],
      type: ['', Validators.required],
      status: [false]
    });
  }

  createSecondLevelItem(): FormGroup {
    return this.fb.group({
      type: ['', Validators.required],
      objectItems: this.fb.array([this.createThirdLevelItem()]),
    });
  }

  createThirdLevelItem(): FormGroup {
    return this.fb.group({
      fieldName: ['', Validators.required],
      type: ['', Validators.required],
      required: ['', Validators.required],
      status: [false]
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
    console.log(firstLevelArray);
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
      .addCategory(this.nestedForm.value)
      .subscribe((res: any) => {
        console.log(res);
        if (res?.status == 1) {
          console.log(res);
          this.nestedForm.reset();
          this.router.navigate(['/field']);
          this.toastrService.success(res.msg, '');
        } else {
          this.toastrService.error(res.msg, 'Error');
        }
      });
  }
}

