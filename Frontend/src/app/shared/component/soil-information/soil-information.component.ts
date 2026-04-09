import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-soil-information',
  templateUrl: './soil-information.component.html',
  styleUrls: ['./soil-information.component.scss'],
})
export class SoilInformationComponent implements OnInit {
  getFarmerId: any;
  addSoilForm: FormGroup;
  addFormSubmitted: boolean;
  LastEvent : any = true;
  routeSub: any;
  Plotlist: any;
  editCropCondition: any;
  PlotId: any;
  PlotsparticularId: any;

  
  constructor(
    private fb: FormBuilder,
    private _apiservice: ApiService,
    private route: ActivatedRoute,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router
  ) {
    this.addFormSubmitted = false;
    this.addSoilForm = this._FormBuilder.group({
      isSoilTest: [true],
      soilTexture: [''],
      phLevel: [''],
      bulkDensity: [''],
      oraganicCorbon: [''],
      totalN: [''],
      availableP: [''],
      availableK: [''],
      availableCa: [''],
      availableMg: [''],
      availableZn: [''],
      availableCU: [''],
      availableFe: [''],
      availableMn: [''],
      availableS: [''],
      availableB: ['']
    });
  }

  ngOnInit() {
    this.routeSub = this.route.params.subscribe((params) => {
      this.getFarmerId = params['id'];
    });
    // this.PlotId = localStorage.getItem('CropPlotId');
    this.PlotsparticularId = localStorage.getItem('PlotsId');
  }

  submit() {
    let obj : any = {};
    if (!this.editCropCondition) {
      obj = this.addSoilForm.value;
      obj.farmerId = this.getFarmerId,
      obj.plotId = this.PlotsparticularId
    } else {
      obj = this.addSoilForm.value;
      obj.farmerId = this.getFarmerId,
      obj.plotId = this.PlotsparticularId
    }
    console.log(obj);
    this._apiservice.addSoliDetail(obj).subscribe((res: any) => {
        console.log(res);
        if (res?.status == 1) {
          console.log(res);
          this.addSoilForm.reset();
          this.router.navigate(['data-collection/crop-detail-baseline/', this.getFarmerId]);
          this.toastrService.success(res.msg, '');
        } else {
          this.toastrService.error(res.msg, 'Error');
        }
      });
  }

  modalclose() {
    this.addSoilForm.reset();
    this.router.navigate(['data-collection/add-soil-information/', this.getFarmerId]);
  }

  checkStatus(event: any){
    this.LastEvent = event;
    if(this.LastEvent == true){
      this.LastEvent = true;
    }
    else {
      console.log(this.LastEvent+ 'Is');
    }
  }


}
