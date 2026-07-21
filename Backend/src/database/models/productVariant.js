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
    productId: {
      type: String,
      index: true,
      required: true,
    },
    packSize:{
        type:Number,
        required:true
    },
    unit: {
      type: String,
      required: true,
    },
    barCode:{
        type:String,
    },
    gstPercentage: {
      type: Number,
      default: 0,
    },
    hsnCode: {
      type: String,
      default: "",
    },
    description: {
      type: String,
    },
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

module.exports = mongoose.model("ProductVariant", schema);
