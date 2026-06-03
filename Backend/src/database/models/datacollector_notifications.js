const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    id: {
        type: String,
        required: true
    },
    dataCollectorId: {
        type: String,
        required: true
    },
    farmerId: {
        type: String,
        required: true
    },
    farmerName: {
        type: String,
        required: true
    },
    fieldName: {
        type: String,
        required: true
    },
    fieldValue: {
        type: String,
        required: true
    },
    resourceId: {
        type: String,
        required: true
    },
    resourceName: {
        type: String,
        required: true
    },
    fieldStatus: {
        type: String,
        required: true
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('DataCollectorNotification', schema);