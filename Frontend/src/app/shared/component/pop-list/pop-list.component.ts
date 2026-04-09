import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-pop-list',
  templateUrl: './pop-list.component.html',
  styleUrls: ['./pop-list.component.scss'],
})
export class PoPListComponent implements OnInit {
  tab: any = 0;
  tabs: any = 0;
  FirstDivshow = true;
  SecondDivshow = false;
  ThirdDivshow = false;
  FifthDivshow = false;
  WeddingDivshow = false;
  HarvestDivshow = false;
  ThresDivshow = false;
  DryDivshow = false;
  StoreDivshow = false;
  IrriDivshow = false;
  TransplanDivshow = false;
  CropProDivshow = false;
  CropAttriDivshow = false;
  getFarmerId: any;
  addSoilForm: FormGroup;
  addSeedForm: FormGroup;
  SowingForm: FormGroup;
  WeddingForm: FormGroup;
  HarvestingForm: FormGroup;
  ThresForm: FormGroup;
  DryingForm: FormGroup;
  StoreForm: FormGroup;
  IrrigationForm: FormGroup;
  TransplanForm: FormGroup;
  CropAttForm: FormGroup;
  CropProtectionForm: FormGroup;
  addFormSubmitted: boolean;
  LastEvent: any = true;
  TransEvent: any = false;
  TransMachineEvent: any = false;
  LastTransPlantingEvent: any = false;
  LastTransPlantingLabourEvent: any = false;

  LastWeddingEvent: any = true;
  LastSecondEvent: any = true;
  LastFertiEvent: any = true;
  LastWeddingSecondEvent: any = true;
  LastThresEvent: any = true;
  routeSub: any;
  Plotlist: any;
  editCropCondition: any;
  PlotId: any;
  PlotsparticularId: any;
  PoPData: any;
  BaseLineId: any;
  PoPActivityData: any;
  StatusData: any;
  dataSourceSeed = [
    {
      name: 'Aman',
    },
    {
      name: 'BPT 5204',
    },
    {
      name: 'Chintu',
    },
    {
      name: 'JGL24423',
    },
    {
      name: 'KNM118',
    },
    {
      name: 'MTU-1010',
    },
    {
      name: 'MTU1153',
    },
    {
      name: 'Pooja Gold',
    },
    {
      name: 'RNR15048',
    },
    {
      name: 'WGL-14',
    },
    {
      name: 'IR - 64',
    },
    {
      name: 'MTU - 1156',
    },
    {
      name: 'KAVERI - POOJA',
    },
    {
      name: 'MHENDRA - 30',
    },
    {
      name: 'CHITTI - POTTI - 101',
    },
    {
      name: 'HMT',
    },
    {
      name: 'HMT',
    },
    {
      name: 'JAISRIRAM',
    },
    {
      name: 'JGL - 27356',
    },
  ];
  DataCrop: any;
  separateData: any;
  ImageArray = [
    {
      img: 'assets/images/pop-image/farm-ope.png',
      smallimg: 'assets/images/pop-image/farm-ope-small.png',
    },
    {
      img: 'assets/images/pop-image/seed.png',
      smallimg: 'assets/images/pop-image/seed-small.png',
    },
    {
      img: 'assets/images/pop-image/sowing.png',
      smallimg: 'assets/images/pop-image/sowing-small.png',
    },
    {
      img: 'assets/images/pop-image/irri.png',
      smallimg: 'assets/images/pop-image/irri-small.png',
    },
    {
      img: 'assets/images/pop-image/ferti.png',
      smallimg: 'assets/images/pop-image/ferti-small.png',
    },
    {
      img: 'assets/images/pop-image/wedding.png',
      smallimg: 'assets/images/pop-image/wedding-small.png',
    },
    {
      img: 'assets/images/pop-image/crop-pro.png',
      smallimg: 'assets/images/pop-image/crop-pro-small.png',
    },
    {
      img: 'assets/images/pop-image/crop-att.png',
      smallimg: 'assets/images/pop-image/crop-att-small.png',
    },
    {
      img: 'assets/images/pop-image/har.png',
      smallimg: 'assets/images/pop-image/har-small.png',
    },
    {
      img: 'assets/images/pop-image/thre.png',
      smallimg: 'assets/images/pop-image/thre-small.png',
    },
    {
      img: 'assets/images/pop-image/drying.png',
      smallimg: 'assets/images/pop-image/drying-small.png',
    },
    {
      img: 'assets/images/pop-image/storage.png',
      smallimg: 'assets/images/pop-image/storage-small.png',
    },
  ];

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
      availableB: [''],
    });
    this.addSeedForm = this._FormBuilder.group({
      seedVariety: ['', [Validators.required]],
      seedQuantityPerAcre: ['', [Validators.required]],
      amountAcurredForSeedInKG: ['', [Validators.required]],
      seedTreatment: ['Yes'],
      typeOfSeedTreatment: [''],
      nameOfTheChemicalOrBioagentUsedForSeedTreatment: [''],
    });
    this.SowingForm = this._FormBuilder.group({
      dateOfOperation: ['', [Validators.required]],
      contractual: [true],
      costPerAcre: [''],
      uploadReferancePicture: [''],
      isMachine: [''],
      brandOfMachine: [''],
      machineType: [''],
      isMachineHired: [''],
      wagesPerDayPerMale: [''],
      wagesPerDayPerFemale: [''],
      domesticMaleLabours: [''],
      domesticFemaleLabours: [''],
      hiredMaleLabours: [''],
      hiredFemaleLabours: [''],
    });
    this.WeddingForm = this._FormBuilder.group({
      dateOfOperation: ['', [Validators.required]],
      contractual: [true],
      costPerAcre: [''],
      uploadReferancePicture: [''],
      isMachine: [''],
      brandOfMachine: [''],
      machineType: [''],
      isMachineHired: [''],
      wagesPerDayPerMale: [''],
      wagesPerDayPerFemale: [''],
      domesticMaleLabours: [''],
      domesticFemaleLabours: [''],
      hiredMaleLabours: [''],
      hiredFemaleLabours: [''],
    });
    this.HarvestingForm = this._FormBuilder.group({
      dateOfOperation: ['', [Validators.required]],
      contractual: [true],
      costPerAcre: [''],
      uploadReferancePicture: [''],
      isMachine: [''],
      brandOfMachine: [''],
      machineType: [''],
      isMachineHired: [''],
      wagesPerDayPerMale: [''],
      wagesPerDayPerFemale: [''],
      domesticMaleLabours: [''],
      domesticFemaleLabours: [''],
      hiredMaleLabours: [''],
      hiredFemaleLabours: [''],
    });
    this.DryingForm = this._FormBuilder.group({
      isThreshing: ['', [Validators.required]],
      dateOfOperation: [''],
      contractual: [''],
      contractualal: [''],
      costPerAcre: [''],
      uploadReferancePicture: [''],
      isMachine: [''],
      brandOfMachine: [''],
      machineType: [''],
      isMachineHired: [''],
      wagesPerDayPerMale: [''],
      wagesPerDayPerFemale: [''],
      domesticMaleLabours: [''],
      domesticFemaleLabours: [''],
      hiredMaleLabours: [''],
      hiredFemaleLabours: [''],
    });
    this.StoreForm = this._FormBuilder.group({
      isThreshing: ['', [Validators.required]],
      dateOfOperation: [''],
      materialUsed: [''],
      totalAmountForPurchasingTheMaterialRupeesPerAcre: [''],
      transportationCostForUsingVehicle: [''],
      contractual: [''],
      doYouUseAnyChemicalTreatmentForTheStoragePurpose: [''],
      transportationCostFromHarvestToStorage: [''],
      netEconomicYieldAfterDrying: [''],
      costPerAcre: [''],
      uploadReferancePicture: [''],
      isMachine: [''],
      brandOfMachine: [''],
      machineType: [''],
      isMachineHired: [''],
      wagesPerDayPerMale: [''],
      wagesPerDayPerFemale: [''],
      domesticMaleLabours: [''],
      domesticFemaleLabours: [''],
      hiredMaleLabours: [''],
      hiredFemaleLabours: [''],
    });

    this.TransplanForm = this._FormBuilder.group({
      dateOfOperation: ['', [Validators.required]],
      materialUsed: [''],
      totalAmountForPurchasingTheMaterialRupeesPerAcre: [''],
      transportationCostForUsingVehicle: [''],
      contractual: [''],
      doYouUseAnyChemicalTreatmentForTheStoragePurpose: [''],
      transportationCostFromHarvestToStorage: [''],
      netEconomicYieldAfterDrying: [''],
      costPerAcre: [''],
      uploadReferancePicture: [''],
      isMachine: [''],
      brandOfMachine: [''],
      machineType: [''],
      isMachineHired: [''],
      wagesPerDayPerMale: [''],
      wagesPerDayPerFemale: [''],
      domesticMaleLabours: [''],
      domesticFemaleLabours: [''],
      hiredMaleLabours: [''],
      hiredFemaleLabours: [''],
    });

    this.CropAttForm = this._FormBuilder.group({
      dateOfOperation: [''],
      sowingDepthInCms: [''],
      cropDensityRowToRowInCms: [''],
      cropDensityPlantToPlantInCms: [''],
      plantHeightAfter30DaysInCms: [''],
      plantHeightAfter60DaysInCms: [''],
      plantHeightAfter90DaysInCms: [''],
      tillerOrLeavesNumbersAt60Days: [''],
      aboveGroundBioMass3SquareMeterPerArea: [''],
      grainYieldIn3SqmPerArea: [''],
    });
  }

  onDrySubmit(user: any) {
    console.log(user);
  }

  onStoreSubmit(user: any) {
    console.log(user);
  }

  submitWeddingData() {
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.WeddingForm.value;
      (obj.farmerId = this.FarmId),
        (obj.plotId = this.PlotsparticularId),
        (obj.seasonId = this.SeajanId);
    } else {
      obj = this.WeddingForm.value;
      (obj.farmerId = this.FarmId),
        (obj.plotId = this.PlotsparticularId),
        (obj.seasonId = this.SeajanId);
    }
    console.log(obj);
    this._apiservice.addWeddingData(obj).subscribe((res: any) => {
      console.log(res);
      if (res?.status == 1) {
        console.log(res);
        this.WeddingForm.reset();
        this.router.navigate([
          'data-collection/add-plot-detail/',
          this.getFarmerId,
        ]);
        this.toastrService.success(res.msg, '');
      } else {
        this.toastrService.error(res.msg, 'Error');
      }
    });
  }

  submitHarvesData() {
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.HarvestingForm.value;
      (obj.farmerId = this.FarmId),
        (obj.plotId = this.PlotsparticularId),
        (obj.seasonId = this.SeajanId);
    } else {
      obj = this.HarvestingForm.value;
      (obj.farmerId = this.FarmId),
        (obj.plotId = this.PlotsparticularId),
        (obj.seasonId = this.SeajanId);
    }
    console.log(obj);
    this._apiservice.addHarvestData(obj).subscribe((res: any) => {
      console.log(res);
      if (res?.status == 1) {
        console.log(res);
        this.HarvestingForm.reset();
        this.router.navigate([
          'data-collection/add-plot-detail/',
          this.getFarmerId,
        ]);
        this.toastrService.success(res.msg, '');
      } else {
        this.toastrService.error(res.msg, 'Error');
      }
    });
  }

  submitSowingData() {
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.SowingForm.value;
      (obj.farmerId = this.FarmId),
        (obj.plotId = this.PlotsparticularId),
        (obj.seasonId = this.SeajanId);
    } else {
      obj = this.SowingForm.value;
      (obj.farmerId = this.FarmId),
        (obj.plotId = this.PlotsparticularId),
        (obj.seasonId = this.SeajanId);
    }
    console.log(obj);
    this._apiservice.addSowingData(obj).subscribe((res: any) => {
      console.log(res);
      if (res?.status == 1) {
        console.log(res);
        this.SowingForm.reset();
        this.router.navigate([
          'data-collection/add-plot-detail/',
          this.getFarmerId,
        ]);
        this.toastrService.success(res.msg, '');
      } else {
        this.toastrService.error(res.msg, 'Error');
      }
    });
  }

  submitSeed() {
    console.log(this.addSeedForm.value);
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.addSeedForm.value;
      (obj.farmerId = this.FarmId),
        (obj.plotId = this.PlotsparticularId),
        (obj.seasonId = this.SeajanId);
    } else {
      obj = this.addSeedForm.value;
      (obj.farmerId = this.FarmId),
        (obj.plotId = this.PlotsparticularId),
        (obj.seasonId = this.SeajanId);
    }
    console.log(obj);
    this._apiservice.addSeedData(obj).subscribe((res: any) => {
      console.log(res);
      if (res?.status === true) {
        console.log(res);
        this.addSoilForm.reset();
        this.router.navigate([
          'data-collection/add-plot-detail/',
          this.getFarmerId,
        ]);
        this.toastrService.success(res.msg, '');
      } else {
        this.toastrService.error(res.msg, 'Error');
      }
    });
  }

  ngOnInit() {
    this.routeSub = this.route.params.subscribe((params) => {
      this.getFarmerId = params['id'];
    });
    this.PlotId = localStorage.getItem('CropPlotId');
    this.PlotsparticularId = localStorage.getItem('PlotsId');
    this.BaseLineId = localStorage.getItem('BaseId');
    // if(this.BaseLineId) {
    //   this.getPoPdata();
    // }
    this.getPoPdata();
    // this.loadcrop();

    // this.registrationForm = this.fb.group({
    //   name: ['', Validators.required],
    //   email: ['', Validators.required],
    //   phone: ['', Validators.required],
    //   address: [''],
    //   gender: ['male'],
    //   isEmployed: [''],
    //   companyName: [''],
    //   designation: ['']
    // });

    this.ThresForm = this._FormBuilder.group({
      isThreshing: ['', [Validators.required]],
      dateOfOperation: [''],
      contractual: [''],
      contractualal: [''],
      costPerAcre: [''],
      uploadReferancePicture: [''],
      isMachine: [''],
      brandOfMachine: [''],
      machineType: [''],
      isMachineHired: [''],
      wagesPerDayPerMale: [''],
      wagesPerDayPerFemale: [''],
      domesticMaleLabours: [''],
      domesticFemaleLabours: [''],
      hiredMaleLabours: [''],
      hiredFemaleLabours: [''],
    });
  }

  submit() {
    let obj: any = {};
    if (!this.editCropCondition) {
      obj = this.addSoilForm.value;
      (obj.farmerId = this.FarmId), (obj.plotId = this.PlotsparticularId);
    } else {
      obj = this.addSoilForm.value;
      (obj.farmerId = this.FarmId), (obj.plotId = this.PlotsparticularId);
    }
    console.log(obj);
    this._apiservice.addSoliDetail(obj).subscribe((res: any) => {
      console.log(res);
      if (res?.status == 1) {
        console.log(res);
        this.addSoilForm.reset();
        this.router.navigate([
          'data-collection/crop-detail-baseline/',
          this.getFarmerId,
        ]);
        this.toastrService.success(res.msg, '');
      } else {
        this.toastrService.error(res.msg, 'Error');
      }
    });
  }

  modalclose() {
    this.addSoilForm.reset();
    this.router.navigate([
      'data-collection/add-soil-information/',
      this.getFarmerId,
    ]);
  }

  checkStatus(event: any) {
    this.LastEvent = event;
    if (this.LastEvent == true) {
      this.LastEvent = true;
    } else {
      this.LastEvent = false;
    }
  }

  checkTransStatus(event: any) {
    this.TransEvent = event;
    if (this.TransEvent == true) {
      this.TransEvent = true;
      this.TransMachineEvent = false;
    } else {
      this.TransEvent = false;
      this.TransMachineEvent = true;
    }
  }

  checkStatuTrans(event: any) {
    this.LastTransPlantingEvent = event;
    if (this.LastTransPlantingEvent == true) {
      this.LastTransPlantingEvent = true;
      this.LastTransPlantingLabourEvent = false;
    } else {
      this.LastTransPlantingEvent = false;
      this.LastTransPlantingLabourEvent = true;
    }
  }

  checkweddingStatus(event: any) {
    this.LastWeddingEvent = event;
    if (this.LastWeddingEvent == true) {
      this.LastWeddingEvent = true;
    } else {
      this.LastWeddingEvent = false;
    }
  }

  checkStatuWedding(event: any) {
    this.LastWeddingSecondEvent = event;
    if (this.LastWeddingSecondEvent == true) {
      this.LastWeddingSecondEvent = true;
    } else {
      this.LastWeddingSecondEvent = false;
    }
  }

  checkStatusecond(event: any) {
    this.LastSecondEvent = event;
    if (this.LastSecondEvent == true) {
      this.LastSecondEvent = true;
      this.SowingForm.value == '';
    } else {
      this.LastSecondEvent = false;
      this.SowingForm.value == '';
    }
  }

  checkFertiStatus(event: any) {
    this.LastFertiEvent = event;
    if (this.LastFertiEvent == true) {
      this.LastFertiEvent = true;
    } else {
      this.LastFertiEvent = false;
    }
  }

  Thresh: any = true;

  checkthreIsStatus(event: any) {
    this.Thresh = event;
    if (this.Thresh == true) {
      this.Thresh = true;
    } else {
      this.Thresh = false;
    }
  }

  LastThresSecondEvent: any = true;

  checkStatuThres(event: any) {
    this.LastThresSecondEvent = event;
    if (this.LastThresSecondEvent == true) {
      this.LastThresSecondEvent = true;
      this.LastThresEvent = true;
    } else {
      this.LastThresSecondEvent = false;
      this.LastThresEvent = true;
    }
  }

  ThresFirstShow: any = false;
  DryFirstShow: any = false;
  StoreFirstShow: any = false;
  ConYesEvent: any = false;
  InnerAppDiv: any = false;
  InnerAppNoDiv: any = false;
  ConNoEvent: any = false;
  ContractYesEvent: any = false;
  ContractNoEvent: any = false;

  checkthreshingStatus(event: any) {
    this.LastThresEvent = event;
    if (this.LastThresEvent == true) {
      this.LastThresEvent = true;
    } else {
      this.LastThresEvent = false;
    }
  }

  checTHStatus(event: any) {
    this.ConYesEvent = event;
    console.log(this.ConYesEvent);
    // if(this.ConYesEvent == true){
    //   this.ConYesEvent = true;
    //   this.ConNoEvent = false;
    // }
    // else {
    //   this.ConYesEvent = false;
    //   this.ConNoEvent = true;
    // }
    if (this.ConYesEvent == true) {
      this.ThresForm.controls.costPerAcre.setValidators(this.setRequired());
      this.ConYesEvent = true;
      this.ConNoEvent = false;
      // if(this.ThresForm.controls.dateOfOperation) {
      //   this.ThresForm.controls.contractual.setValidators(this.setRequired());
      // }
      // else {
      // this.ThresForm.controls.contractual.clearValidators();
      // }
    } else {
      this.ConYesEvent = false;
      this.ConNoEvent = true;
      this.ThresForm.controls.costPerAcre.clearValidators();
    }
  }

  checkMachineThreshStatus(event: any) {
    this.InnerAppDiv = event;
    if (this.InnerAppDiv == true) {
      this.InnerAppDiv = true;
      this.InnerAppNoDiv = false;
    } else {
      this.InnerAppDiv = false;
      this.InnerAppNoDiv = true;
    }
  }

  checkThressStatus(event: any) {
    this.ThresFirstShow = event;
    // if(this.ThresFirstShow == true){
    //   this.ThresFirstShow = true;
    //   this.ConNoEvent = false;
    //   this.datevalidate();
    // }
    // else {
    //   this.ThresFirstShow = false;
    //   this.ConNoEvent = true;
    // }

    console.log(this.ThresFirstShow);
    if (this.ThresForm.value.isThreshing && this.ThresFirstShow == true) {
      this.ThresForm.controls.dateOfOperation.setValidators(this.setRequired());
      this.ThresFirstShow = true;
      this.ConNoEvent = false;
      // if(this.ThresForm.controls.dateOfOperation.setValidators && this.dateget) {
      // if(this.ThresForm.get('dateOfOperation')?.valid && this.dateget) {
      if (this.ThresForm.controls.dateOfOperation.value) {
        this.ThresForm.controls.contractual.setValidators(this.setRequired());
      } else {
        this.ThresForm.controls.contractual.clearValidators();
      }
    } else {
      this.ThresFirstShow = false;
      this.ConNoEvent = true;
      this.ThresForm.controls.dateOfOperation.clearValidators();
    }
  }

  checkDryStatus(event: any) {
    this.DryFirstShow = event;
    // if(this.ThresFirstShow == true){
    //   this.ThresFirstShow = true;
    //   this.ConNoEvent = false;
    //   this.datevalidate();
    // }
    // else {
    //   this.ThresFirstShow = false;
    //   this.ConNoEvent = true;
    // }

    console.log(this.DryFirstShow);
    if (this.DryingForm.value.isThreshing && this.DryFirstShow == true) {
      this.DryingForm.controls.dateOfOperation.setValidators(
        this.setRequired()
      );
      this.DryFirstShow = true;
      this.ConNoEvent = false;
      // if(this.DryingForm.controls.dateOfOperation.setValidators && this.dateget) {
      // if(this.DryingForm.get('dateOfOperation')?.valid && this.dateget) {
      if (this.DryingForm.controls.dateOfOperation.value) {
        this.DryingForm.controls.contractual.setValidators(this.setRequired());
      } else {
        this.DryingForm.controls.contractual.clearValidators();
      }
    } else {
      this.DryFirstShow = false;
      this.ConNoEvent = true;
      this.ThresForm.controls.dateOfOperation.clearValidators();
    }
  }

  checStorageStatus(event: any) {
    if (event == true) {
      this.ContractYesEvent = true;
      this.ContractNoEvent = false;
    } else {
      this.ContractYesEvent = false;
      this.ContractNoEvent = true;
    }
  }

  checkStoreStatus(event: any) {
    this.StoreFirstShow = event;
    // if(this.ThresFirstShow == true){
    //   this.ThresFirstShow = true;
    //   this.ConNoEvent = false;
    //   this.datevalidate();
    // }
    // else {
    //   this.ThresFirstShow = false;
    //   this.ConNoEvent = true;
    // }

    console.log(this.StoreFirstShow);
    if (this.StoreForm.value.isThreshing && this.StoreFirstShow == true) {
      this.StoreForm.controls.dateOfOperation.setValidators(this.setRequired());
      this.StoreFirstShow = true;
      this.ConNoEvent = false;
      // if(this.StoreForm.controls.dateOfOperation.setValidators && this.dateget) {
      // if(this.StoreForm.get('dateOfOperation')?.valid && this.dateget) {
      if (this.StoreForm.controls.dateOfOperation.value) {
        this.StoreForm.controls.contractual.setValidators(this.setRequired());
      } else {
        this.StoreForm.controls.contractual.clearValidators();
      }
    } else {
      this.StoreFirstShow = false;
      this.ConNoEvent = true;
      this.StoreForm.controls.dateOfOperation.clearValidators();
    }
  }

  dateget: any;

  dateGet(event: any) {
    this.dateget = event.target.value;
    console.log(this.dateget);
    if (this.dateget && this.ThresForm.get('dateOfOperation')?.invalid) {
      this.ThresForm.controls.contractual.setValidators(this.setRequired());
    } else {
      this.ThresForm.controls.contractual.clearValidators();
    }
    // if(this.dateget) {
    //   this.ThresForm.controls.contractual.setValidators(this.setRequired());
    // }
    // else {
    //   this.ThresForm.controls.contractual.clearValidators();
    // }
  }

  setRequired() {
    return [Validators.required];
  }

  // loadcrop() {
  //   this._apiservice.getAllCropActive(true).subscribe((res: any) => {
  //     this.DataCrop = res.data;
  //     this.loadSeed('2a823153-40da-42d1-808f-46fdd14ad2fd');
  //   });
  // }

  // loadSeed(cropIds: '2a823153-40da-42d1-808f-46fdd14ad2fd') {
  //   this._apiservice.getseedactivebyid(cropIds,true)
  //     .subscribe((res: any) => {
  //       this.dataSourceSeed = res.data;
  //     });
  // }

  arr3: any;
  arr4: any;
  eventFirst: any;
  SeajanId: any;
  FarmId: any;
  newFormArray: any = [];

  typeSeed(event: any) {
    this.eventFirst = event.target.value;
  }

  getPoPdata() {
    this._apiservice.getSeasonIdData(this.BaseLineId).subscribe((res: any) => {
      this.PoPData = res.data[0].interventionDetails.pop;
      this.separateData = res.data[0];
      this.SeajanId = res.data[0].id;
      this.FarmId = res.data[0].farmerId;
      console.log(this.FarmId);
      console.log(this.SeajanId);

      this.StatusData = res.data[0]?.popStatus;

      this.arr3 = this.ImageArray.map((item, i) =>
        Object.assign({}, item, this.PoPData[i])
      );
      console.log(this.arr3);

      this.arr4 = this.arr3.map((item: any, i: any) =>
        Object.assign({}, item, this.StatusData[i])
      );
      console.log(this.arr4);

      this.PoPActivityData =
        res.data[0]?.interventionDetails?.pop[0]?.activities;
      console.log(this.PoPActivityData);
      // for (let index = 0; index < this.PoPData.length; index++) {
      //   const elementSecond = this.PoPData[index].activities;
      //   this.newFormArray.push(elementSecond);
      // }

      // console.log(this.newFormArray, 'local data');
    });
  }

  // Form Add Control Function
  get formData() {
    return this.ThresForm.controls;
  }

    // Form Add Control Function
    get formDataTrans() {
      return this.TransplanForm.controls;
    }

  // Validation Add Function
  validateForm() {
    for (let i in this.ThresForm.controls)
      this.ThresForm.controls[i].markAsTouched();
  }

  // Validation Add Function
  validateTransForm() {
    for (let i in this.TransplanForm.controls)
      this.TransplanForm.controls[i].markAsTouched();
  }

  checkdDate: any;

  datePick(event: any) {
    this.checkdDate = event.target.value;
  }

  submitTransData(user: any) {
    if (this.TransplanForm.valid) {
      console.log(this.TransplanForm.value);
      if (this.TransplanForm.value.dateOfOperation) {
        // debugger
        this.TransplanForm.controls.contractual.setValidators(this.setRequired());
        // if(this.ThresForm.controls.dateOfOperation.setValidators && this.dateget) {
        // if(this.ThresForm.get('dateOfOperation')?.valid && this.dateget) {
        if (this.TransplanForm.controls.contractual.value == '') {
          this.TransplanForm.controls.costPerAcre.setValidators(this.setRequired());
        } else {
          this.TransplanForm.controls.costPerAcre.clearValidators();
        }
      } 
      else if(this.TransplanForm.value.dateOfOperation && this.TransplanForm.value.contractual == '') {
        this.TransplanForm.controls.contractual.setValidators(this.setRequired());
      }
      else {
        this.TransplanForm.controls.dateOfOperation.clearValidators();
      }
    } 
    else {
      this.validateTransForm();
    }
    // if(this.TransplanForm.get('dateOfOperation')) {
    //   this.toastrService.error('please select atleast 1 radio button');
    // }
    // else if(this.TransplanForm.get('contractual')) {
    //   this.toastrService.error('vishal panchal payal');
    // }
    // else {
    //   this.toastrService.error('vishal panchal ji');
    // }

    // if(this.StoreForm.value.isThreshing && this.StoreFirstShow == true) {
    //   this.StoreForm.controls.dateOfOperation.setValidators(this.setRequired());
    //   this.StoreFirstShow = true;
    //   this.ConNoEvent = false;
    //   // if(this.StoreForm.controls.dateOfOperation.setValidators && this.dateget) {
    //     // if(this.StoreForm.get('dateOfOperation')?.valid && this.dateget) {
    //   if(this.StoreForm.controls.dateOfOperation.value) {
    //     this.StoreForm.controls.contractual.setValidators(this.setRequired());
    //   }
    //   else {
    //     this.StoreForm.controls.contractual.clearValidators();
    //   }
    // }
    // else {
    //   this.StoreFirstShow = false;
    //   this.ConNoEvent = true;
    //   this.StoreForm.controls.dateOfOperation.clearValidators();
    // }
  }

  onThreshSubmit(user: any) {
    if (this.ThresForm.valid) {
      console.log(this.ThresForm.value);
    } else {
      this.validateForm();
    }
  }

  ListDataChange(data: any, i: any) {
    console.log(data);
    console.log(i);
    if (i == 0) {
      this.tab = i;
      this.FirstDivshow = true;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.FifthDivshow = false;
      this.WeddingDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    } else if (i == 1) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = true;
      this.ThirdDivshow = false;
      this.FifthDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.WeddingDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    } else if (i == 2) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.FifthDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.WeddingDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = true;
    } else if (i == 3) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = true;
      this.FifthDivshow = false;
      this.WeddingDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    } else if (i == 4) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.FifthDivshow = false;
      this.WeddingDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = true;
      this.TransplanDivshow = false;
    } else if (i == 5) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.FifthDivshow = true;
      this.WeddingDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    } else if (i == 6) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.FifthDivshow = false;
      this.WeddingDivshow = true;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    } else if (i == 7) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.FifthDivshow = false;
      this.WeddingDivshow = false;
      this.CropProDivshow = true;
      this.CropAttriDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    } else if (i == 8) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.FifthDivshow = false;
      this.WeddingDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = true;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    } else if (i == 9) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.FifthDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.WeddingDivshow = false;
      this.HarvestDivshow = true;
      this.ThresDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    } else if (i == 10) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.FifthDivshow = false;
      this.WeddingDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = true;
      this.DryDivshow = false;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    } else if (i == 11) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.FifthDivshow = false;
      this.WeddingDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.DryDivshow = true;
      this.StoreDivshow = false;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    } else if (i == 12) {
      this.tab = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
      this.CropProDivshow = false;
      this.CropAttriDivshow = false;
      this.FifthDivshow = false;
      this.WeddingDivshow = false;
      this.HarvestDivshow = false;
      this.ThresDivshow = false;
      this.DryDivshow = false;
      this.StoreDivshow = true;
      this.IrriDivshow = false;
      this.TransplanDivshow = false;
    }
  }

  activeDataChange(data: any, i: any) {
    console.log(data);
    console.log(i);
    if (i == 0) {
      this.tabs = i;
      this.FirstDivshow = true;
      this.SecondDivshow = false;
      this.ThirdDivshow = false;
    } else if (i == 1) {
      this.tabs = i;
      this.FirstDivshow = false;
      this.SecondDivshow = true;
      this.ThirdDivshow = false;
    } else if (i == 2) {
      this.tabs = i;
      this.FirstDivshow = false;
      this.SecondDivshow = false;
      this.ThirdDivshow = true;
    }
  }
}
