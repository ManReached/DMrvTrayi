import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-add-plot-new',
  templateUrl: './add-plot-new.component.html',
  styleUrls: ['./add-plot-new.component.scss'],
})
export class AddPlotNewComponent implements OnInit {
  Plotlist: any;

  getFarmerId: any;
  mylatlng: any = {
    lat: null,
    lng: null,
  };
  SelectStateCondition = true;
  SelectDistrictCondition = true;
  SelectBlockCondition = true;
  editDataCondition: any;
  PlotDetailForm: FormGroup;
  dataState: any;
  dataDistrict: any;
  dataBlock: any;
  StateSelectId: any;
  StateSelectName: any;
  DistrictSelectId: any;
  DistrictSelectName: any;
  BlockSelectId: any;
  BlockSelectName: any;
  addFormSubmitted: boolean;
  LastEvent: any = false;
  routeSub: any;
  Landaddress: any;
  dataVillage: any;
  VillageSelectName: any;

  constructor(
    private fb: FormBuilder,
    private toastrService: ToastrService,
    private router: Router,
    private _apiservice: ApiService,
    private route: ActivatedRoute
  ) {
    this.addFormSubmitted = false;
  }

  ngOnInit() {
    this.getFarmerId = localStorage.getItem('FarmerId');
    this.routeSub = this.route.params.subscribe((params) => {
      this.getFarmerId = params['id'];
    });
    this.findMe();
    this.loadState();
    this.PlotDetailForm = this.fb.group({
      landmarkOrAddress: ['', [Validators.required]],
      stateId: ['', [Validators.required]],
      stateName: [''],
      districtId: ['', [Validators.required]],
      districtName: [''],
      blockId: ['', [Validators.required]],
      blockName: [''],
      villageName: ['', [Validators.required]],
      // plotBoundries: [''],
      totalLandOwnerInAcres: ['', [Validators.required]],
      totalAreaUnderProjectInAcres: ['', [Validators.required]],
      leasedLand: ['', [Validators.required]],
      totalLeasedLandInAcres: [''],
      leasedLandCostPerAcreForYear: [''],
      leasedLandPeriod: [''],
      // methodOfCultivation: [''],
      isSoliTestCompleted: false,
    });
  }

  loadState() {
    this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
      this.dataState = res.data;
    });
  }

  loadAllDistrict(StateSelectId: any) {
    this._apiservice
      .getParticularActiveDistrict(StateSelectId, true)
      .subscribe((res: any) => {
        this.dataDistrict = res.data;
      });
  }

  loadBlock(DistrictSelectId: any) {
    this._apiservice
      .getParticularActiveBlock(DistrictSelectId, true)
      .subscribe((res: any) => {
        this.dataBlock = res.data;
      });
  }

  loadVillage(BlockSelectId: any) {
    this._apiservice
      .getAllVillagebyid(BlockSelectId, true)
      .subscribe((res: any) => {
        this.dataVillage = res.data;
      });
  }

  statevent(event: any) {
    this.editDataCondition = event.target.value;
    this.SelectStateCondition = false;
    this.StateSelectId = event.target.value.split(',')[0];
    this.StateSelectName = event.target.value.split(',')[1];
    this.loadAllDistrict(this.StateSelectId);
  }

  districtevent(event: any) {
    this.SelectDistrictCondition = false;
    this.DistrictSelectId = event.target.value.split(',')[0];
    this.DistrictSelectName = event.target.value.split(',')[1];
    this.loadBlock(this.DistrictSelectId);
  }

  blockevent(event: any) {
    this.SelectBlockCondition = false;
    this.BlockSelectId = event.target.value.split(',')[0];
    this.BlockSelectName = event.target.value.split(',')[1];
    this.loadVillage(this.BlockSelectId);
  }

  villagevent(event: any) {
    this.SelectBlockCondition = false;
    this.VillageSelectName = event.target.value;
    console.log(this.VillageSelectName);
  }

  findMe() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        console.log('latitude', position.coords.latitude);
        console.log('longitude', position.coords.longitude);
        this.mylatlng.lat = position.coords.latitude;
        this.mylatlng.lng = position.coords.longitude;
      });
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  }

  checkStatus(event: any) {
    this.LastEvent = event;
    if (this.LastEvent == true) {
    } else {
      console.log(this.LastEvent + 'Is');
    }
  }

  onSubmitData(user: any) {
    let obj: any = {};
    if (!this.editDataCondition) {
      obj = this.PlotDetailForm.value;
      // obj.stateId = this.data?.stateId,
      // obj.stateName = this.data?.stateName
    } else {
      obj = this.PlotDetailForm.value;
      obj.farmerId = this.getFarmerId,
      obj.latitude = this.mylatlng.lat,
      obj.longitude = this.mylatlng.lng;
      obj.stateId = this.StateSelectId,
      obj.stateName = this.StateSelectName,
      obj.districtId = this.DistrictSelectId,
      obj.districtName = this.DistrictSelectName,
      obj.blockId = this.BlockSelectId,
      obj.blockName = this.BlockSelectName,
      obj.villageName = this.VillageSelectName,
      obj.plotBoundries = [
          {
            latitude: this.mylatlng.lat,
            longitude: this.mylatlng.lng,
          },
      ];
    }
    if (this.PlotDetailForm.valid) {
      this.addFormSubmitted = true;
      console.log(this.PlotDetailForm.value);
      if (this.PlotDetailForm.valid) {
        this._apiservice.addPlotDetail(obj).subscribe({
          next: (res: any) => {
            if (res?.status === true) {
              this.addFormSubmitted = false;
              this.PlotDetailForm.reset();
              this.router.navigate(['data-collection/add-plot-detail/', this.getFarmerId]);
              this.toastrService.success(res.msg, '');
            } else {
              this.toastrService.error(res.msg, 'Error');
            }
          },
          error: (error) => {
            this.toastrService.error(error.error.error, 'Error');
          },
        });
      } else {
        this.addFormSubmitted = false;
        return;
      }
    } else {
      this.validateForm();
    }
  }

  cancelData() {
    this.PlotDetailForm.reset();
    this.router.navigate(['data-collection']);
  }

  // FromControl Function
  get formData() {
    return this.PlotDetailForm.controls;
  }

  // Validate Function
  validateForm() {
    for (let i in this.PlotDetailForm.controls)
      this.PlotDetailForm.controls[i].markAsTouched();
  }
}
