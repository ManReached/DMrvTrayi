const mongoose = require("mongoose");
const { fieldVerificationSchema } = require("./fieldVerification");
const { buildInitialFieldVerification, applyDynamicFieldVerification } = require("../../utils/index");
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
    dateOfApplication: {
      type: String,
      default: "",
    },
    nameOfTheFertilizer: {
      type: String,
      default: "",
    },
    quantityPerAcre: {
      type: String,
      default: "",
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

    fieldVerification: {
      type: Map,
      of: fieldVerificationSchema,
      default: () =>
        buildInitialFieldVerification(
          "nitrogenFertilizersOperations"
        )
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
      default: () =>
        buildInitialFieldVerification(
          "nitrogenFertilizers"
        )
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

applyDynamicFieldVerification(schema, "nitrogenFertilizers", [
  { path: "operations.operationItems", modelName: "nitrogenFertilizersOperations" },
]);

module.exports = mongoose.model("nitrogenFertilizers", schema);
