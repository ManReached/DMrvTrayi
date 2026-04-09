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
  selector: 'app-add-dropdown',
  templateUrl: './add-dropdown.component.html',
  styleUrls: ['./add-dropdown.component.scss'],
})
export class AddDropdownComponent {
  public data: any;
  addDropdownForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;
  heroes = [
    'Dashboard',
    'Farmer Profile',
    'Reports',
    'Data Collections',
    'Configurations',
    'Notifications',
    'DataCollectorTransfer',
  ];
  dropdownSettings: IDropdownSettings = {};

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.addFormSubmitted = false;
    this.addDropdownForm = this._FormBuilder.group({
      name: ['', [Validators.required]],
      description: [
        '',
        [
          Validators.required,
          Validators.maxLength(150),
          Validators.pattern('^[a-zA-Z ]*$'),
        ],
      ],
      userPermissions: [''],
      defaultPages: [''],
      status: [true],
    });
  }

  ngOnInit(): void {
    this.FirstShow();
    this.session.currentMessage.subscribe((message) => (this.data = message));
    this.addDropdownForm.get('name')?.patchValue(this.data?.name);
    this.addDropdownForm.get('id')?.patchValue(this.data?.id);
    this.addDropdownForm.get('status')?.patchValue(this.data?.status);
    this.addDropdownForm
      .get('userPermissions')
      ?.patchValue(this.data?.userPermissions);
  }

  FirstShow() {
    this.dropdownSettings = {
      // idField: 'name',
      // textField: 'name',
      // enableCheckAll: false,
      // selectAllText: 'Select All',
      // singleSelection: false,
      // defaultOpen: false,
      singleSelection: false,
      defaultOpen: false,
      idField: 'name',
      textField: 'name',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      // itemsShowLimit: 3
    };
  }

  modalclose() {
    this.modalService.close();
  }

  onItemSelect(item: any) {
    console.log('onItemSelect', item);
  }
  onItemDeSelect(item: any) {
    console.log('onItem DeSelect', item);
  }

  onSelectAll(items: any) {
    console.log('onSelectAll', items);
  }

  onDropDownClose() {
    console.log('dropdown closed');
  }

  submit() {
    console.log(this.addDropdownForm.value);
    // if(!this.data) {
    //   this.addFormSubmitted = true;
    //   if (this.addDropdownForm.valid) {
    //     this._apiservice.addRole(this.addDropdownForm.value).subscribe((res: any) => {
    //       if (res?.status == 1) {
    //         console.log(res);
    //         this.modalService.close(res);
    //         this.addFormSubmitted = false;
    //         this.addDropdownForm.reset();
    //         this.router.navigate(['/dropdown']);
    //         this.toastrService.success(res.msg, '');
    //       } else {
    //         this.toastrService.error(res.msg, 'Error');
    //       }
    //     });
    //   } else {
    //     this.addFormSubmitted = false;
    //     return;
    //   }
    // }
    // else {
    //   this.addFormSubmitted = true;
    //   if (this.addDropdownForm.valid) {
    //     this._apiservice.editRole(this.addDropdownForm.value,this.data?.id).subscribe((res: any) => {
    //       if (res?.status == 1) {
    //         console.log(res);
    //         this.modalService.close(res);
    //         this.addFormSubmitted = false;
    //         this.addDropdownForm.reset();
    //         this.router.navigate(['/dropdown']);
    //         this.toastrService.success(res.msg, '');
    //       } else {
    //         this.toastrService.error(res.msg, 'Error');
    //       }
    //     });
    //   } else {
    //     this.addFormSubmitted = false;
    //     return;
    //   }
    // }
  }
}
