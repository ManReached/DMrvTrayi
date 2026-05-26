const mongoose = require("mongoose");
const {
  OVERALL_STATUS,FIELD_STATUS,
} = require("../../config/verificationFields");
const {buildInitialFieldVerification} = require("../../utils/index");

const fieldVerificationSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: Object.values(FIELD_STATUS),
      default: "UNVERIFIED",
    },
    verifiedById: {
      type: String,
      default: "",
    },
    verifiedByName: {
      type: String,
      default: "",
    },
    verifiedByRole:{
      type: String,
      default: "",
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    comments: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const auditLogSchema = new mongoose.Schema(
  {
    fieldName: String,
    action: String,
    previousValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
    previousStatus: String,
    newStatus: String,
    updatedById: String,
    updatedByName: String,
    updatedByRole:String,
    comments: String,
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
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
    projectId: { type: String, required: true },
    projectName: { type: String, required: true },
    dcId: { type: String, required: true },
    dcName: { type: String, required: true },
    verificationOfficerId: { type: String, default: "" },
    verificationOfficerName: { type: String, default: "" },
    status: {
      type: String,
      enum: Object.values(OVERALL_STATUS),
      default: "PENDING_VERIFICATION",
    },
    fieldVerification: {
      type: Map,
      of: fieldVerificationSchema,
       default: () =>
      buildInitialFieldVerification(
         "Farmerdetails"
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
    },
    fieldLevelFarmerId:{
      type:String,
      default :""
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
    },
    stateName: {
      type: String,
      default: "",
    },
    aadhaarNumber: {
      type: String,
      length: 12,
    },
    aadhaarPhotoFront: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
    },
    aadhaarPhotoBack:{
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
    },
    stateId: {
      type: String,
      default: "",
    },
    districtId: {
      type: String,
      default: "",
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
    bankPassbookPhoto:{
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
      },
    },
    timestamps: true,
  }
);
module.exports = mongoose.model("Farmerdetails", schema);
