const mongoose = require("mongoose");
const { fieldVerificationSchema } = require("./fieldVerification");
const {buildInitialFieldVerification} = require("../../utils/index");
const { auditLogSchema } = require("./auditLog");
const {
  OVERALL_STATUS,FIELD_STATUS,
} = require("../../config/verificationFields");

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      index:true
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
      index: true,
    },
    plotId: {
      type: String,
      required: true,
      index:true
    },
        haveYouUsedAmendments: {
      type: Boolean,
      default: false,
    },
    farmerId: {
      type: String,
      required: true,
      index:true
    },
       amendments_last_3yrs: [
     {
       year: {
         type: Number,
         required: true
       },
       inputs: [
         {
           input_type: {
             type: String,
             required: true,
             enum: ['limestone/dolomite', 'Bichar', 'Gypsum', 'Other']
           },
           quantity: {
             type: Number,
             required: true,
             min: 0
           }
         }
       ]
     }
   ] ,
    status: {
         type: String,
         enum: Object.values(OVERALL_STATUS),
         default:  OVERALL_STATUS.PENDING,
         
       },
    fieldVerification: {
      type: Map,
      of: fieldVerificationSchema,
       default: function () { return buildInitialFieldVerification("Amendments", this); }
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
  'Amendments',
);

module.exports = mongoose.model("Amendments", schema);
