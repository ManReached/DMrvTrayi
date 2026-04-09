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
    isOrganicInputsApplied:{
      type: Boolean,
      required: true
    },
    organicInputType: {
      type: String,
      required: function () {
            return this.isOrganicInputsApplied === true;
            }
    },
    quantityInKgPerAcre: {
      type: Number,
      required: function () {
            return this.isOrganicInputsApplied === true;
            }
    },
    dateOfApplication: {
      type: String,
      required: function () {
            return this.isOrganicInputsApplied === true;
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
    },
    isReferancePhotoAvailable: {
      type: Boolean,
      default: false,
    },
    referancePhoto: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
    },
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

module.exports = mongoose.model("OrganicInputs", schema);
