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

    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    customerId: {
      type: String,
      required: true,
      index: true,
    },

    cartId: {
      type: String,
      default: "",
      index: true,
    },

    paymentId: {
      type: String,
      default: "",
      index: true,
    },

    orderDate: {
      type: Date,
      default: Date.now,
      index: true,
    },

    paymentMode: {
      type: String,
      enum: [
        "Cash",
        "UPI",
        "Card",
        "Bank Transfer",
        "Credit"
      ],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: [
        "PENDING",
        "PARTIAL",
        "PAID"
      ],
      default: "Pending",
      index: true,
    },

    orderStatus: {
      type: String,
      enum: [
        "PENDING",
        "COMPLETED",
        "CANCELLED"
      ],
      default: "PENDING",
      index: true,
    },

    subTotal: {
      type: Number,
      default: 0,
    },

    discountAmount: {
      type: Number,
      default: 0,
    },

    gstAmount: {
      type: Number,
      default: 0,
    },

    grandTotal: {
      type: Number,
      default: 0,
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

module.exports = mongoose.model("SalesOrder", schema);