const mongoose = require("mongoose");
const {v4: uuidv4} = require("uuid");

const stockReceiptSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      unique: true,
      index: true,
    },

    receiptNumber: {
      type: String,
      required: true,
      default: () => `SR-${uuidv4().split("-")[0].toUpperCase()}`,
      unique: true,
      trim: true,
    },

    supplierName: {
      type: String,
      required: true,
      trim: true,
    },

    invoiceNumber: {
      type: String,
      required: true,
      trim: true,
    },

    invoiceDate: {
      type: Date,
      required: true,
    },

    receivedDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    warehouseId: {
      type: String,
      required: true,
      ref: "Warehouse",
    },

    remarks: {
      type: String,
      trim: true,
      default: "",
    },
    addedById: {
      type: String,
      default: "",
    },

    addedByName: {
      type: String,
      default: "",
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

module.exports = mongoose.model("StockReceipt", stockReceiptSchema);