const FIELD_STATUS = {
  UNVERIFIED: "UNVERIFIED",
  VERIFIED: "VERIFIED",
  PENDING: "PENDING",
};

const OVERALL_STATUS = {
  UNVERIFIED: "UNVERIFIED",
  VERIFIED: "VERIFIED",
  PENDING: "PENDING",
};

const MACHINE_FIELDS = [
  "machineType",
  "machineTypeId",
  "isMachineHired",
  "brandOfMachine",
  "brandOfMachineId",
];

const LABOUR_FIELDS = [
  "hiredMaleLabours",
  "hiredFemaleLabours",
  "wagesPerDayPerMale",
  "wagesPerDayPerFemale",
  "domesticMaleLabours",
  "domesticFemaleLabours",
];

const CONTRACTUAL_FIELDS = ["costPerAcre", "contractual"];

const MACHINE_FIELDS_WITHOUT_IDS = [
  "machineType",
  "isMachineHired",
  "machineRentPerAcre",
  "brandOfMachine",
];

const CONDITIONAL_VERIFICATION_FIELDS = { 
  FarmerDetails: {
    havingBankAccount: {
      true: [
        "bankName",
        "branchName",
        "ifscCode",
        "accountNumber",
        "bankPassbookPhoto",
      ],
    },

    optedForInstitutionalCropLoanInThisCroppingSeason: {
      true: ["ifOptedFromTheCropLoanThenWhichBank"],
    },
  },

  Threshing: {
    isMachine: {
      true: MACHINE_FIELDS,
    },

    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
    isMachineHired: {
      true: ["machineRentPerAcre"],
    },
  },

  PlotDetails: {
    leasedLand: {
      true: [
        "totalLeasedLandInAcres",
        "leasedLandCostPerAcreForYear",
        "leasedLandPeriod",
        "land_owner_name",
        "land_owner_contact_number",
        "lease_expiry_date",
        "isLandUnderInterventionLeased",
      ],
    },
  },

  FarmInnerOperations: {
    isMachine: {
      true: MACHINE_FIELDS,
    },

    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
    isMachineHired: {
      true: ["machineRentPerAcre"],
    },
  },

  Transplanting: {
    isMachine: {
      true: MACHINE_FIELDS_WITHOUT_IDS,
    },
    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
    isMachineHired: {
      true: ["machineRentPerAcre"],
    },
  },

  Sowing: {
    isMachine: {
      true: MACHINE_FIELDS_WITHOUT_IDS,
    },
    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
    isMachineHired: {
      true: ["machineRentPerAcre"],
    },
  },

  IrrigationInner: {
    isMachineHired: {
      true: ["machineRentPerAcre"],
    },

    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
  },

  fertilizerApplicationsOperations: {
    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
  },

  Weeding: {
    isMachine: {
      true: MACHINE_FIELDS,
    },

    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
    isMachineHired: {
      true: ["machineRentPerAcre"],
    },
  },

  OrganicAmendmentsBaseline: {
    isOrganicAmendmentApplied: {
      true: [
        "typeOfFertilizer",
        "avgQunatityInKharifInKg",
        "avgQunatityInRabiInKg",
      ],
    },
  },

  PostHarvestBaseline: {
    isCropResidueBurnt: {
      true: ["burntPercentage", "leftPercentage"],
      false: ["finalUse"],
    },
  },

  IrrigationBaseline: {
    isIrrigationFacilitiesAvailable: {
      true: [
        "source",
        "pumpTypeOfBore",
        "pumpHP",
        "diameterOfPump",
        "kharifIrrigation.numberOfDays",
        "kharifIrrigation.averageTimePerAcreInHours",
        "rabiIrrigation.numberOfDays",
        "rabiIrrigation.averageTimePerAcreInHours",
      ],
    },
  },

  LandPreparationBaseline: {
    isTillageDoneInLast3Years: {
      true: [
        "averageTillageDepthinKharifInCm",
        "averageTillageDepthinRabiInCm",
        "numberOfTillageOperations",
      ],
    },
  },

  SoilAmendmentsBaseline: {
    "calciticLimestoneDolomite.isApplied": {
      true: [
        "calciticLimestoneDolomite.quantityInKg",
        "calciticLimestoneDolomite.dateOfApplication",
      ],
    },

    "biochar.isApplied": {
      true: ["biochar.quantityInKg", "biochar.dateOfApplication"],
    },

    "methanotrophs.isApplied": {
      true: ["methanotrophs.quantityInKg", "methanotrophs.dateOfApplication"],
    },
  },

  FossilFuelsBaseline: {
    isFossilFuelUsedForMachinery: {
      true: [
        "typeOfFuel",
        "kharifSeasonQuantityPerAcreLitres",
        "rabiSeasonQuantityPerAcreLitres",
      ],
    },
  },

  CropProtectionOperations: {
    isMachine: {
      true: ["machineType", "machineTypeId", "tankCapacity"],
    },
    isMachineHired: {
      true: ["machineRentPerAcre"],
    },
    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
  },

  Harvesting: {
    isMachine: {
      true: MACHINE_FIELDS,
    },

    isMachineHired: {
      true: ["machineRentPerAcre"],
    },
    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
  },

  OrganicInputs: {
    isOrganicInputsApplied: {
      true: ["organicInputType", "quantityInKgPerAcre", "dateOfApplication"],
    },
  },

  PostHarvest: {
    burningBiomassResidue: {
      true: ["biomassResidueUsedFor"],
    },
  },
  Drying: {
    isMachine: {
      true: MACHINE_FIELDS,
    },
    isMachineHired: {
      true: ["machineRentPerAcre"],
    },
    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
  },
  Storage: {
    isStorage: {
      true: [
        "dateOfOperation",
        "materialUsed",
        "totalAmountForPurchasingTheMaterialPerAcre",
        "transportationCostForUsingVehicle",
        "doYouUseAnyChemicalTreatmentForTheStoragePurpose",
        "transportationCostFromHarvestToStorage",
        "isLabour",
      ],
    },

    isLabour: {
      true: LABOUR_FIELDS,
      false: CONTRACTUAL_FIELDS,
    },
  },

  Amendments: {
    haveYouUsedAmendments: {
      true: ["amendments_last_3yrs"],
    },
  },
  WaterManagementOperations : {},
  PesticidesOperations : {},
  HarvestBaseline:{},
  FertilizerDetailsBaseline:{}
};

const MANDATORY_VERIFICATION_FIELDS = Object.freeze({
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
    "pattaPassbookNumber",
    "surveyDetails",
    "passbookPhotos",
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
  FarmOperations: [],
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
  WaterManagement: [],
  WaterManagementOperations: ["dateOfOperation", "referancePhoto"],
  fertilizerApplications: [],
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
  Pesticides: [],
  PesticidesOperations: ["dateOfApplication", "nameOfThePesticide"],
  Chemicals: ["name"],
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
  CropProtection: [],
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
  nitrogenFertilizers: [],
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
  Amendments: ["haveYouUsedAmendments", "amendments_last_3yrs"],
  IrrigationFieldObservation: [],
  IrrigationFieldObservationOperations: [
    "dryDate",
    "wetDate",
    "wetPhotograph",
    "dryPhotograph",
    "waterLoggedPhotograph",
    "water_depth_cm",
  ],
});

module.exports = {
  FIELD_STATUS,
  OVERALL_STATUS,
  MANDATORY_VERIFICATION_FIELDS,
  CONDITIONAL_VERIFICATION_FIELDS,
};
