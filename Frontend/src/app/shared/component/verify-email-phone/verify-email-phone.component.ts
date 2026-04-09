import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-verify-email-phone',
  templateUrl: './verify-email-phone.component.html',
  styleUrls: ['./verify-email-phone.component.scss']
})
export class VerifyEmailPhoneComponent {
  public data : any;
  addStateForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice : ApiService,
    private session : SessionService
  ) {
    this.addFormSubmitted = false;
    this.addStateForm = this._FormBuilder.group({
      name: ['', [Validators.required]],
      status: [false]
    });
  }

  ngOnInit(): void {
    this.session.currentMessage.subscribe(message => this.data = message);
    this.addStateForm.get('name')?.patchValue(this.data?.name);
    this.addStateForm.get('id')?.patchValue(this.data?.id);
    this.addStateForm.get('status')?.patchValue(this.data?.status);
  }

  modalclose() {
      this.modalService.close();
  }

  submit() {
    if(!this.data) {
      this.addFormSubmitted = true;
      if (this.addStateForm.valid) {
        this._apiservice.addState(this.addStateForm.value).subscribe((res: any) => {
          if (res?.status == 1) {
            console.log(res);
            this.modalService.close(res);
            this.addFormSubmitted = false;
            this.addStateForm.reset();
            this.router.navigate(['/state']);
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
      if (this.addStateForm.valid) {
        this._apiservice.editState(this.addStateForm.value,this.data?.id).subscribe((res: any) => {
          if (res?.status == 1) {
            console.log(res);
            this.modalService.close(res);
            this.addFormSubmitted = false;
            this.addStateForm.reset();
            this.router.navigate(['/state']);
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
