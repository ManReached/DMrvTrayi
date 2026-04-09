import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
// import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-faq',
  templateUrl: './add-faq.component.html',
  styleUrls: ['./add-faq.component.scss'],
})
export class AddFaqComponent {
  public data: any;
  addfaqForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;

  constructor(
    // private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addfaqForm = this._FormBuilder.group({
      question: ['', [Validators.required]],
      answer: ['', [Validators.required]],
      optionA: ['', [Validators.required]],
      optionB: ['', [Validators.required]],
      optionC: ['', [Validators.required]],
      optionD: ['', [Validators.required]],
      status: false,
    });
  }

  ngOnInit(): void {
    this.session.currentMessage.subscribe((message) => (this.data = message));
    this.addfaqForm.get('question')?.patchValue(this.data?.question);
    this.addfaqForm.get('answer')?.patchValue(this.data?.answer);
    this.addfaqForm.get('id')?.patchValue(this.data?.id);
    this.addfaqForm.get('status')?.patchValue(this.data?.status);
    this.addfaqForm.get('optionA')?.patchValue(this.data?.optionA);
    this.addfaqForm.get('optionB')?.patchValue(this.data?.optionB);
    this.addfaqForm.get('optionC')?.patchValue(this.data?.optionC);
    this.addfaqForm.get('optionD')?.patchValue(this.data?.optionD);
  }

  modalclose() {
    // this.modalService.close();
  }

  submit() {
    console.log(this.addfaqForm.value);
    if (!this.data) {
      this.addFormSubmitted = true;
      if (this.addfaqForm.valid) {
        this._apiservice.addfaq(this.addfaqForm.value).subscribe((res: any) => {
          if (res?.status == 1) {
            console.log(res);
            this.addFormSubmitted = false;
            this.addfaqForm.reset();
            this.router.navigate(['/qa']);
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
      if (this.addfaqForm.valid) {
        this._apiservice
          .editfaq(this.addfaqForm.value, this.data?.id)
          .subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.addFormSubmitted = false;
              this.addfaqForm.reset();
              this.router.navigate(['/qa']);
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

  modalcloseSend() {
    this.addfaqForm.reset();
    this.router.navigate(['/qa']);
  }

}
