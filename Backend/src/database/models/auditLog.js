const mongoose = require("mongoose");
const auditLogSchema = new mongoose.Schema(
  {
    fieldName: String,
    action: String,
    previousValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
    previousStatus: String,
    newStatus: String,
    updatedById: String,
    updatedByName: String,
    updatedByRole:String,
    comments: String,
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);
module.exports = {
 
  auditLogSchema
};