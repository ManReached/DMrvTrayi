const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      unique: true,
      index: true,
    },

    customerId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    subTotal: {
      type: Number,
      default: 0,
      min: 0,
    },

    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    gstAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    grandTotal: {
      type: Number,
      default: 0,
      min: 0,
    },

    remarks: {
      type: String,
      default: "",
      trim: true,
    },

    addedById: {
      type: String,
      required: true,
    },

    addedByName: {
      type: String,
      required: true,
    },

    updatedById: {
      type: String,
      default: "",
    },

    updatedByName: {
      type: String,
      default: "",
    },

    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("Cart", schema);