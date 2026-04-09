const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    seasonId: {
      type: String,
      required: true,
      unique: true,
    },
    plotId: {
      type: String,
      required: true,
    },
    farmerId: {
      type: String,
      required: true,
    },
    isTillageDoneInLast3Years: {
      type: Boolean,
      required:true
    },
    averageTillageDepthinKharifInCm: {
      type: Number,
      required: function () {
        return this.isTillageDoneInLast3Years === true;
      },
    },
    averageTillageDepthinRabiInCm: {
      type: Number,
      required: function () {
        return this.isTillageDoneInLast3Years === true;
      }
    },
    numberOfTillageOperations:{
         type: Number,
         required: function () {
        return this.isTillageDoneInLast3Years === true;
      }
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
