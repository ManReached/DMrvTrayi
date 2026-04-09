const mongoose = require('mongoose');

const schema = new mongoose.Schema({

    id: { type: String, required:true },
    nameOfTheFertilizer:{
        type: String,
        default: '',
    },
    costOfTheFertilizer: {
        type: Number,
        default: 0,
    },
    quantityPerAcre: {
        type: String,
        default: '',
    },
    dateOfApplication: {
      type: String,
      default: "",
    },
    unit: {
        type: String,
        default: '',
    },
    isReferancePhotoAvailable: {
      type: Boolean,
      default: false,
    },
    referancePhoto: {
      originalName: { type: String, default: "" },
      blobName: { type: String, default: "" },
      url: { type: String, default: "" },
      timeStamp: { type: String, default: "" },
      coords: { type: Array, default: "" },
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

module.exports = mongoose.model('CleanRiseApplications', schema);
