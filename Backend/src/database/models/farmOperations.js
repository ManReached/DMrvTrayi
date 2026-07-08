const mongoose = require("mongoose");
const { fieldVerificationSchema } = require("./fieldVerification");
const { buildInitialFieldVerification } = require("../../utils/index");
const { auditLogSchema } = require("./auditLog");
const {
  OVERALL_STATUS, FIELD_STATUS,
} = require("../../config/verificationFields");


const objectSchema = new mongoose.Schema({
  operationName: {
    type: String,
    required: true,
  },
  objectId: {
    type: String,
    required: true,
  },
  operationItems: {
    dateOfOperation: {
      type: String,
      default: "",
    },
    depthOfTillage: { type: String, default: "" },
    modeOfPloughing: { type: String, default: "" },
    isMachine: {
      type: Boolean,
      default: false,
    },
    machineType: {
      type: String,
      default: "",
    },
    machineTypeId: {
      type: String,
      default: "",
    },

    isMachineHired: {
      type: Boolean,
      default: false,
    },
    machineRentPerAcre: {
      type: Number,
      default: 0,
    },
    brandOfMachine: {
      type: String,
      default: "",
    },
    brandOfMachineId: {
      type: String,
      default: "",
    },
    isLabour: {
      type: Boolean,
      default: false,
    },
    hiredMaleLabours: {
      type: Number,
      default: 0,
    },
    hiredFemaleLabours: {
      type: Number,
      default: 0,
    },
    wagesPerDayPerMale: {
      type: Number,
      default: 0,
    },
    wagesPerDayPerFemale: {
      type: Number,
      default: 0,
    },
    domesticMaleLabours: {
      type: Number,
      default: 0,
    },
    domesticFemaleLabours: {
      type: Number,
      default: 0,
    },
    contractual: {
      type: Boolean,
      default: false,
    },
    costPerAcre: {
      type: Number,
      default: 0,
    },
    isReferancePhotoAvailable: {
      type: Boolean,
      default: false,
    },
    referancePhoto: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
    },
    haveYouDoneInLast3Years: {
      type: Boolean,
      default: false,
    },

    fieldVerification: {
      type: Map,
      of: fieldVerificationSchema,
      default: function () { return buildInitialFieldVerification("FarmInnerOperations", this); }
    },
    auditLogs: {
      type: [auditLogSchema],
      default: [],
    },

  },
});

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
    operations: [objectSchema],
    status: {
      type: String,
      enum: Object.values(OVERALL_STATUS),
      default: OVERALL_STATUS.PENDING,
    },
    fieldVerification: {
      type: Map,
      of: fieldVerificationSchema,
      default: function () { return buildInitialFieldVerification("FarmOperations", this); }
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
  'FarmOperations', [
  { path: 'operations.operationItems', modelName: 'FarmInnerOperations' },
],
);

module.exports = mongoose.model("FarmOperations", schema);
