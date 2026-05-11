import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
const phonepanRegex = /^(\d{10}|\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3}))$/;
const gstinRegex = /[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9]{1}[A-Z]{2}/;
const panRegex = /[A-Z]{5}[0-9]{4}[A-Z]{1}/;
const pincodeRegex = /[0-9]{6}/;

import { Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

@Component({
  selector: 'app-add-farmer',
  templateUrl: './add-farmer.component.html',
  styleUrls: ['./add-farmer.component.scss'],
})
export class AddFarmerComponent implements OnInit {
  LastEvent: any = false;
  FarmerCategoryoption = true;
  SelectStateCondition = true;
  SelectDistrictCondition = true;
  SelectBlockCondition = true;
  SelectVillageCondition = true;
  SelectAgeCondition = true;
  SelectEducationCondition = true;
  SelectDcCondition = true;
  SelectMarriedCondition = true;
  SelectFamilyCondition = true;
  SelectFarmCondition = true;
  SelectDistanceCondition = true;
  SelectDistanceRoadCondition = true;
  ParticularId: any;
  dataProject: any;
  ProjectSelectId: any;
  ProjectSelectName: any;
  dataState: any;
  dataDistrict: any;
  dataBlock: any;
  dataVillage: any;
  dataCollect: any;
  editDataCondition: any;
  StateSelectId: any;
  StateSelectName: any;
  DistrictSelectId: any;
  DistrictSelectName: any;
  BlockSelectId: any;
  BlockSelectName: any;
  VillageSelectName: any;
  DcSelectId: any;
  DcSelectName: any;
  public progress: number;
  public progresstwo: number;
  public progressfour: number;
  public progressfive: number;
  public progressSix: number;
  public progressSevan: number;
  public progressEight: number;
  public progressNine: number;
  public progressTen: number;
  public progressElevan: number;
  public progressTwivel: number;
  public progressthirty: number;
  public progressForty: number;
  public progressFifty: number;
  public progressSixty: number;
  public progressSevanty: number;
  public progr: number;
  public formObserver: Subscription;
  public formObservertwo: Subscription;
  // public formObserverthird: Subscription;
  public formObserverfour: Subscription;
  public formObserverfive: Subscription;
  public formObserverSix: Subscription;
  public formObserverSevan: Subscription;
  public formObserverEight: Subscription;
  public formObservernine: Subscription;
  public formObserverTen: Subscription;
  public formObserverElevan: Subscription;
  public formObserverTwivel: Subscription;
  public formObserverThirty: Subscription;
  public formObserverForty: Subscription;
  public formObserverFifty: Subscription;
  public formObserverSixty: Subscription;
  public formObserverSevanty: Subscription;
  public formObserveroperation: Subscription;
  currentStep = 0;
  totalSteps = 16; // Define the total number of steps

  getProgress() {
    switch (this.currentStep) {
      case 0: return this.progress || 0;
      case 1: return this.progresstwo || 0;
      case 2: return this.progressfour || 0;
      case 3: return this.progressfive || 0;
      case 4: return this.progr || 0;
      case 5: return this.progressSix || 0;
      case 6: return this.progressSevan || 0;
      case 7: return this.progressEight || 0;
      case 8: return this.progressNine || 0;
      case 9: return this.progressTen || 0;
      case 10: return this.progressElevan || 0;
      case 11: return this.progressTwivel || 0;
      case 12: return this.progressthirty || 0;
      case 13: return this.progressForty || 0;
      case 14: return this.progressFifty || 0;
      case 15: return this.progressSixty || 0;
      case 16: return this.progressSevanty || 0;
      default: return 0;
    }
  }

  @ViewChild('myFileInput') myFileInput: any;
  addFormerForm: FormGroup;
  addKeeparoneForm: FormGroup;
  addKeeparthreeForm: FormGroup;
  addKeeparfiveForm: FormGroup;
  addKeeparSixForm: FormGroup;
  addKeeparSevanForm: FormGroup;
  addKeeparEightForm: FormGroup;
  addKeeparnineForm: FormGroup;
  addKeeparTenForm: FormGroup;
  addKeeparElevanForm: FormGroup;
  addKeeparTwivelForm: FormGroup;
  addKeeparThirtyForm: FormGroup;
  addKeeparFortyForm: FormGroup;
  addKeeparFiftyForm: FormGroup;
  addKeeparSixtyForm: FormGroup;
  addKeeparSevantyForm: FormGroup;
  addKeeparOperationForm: FormGroup;
  addFormSubmitted: boolean;
  admin: any;
  firstShow = true;
  public data: any;
  getPhoto: any;
  Photo: any;
  url: any;

  constructor(
    private router: Router,
    private toastrService: ToastrService,
    private _FormBuilder: FormBuilder,
    private _apiservice: ApiService,
    private session: SessionService
  ) {
    this.progress = 0;
    this.progresstwo = 0;
    this.progressfour = 0;
    this.progressfive = 0;
    this.progressSix = 0;
    this.progressSevan = 0;
    this.progressEight = 0;
    this.progressNine = 0;
    this.progressTen = 0;
    this.progressElevan = 0;
    this.progressTwivel = 0;
    this.progressthirty = 0;
    this.progressForty = 0;
    this.progressFifty = 0;
    this.progressSixty = 0;
    this.progressSevanty = 0;
    this.progr = 0;
    this.addFormSubmitted = false;
    this.addFormerForm = this._FormBuilder.group({
      farmerName: [
        '',
        [Validators.required, Validators.pattern("^[a-zA-Z -']+")],
      ],
      farmerMobile: ['', [Validators.required]],
      // farmerCode: ['', [Validators.required]],
      farmerCategory: ['', [Validators.required]],
      dcId: ['', [Validators.required]],
      dcName: [''],
      stateId: ['', [Validators.required]],
      stateName: [''],
      districtId: ['', [Validators.required]],
      districtName: [''],
      blockId: ['', [Validators.required]],
      blockName: [''],
      projectId: ['', [Validators.required]],
      projectName: [''],
      dateOfRegistration: ['2023-12-13T06:27:25.139Z'],
      // dateOfRegistration: [''],
      villageName: ['', [Validators.required]],
      villageCode: ['', [Validators.required]],
      age: ['', [Validators.required]],
      gender: ['', [Validators.required]],
      maritalStatus: ['', [Validators.required]],
      familySize: ['', [Validators.required]],
      membershipInFamilysOriganization: ['', [Validators.required]],
      farmExperience: ['', [Validators.required]],
      distanceToTheMainMarketYard: ['', [Validators.required]],
      distanceToTheMainRoad: ['', [Validators.required]],
      havingKisanCreditCard: ['', [Validators.required]],
      optedForInstitutionalCropLoanInThisCroppingSeason: [
        '',
        [Validators.required],
      ],
      ifOptedFromTheCropLoanThenWhichBank: ['', [Validators.required]],
      optedForCropInsurance: ['', [Validators.required]],
      havingAssuredIrrigation: ['', [Validators.required]],
      havingLiveStock: ['', [Validators.required]],
      addOffFarmIncome: ['', [Validators.required]],
      havingAJobCardUnderMGNREGA: ['', [Validators.required]],
      havingTelevision: ['', [Validators.required]],
      havingSmartPhone: ['', [Validators.required]],
      havingBankAccount: ['', [Validators.required]],
      educationInYears: ['', [Validators.required]],
      bankName: [''],
      branchName: [''],
      ISFCCode: ['', [Validators.pattern('^[A-Z]{4}0[0-9]{6}$')]],
      accountNumber: [''],
    });

    this.addKeeparoneForm = this._FormBuilder.group({
      namecf: ['', [Validators.required]],
      cfdate: ['', [Validators.required]],
      cellnumber: ['', [Validators.required]],
      cfstate: ['', [Validators.required]],
      cfdistrict: ['', [Validators.required]],
      latitude: ['', [Validators.required]],
      longitude: ['', [Validators.required]],
      landowned: ['', [Validators.required]],
      intervention: ['', [Validators.required]],
      areaunder: ['', [Validators.required]],
      leasedland: ['', [Validators.required]],
      leasedlandcost: ['', [Validators.required]],
      leasedlandperiod: ['', [Validators.required]],
      rantedland: ['', [Validators.required]],
      rentplot: ['', [Validators.required]],
      methodcultivation: ['', [Validators.required]],
    });

    this.addKeeparthreeForm = this._FormBuilder.group({
      soiltest: ['', [Validators.required]],
      available: ['', [Validators.required]],
      soiltexture: ['', [Validators.required]],
      bulkdensity: ['', [Validators.required]],
      totaln: ['', [Validators.required]],
      availablemg: ['', [Validators.required]],
      availablecu: ['', [Validators.required]],
      availablemn: ['', [Validators.required]],
      availableb: ['', [Validators.required]],
      availables: ['', [Validators.required]],
      availablefe: ['', [Validators.required]],
      availablezn: ['', [Validators.required]],
      phlevel: ['', [Validators.required]],
      organicarbon: ['', [Validators.required]],
      availablep: ['', [Validators.required]],
      availableca: ['', [Validators.required]],
    });

    this.addKeeparfiveForm = this._FormBuilder.group({
      primarytill: ['', [Validators.required]],
      modeofploug: ['', [Validators.required]],
      dateofprimarytillage: ['', [Validators.required]],
      depthofprimarytillage: ['', [Validators.required]],
      secondarytill: ['', [Validators.required]],
      depthofsecondarytillage: ['', [Validators.required]],
      dateofsecondarytillage: ['', [Validators.required]],
      costRsacre: ['', [Validators.required]],
    });

    this.addKeeparSixForm = this._FormBuilder.group({
      seedvariety: ['', [Validators.required]],
      seedquantity: ['', [Validators.required]],
      season: ['', [Validators.required]],
      seedtreatment: ['', [Validators.required]],
      amountincurredforseed: ['', [Validators.required]],
      seedTreat: ['', [Validators.required]],
      namechemical: ['', [Validators.required]],
      dateofnurserysowing: ['', [Validators.required]],
      sizenursery: ['', [Validators.required]],
      dateofdsrsowing: ['', [Validators.required]],
      noirrigationnursery: ['', [Validators.required]],
      howmanyhour: ['', [Validators.required]],
    });

    this.addKeeparSevanForm = this._FormBuilder.group({
      dateofoperation: ['', [Validators.required]],
      machine: ['', [Validators.required]],
      brandmachine: ['', [Validators.required]],
      machinetype: ['', [Validators.required]],
      contractual: ['', [Validators.required]],
      machineDetail: ['', [Validators.required]],
      labour: ['', [Validators.required]],
      wagesmale: ['', [Validators.required]],
      wagesamount: ['', [Validators.required]],
      domestic: ['', [Validators.required]],
      domesticamount: ['', [Validators.required]],
      hiredmale: ['', [Validators.required]],
      hiredamount: ['', [Validators.required]],
      costacre: ['', [Validators.required]],
    });

    this.addKeeparEightForm = this._FormBuilder.group({
      machine: ['', [Validators.required]],
      machinetype: ['', [Validators.required]],
      machineDetail: ['', [Validators.required]],
      brandmachine: ['', [Validators.required]],
      labour: ['', [Validators.required]],
      wagesmale: ['', [Validators.required]],
      wagesamount: ['', [Validators.required]],
      domestic: ['', [Validators.required]],
      domesticamount: ['', [Validators.required]],
      hiredmale: ['', [Validators.required]],
      hiredamount: ['', [Validators.required]],
      contractual: ['', [Validators.required]],
      costacre: ['', [Validators.required]],
    });

    this.addKeeparnineForm = this._FormBuilder.group({
      totalnumber: ['', [Validators.required]],
      averagenumber: ['', [Validators.required]],
      drainage: ['', [Validators.required]],
    });

    this.addKeeparTenForm = this._FormBuilder.group({
      dateofoperationapplicationbio: ['', [Validators.required]],
      dateofoperationapplication: ['', [Validators.required]],
      nameofthefertilizer: ['', [Validators.required]],
      quantityacre: ['', [Validators.required]],
      unnit: ['', [Validators.required]],
      labour: ['', [Validators.required]],
      hiredno: ['', [Validators.required]],
      hiredfemale: ['', [Validators.required]],
      wagesmale: ['', [Validators.required]],
      wagesamount: ['', [Validators.required]],
      domesticmale: ['', [Validators.required]],
      domesticfemale: ['', [Validators.required]],
      contractual: ['', [Validators.required]],
      costacre: ['', [Validators.required]],
      uploadpicture: ['', [Validators.required]],
    });

    this.addKeeparElevanForm = this._FormBuilder.group({
      dateofoperation: ['', [Validators.required]],
      machinetype: ['', [Validators.required]],
      machineDetail: ['', [Validators.required]],
      brandmachine: ['', [Validators.required]],
      labour: ['', [Validators.required]],
      wagesmale: ['', [Validators.required]],
      wagesamount: ['', [Validators.required]],
      domestic: ['', [Validators.required]],
      domesticamount: ['', [Validators.required]],
      hiredmale: ['', [Validators.required]],
      hiredamount: ['', [Validators.required]],
      contractual: ['', [Validators.required]],
      costacre: ['', [Validators.required]],
    });

    this.addKeeparTwivelForm = this._FormBuilder.group({});

    this.addKeeparThirtyForm = this._FormBuilder.group({
      sowingdepth: ['', [Validators.required]],
      croppingdensity: ['', [Validators.required]],
      plantheight: ['', [Validators.required]],
      plantheightSixty: ['', [Validators.required]],
      plantheightninety: ['', [Validators.required]],
      flowering: ['', [Validators.required]],
      tillers: ['', [Validators.required]],
      aboveground: ['', [Validators.required]],
      grainyield: ['', [Validators.required]],
      yieldacre: ['', [Validators.required]],
    });

    this.addKeeparFortyForm = this._FormBuilder.group({
      dateofoperationapplicable: ['', [Validators.required]],
      machineapplicable: ['', [Validators.required]],
      machinetypeapplicable: ['', [Validators.required]],
      machineDetailapplicable: ['', [Validators.required]],
      brandmachineapplicable: ['', [Validators.required]],
      labourapplicable: ['', [Validators.required]],
      wagesmale: ['', [Validators.required]],
      wagesamount: ['', [Validators.required]],
      quintals: ['', [Validators.required]],
    });

    this.addKeeparFiftyForm = this._FormBuilder.group({
      dateofoperationapplicable: ['', [Validators.required]],
      machineapplicable: ['', [Validators.required]],
      machinetypeapplicable: ['', [Validators.required]],
      machineDetailapplicable: ['', [Validators.required]],
      brandmachineapplicable: ['', [Validators.required]],
      labourapplicable: ['', [Validators.required]],
      hiredno: ['', [Validators.required]],
      hiredfemale: ['', [Validators.required]],
      wagesmale: ['', [Validators.required]],
      wagesamount: ['', [Validators.required]],
      domesticmale: ['', [Validators.required]],
      domesticfemale: ['', [Validators.required]],
      costacre: ['', [Validators.required]],
      contractual: ['', [Validators.required]],
    });

    this.addKeeparOperationForm = this._FormBuilder.group({});

    this.addKeeparSixtyForm = this._FormBuilder.group({
      dateofoperationapplicable: ['', [Validators.required]],
      machineapplicable: ['', [Validators.required]],
      machinetypeapplicable: ['', [Validators.required]],
      machineDetailapplicable: ['', [Validators.required]],
      brandmachineapplicable: ['', [Validators.required]],
      labourapplicable: ['', [Validators.required]],
      hiredno: ['', [Validators.required]],
      hiredfemale: ['', [Validators.required]],
      wagesmale: ['', [Validators.required]],
      wagesamount: ['', [Validators.required]],
      domesticmale: ['', [Validators.required]],
      domesticfemale: ['', [Validators.required]],
      machinecostacre: ['', [Validators.required]],
      costacre: ['', [Validators.required]],
      contractual: ['', [Validators.required]],
    });

    this.addKeeparSevantyForm = this._FormBuilder.group({
      dateofoperationapplicable: ['', [Validators.required]],
      materialused: ['', [Validators.required]],
      totalamount: ['', [Validators.required]],
      transportationcost: ['', [Validators.required]],
      brandmachineapplicable: ['', [Validators.required]],
      labourapplicable: ['', [Validators.required]],
      hiredno: ['', [Validators.required]],
      hiredfemale: ['', [Validators.required]],
      wagesmale: ['', [Validators.required]],
      wagesamount: ['', [Validators.required]],
      domesticmale: ['', [Validators.required]],
      domesticfemale: ['', [Validators.required]],
      machinecostacre: ['', [Validators.required]],
      costacre: ['', [Validators.required]],
      contractual: ['', [Validators.required]],
      transportationcostharvest: ['', [Validators.required]],
      neteconomic: ['', [Validators.required]],
    });

    this.formObserver = this.addFormerForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChanged(this.addFormerForm));

    this.formObservertwo = this.addKeeparoneForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedtwo(this.addKeeparoneForm));

    this.formObserverfour = this.addKeeparthreeForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedforth(this.addKeeparthreeForm));

    this.formObserverfive = this.addKeeparfiveForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedfive(this.addKeeparfiveForm));

    this.formObserverSix = this.addKeeparSixForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedSix(this.addKeeparSixForm));

    this.formObserverSevan = this.addKeeparSevanForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedSevan(this.addKeeparSevanForm));

    this.formObserverEight = this.addKeeparEightForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedEight(this.addKeeparEightForm));

    this.formObservernine = this.addKeeparnineForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedNine(this.addKeeparnineForm));

    this.formObserverTen = this.addKeeparTenForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedTen(this.addKeeparTenForm));

    this.formObserverElevan = this.addKeeparElevanForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedElevan(this.addKeeparElevanForm));

    this.formObserverTwivel = this.addKeeparTwivelForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedTwivel(this.addKeeparTwivelForm));

    this.formObserverThirty = this.addKeeparThirtyForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedThirty(this.addKeeparThirtyForm));

    this.formObserverForty = this.addKeeparFortyForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedForty(this.addKeeparFortyForm));

    this.formObserverFifty = this.addKeeparFiftyForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedFifty(this.addKeeparFiftyForm));

    this.formObserveroperation = this.addKeeparOperationForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() =>
        this.onFormChangedOperation(this.addKeeparOperationForm)
      );

    this.formObserverSixty = this.addKeeparSixtyForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedSixty(this.addKeeparSixtyForm));

    this.formObserverSevanty = this.addKeeparSevantyForm.valueChanges
      .pipe(debounceTime(500))
      .subscribe(() => this.onFormChangedSevanty(this.addKeeparSevantyForm));
  }

  onFormChanged(addFormerForm: FormGroup): void {
    this.progress = this.calculateFormProgress(addFormerForm);
  }

  onFormChangedtwo(addKeeparoneForm: FormGroup): void {
    this.progresstwo = this.calculateFormProgresstwo(addKeeparoneForm);
  }

  onFormChangedforth(addKeeparthreeForm: FormGroup): void {
    this.progressfour = this.calculateFormProgressfour(addKeeparthreeForm);
  }

  onFormChangedfive(addKeeparfiveForm: FormGroup): void {
    this.progressfive = this.calculateFormProgressfive(addKeeparfiveForm);
  }

  onFormChangedSix(addKeeparSixForm: FormGroup): void {
    this.progressSix = this.calculateFormProgressSix(addKeeparSixForm);
  }

  onFormChangedSevan(addKeeparSevanForm: FormGroup): void {
    this.progressSevan = this.calculateFormProgressSevan(addKeeparSevanForm);
  }

  onFormChangedEight(addKeeparEightForm: FormGroup): void {
    this.progressEight = this.calculateFormProgressEight(addKeeparEightForm);
  }

  onFormChangedNine(addKeeparnineForm: FormGroup): void {
    this.progressNine = this.calculateFormProgressnine(addKeeparnineForm);
  }

  onFormChangedTen(addKeeparTenForm: FormGroup): void {
    this.progressTen = this.calculateFormProgressTen(addKeeparTenForm);
  }

  onFormChangedElevan(addKeeparElevanForm: FormGroup): void {
    this.progressElevan = this.calculateFormProgressElevan(addKeeparElevanForm);
  }

  onFormChangedTwivel(addKeeparTwivelForm: FormGroup): void {
    this.progressTwivel = this.calculateFormProgressTwivel(addKeeparTwivelForm);
  }

  onFormChangedThirty(addKeeparThirtyForm: FormGroup): void {
    this.progressthirty = this.calculateFormProgressThirty(addKeeparThirtyForm);
  }

  onFormChangedForty(addKeeparFortyForm: FormGroup): void {
    this.progressForty = this.calculateFormProgressForty(addKeeparFortyForm);
  }

  onFormChangedFifty(addKeeparFiftyForm: FormGroup): void {
    this.progressFifty = this.calculateFormProgressFifty(addKeeparFiftyForm);
  }

  onFormChangedOperation(addKeeparOperationForm: FormGroup): void {
    this.progr = this.calculateFormProgressOperation(addKeeparOperationForm);
  }

  onFormChangedSixty(addKeeparSixtyForm: FormGroup): void {
    this.progressSixty = this.calculateFormProgressSixty(addKeeparSixtyForm);
  }

  onFormChangedSevanty(addKeeparSevantyForm: FormGroup): void {
    this.progressSevanty =
      this.calculateFormProgressSevanty(addKeeparSevantyForm);
  }

  ngOnDestroy() {
    this.formObserver.unsubscribe();
    this.formObservertwo.unsubscribe();
    this.formObserverfour.unsubscribe();
    this.formObserverfive.unsubscribe();
    this.formObserverSix.unsubscribe();
    this.formObserverSevan.unsubscribe();
    this.formObserverEight.unsubscribe();
    this.formObservernine.unsubscribe();
    this.formObserverTen.unsubscribe();
    this.formObserverElevan.unsubscribe();
    this.formObserverTwivel.unsubscribe();
    this.formObserverThirty.unsubscribe();
    this.formObserverForty.unsubscribe();
    this.formObserverFifty.unsubscribe();
    this.formObserverSixty.unsubscribe();
    this.formObserverSevanty.unsubscribe();
    this.formObserveroperation.unsubscribe();
  }
  fetchFarmerData = () => {
    const farmerId = localStorage.getItem('FarmerId');
    this._apiservice.editFarmer({}, farmerId).subscribe((res: any) => {
      console.log(res.data, '====res.data');
      this.data = res.data;
      if (this.data?.farmerName) {
        this.FarmerCategoryoption = false;
        this.SelectStateCondition = false;
        this.SelectDistrictCondition = false;
        this.SelectBlockCondition = false;
        this.SelectVillageCondition = false;
        this.SelectAgeCondition = false;
        this.SelectEducationCondition = false;
        this.SelectDcCondition = false;
        this.SelectMarriedCondition = false;
        this.SelectFamilyCondition = false;
        this.SelectFarmCondition = false;
        this.SelectDistanceCondition = false;
        this.SelectDistanceRoadCondition = false;
      }
      if (this?.data) {
        this.addFormerForm.get('farmerName')?.patchValue(this.data?.farmerName);
        this.addFormerForm
          .get('farmerMobile')
          ?.patchValue(this.data?.farmerMobile);
        // this.addFormerForm.get('farmerCode')?.patchValue(this.data?.farmerCode);
        this.addFormerForm
          .get('farmerCategory')
          ?.patchValue(this.data?.farmerCategory);
        this.addFormerForm
          .get('dcId')
          ?.patchValue(this.data.dcId + ',' + this.data.dcName);
        this.addFormerForm.get('dcName')?.patchValue(this.data.dcName);
        if (this.data.stateId) {
          this.loadAllDistrict(this.data.stateId);
          this.loadBlock(this.data.districtId);
          this.loadVillage(this.data.blockId);
        }
        this.addFormerForm
          .get('stateId')
          ?.patchValue(this.data.stateId + ',' + this.data.stateName);
        this.addFormerForm.get('stateName')?.patchValue(this.data.stateName);
        this.addFormerForm
          .get('districtId')
          ?.patchValue(this.data.districtId + ',' + this.data.districtName);
        this.addFormerForm
          .get('districtName')
          ?.patchValue(this.data.districtName);
        this.addFormerForm
          .get('blockId')
          ?.patchValue(this.data.blockId + ',' + this.data.blockName);
        this.addFormerForm.get('blockName')?.patchValue(this.data.blockName);
        this.addFormerForm
          .get('dateOfRegistration')
          ?.patchValue(this.data.dateOfRegistration);
        this.addFormerForm
          .get('villageName')
          ?.patchValue(this.data.villageName);
        this.addFormerForm
          .get('villageCode')
          ?.patchValue(this.data.villageCode);
        this.addFormerForm
          .get('projectId')
          ?.patchValue(this.data.projectId + ',' + this.data.projectName);
        this.addFormerForm
          .get('projectName')
          ?.patchValue(this.data.projectName);
        this.addFormerForm.get('age')?.patchValue(this.data.age);
        this.addFormerForm.get('gender')?.patchValue(this.data.gender);
        this.addFormerForm
          .get('maritalStatus')
          ?.patchValue(this.data.maritalStatus);
        this.addFormerForm.get('familySize')?.patchValue(this.data.familySize);
        this.addFormerForm
          .get('membershipInFamilysOriganization')
          ?.patchValue(this.data.membershipInFamilysOriganization);
        this.addFormerForm
          .get('farmExperience')
          ?.patchValue(this.data.farmExperience);
        this.addFormerForm
          .get('distanceToTheMainMarketYard')
          ?.patchValue(this.data.distanceToTheMainMarketYard);
        this.addFormerForm
          .get('distanceToTheMainRoad')
          ?.patchValue(this.data.distanceToTheMainRoad);
        this.addFormerForm
          .get('havingKisanCreditCard')
          ?.patchValue(this.data.havingKisanCreditCard);
        this.addFormerForm
          .get('optedForInstitutionalCropLoanInThisCroppingSeason')
          ?.patchValue(
            this.data.optedForInstitutionalCropLoanInThisCroppingSeason
          );
        this.addFormerForm
          .get('ifOptedFromTheCropLoanThenWhichBank')
          ?.patchValue(this.data.ifOptedFromTheCropLoanThenWhichBank);
        this.addFormerForm
          .get('optedForCropInsurance')
          ?.patchValue(this.data.optedForCropInsurance);
        this.addFormerForm
          .get('havingAssuredIrrigation')
          ?.patchValue(this.data.havingAssuredIrrigation);
        this.addFormerForm
          .get('havingLiveStock')
          ?.patchValue(this.data.havingLiveStock);
        this.addFormerForm
          .get('addOffFarmIncome')
          ?.patchValue(this.data.addOffFarmIncome);
        this.addFormerForm
          .get('havingAJobCardUnderMGNREGA')
          ?.patchValue(this.data.havingAJobCardUnderMGNREGA);
        this.addFormerForm
          .get('havingTelevision')
          ?.patchValue(this.data.havingTelevision);
        this.addFormerForm
          .get('havingSmartPhone')
          ?.patchValue(this.data.havingSmartPhone);
        this.addFormerForm
          .get('educationInYears')
          ?.patchValue(this.data.educationInYears);
        this.addFormerForm
          .get('havingBankAccount')
          ?.patchValue(this.data.havingBankAccount);
        if (this.data.havingBankAccount == true) {
          this.LastEvent = true;
        }
        this.addFormerForm.get('bankName')?.patchValue(this.data.bankName);
        this.addFormerForm.get('branchName')?.patchValue(this.data.branchName);
        this.addFormerForm.get('ISFCCode')?.patchValue(this.data.ISFCCode);
        this.addFormerForm
          .get('accountNumber')
          ?.patchValue(this.data.accountNumber);
      }
    });
  };

  ngOnInit(): void {
    this.loadState();
    this.loadDataCollector();
    this.loadProject();
    this.fetchFarmerData();
    this.session.currentMessage.subscribe((message) => (this.data = message));
  }

  calculateFormProgress(addFormerForm: FormGroup): number {
    const controlCountFirst = Object.keys(addFormerForm.controls).length;
    console.log(controlCountFirst);
    let validCo = 0;
    for (const [keyss, value] of Object.entries(addFormerForm.controls)) {
      if (value.valid) validCo++;
    }
    return (validCo / controlCountFirst) * 100;
  }

  calculateFormProgresstwo(addKeeparoneForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparoneForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparoneForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressfour(addKeeparthreeForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparthreeForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparthreeForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressfive(addKeeparfiveForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparfiveForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparfiveForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressSix(addKeeparSixForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparSixForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparSixForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressSevan(addKeeparSevanForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparSevanForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparSevanForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressEight(addKeeparEightForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparEightForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparEightForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressnine(addKeeparnineForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparnineForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparnineForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressTen(addKeeparTenForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparTenForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparTenForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressElevan(addKeeparElevanForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparElevanForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparElevanForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressTwivel(addKeeparTwivelForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparTwivelForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparTwivelForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressThirty(addKeeparThirtyForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparThirtyForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparThirtyForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressForty(addKeeparFortyForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparFortyForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparFortyForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressFifty(addKeeparFiftyForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparFiftyForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparFiftyForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressOperation(addKeeparOperationForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparOperationForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(
      addKeeparOperationForm.controls
    )) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressSixty(addKeeparSixtyForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparSixtyForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparSixtyForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
  }

  calculateFormProgressSevanty(addKeeparSevantyForm: FormGroup): number {
    const controlCount = Object.keys(addKeeparSevantyForm.controls).length;
    let validCount = 0;
    for (const [key, value] of Object.entries(addKeeparSevantyForm.controls)) {
      if (value.valid) validCount++;
    }
    return (validCount / controlCount) * 100;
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

  getProgressBarWidth() {
    return ((this.currentStep - 0) / this.totalSteps) * 100 + '%';
  }

  nextStep() {
    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  prevStepFirst() {
    this.addFormerForm.reset();
    this.router.navigate(['data-collection']);
  }

  loadState() {
    this._apiservice.getAllActiveStates(true).subscribe((res: any) => {
      this.dataState = res.data;
      this.ParticularId = res.data.id;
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

  loadDataCollector() {
    this._apiservice.getActiveDataCollector(true).subscribe((res: any) => {
      this.dataCollect = res.data;
    });
  }

  loadProject() {
    this._apiservice.getActiveProject(true).subscribe((res: any) => {
      this.dataProject = res.data;
    });
  }

  statevent(event: any) {
    this.editDataCondition = event.target.value;
    this.SelectStateCondition = false;
    this.StateSelectId = event.target.value.split(',')[0];
    this.StateSelectName = event.target.value.split(',')[1];
    this.loadAllDistrict(this.StateSelectId);
  }

  projectEvent(event: any) {
    this.ProjectSelectId = event.target.value.split(',')[0];
    this.ProjectSelectName = event.target.value.split(',')[1];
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

  villagEvent(event: any) {
    this.SelectVillageCondition = false;
    this.VillageSelectName = event.target.value;
    console.log(this.VillageSelectName);
  }

  agEvent(event: any) {
    this.SelectAgeCondition = false;
  }

  educationEvent(event: any) {
    this.SelectEducationCondition = false;
  }

  distancEvent(event: any) {
    this.SelectDistanceCondition = false;
  }

  distanceRoadEvent(event: any) {
    this.SelectDistanceRoadCondition = false;
  }

  changDataevent(event: any) {
    this.SelectDcCondition = false;
    this.DcSelectId = event.target.value.split(',')[0];
    this.DcSelectName = event.target.value.split(',')[1];
  }

  marriedEvent(event: any) {
    this.SelectMarriedCondition = false;
  }

  familyEvent(event: any) {
    this.SelectFamilyCondition = false;
  }

  farmEvent(event: any) {
    this.SelectFarmCondition = false;
  }

  onChangeHalfScoresErrorsCount(event: any) {
    console.log(event.target.value);
  }

  mycurrentDate: any;

  dateevent(event: any) {
    console.log(event.target.value);
    // this.mycurrentDate = event.target.value.toISOString();
    // console.log(this.mycurrentDate);
  }

  submit() {
    let obj: any = {};
    if (!this.editDataCondition) {
      obj = this.addFormerForm.value;
      (obj.dcId = this.data?.roleId), (obj.dcName = this.data?.roleName);
    } else {
      obj = this.addFormerForm.value;
      (obj.dcId = this.DcSelectId), (obj.dcName = this.DcSelectName);
      (obj.stateId = this.StateSelectId),
        (obj.stateName = this.StateSelectName);
      (obj.districtId = this.DistrictSelectId),
        (obj.districtName = this.DistrictSelectName);
      (obj.blockId = this.BlockSelectId),
        (obj.blockName = this.BlockSelectName),
        (obj.villageName = this.VillageSelectName),
        (obj.projectId = this.ProjectSelectId),
        (obj.projectName = this.ProjectSelectName);
    }
    console.log(obj);
    if (!this.data) {
      this.addFormSubmitted = true;
      if (this.addFormerForm.valid) {
        this._apiservice
          .addFarmer(this.addFormerForm.value)
          .subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.addFormSubmitted = false;
              this.addFormerForm.reset();
              this.router.navigate(['/data-collection']);
              // this.currentStep = 1;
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
      if (this.addFormerForm.valid) {
        this._apiservice
          .editFarmer(this.addFormerForm.value, this.data?.id)
          .subscribe((res: any) => {
            if (res?.status == 1) {
              console.log(res);
              this.addFormSubmitted = false;
              this.addFormerForm.reset();
              this.router.navigate(['/data-collection']);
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

  Fcategory(event: any) {
    this.FarmerCategoryoption = false;
  }

  checkStatus(event: any) {
    this.LastEvent = event;
    if (this.LastEvent == true) {
    } else {
      console.log(this.LastEvent + 'Is');
    }
  }
}
