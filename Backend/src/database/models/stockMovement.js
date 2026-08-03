const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: uuidv4,
      unique: true,
      index: true,
    },
    warehouseId: {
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

    productBatchId: {
      type: String,
      default: "",
      index: true,
    },

    movementType: {
      type: String,
      enum: [
        "PURCHASE",
        "SALE",
        "RETURN",
        "DAMAGE",
        "EXPIRY",
        "ADJUSTMENT",
        "TRANSFER_IN",
        "TRANSFER_OUT",
      ],
      required: true,
      index: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    previousStock: {
      type: Number,
      required: true,
      min: 0,
    },

    currentStock: {
      type: Number,
      required: true,
      min: 0,
    },

    referenceType: {
      type: String,
      enum: [
        "STOCK_RECEIPT",
        "SALES_ORDER",
        "SALES_RETURN",
        "STOCK_ADJUSTMENT",
        "WAREHOUSE_TRANSFER",
      ],
      required: true,
      index: true,
    },

    referenceId: {
      type: String,
      required: true,
      index: true,
    },

    remarks: {
      type: String,
      default: "",
      trim: true,
    },

    movementDate: {
      type: Date,
      default: Date.now,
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

module.exports = mongoose.model("StockMovement", schema);