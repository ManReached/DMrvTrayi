import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-crop-detail-baseline',
  templateUrl: './crop-detail-baseline.component.html',
  styleUrls: ['./crop-detail-baseline.component.scss'],
})
export class CropDetailBaselineComponent implements OnInit {
  getFarmerId: any;
  dataCroptype: any;
  dataCrop: any;
  dataIntervention: any;

  addCropDetailForm: FormGroup;
  addFormSubmitted: boolean;
  LastEvent : any = false;
  routeSub: any;
  Plotlist: any;
  CropTypeSelectId: any;
  CropTypeSelectName: any;
  editCropCondition: any;
  InterventionSelectId: any;
  InterventionSelectName: any;
  CropSelectId: any;
  CropSelectName: any;
  PlotIds: any;
  
  constructor(
    private fb: FormBuilder,
    private _apiservice: ApiService,
    private route: ActivatedRoute,
    private _FormBuilder: FormBuilder,
    private toastrService: ToastrService,
    private router: Router
  ) {
    this.addFormSubmitted = false;
    this.addCropDetailForm = this._FormBuilder.group({
      cultivationYear: ['',[Validators.required]],
      seasonName: ['',[Validators.required]],
      cropTypeId: ['', [Validators.required]],
      cropTypeName: [''],
      cropId: ['',[Validators.required]],
      cropName: [''],
      interventionId: ['',[Validators.required]],
      interventionName: [''],
      seasonType: 0
    });
  }

  ngOnInit() {
    this.loadcroptype();
    this.routeSub = this.route.params.subscribe((params) => {
      this.getFarmerId = params['id'];
    });
    this.PlotIds = localStorage.getItem('PlotsId');
    console.log(this.PlotIds);
  }

  loadcroptype() {
    this._apiservice.getAllCropType().subscribe((res: any) => {
      this.dataCroptype = res.data;
    });
  }

  loadCrop(FirstGetId: any) {
    this._apiservice.getperticularCrop(FirstGetId).subscribe((res: any) => {
      this.dataCrop = res.data;
    });
  }

  loadIntervention(cropTypeId: any,cropName: any,isBaselineDefault: any) {
    this._apiservice.getinterventionbtBaseLineDynamic(cropTypeId,cropName,isBaselineDefault).subscribe((res: any) => {
      this.dataIntervention = res.data;
    });
  }

  changCropTypevent(event: any) {
    this.editCropCondition = event.target.value;
    this.CropTypeSelectId = event.target.value.split(',')[0];
    this.loadCrop(this.CropTypeSelectId);
    this.CropTypeSelectName = event.target.value.split(',')[1];
  }

  changInterventionEvent(event: any) {
    this.InterventionSelectId = event.target.value.split(',')[0];
    this.InterventionSelectName = event.target.value.split(',')[1];
  }

  changCropEvent(event: any) {
    this.CropSelectId = event.target.value.split(',')[0];
    this.CropSelectName = event.target.value.split(',')[1];
    this.loadIntervention(this.CropTypeSelectId,this.CropSelectName,true);
  }

  submit() {
    let obj : any = {};
    if (!this.editCropCondition) {
      obj = this.addCropDetailForm.value;
      // obj.stateId = this.data?.stateId,
      // obj.stateName = this.data?.stateName
    } else {
      obj = this.addCropDetailForm.value;
      obj.farmerId = this.getFarmerId,
      obj.cropId = this.CropSelectId,
      obj.cropName = this.CropSelectName,
      obj.cropTypeId = this.CropTypeSelectId,
      obj.cropTypeName = this.CropTypeSelectName,
      obj.interventionId = this.InterventionSelectId,
      obj.interventionName = this.InterventionSelectName
      obj.plotId = this.PlotIds
    }
    this._apiservice
      .addCropDetail(obj)
      .subscribe((res: any) => {
        console.log(res);
        if (res?.status == 1) {
          console.log(res);
          this.addCropDetailForm.reset();
          this.router.navigate(['data-collection/add-plot-detail/', this.getFarmerId]);
          this.toastrService.success(res.msg, '');
        } else {
          this.toastrService.error(res.msg, 'Error');
        }
      });
  }

  modalclose() {
    this.addCropDetailForm.reset();
    this.router.navigate(['data-collection/add-plot-detail/', this.getFarmerId]);
  }


}
