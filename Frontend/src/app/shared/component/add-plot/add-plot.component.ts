import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-plot',
  templateUrl: './add-plot.component.html',
  styleUrls: ['./add-plot.component.scss'],
})
export class AddPlotComponent {
  heroes = [ 'Baseline' , 'Dynamic'];
  public data: any;
  addPlotForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;
  dropdownSettings: IDropdownSettings = {};

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private _apiservice: ApiService,
    private router: Router,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addPlotForm = this._FormBuilder.group({
      fullName: ['', [Validators.required]],
      email: [
        '',
        [
          Validators.required,
          Validators.pattern(
            /^[a-zA-Z]+[a-zA-Z0-9._]+@[a-zA-Z]+\.[a-zA-Z.]{2,5}$/
          ),
        ],
      ],
      location: ['', [Validators.required]],
      clientId: ['', [Validators.required]],
      phone: ['', [Validators.required]],
      alternatePhone: ['', [Validators.required]],
      // picture: ['', [Validators.required]],
      password: ['', [Validators.required]],
      fieldCollectorIncharge: ['', [Validators.required]],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.session.currentMessage.subscribe((message) => (this.data = message));
    this.addPlotForm.get('fullName')?.patchValue(this.data?.fullName);
    this.addPlotForm.get('email')?.patchValue(this.data?.email);
    this.addPlotForm.get('location')?.patchValue(this.data?.location);
    this.addPlotForm.get('clientId')?.patchValue(this.data?.clientId);
    this.addPlotForm.get('phone')?.patchValue(this.data?.phone);
    this.addPlotForm
      .get('alternatePhone')
      ?.patchValue(this.data?.alternatePhone);
    this.addPlotForm.get('password')?.patchValue(this.data?.password);
    this.addPlotForm
      .get('fieldCollectorIncharge')
      ?.patchValue(this.data?.fieldCollectorIncharge);
    this.addPlotForm.get('status')?.patchValue(this.data?.status);
  }

  // only number accept function
  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  FirstShow() {
    this.dropdownSettings = {
      idField: 'name',
      textField: 'name',
      enableCheckAll: false,
    };
  }

  modalclose() {
    this.modalService.close();
  }

  submit() {
    if (!this.data) {
      this.addFormSubmitted = true;
      if (this.addPlotForm.valid) {
        this._apiservice
          .addClient(this.addPlotForm.value)
          .subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addPlotForm.reset();
              this.router.navigate(['/client']);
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
      if (this.addPlotForm.valid) {
        this._apiservice
          .editClients(this.addPlotForm.value, this.data?._id)
          .subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.modalService.close(res);
              this.addFormSubmitted = false;
              this.addPlotForm.reset();
              this.router.navigate(['/client']);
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
