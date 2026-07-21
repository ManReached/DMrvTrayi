const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      index: true,
    },

    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    contactPersonName: {
      type: String,
      default: "",
      trim: true,
    },

    contactPersonMobile: {
      type: String,
      default: "",
      trim: true,
    },

    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },

    status: {
      type: Boolean,
      default: true,
      index: true,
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

module.exports = mongoose.model("Warehouse", schema);