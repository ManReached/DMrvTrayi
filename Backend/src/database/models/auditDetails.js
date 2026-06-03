const mongoose = require("mongoose");
const {POP_RESOURCES_DATA,RESOURCES_DATA} = require("../../config");
const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      index: true,
    },
    resourceType:{
      type: String,
      enum: [
  ...Object.values(POP_RESOURCES_DATA),
  ...Object.values(RESOURCES_DATA),
],
      required: true, 
    },
    resourceId: {
      type:String,
      required: true,
    },
    farmerId: {
      type: String,
      required: true,
    },
    plotId: {
      type: String,
    },
    seasonId: {
      type: String,
    },
    auditLogId:{
      type:String,
      required:true,
      unique:true,
    },
    dataCollectorId:{
      type: String,
      default:"",
      index: true,
    },
    verificationOfficerId:{
      type: String,
      default:"", 
      index: true,    
    },
},{
  timestamps: true,
  _id: false
}
);
module.exports = mongoose.model("AuditDetails", schema);