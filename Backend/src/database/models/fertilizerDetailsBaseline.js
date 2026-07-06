const mongoose = require("mongoose");
const { fieldVerificationSchema } = require("./fieldVerification");
const { buildInitialFieldVerification } = require("../../utils/index");
const { auditLogSchema } = require("./auditLog");
const {
  OVERALL_STATUS, FIELD_STATUS,
} = require("../../config/verificationFields");

const schema = new mongoose.Schema(
  {
    id: { type: String, required: true, index: true },
    isNitrogenFertilizerApplied: {
      type: Boolean,
      required: true
    },
    typeOfFertilizer: {
      type: String,
      required: function () {
        return this.isNitrogenFertilizerApplied === true;
      }
    },
    avgQunatityInKharifInKg: {
      type: Number,
      required: function () {
        return this.isNitrogenFertilizerApplied === true;
      }
    },
    avgQunatityInRabiInKg: {
      type: Number,
      required: function () {
        return this.isNitrogenFertilizerApplied === true;
      }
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
    },
    updatedById: {
      type: String,
    },
    status: {
      type: String,
      enum: Object.values(OVERALL_STATUS),
      default: OVERALL_STATUS.PENDING,
    },
    fieldVerification: {
      type: Map,
      of: fieldVerificationSchema,
      default: function () { return buildInitialFieldVerification("FertilizerDetailsBaseline", this); }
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
  },
);

require('../../utils/index').applyDynamicFieldVerification(
  schema,
  'FertilizerDetailsBaseline',
);

module.exports = mongoose.model("FertilizerDetailsBaseline", schema);
