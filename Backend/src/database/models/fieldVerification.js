const mongoose = require("mongoose");
const {
  OVERALL_STATUS,FIELD_STATUS,
} = require("../../config/verificationFields");


const fieldVerificationSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: Object.values(FIELD_STATUS),
      default: "UNVERIFIED",
    },
    verifiedById: {
      type: String,
      default: "",
    },
    verifiedByName: {
      type: String,
      default: "",
    },
    verifiedByRole:{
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
module.exports = {
  fieldVerificationSchema,
 
};