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
    isIrrigationFacilitiesAvailable: {
      type: Boolean,
      required: true
    },
    source: {
      type: String,
      required: function () {
        return this.isIrrigationFacilitiesAvailable === true;
      }
    },
    pumpTypeOfBore: {
      type: String,
      required: function () {
        return this.isIrrigationFacilitiesAvailable === true;
      },
    },
    pumpHP: {
      type: Number,
      required: this.isIrrigationFacilitiesAvailable === true
    },
    diameterOfPump: {
      type: Number,
      required: this.isIrrigationFacilitiesAvailable === true
    },
    kharifIrrigation: {
      numberOfDays: {
        type: Number,
        required: function () {
          return this.isIrrigationFacilitiesAvailable === true;
        }
      },
      averageTimePerAcreInHours: {
        type: Number,
        required: function () {
          return this.isIrrigationFacilitiesAvailable === true;
        }
      }
    },
    rabiIrrigation: {
      numberOfDays: {
        type: Number,
        required: function () {
          return this.isIrrigationFacilitiesAvailable === true;
        }
      },
      averageTimePerAcreInHours: {
        type: Number,
        required: function () {
          return this.isIrrigationFacilitiesAvailable === true;
        }
      }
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
      default: function () { return buildInitialFieldVerification("IrrigationBaseline", this); }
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
  'IrrigationBaseline',
);

module.exports = mongoose.model("IrrigationBaseline", schema);
