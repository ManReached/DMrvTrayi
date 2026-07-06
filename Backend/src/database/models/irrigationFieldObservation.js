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

    dryDate: {
      type: Date,
      default: null
    },
    wetDate: {
      type: Date,
      default: null
    },
    wetPhotograph: {
      originalName: {
        type: String,
        default: ""
      },

      blobName: {
        type: String,
        default: ""
      },

      url: {
        type: String,
        default: ""
      },

      timeStamp: {
        type: Date,
        default: null
      },

      coords: {
        type: Array,
        default: []
      }
    },
    dryPhotograph: {
      originalName: {
        type: String,
        default: ""
      },

      blobName: {
        type: String,
        default: ""
      },

      url: {
        type: String,
        default: ""
      },

      timeStamp: {
        type: Date,
        default: null
      },

      coords: {
        type: Array,
        default: []
      }
    },
    waterLoggedPhotograph: {
      originalName: {
        type: String,
        default: ""
      },

      blobName: {
        type: String,
        default: ""
      },

      url: {
        type: String,
        default: ""
      },

      timeStamp: {
        type: Date,
        default: null
      },

      coords: {
        type: Array,
        default: []
      }
    },
    water_depth_cm: {
      type: Number,
      min: 0,
      default: null
    },

    fieldVerification: {
      type: Map,
      of: fieldVerificationSchema,
      default: function () { return buildInitialFieldVerification("IrrigationFieldObservationOperations", this); }
    },
    auditLogs: {
      type: [auditLogSchema],
      default: [],
    },
  }
});



const schema = new mongoose.Schema(

  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    addedByName: {
      type: String,
      default: ""
    },

    addedById: {
      type: String,
      default: ""
    },

    updatedByName: {
      type: String,
      default: ""
    },

    updatedById: {
      type: String,
      default: ""
    },

    seasonId: {
      type: String,
      required: true,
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

    operations: {
      type: [objectSchema],
      default: []
    },
    status: {
      type: String,
      enum: Object.values(OVERALL_STATUS),
      default: OVERALL_STATUS.PENDING,
    },
    fieldVerification: {
      type: Map,
      of: fieldVerificationSchema,
      default: function () { return buildInitialFieldVerification("IrrigationFieldObservation", this); }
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
  });



require('../../utils/index').applyDynamicFieldVerification(
  schema,
  'IrrigationFieldObservation', [
  { path: 'operations.operationItems', modelName: 'IrrigationFieldObservationOperations' },
],
);

module.exports = mongoose.model(
  "IrrigationFieldObservation",
  schema
);