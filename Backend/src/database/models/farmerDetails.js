const mongoose = require("mongoose");
const {
  OVERALL_STATUS, FIELD_STATUS,
} = require("../../config/verificationFields");

const { fieldVerificationSchema } = require("./fieldVerification");
const { buildInitialFieldVerification } = require("../../utils/index");
const { auditLogSchema } = require("./auditLog");
const { transformFileFields } = require("../../utils/functions/fileTransform");

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      index: true
    },
    addedByName: {
      type: String,
      required: true,
    },
    addedById: {
      type: String,
      required: true,
    },
    updatedByName: {
      type: String,
      default: "",
    },
    updatedById: {
      type: String,
      default: "",
    },
    projectId: { type: String, required: true, index: true },
    projectName: { type: String, required: true },
    dcId: { type: String, required: true, index: true },
    dcName: { type: String, required: true },
    status: {
      type: String,
      enum: Object.values(OVERALL_STATUS),
      default: OVERALL_STATUS.PENDING,
    },
    fieldVerification: {
      type: Map,
      of: fieldVerificationSchema,
      default: () =>
        buildInitialFieldVerification(
          "FarmerDetails"
        )
    },
    auditLogs: {
      type: [auditLogSchema],
      default: [],
    },
    dateOfRegistration: {
      type: String,
      default: "",
    },
    farmerCategory: {
      type: String,
      required: true,
    },
    farmerName: {
      type: String,
      default: "",
    },
    farmerCode: {
      type: String,
      required: true,
      index: true
    },
    fieldLevelFarmerId: {
      type: String,
      default: ""
    },
    gender: {
      type: String,
      default: "",
    },
    villageCode: {
      type: String,
      default: "",
    },
    villageName: {
      type: String,
      default: "",
    },
    villageId: {
      type: String,
      default: "",
      index: true
    },
    stateName: {
      type: String,
      default: "",
    },
    aadhaarNumber: {
      type: String,
      length: 12,
    },
    aadhaarPhoto: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
    },
    aadhaarPhotoFront: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
    },
    aadhaarPhotoBack: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
    },
    stateId: {
      type: String,
      default: "",
      index: true
    },
    districtId: {
      type: String,
      default: "",
      index: true
    },
    districtName: {
      type: String,
      default: "",
    },
    blockId: {
      type: String,
      default: "",
    },
    blockName: {
      type: String,
      default: "",
    },
    age: {
      type: Number,
      default: "",
    },
    farmerMobile: {
      type: String,
      default: "",
      index: true
    },
    educationInYears: {
      type: String,
      default: "",
    },
    maritalStatus: {
      type: String,
      default: "",
    },
    familySize: {
      type: String,
      default: "",
    },
    membershipInFamilysOriganization: {
      type: Boolean,
      default: false,
    },
    farmExperience: {
      type: String,
      default: "",
    },
    distanceToTheMainMarketYard: {
      type: String,
      default: "",
    },
    distanceToTheMainRoad: {
      type: String,
      default: "",
    },
    havingKisanCreditCard: {
      type: Boolean,
      default: false,
    },
    optedForInstitutionalCropLoanInThisCroppingSeason: {
      type: Boolean,
      default: false,
    },
    ifOptedFromTheCropLoanThenWhichBank: {
      type: String,
      default: "",
    },
    optedForCropInsurance: {
      type: Boolean,
      default: false,
    },
    havingAssuredIrrigation: {
      type: Boolean,
      default: false,
    },
    havingLiveStock: {
      type: Boolean,
      default: false,
    },
    addOffFarmIncome: {
      type: Boolean,
      default: false,
    },
    havingAJobCardUnderMGNREGA: {
      type: Boolean,
      default: false,
    },
    havingTelevision: {
      type: Boolean,
      default: false,
    },
    havingSmartPhone: {
      type: Boolean,
      default: false,
    },
    havingBankAccount: {
      type: Boolean,
      default: false,
    },
    bankName: {
      type: String,
      default: "",
    },
    branchName: {
      type: String,
      default: "",
    },
    ifscCode: {
      type: String,
      default: "",
    },
    accountNumber: {
      type: String,
      default: "",
    },
    bankPassbookPhoto: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
    },
    otp: { type: Number, default: 1234 },
    phoneVerification: { type: Boolean, default: false },
    isTermsAccepted: { type: Boolean, default: false },
    consent_accept_terms_conditions: { type: Boolean, default: false },
    farmer_accept_terms_conditions: { type: Boolean, default: false },
    consent_document: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
    },
    farmer_agreement_url: {
      type: String,
      default: "",
    },
  },
  {
    toJSON: {
  transform(doc, ret) {
    delete ret.__v;
    delete ret._id;
    delete ret.otp;
    delete ret.phoneVerification;

    transformFileFields(ret, [
      "aadhaarPhotoFront",
      "aadhaarPhoto",
      "aadhaarPhotoBack",
      "bankPassbookPhoto",
      "consent_document",
    ]);

    return ret;
  },
},
    timestamps: true,
  }
);
module.exports = mongoose.model("Farmerdetails", schema);
