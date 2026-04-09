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
    dateOfHarvest: {
        type: String,
        required:true
    },
    riceYieldInQuintals:{
        type: Number,
        required:true
    },
    riceHarvestInQuintals:{
        type: Number,
        required:true
    },
    burningBiomassResidue: {
        type: Boolean,
        required: true,
    },
    biomassResidueUsedFor:{
        type: String,
        required: function () {
            return this.burningBiomassResidue === true;
            },
        maxlength: 500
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

module.exports = mongoose.model('PostHarvest', schema);
