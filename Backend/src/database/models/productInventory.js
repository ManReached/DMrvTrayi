const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      index: true,
    },

    warehouseId: {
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

    availableStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    reservedStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    damagedStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    expiredStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    minimumStock: {
      type: Number,
      default: 0,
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
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret._id;
        delete ret.__v;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

schema.virtual("warehouse", {
  ref: "Warehouse",
  localField: "warehouseId",
  foreignField: "id",
  justOne: true,
});

schema.virtual("product", {
  ref: "Product",
  localField: "productId",
  foreignField: "id",
  justOne: true,
});

schema.virtual("productVariant", {
  ref: "ProductVariant",
  localField: "productVariantId",
  foreignField: "id",
  justOne: true,
});

module.exports = mongoose.model("ProductInventory", schema);