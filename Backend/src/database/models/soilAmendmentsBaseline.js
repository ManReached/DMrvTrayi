const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    seasonId: {
      type: String,
      required: true,
      unique: true,
    },
    plotId: {
      type: String,
      required: true,
    },
    farmerId: {
      type: String,
      required: true,
    },
    calciticLimestoneDolomite:{
      isApplied:{
        type: Boolean,
        required:true
      },
      quantityInKg:{
        type: Number,
        required: function () {
          return this.isApplied === true;
        }
      },
      dateOfApplication:{
        type: String,
        required: function () {
          return this.isApplied === true;
        }
      }
    },
    biochar:{
      isApplied:{
        type: Boolean,
        required:true
      },
      quantityInKg:{
        type: Number,
        required: function () {
          return this.isApplied === true;
        }
      },
      dateOfApplication:{
        type: String,
        required: function () {
          return this.isApplied === true;
        }
      }
    },
    methanotrophs:{
      isApplied:{
        type: Boolean,
        required:true
      },
      quantityInKg:{
        type: Number,
        required: function () {
          return this.isApplied === true;
        }
      },
      dateOfApplication:{
        type: String,
        required: function () {
          return this.isApplied === true;
        }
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
