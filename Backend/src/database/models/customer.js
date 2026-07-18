const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      unique: true,
      index: true,
    },

    customerCode: {
      type: String,
      unique: true,
      index: true,
      trim: true,
    },

    customerType: {
      type: String,
      enum: ["FARMER", "GENERAL"],
      required: true,
      index: true,
    },

    farmerId: {
      type: String,
      default: "",
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    mobile: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    alternateMobile: {
      type: String,
      default: "",
      trim: true,
    },

    gender: {
      type: String,
      default: "",
    },

    address: {
      type: String,
      default: "",
      trim: true,
    },

    stateId: {
      type: String,
      required: true,
      index: true,
    },

    stateName: {
      type: String,
      required: true,
    },

    districtId: {
      type: String,
      required: true,
      index: true,
    },

    districtName: {
      type: String,
      required: true,
    },

    blockId: {
      type: String,
      required: true,
      index: true,
    },

    blockName: {
      type: String,
      required: true,
    },

    villageId: {
      type: String,
      required: true,
      index: true,
    },

    villageName: {
      type: String,
      required: true,
    },

    pincode: {
      type: String,
      default: "",
    },

    status: {
      type: Boolean,
      default: true,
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

// A farmer should have only one customer record
schema.index(
  { customerType: 1, farmerId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      customerType: "FARMER",
      farmerId: { $type: "string", $ne: "" },
    },
  }
);

module.exports = mongoose.model("Customer", schema);