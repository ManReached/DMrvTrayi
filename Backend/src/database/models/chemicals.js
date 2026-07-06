const mongoose = require('mongoose');
const { fieldVerificationSchema } = require("./fieldVerification");
const { buildInitialFieldVerification } = require("../../utils/index");
const { auditLogSchema } = require("./auditLog");
const {
    OVERALL_STATUS, FIELD_STATUS,
} = require("../../config/verificationFields");

const schema = new mongoose.Schema({

    id: { type: String, required: true, index: true },
    name: {
        type: String,
        required: true,
        unique: true,
    },

    status: {
        type: Boolean,
        default: true,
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
        default: function () { return buildInitialFieldVerification("Chemicals", this); }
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

require('../../utils/index').applyDynamicFieldVerification(
  schema,
  'Chemicals',
);

module.exports = mongoose.model('Chemicals', schema);
