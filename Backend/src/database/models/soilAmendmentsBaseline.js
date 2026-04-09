const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    CalciticLimestoneDolomite:{
      isApplied:{
        type: Boolean
      },
      quantityInKg:{
        type: Number
      },
      dateOfApplication:{
        type: String
      }
    },
    Biochar:{
      isApplied:{
        type: Boolean
      },
      quantityInKg:{
        type: Number
      },
      dateOfApplication:{
        type: String
      }
    },
    Methanotrophs:{
      isApplied:{
        type: Boolean
      },
      quantityInKg:{
        type: Number
      },
      dateOfApplication:{
        type: String
      }
    },
    addedByName: {
      type: String,
      default: "",
    },
    addedById: {
      type: String,
      default: "",
    },
    updatedByName: {
      type: String,
    },
    updatedById: {
      type: String,
    }
  },
  {
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        delete ret._id;
      },
    },
    timestamps: true,
  },
);

module.exports = mongoose.model("SoilAmendmentsBaseline", schema);
