const mongoose = require('mongoose');

const schema = new mongoose.Schema({

    id: { type: String, required:true },
    areaUnderProject:{
        type: Number
    },
    nameOfTheDataCollector:{
        type: String
    },
    dateOfOnboarding: {
      type: String,
      default: "",
    },
    declaration: {
        type: String,
        required: true,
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

module.exports = mongoose.model('ProjectDetailsBaseline', schema);
