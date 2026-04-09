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
    isIrrigationFacilitiesAvailable: {
      type: Boolean,
      required:true
    },
    source:{
        type: String,
        required: function () {
          return this.isIrrigationFacilitiesAvailable === true;
        }
    },
    pumpTypeOfBore:{
        type: String,
        required: function () {
          return this.isIrrigationFacilitiesAvailable === true;
        },
    },
    pumpHP:{
      type:Number,
      required: this.isIrrigationFacilitiesAvailable === true
    },
    diameterOfPump:{
      type:Number,
      required: this.isIrrigationFacilitiesAvailable === true
    },
    kharifIrrigation:{
      numberOfDays:{
        type: Number,
        required: function () {
          return this.isIrrigationFacilitiesAvailable === true;
        }
      },
      averageTimePerAcreInHours:{
        type: Number,
        required: function () {
          return this.isIrrigationFacilitiesAvailable === true;
        }
      }
    },
    rabiIrrigation:{
      numberOfDays:{
        type: Number,
        required: function () {
          return this.isIrrigationFacilitiesAvailable === true;
        }
      },
      averageTimePerAcreInHours:{
        type: Number,
        required: function () {
          return this.isIrrigationFacilitiesAvailable === true;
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

module.exports = mongoose.model("IrrigationBaseline", schema);
