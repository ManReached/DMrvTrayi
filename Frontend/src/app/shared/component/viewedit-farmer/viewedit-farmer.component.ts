import { Component, OnInit, ViewChild } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { OwlOptions } from 'ngx-owl-carousel-o';
const phonepanRegex = /^(\d{10}|\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3}))$/;
const gstinRegex = /[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9]{1}[A-Z]{2}/;
const panRegex = /[A-Z]{5}[0-9]{4}[A-Z]{1}/;
const pincodeRegex = /[0-9]{6}/;

@Component({
  selector: 'app-viewedit-farmer',
  templateUrl: './viewedit-farmer.component.html',
  styleUrls: ['./viewedit-farmer.component.scss'],
})
export class ViewEditFarmerComponent implements OnInit {

  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: false,
    pullDrag: false,
    dots: false,
    margin: 10,
    navSpeed: 700,
    navText: [' < ', ' > '],
    responsive: {
      0: {
        items: 1,
      },
      400: {
        items: 1,
      },
      740: {
        items: 2,
      },
      940: {
        items: 3,
      },
    },
    nav: true,
  };
  
  @ViewChild('myFileInput') myFileInput: any;
  addKeeparForm: FormGroup;
  addFormSubmitted: boolean;
  admin: any;
  firstShow = true;
  public data: any;
  getPhoto: any;
  // photosAny: any;
  Photo: any;
  url: any;

  constructor(
    private router: Router,
    private toastrService: ToastrService,
    private _FormBuilder: FormBuilder
  ) {
    this.addFormSubmitted = false;
    this.addKeeparForm = this._FormBuilder.group({
      FirstName: ['', [Validators.required]],
      LastName: ['', [Validators.required]],
      Email: [
        '',
        [
          Validators.required,
          Validators.email,
          Validators.pattern(
            '^[a-zA-Z]+[a-zA-Z0-9._]+@[a-zA-Z]+.[a-zA-Z.]{2,5}$'
          ),
        ],
      ],
      Mobile: [
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(phonepanRegex),
        ]),
      ],
      Password: [''],
      // Photos: [''],
      ProviderId: ['', [Validators.required]],
      Designation: ['', [Validators.required]],
      Gender: ['', [Validators.required]],
      IsActive: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    console.log(this.data);
  }

  // only number accept function
  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  backPage() {
    this.router.navigate(['/gate-keepar']);
  }

  changeEvent(event: any) {
    this.firstShow = false;
  }

  createData() {
    console.log('data');
  }
}
