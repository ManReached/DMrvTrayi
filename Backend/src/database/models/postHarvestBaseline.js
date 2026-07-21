const mongoose = require('mongoose');
const { fieldVerificationSchema } = require("./fieldVerification");
const { buildInitialFieldVerification } = require("../../utils/index");
const { auditLogSchema } = require("./auditLog");
const {
    OVERALL_STATUS, FIELD_STATUS,
} = require("../../config/verificationFields");

const schema = new mongoose.Schema({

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
    kharifCropResiduePerAcreQuintals: {
        type: Number,
        required: true
    },
    rabiCropResiduePerAcreQuintals: {
        type: Number,
        required: true
    },
    isCropResidueBurnt: {
        type: Boolean,
        required: true
    },
    burntPercentage: {
        type: Number,
    },
    leftPercentage: {
        type: Number,
    },
    finalUse: {
        type: String,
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
    },
    auditLogs: {
        type: [auditLogSchema],
        default: [],
    },

}, {
    toJSON: {
        transform(doc, ret) {
            delete ret.__v;
            delete ret._id;
        }
    },
    timestamps: true
});

module.exports = mongoose.model('PostHarvestBaseline', schema);
