const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      unique: true,
      index: true,
    },

    stockReceiptItemId: {
      type: String,
      required: true,
      index: true,
    },

    inventoryId: {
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

    batchNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    manufacturingDate: {
      type: Date,
      required: true,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    receivedQuantity: {
      type: Number,
      required: true,
      min: 1,
    },

    availableQuantity: {
      type: Number,
      required: true,
      min: 0,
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

// Prevent duplicate batch numbers for the same product variant
schema.index(
  { productVariantId: 1, batchNumber: 1 },
  { unique: true }
);

module.exports = mongoose.model("ProductBatch", schema);