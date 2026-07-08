const mongoose = require('mongoose');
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
        required: true
    },
    operationItems: {
        dateOfOperation: {
            type: String,
            default: '',
        },
        problemType: {
            type: String,
            required: true,
        },
        problemName: {
            type: String,
            required: true,
        },
        chemicals: [{
            chemicalName: {
                type: String,
                default: '',
            },
            chemicalTypeId: {
                type: String,
                default: '',
            },
            chemicalType: {
                type: String,
                default: '',
            },
            costOfChemical: {
                type: Number,
                default: 0,
            },
            quantityPerAcre: {
                type: String,
                default: '',
            },
            unit: {
                type: String,
                default: '',
            },
            fieldVerification: {
                type: Map,
                of: fieldVerificationSchema,
                default: function () { return buildInitialFieldVerification("CropProtectionChemicals", this); }
            },
            auditLogs: {
                type: [auditLogSchema],
                default: [],
            },
        }],
        isMachine: {
            type: Boolean,
            default: false,
        },
        machineType: {
            type: String,
            default: '',
        },
        machineTypeId: {
            type: String,
            default: '',
        },

        tankCapacity: {
            type: String,
            default: '',
        },
        isMachineHired: {
            type: Boolean,
            default: false,
        },
        machineRentPerAcre: {
            type: Number,
            default: 0,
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
            originalName: { type: String, default: '' },
            blobName: { type: String, default: '' },
            url: { type: String, default: '' },
            timeStamp: { type: String, default: '' },
            coords: { type: Array, default: '' }
        },
        fieldVerification: {
            type: Map,
            of: fieldVerificationSchema,
            default: function () { return buildInitialFieldVerification("CropProtectionOperations", this); }
        },
        auditLogs: {
            type: [auditLogSchema],
            default: [],
        },
    }
});

const schema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        index: true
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
    operations: [objectSchema],
    fieldVerification: {
        type: Map,
        of: fieldVerificationSchema,
        default: function () { return buildInitialFieldVerification("CropProtection", this); }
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
        },
    },
    timestamps: true,
});
require('../../utils/index').applyDynamicFieldVerification(
  schema,
  'CropProtection', [
  { path: 'operations.operationItems.chemicals', modelName: 'CropProtectionChemicals' },
  { path: 'operations.operationItems', modelName: 'CropProtectionOperations' },
],
);

module.exports = mongoose.model('CropProtection', schema);
