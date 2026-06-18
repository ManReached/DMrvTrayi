const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    id: { type: String, required: true, index: true },
    fullName: { type: String, required: true },
    password: { type: Object },
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
      uniqueCaseInsensitive: true,
    },
    phone: {
      type: String,
      unique: true,
      index: true,
    },
    otp: { type: Number, default: 1234 },
    roleId: { type: String, required: true, index: true },
    roleName: { type: String, required: true, default: "Warehouse Manager" },
    userPermissions: [],
    stateId: { type: String, default: "" },
    stateName: { type: String, default: "" },
    districtId: { type: String, default: "" },
    districtName: { type: String, default: "" },
    blocks: [{
      blockId: { type: String, default: "" },
      blockName: { type: String, default: "" }
    }],
    villages: [{
      villageId: { type: String, default: "" },
      villageName: { type: String, default: "" }
    }],
    emailVerification: { type: Boolean, default: false },
    phoneVerification: { type: Boolean, default: false },
    photo: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
    },
    JWT_token: { type: String, default: "" },
    deviceToken: { type: String, default: "" },
    location: { type: String, default: "" },
    status: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    addedByName: {
      type: String,
    },
    addedById: {
      type: String,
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
        delete ret.otp;
        delete ret.emailVerification;
        delete ret.phoneVerification;
        delete ret.password;
        delete ret.__v;
        delete ret._id;
        delete ret.isDeleted;
      },
    },
    timestamps: true,
  },
);

module.exports = mongoose.model("WarehouseManagers", schema);
