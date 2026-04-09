import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-add-plot-detail',
  templateUrl: './add-plot-detail.component.html',
  styleUrls: ['./add-plot-detail.component.scss'],
})
export class AddPlotDetailComponent implements OnInit {
  Plotlist: any;
  getFarmerId: any;
  LastEvent: any = false;
  routeSub: any;
  Landaddress: any;
  DataEmpty = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private _apiservice: ApiService,
    private route: ActivatedRoute,
    private toastrService: ToastrService
  ) {}

  ngOnInit() {
    this.getFarmerId = localStorage.getItem('FarmerId');
    this.routeSub = this.route.params.subscribe((params) => {
      this.getFarmerId = params['id'];
      this.loadPlotListData(this.getFarmerId);
    });
  }

  addbtnfunction() {
    this.router.navigate(['data-collection/add-plot-new/', this.getFarmerId]);
  }

  loadPlotListData(getFarmerId: any) {
    this._apiservice.getplot(getFarmerId).subscribe((res: any) => {
      this.Plotlist = res.data;
      this.Landaddress = res.data[0]?.landmarkOrAddress;
      console.log(this.Landaddress);
      this.DataEmpty = res.data;
    });
  }

  // baseLineFunction(plotid: any) {
  //   console.log(plotid);
  //   localStorage.setItem('CropPlotId', plotid);
  //   this.router.navigate(['data-collection/crop-detail-baseline/', this.getFarmerId]);
  // }

  baseLineFunction(plotid: any) {
    console.log(plotid);
    if (plotid.baselineSeasonId && plotid.isBaselineStatus == 'ONGOING') {
      localStorage.setItem('PlotsId', plotid.id);
      localStorage.setItem('BaseId', plotid.baselineSeasonId);
      this.router.navigate(['data-collection/pop-list']);
    } else if (
      plotid.baselineSeasonId == '' &&
      plotid.isBaselineStatus == 'NOT_CREATED'
    ) {
      localStorage.setItem('PlotsId', plotid.id);
      this.router.navigate([
        'data-collection/crop-detail-baseline/',
        this.getFarmerId,
      ]);
    } else if (plotid.isBaselineStatus == 'COMPLETED') {
      this.toastrService.success('Already Filled Crop Details e.t.c.');
    }
  }

  dynamicFunction(plotid: any) {
    console.log(plotid);
    // localStorage.setItem('PlotsId', plotid.id);
    this.router.navigate(['data-collection/crop-detail-dynamic/',this.getFarmerId,]);
    if (plotid.dynamicSeasonId && plotid.isDynamicStatus == 'ONGOING') {
      localStorage.setItem('PlotsId', plotid.id);
      localStorage.setItem('BaseId', plotid.dynamicSeasonId);
      this.router.navigate(['data-collection/pop-list']);
    } else if (plotid.dynamicSeasonId == '' && plotid.isDynamicStatus == 'NOT_CREATED') {
      localStorage.setItem('PlotsId', plotid.id);
      this.router.navigate(['data-collection/crop-detail-dynamic/',this.getFarmerId,]);
    } else if (plotid.isSoliTestCompleted == false) {
      localStorage.setItem('PlotsId', plotid.id);
      this.router.navigate(['data-collection/soil-information/',this.getFarmerId,]);
    } else if (plotid.isDynamicStatus == 'COMPLETED') {
      localStorage.setItem('PlotsId', plotid.id);
      this.router.navigate(['data-collection/crop-detail-dynamic/',this.getFarmerId,]);
    }
  }
}
