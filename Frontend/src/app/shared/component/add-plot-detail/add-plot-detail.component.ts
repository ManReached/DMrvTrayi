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
  LastEvent : any = false;
  routeSub: any;
  Landaddress: any;
  DataEmpty = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private _apiservice: ApiService,
    private route: ActivatedRoute
  ) {
  }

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
  
  baseLineFunction(plotid: any) {
    console.log(plotid);
    localStorage.setItem('CropPlotId', plotid);
    this.router.navigate(['data-collection/crop-detail-baseline/', this.getFarmerId]);
  }
  
  dynamicFunction(plotid: any) {
    console.log(plotid);
    localStorage.setItem('CropPlotId', plotid);
    this.router.navigate(['data-collection/crop-detail-dynamic/', this.getFarmerId]);
  }

}
