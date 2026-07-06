const FIELD_STATUS = {
   UNVERIFIED: "UNVERIFIED",
   VERIFIED: "VERIFIED",
   PENDING: "PENDING"
};

const OVERALL_STATUS = {
   "UNVERIFIED": "UNVERIFIED",
   "VERIFIED": "VERIFIED",
   "PENDING": "PENDING"
};

const MANDATORY_VERIFICATION_FIELDS =
   Object.freeze({

      FarmerDetails: [
         "dateOfRegistration",
         "farmerCategory",
         "farmerName",
         "farmerCode",
         "fieldLevelFarmerId",
         "gender",
         "villageCode",
         "villageName",
         "stateName",
         "aadhaarNumber",
         "aadhaarPhotoFront",
         "aadhaarPhotoBack",
         "districtName",
         "blockName",
         "age",
         "farmerMobile",
         "educationInYears",
         "maritalStatus",
         "familySize",
         "membershipInFamilysOriganization",
         "farmExperience",
         "distanceToTheMainMarketYard",
         "distanceToTheMainRoad",
         "havingKisanCreditCard",
         "optedForInstitutionalCropLoanInThisCroppingSeason",
         "ifOptedFromTheCropLoanThenWhichBank",
         "optedForCropInsurance",
         "havingAssuredIrrigation",
         "havingLiveStock",
         "addOffFarmIncome",
         "havingAJobCardUnderMGNREGA",
         "havingTelevision",
         "havingSmartPhone",
         "havingBankAccount",
         "bankName",
         "branchName",
         "ifscCode",
         "accountNumber",
         "bankPassbookPhoto",
      ],
      PlotDetails: [
         "plotCode",
         "landmarkOrAddress",
         "stateName",
         "districtName",
         "blockName",
         "villageName",
         "latitude",
         "longitude",
         "totalLandOwnedInAcres",
         "plotBoundries",
         "totalAreaUnderProjectInAcres",
         "leasedLand",
         "totalLeasedLandInAcres",
         "leasedLandCostPerAcreForYear",
         "leasedLandPeriod",
         "land_owner_name",
         "land_owner_contact_number",
         "lease_expiry_date",
         "isLandUnderInterventionLeased",
         'pattaPassbookNumber',
         'surveyDetails',
         'passbookPhotos',
      ],
      SeasonDetails: [
         "cultivationYear",
         "seasonName",
         "seasonType",
         "cropTypeName",
         "cropName",
         "interventionName",
         "last_3yrs_history",
      ],
      FarmOperations: [
      ],
      FarmInnerOperations: [
         "dateOfOperation",
         "depthOfTillage",
         "modeOfPloughing",
         "isMachine",
         "machineType",
         "isMachineHired",
         "machineRentPerAcre",
         "brandOfMachine",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
      ],
      SeedDetails: [
         "seedVariety",
         "seedQuantityPerAcre",
         "amountAcurredForSeedInKG",
         "seedTreatment",
         "typeOfSeedTreatment",
         "nameOfTheChemicalOrBioagentUsedForSeedTreatment",
         "seedBioChemicalQuantity",
         "seedBioChemicalQuantityamountUsedForInKG",
         "chemicalBioAgentUnit",
         "chemicalBioAgentCostPerAcre",
         "referancePhoto",
      ],
      Transplanting: [
         "dateOfOperation",
         "isMachine",
         "machineType",
         "isMachineHired",
         "machineRentPerAcre",
         "brandOfMachine",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
         "referancePhoto",
      ],
      Sowing: [
         "dateOfOperation",
         "methodOfSowing",
         "isMachine",
         "machineType",
         "isMachineHired",
         "machineRentPerAcre",
         "brandOfMachine",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
         "referancePhoto",
         "plotDocumentPhoto",
         "plotLivePhoto",
      ],
      Irrigation: [
         "howManyDaysYouWillKeepLandUnderSubmergedCondition",
         "isControlledIrrigationFaclitiesAvalible",
         "isControlledDrainageFaclitiesAvalible",
         "sourceOfIrrigation",
         "pumpType",
         "pumpCompanyName",
         "pumpHP",
         "diameterOfBoreOutletPipePumpInInches",
         "depthOfBorewell",
         "durationOfFloodingPrePlantationDays",
         "typicalWaterLevelTopSurfaceCm",
      ],
      IrrigationOperations: [
         "dateOfOperation",
         "totalNoOfIrrigationGiven",
         "howManyHoursForIrrigation",
         "averageIrrigationHours",
         "unitCostPerAcre",
         "fuelCostPerAcre",
         "noOFLaboursForIrrigation",
         "isMachineHired",
         "machineRentPerAcre",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
         "referancePhoto",
      ],
      WaterManagement: [
      ],
      WaterManagementOperations: [
         "dateOfOperation",
         "referancePhoto",
      ],
      fertilizerApplications: [
      ],
      fertilizerApplicationsOperations: [
         "dateOfApplication",
         "fertilizer",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
         "referancePhoto",
      ],
      Fertilizers: [
         "typeOfApplication",
         "nameOfTheFertilizer",
         "costOfTheFertilizer",
         "quantityPerAcre",
         "unit",
      ],
      Weeding: [
         "dateOfOperation",
         "isMachine",
         "machineType",
         "isWeeding",
         "isMachineHired",
         "machineRentPerAcre",
         "brandOfMachine",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
         "referancePhoto",
      ],
      Pesticides: [
      ],
      PesticidesOperations: [
         "dateOfApplication",
         "nameOfThePesticide",
      ],
      Chemicals: [
         "name",
      ],
      FertilizerDetailsBaseline: [
         "isNitrogenFertilizerApplied",
         "typeOfFertilizer",
         "avgQunatityInKharifInKg",
         "avgQunatityInRabiInKg",
      ],
      OrganicAmendmentsBaseline: [
         "isOrganicAmendmentApplied",
         "typeOfFertilizer",
         "avgQunatityInKharifInKg",
         "avgQunatityInRabiInKg",
      ],
      HarvestBaseline: [
         "kharifPaddyYieldPerAcreQuintals",
         "rabiPaddyYieldPerAcreQuintals",
      ],
      PostHarvestBaseline: [
         "kharifCropResiduePerAcreQuintals",
         "rabiCropResiduePerAcreQuintals",
         "isCropResidueBurnt",
         "burntPercentage",
         "leftPercentage",
         "finalUse",
      ],
      IrrigationBaseline: [
         "isIrrigationFacilitiesAvailable",
         "source",
         "pumpTypeOfBore",
         "pumpHP",
         "diameterOfPump",
         "kharifIrrigation",
         "rabiIrrigation",
      ],
      LandPreparationBaseline: [
         "isTillageDoneInLast3Years",
         "averageTillageDepthinKharifInCm",
         "averageTillageDepthinRabiInCm",
         "numberOfTillageOperations",
      ],
      SoilAmendmentsBaseline: [
         "calciticLimestoneDolomite",
         "biochar",
         "methanotrophs",
      ],
      FossilFuelsBaseline: [
         "isFossilFuelUsedForMachinery",
         "typeOfFuel",
         "kharifSeasonQuantityPerAcreLitres",
         "rabiSeasonQuantityPerAcreLitres",
         "referancePhoto",
      ],
      CropProtection: [
      ],
      CropProtectionOperations: [
         "dateOfOperation",
         "problemType",
         "problemName",
         "chemicals",
         "isMachine",
         "machineType",
         "tankCapacity",
         "isMachineHired",
         "machineRentPerAcre",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
         "referancePhoto",
      ],
      CropProtectionChemicals: [
         "chemicalName",
         "chemicalType",
         "costOfChemical",
         "quantityPerAcre",
         "unit",
      ],

      CropAttributes: [
         "sowingDepthInCms",
         "cropDensityRowToRowInCms",
         "cropDensityPlantToPlantInCms",
         "daysTo50PercentFlowering",
         "numberOfTillersOrHill",
         "numberOfPaniclesOrHill",
         "numberOfPodsOrPlant",
         "numberOfCobsOrPlant",
         "cobLength",
         "numberOfFilledGrainsPerPanicle",
         "plantHeightAfter30DaysInCms",
         "plantHeightAfter30DaysInCmsPhoto",
         "plantHeightAfter60DaysInCms",
         "plantHeightAfter60DaysInCmsPhoto",
         "plantHeightAfter90DaysInCms",
         "plantHeightAfter90DaysInCmsPhoto",
         "floweringOrAnthesisDateGreaterThen50Field",
         "floweringOrAnthesisDateGreaterThen50FieldPhoto",
         "tillerOrLeavesNumbersAt60Days",
         "aboveGroundBioMass3SquareMeterPerArea",
         "grainYieldIn3SqmPerArea",
         "yieldPerAcreInQuintals",
         "last_3yrs_history",
      ],
      Harvesting: [
         "dateOfOperation",
         "residueManagement",
         "isMachine",
         "machineType",
         "isMachineHired",
         "machineRentPerAcre",
         "brandOfMachine",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
         "referancePhoto",
         "residue_management_last_3yrs",
      ],
      Threshing: [
         "isThreshing",
         "dateOfOperation",
         "isMachine",
         "machineType",
         "isMachineHired",
         "machineRentPerAcre",
         "brandOfMachine",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
         "referancePhoto",
      ],
      OrganicInputs: [
         "isOrganicInputsApplied",
         "organicInputType",
         "quantityInKgPerAcre",
         "dateOfApplication",
         "referancePhoto",
      ],
      FossilFuels: [
         "nameOfTheFossilFuel",
         "quantityPerSeasonInLitres",
         "referancePhoto",
      ],
      CleanRiseApplications: [
         "nameOfTheFertilizer",
         "costOfTheFertilizer",
         "quantityPerAcre",
         "dateOfApplication",
         "unit",
         "referancePhoto",
      ],
      PostHarvest: [
         "dateOfHarvest",
         "riceYieldInQuintals",
         "riceHarvestInQuintals",
         "burningBiomassResidue",
         "biomassResidueUsedFor",
      ],
      nitrogenFertilizers: [
      ],
      nitrogenFertilizersOperations: [
         "dateOfApplication",
         "nameOfTheFertilizer",
         "quantityPerAcre",
         "referancePhoto",
      ],
      Drying: [
         "isDrying",
         "dateOfOperation",
         "isMachine",
         "machineType",
         "isMachineHired",
         "machineRentPerAcre",
         "brandOfMachine",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
         "referancePhoto",
      ],
      Storage: [
         "isStorage",
         "dateOfOperation",
         "materialUsed",
         "totalAmountForPurchasingTheMaterialPerAcre",
         "transportationCostForUsingVehicle",
         "doYouUseAnyChemicalTreatmentForTheStoragePurpose",
         "transportationCostFromHarvestToStorage",
         "netEconomicYieldAfterDrying",
         "sellingPriceOfQuintal",
         "isLabour",
         "hiredMaleLabours",
         "hiredFemaleLabours",
         "wagesPerDayPerMale",
         "wagesPerDayPerFemale",
         "packingCostPerAcre",
         "domesticMaleLabours",
         "domesticFemaleLabours",
         "contractual",
         "costPerAcre",
         "referancePhoto",
      ],
      Amendments: [
         "haveYouUsedAmendments",
         "amendments_last_3yrs",
      ],
      IrrigationFieldObservation: [
      ],
      IrrigationFieldObservationOperations: [
         "dryDate",
         "wetDate",
         "wetPhotograph",
         "dryPhotograph",
         "waterLoggedPhotograph",
         "water_depth_cm",
      ],
   });

const isEnabled = (value) =>
   value === true ||
   value === 1 ||
   ['true', 'yes', '1'].includes(String(value).toLowerCase());

const MACHINE_FIELDS = ['machineType', 'brandOfMachine'];
const MACHINE_HIRE_FIELDS = ['machineRentPerAcre'];
const LABOUR_FIELDS = [
   'hiredMaleLabours',
   'hiredFemaleLabours',
   'wagesPerDayPerMale',
   'wagesPerDayPerFemale',
   'domesticMaleLabours',
   'domesticFemaleLabours',
   'contractual',
   'costPerAcre',
];

const commonOperationRules = [
   { when: (data) => isEnabled(data.isMachine), fields: MACHINE_FIELDS },
   { when: (data) => isEnabled(data.isMachineHired), fields: MACHINE_HIRE_FIELDS },
   { when: (data) => isEnabled(data.isLabour), fields: LABOUR_FIELDS },
   { when: (data) => isEnabled(data.isReferancePhotoAvailable), fields: ['referancePhoto'] },
];

const CONDITIONAL_VERIFICATION_RULES = {
   FarmerDetails: [
      {
         when: (data) => isEnabled(data.optedForInstitutionalCropLoanInThisCroppingSeason),
         fields: ['ifOptedFromTheCropLoanThenWhichBank'],
      },
      {
         when: (data) => isEnabled(data.havingBankAccount),
         fields: ['bankName', 'branchName', 'ifscCode', 'accountNumber', 'bankPassbookPhoto'],
      },
   ],
   PlotDetails: [
      {
         when: (data) => isEnabled(data.leasedLand),
         fields: [
            'totalLeasedLandInAcres',
            'leasedLandCostPerAcreForYear',
            'leasedLandPeriod',
            'land_owner_name',
            'land_owner_contact_number',
            'lease_expiry_date',
         ],
      },
      {
         when: (data) => isEnabled(data.isLandUnderInterventionLeased),
         fields: ['pattaPassbookNumber', 'surveyDetails', 'passbookPhotos'],
      },
   ],
   FarmInnerOperations: commonOperationRules,
   Transplanting: commonOperationRules,
   Sowing: commonOperationRules,
   Weeding: commonOperationRules,
   CropProtectionOperations: [
      ...commonOperationRules,
      { when: (data) => isEnabled(data.isMachine), fields: ['tankCapacity'] },
   ],
   Harvesting: commonOperationRules,
   Threshing: commonOperationRules,
   Drying: commonOperationRules,
   Storage: [
      { when: (data) => isEnabled(data.isLabour), fields: [...LABOUR_FIELDS, 'packingCostPerAcre'] },
   ],
   fertilizerApplicationsOperations: [
      { when: (data) => isEnabled(data.isLabour), fields: LABOUR_FIELDS },
   ],
   IrrigationOperations: [
      { when: (data) => isEnabled(data.isMachineHired), fields: MACHINE_HIRE_FIELDS },
      { when: (data) => isEnabled(data.isLabour), fields: LABOUR_FIELDS },
   ],
   SeedDetails: [
      {
         when: (data) => isEnabled(data.seedTreatment),
         fields: [
            'typeOfSeedTreatment',
            'nameOfTheChemicalOrBioagentUsedForSeedTreatment',
            'seedBioChemicalQuantity',
            'seedBioChemicalQuantityamountUsedForInKG',
            'chemicalBioAgentUnit',
            'chemicalBioAgentCostPerAcre',
         ],
      },
   ],
   OrganicInputs: [
      {
         when: (data) => isEnabled(data.isOrganicInputsApplied),
         fields: ['organicInputType', 'quantityInKgPerAcre', 'dateOfApplication', 'referancePhoto'],
      },
   ],
   Amendments: [
      { when: (data) => isEnabled(data.haveYouUsedAmendments), fields: ['amendments_last_3yrs'] },
   ],
   FertilizerDetailsBaseline: [
      {
         when: (data) => isEnabled(data.isNitrogenFertilizerApplied),
         fields: ['typeOfFertilizer', 'avgQunatityInKharifInKg', 'avgQunatityInRabiInKg'],
      },
   ],
   OrganicAmendmentsBaseline: [
      {
         when: (data) => isEnabled(data.isOrganicAmendmentApplied),
         fields: ['typeOfFertilizer', 'avgQunatityInKharifInKg', 'avgQunatityInRabiInKg'],
      },
   ],
   IrrigationBaseline: [
      {
         when: (data) => isEnabled(data.isIrrigationFacilitiesAvailable),
         fields: ['source', 'pumpTypeOfBore', 'pumpHP', 'diameterOfPump', 'kharifIrrigation', 'rabiIrrigation'],
      },
   ],
   PostHarvestBaseline: [
      {
         when: (data) => isEnabled(data.isCropResidueBurnt),
         fields: ['burntPercentage', 'leftPercentage'],
      },
   ],
   FossilFuelsBaseline: [
      {
         when: (data) => isEnabled(data.isFossilFuelUsedForMachinery),
         fields: ['typeOfFuel', 'kharifSeasonQuantityPerAcreLitres', 'rabiSeasonQuantityPerAcreLitres', 'referancePhoto'],
      },
   ],
};

const applyConditionalRules = (modelName, data, fields) => {
   const rules = CONDITIONAL_VERIFICATION_RULES[modelName] || [];
   const excludedFields = new Set();

   for (const rule of rules) {
      if (!rule.when(data)) {
         rule.fields.forEach((field) => excludedFields.add(field));
      }
   }

   return fields.filter((field) => !excludedFields.has(field));
};

const getApplicableVerificationFields = (modelName, data = {}) => {
   switch (modelName) {
      case 'Irrigation':
         return [
            'howManyDaysYouWillKeepLandUnderSubmergedCondition',
            'isControlledIrrigationFaclitiesAvalible',
            'isControlledDrainageFaclitiesAvalible',
            'sourceOfIrrigation',
            ...(data.sourceOfIrrigation === 'Borewell'
               ? [
                  'pumpType',
                  'pumpCompanyName',
                  'pumpHP',
                  'diameterOfBoreOutletPipePumpInInches',
                  'depthOfBorewell',
               ]
               : []),
            'durationOfFloodingPrePlantationDays',
            'typicalWaterLevelTopSurfaceCm',
         ];

      case 'IrrigationOperations':
         return [
            'dateOfOperation',
            'totalNoOfIrrigationGiven',
            'howManyHoursForIrrigation',
            'averageIrrigationHours',
            'unitCostPerAcre',
            'fuelCostPerAcre',
            'noOFLaboursForIrrigation',
            'isMachineHired',
            ...(isEnabled(data.isMachineHired)
               ? ['machineRentPerAcre']
               : []),
            'isLabour',
            ...(isEnabled(data.isLabour)
               ? [
                  'hiredMaleLabours',
                  'hiredFemaleLabours',
                  'wagesPerDayPerMale',
                  'wagesPerDayPerFemale',
                  'domesticMaleLabours',
                  'domesticFemaleLabours',
                  'contractual',
                  'costPerAcre',
               ]
               : []),
         ];

      default:
         return applyConditionalRules(
            modelName,
            data,
            MANDATORY_VERIFICATION_FIELDS[modelName] || [],
         );
   }
};


module.exports = {
   FIELD_STATUS,
   OVERALL_STATUS,
   MANDATORY_VERIFICATION_FIELDS,
   getApplicableVerificationFields,
};
