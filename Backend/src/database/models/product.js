const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    id: { type: String, required: true, index: true },
    name: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    code: {
      type: String,
      reuired: true,
      index: true,
    },
    brandId: {
      type: String,
      index: true,
      required: true,
    },
    categoryId: {
      type: String,
      index: true,
      required: true,
    },
    subCategoryId: {
      type: String,
      index: true,
      required: true,
    },
    description: {
      type: String,
    },
    productImages: [
      {
        type: String,
      },
    ],
    certificationImages: [
      {
        type: String,
      },
    ],
    availableStates: [
      {
        stateId: String,
        stateName: String,
      },
    ],
    availableDistricts: [
      {
        districtId: String,
        districtName: String,
      },
    ],
    availableBlocks: [
      {
        blockId: String,
        blockName: String,
      },
    ],
    status: {
      type: Boolean,
      default: true,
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

module.exports = mongoose.model("Product", schema);
