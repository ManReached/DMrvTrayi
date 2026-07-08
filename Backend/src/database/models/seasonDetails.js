
const mongoose = require('mongoose');
const {
  OVERALL_STATUS,FIELD_STATUS,
} = require("../../config/verificationFields");

const { fieldVerificationSchema } = require("./fieldVerification");
const {buildInitialFieldVerification} = require("../../utils/index");
const { auditLogSchema } = require("./auditLog");

const schema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        index:true
    },
    addedByName: {
        type: String,
        default: ''
    },
    addedById: {
        type: String,
        default: ''
    },
    updatedByName: {
        type: String,
        default: ''
    },
    updatedById: {
        type: String,
        default: ''
    },
    farmerId: {
        type: String,
        required: true,
        index:true
    },
    
    plotId: {
        type: String,
        required: true,
        index:true
    },
    cultivationYear: {
        type: String,
        required: true,
        index:true
    },
    seasonName: {
        type: String,
        required: true,
        index:true
    },
    seasonType: {
        type: Number,
        required: true,
    },
    fieldVerification: {
        type: Map,
        of: fieldVerificationSchema,
        default: function () { return buildInitialFieldVerification("SeasonDetails", this); }
    },
    auditLogs: {
        type: [auditLogSchema],
        default: [],
    },
    cropTypeId: {
        type: String,
        required: true,
        index:true
    },
    cropTypeName: {
        type: String,
        required: true,
    },
    cropId: {
        type: String,
        required: false,
        index:true
    },
    cropName: {
        type: String,
        required: true,
    },
    interventionId: {
        type: String,
        required: true,
        index:true
    },
    interventionName: {
        type: String,
        required: true,
    },
    isDynamicSeasonCompleted: {
        type: Boolean,
        default: false,
    },
    isBaselineSeasonCompleted: {
        type: Boolean,
        default: false,
    },
  last_3yrs_history: [
    {
        year: {
            type: Number,
            required: true
        },
        yield_per_acre_quintals: {
            type: Number,
            min: 0
        }
    }
]
}, {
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
  'SeasonDetails',
);

module.exports = mongoose.model('SeasonDetails', schema);
