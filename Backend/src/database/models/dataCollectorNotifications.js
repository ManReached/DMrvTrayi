const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        index:true
    },
    dataCollectorId: {
        type: String,
        required: true,
        index:true
    },
    projectId:{
        type:String,
        required:true,
    },
    farmerId: {
        type: String,
        required: true,
        index:true
    },
    plotId:{
        type: String,
        default: ""
    },
    seasonId:{
        type: String,
        default: ""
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
        default: ""
    },
    resourceId: {
        type: String,
        required: true,
        index:true
    },
    operationId:{
        type:String,
    },
    innerObjectId:{
        type:String,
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
}, { timestamps: true, toJSON: { virtuals: true },
    toObject: { virtuals: true } },);

schema.virtual("plot", {
    ref: "PlotDetails",
    localField: "plotId",
    foreignField: "id",
    justOne: true,
});
schema.virtual("season", {
    ref: "SeasonDetails",
    localField: "seasonId",
    foreignField: "id",
    justOne: true,
});
module.exports = mongoose.model('DataCollectorNotification', schema);