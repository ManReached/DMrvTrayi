import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-category',
  templateUrl: './add-category.component.html',
  styleUrls: ['./add-category.component.scss']
})
export class AddCategoryComponent {
  addClientForm: FormGroup;
  addFormSubmitted: boolean;
  loading = true;
  submitted = false;
  public item: any;
  dropdownSettings: IDropdownSettings = {};

  constructor(
    private modalService: NgbActiveModal,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
  ) {
    this.addFormSubmitted = false;
    this.addClientForm = this._FormBuilder.group({
      id: [''],
      name: ['', [Validators.required]],
      status: [false],
    });
  }

  ngOnInit(): void {
  }


  modalclose() {
      this.modalService.close();
  }

  submit() {
  }
}
