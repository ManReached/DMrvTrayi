
const mongoose = require('mongoose');
const { fieldVerificationSchema } = require("./fieldVerification");
const { buildInitialFieldVerification } = require("../../utils/index");
const { auditLogSchema } = require("./auditLog");
const {
    OVERALL_STATUS, FIELD_STATUS,
} = require("../../config/verificationFields");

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
    isStorage: {
        type: Boolean,
        default: false,
    },
    dateOfOperation: {
        type: String,
    },
    materialUsed: {
        type: String,
    },
    totalAmountForPurchasingTheMaterialPerAcre: {
        type: Number,
    },
    transportationCostForUsingVehicle: {
        type: Number,
    },
    doYouUseAnyChemicalTreatmentForTheStoragePurpose: {
        type: Boolean,
        default: false,
    },
    transportationCostFromHarvestToStorage: {
        type: Number,
    },
    netEconomicYieldAfterDrying: {
        type: Number,
    },
    sellingPriceOfQuintal: {
        type: Number,
    },
    isLabour: {
        type: Boolean,
        default: false,
    },
    hiredMaleLabours: {
        type: Number,
    },
    hiredFemaleLabours: {
        type: Number,
    },
    wagesPerDayPerMale: {
        type: Number,
    },
    wagesPerDayPerFemale: {
        type: Number,
    },
    packingCostPerAcre: {
        type: Number,
    },
    domesticMaleLabours: {
        type: Number,
        default: 0,
    },
    domesticFemaleLabours: {
        type: Number,
    },
    contractual: {
        type: Boolean,
    },
    costPerAcre: {
        type: Number,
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
        },
    },
    timestamps: true,
});
module.exports = mongoose.model('Storage', schema);
