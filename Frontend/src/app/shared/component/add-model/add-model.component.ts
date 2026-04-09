import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-model',
  templateUrl: './add-model.component.html',
  styleUrls: ['./add-model.component.scss'],
})
export class AddModelComponent {
  FirstSelect = true;
  public data: any;
  addPracticeForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;
  DataCroptype: any;
  CropSelectId: any;
  editCropCondition: any;
  CropSelectName: any;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addPracticeForm = this._FormBuilder.group({
      name: new FormControl('', [Validators.required, Validators.pattern("^[a-zA-Z -']+")]),
      shortName: new FormControl('',[Validators.required, Validators.pattern("^[a-zA-Z -']+")]),
      status: new FormControl(false),
    });
  }

  get formData() {
    return this.addPracticeForm.controls;
  }

  validateForm() {
    for (let i in this.addPracticeForm.controls)
      this.addPracticeForm.controls[i].markAsTouched();
  }

  ngOnInit(): void {
    this.session.currentMessage.subscribe((message) => (this.data = message));
    if (this.data) {
      this.addPracticeForm.get('name')?.patchValue(this.data?.name);
      this.addPracticeForm.get('shortName')?.patchValue(this.data.shortName);
      this.addPracticeForm.get('id')?.patchValue(this.data?.id);
      this.addPracticeForm.get('status')?.patchValue(this.data?.status);
    }
  }

  modalclose() {
    this.modalService.close();
  }

  // onSubmit(user: any) {
  //   console.log(user);
  //   if (!this.data) {
  //     this.addFormSubmitted = true;
  //     if (this.addPracticeForm.valid) {
  //       this._apiservice
  //         .addPractice(this.addPracticeForm.value)
  //         .subscribe((res: any) => {
  //           if (res?.status == 1) {
  //             console.log(res);
  //             this.modalService.close(res);
  //             this.addFormSubmitted = false;
  //             this.addPracticeForm.reset();
  //             this.router.navigate(['/model']);
  //             this.toastrService.success(res.msg, '');
  //           } else {
  //             this.toastrService.error(res.msg, 'Error');
  //           }
  //         });
  //     } else {
  //       this.addFormSubmitted = false;
  //       return;
  //     }
  //   } else {
  //     this.addFormSubmitted = true;
  //     if (this.addPracticeForm.valid) {
  //       this._apiservice
  //         .editPractice(this.addPracticeForm.value, this.data?.id)
  //         .subscribe((res: any) => {
  //           if (res?.status == 1) {
  //             console.log(res);
  //             this.modalService.close(res);
  //             this.addFormSubmitted = false;
  //             this.addPracticeForm.reset();
  //             this.router.navigate(['/model']);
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
    if (this.addPracticeForm.valid) {
      if (!this.data) {
        this.addFormSubmitted = true;
        if (this.addPracticeForm.valid) {
          this._apiservice.addPractice(this.addPracticeForm.value).subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addPracticeForm.reset();
              this.router.navigate(['/model']);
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
        if (this.addPracticeForm.valid) {
          this._apiservice
            .editPractice(this.addPracticeForm.value, this.data?.id)
            .subscribe((res: any) => {
              if (res?.status == 1) {
                console.log(res);
                this.modalService.close(res);
                this.addFormSubmitted = false;
                this.addPracticeForm.reset();
                this.router.navigate(['/model']);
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
