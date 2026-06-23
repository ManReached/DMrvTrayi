
const mongoose = require('mongoose');
const {
    OVERALL_STATUS, FIELD_STATUS,
} = require("../../config/verificationFields");
const { buildInitialFieldVerification } = require("../../utils/index");
const { auditLogSchema } = require("./auditLog");

const fieldVerificationSchema = new mongoose.Schema(
    {
        status: {
            type: String,
            enum: Object.values(FIELD_STATUS),
            default: "PENDING",
        },
        verifiedById: {
            type: String,
            default: "",
        },
        verifiedByName: {
            type: String,
            default: "",
        },
        verifiedByRole: {
            type: String,
            default: "",
        },
        verifiedAt: {
            type: Date,
            default: null,
        },
        comments: {
            type: String,
            default: "",
        },
    },
    { _id: false }
);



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
    plotCode: {
        type: String,
        required: true,
    },
    farmerId: {
        type: String,
        required: true,
        index: true
    },
    landmarkOrAddress: {
        type: String,
        default: '',
    },
    stateName: {
        type: String,
        required: true,
    },
    stateId: {
        type: String,
        required: true,
        index: true
    },
    districtName: {
        type: String,
        required: true,
    },
    districtId: {
        type: String,
        required: true,
        index: true
    },
    blockName: {
        type: String,
        required: true,
    },
    blockId: {
        type: String,
        required: true,
        index: true
    },
    villageName: {
        type: String,
        required: true,
    },
    villageId: {
        type: String,
        default: '',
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
        default: () =>
            buildInitialFieldVerification(
                "PlotDetails"
            )
    },
    auditLogs: {
        type: [auditLogSchema],
        default: [],
    },
    latitude: {
        type: String,
        default: '',
        index: true
    },
    longitude: {
        type: String,
        default: '',
        index: true
    },
    totalLandOwnedInAcres: {
        type: String,
        default: '',
    },
    plotBoundries: {
        type: Array,
        default: [],
    },
    totalAreaUnderProjectInAcres: {
        type: String,
        default: '',
    },
    calculatedAreaUnderProjectInAcres:{
        type:String,
        default:''
    },
    leasedLand: {
        type: Boolean,
        default: false,
    },
    totalLeasedLandInAcres: {
        type: String,
        default: '',
    },
    leasedLandCostPerAcreForYear: {
        type: Number,
        default: 0,
    },
    leasedLandPeriod: {
        type: String,
        default: '',
    },
    // methodOfCultivation: {
    //     type: String,
    //     required: false,
    //     default: '',
    //     min: '',
    //     max: ''
    // },
    isBaselineCompleted: {
        type: Boolean,
        default: false,
    },
    isDynamicOngoing: {
        type: Boolean,
        default: false,
    },
    isBaselineStatus: {
        type: String,
        default: 'NOT_CREATED', //ONGOING, COMPLETED
    },
    isDynamicStatus: {
        type: String,
        default: 'NOT_CREATED', //ONGOING, COMPLETED
    },
    isSoliTestCompleted: {
        type: Boolean,
        default: false
    },
    baselineSeasonId: {
        type: String,
        default: '',
        index: true
    },
    dynamicSeasonId: {
        type: String,
        default: '', index: true

    },
    land_owner_name: {
        type: String,
        default: ''
    },
    land_owner_contact_number: {
        type: String,
        default: ''
    },
    lease_expiry_date: {
        type: String,
        default: ''
    },
    isLandUnderInterventionLeased: {
        type: Boolean,
        default: false
    },
    passBookPhotoFront: {
        originalName: { type: String, default: "" },
        blobName: { type: String, default: "" },
        url: { type: String, default: "" },
        timeStamp: { type: String, default: "" },
        coords: { type: Array, default: "" },
    },
    passBookPhotoBack: {
        originalName: { type: String, default: "" },
        blobName: { type: String, default: "" },
        url: { type: String, default: "" },
        timeStamp: { type: String, default: "" },
        coords: { type: Array, default: "" },
    },
    passBookNumber: {
        type: String,
        default: ''
    },
    surveyNumber: {
        type: Array,
        default: []
    }

}, {
    toJSON: {
        transform(doc, ret) {
            delete ret.__v;
            delete ret._id;
        },
    },
    timestamps: true,
});
module.exports = mongoose.model('PlotDetails', schema);
