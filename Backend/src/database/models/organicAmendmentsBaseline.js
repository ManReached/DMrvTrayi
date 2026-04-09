const mongoose = require('mongoose');

const schema = new mongoose.Schema({

    id: { type: String, required:true },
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
    isOrganicAmendmentApplied:{
        type: Boolean,
        required:true
    },
    typeOfFertilizer:{
        type: String,
        required: function () {
            return this.isOrganicAmendmentApplied === true;
            },
    },
    avgQunatityInKharifInKg:{
      type:Number,
      required: function () {
            return this.isOrganicAmendmentApplied === true;
            },
    },
    avgQunatityInRabiInKg:{
      type:Number,
      required: function () {
            return this.isOrganicAmendmentApplied === true;
            }
    },
    addedByName: {
        type: String,
        default: ''
    },
    addedById: {
        type: String,
        default: ''
    },
    updatedByName: {
        type: String,
    },
    updatedById: {
        type: String,
    },

}, {
    toJSON: {
        transform(doc, ret) {
            delete ret.__v;
            delete ret._id;
        }
    },
    timestamps: true
});

module.exports = mongoose.model('OrganicAmendmentsBaseline', schema);
