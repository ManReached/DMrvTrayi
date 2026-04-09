const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    isTillageDoneInLast3Years: {
      type: Boolean,
      default: false,
    },
    averageTillageDepthinKharifInCm: {
      type: Number,
    },
    averageTillageDepthinRabiInCm: {
      type: Number,
    },
    numberOfTillageOperations:{
         type: Number,
    },
    dateOfApplication: {
      type: String,
      default: "",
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
    }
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

module.exports = mongoose.model("LandPreparationBaseline", schema);
