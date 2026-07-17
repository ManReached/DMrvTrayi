const mongoose = require("mongoose");
const {v4: uuidv4} = require("uuid");

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      unique: true,
      index: true,
    },
     stockReceiptId: {
      type: String,
      required: true,
      index: true,
    },

    productId: {
      type: String,
      required: true,
      index: true,
    },

    productVariantId: {
      type: String,
      required: true,
      index: true,
    },

    quantityReceived: {
      type: Number,
      required: true,
      min: 1,
    },

    purchasePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    remarks: {
      type: String,
      default: "",
      trim: true,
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

module.exports = mongoose.model("StockReceiptItem", schema);