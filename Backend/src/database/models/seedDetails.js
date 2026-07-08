const mongoose = require("mongoose");
const { fieldVerificationSchema } = require("./fieldVerification");
const { buildInitialFieldVerification } = require("../../utils/index");
const { auditLogSchema } = require("./auditLog");
const {
  OVERALL_STATUS, FIELD_STATUS,
} = require("../../config/verificationFields");

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      index: true
    },
    addedByName: {
      type: String,
      default: "",
    },
    addedById: {
      type: String,
      default: "",
    },
    updatedByName: {
      type: String,
      default: "",
    },
    updatedById: {
      type: String,
      default: "",
    },
    seedVariety: {
      type: String,
      default: "",
    },
    seedQuantityPerAcre: {
      type: Number,
      default: 0,
    },
    amountAcurredForSeedInKG: {
      type: Number,
      default: 0,
    },
    seedTreatment: {
      type: String,
      default: "",
    },
    seedTreatmentTypeId: {
      type: String,
      default: "",
      index: true
    },
    typeOfSeedTreatmentId: {
      type: String,
      default: "",
      index: true
    },

    typeOfSeedTreatment: {
      type: String,
      default: "",
    },
    nameOfTheChemicalOrBioagentUsedForSeedTreatment: {
      type: String,
      default: "",
    },
    isReferancePhotoAvailable: {
      type: Boolean,
      default: false,
    },
    seedBioChemicalQuantity: {
      type: Number,
      default: 0,
    },
    seedBioChemicalQuantityamountUsedForInKG: {
      type: Number,
      default: 0,
    },
    chemicalBioAgentUnit: {
      type: String,
      default: "",
    },
    chemicalBioAgentCostPerAcre: {
      type: Number,
      default: 0,
    },
    referancePhoto: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
    },
    seasonId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    plotId: {
      type: String,
      required: true,
      index: true
    },
    farmerId: {
      type: String,
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: Object.values(OVERALL_STATUS),
      default: OVERALL_STATUS.PENDING,
    },
    fieldVerification: {
      type: Map,
      of: fieldVerificationSchema,
      default: function () { return buildInitialFieldVerification("SeedDetails", this); }
    },
    auditLogs: {
      type: [auditLogSchema],
      default: [],
    },
  },
  {
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        delete ret._id;
      },
    },
    timestamps: true,
  }
);
require('../../utils/index').applyDynamicFieldVerification(
  schema,
  'SeedDetails',
);

module.exports = mongoose.model("SeedDetails", schema);
