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
    kharifCropResiduePerAcreQuintals: {
        type: Number,
        required:true
    },
    rabiCropResiduePerAcreQuintals: {
        type: Number,
        required:true
    },
    isCropResidueBurnt:{
        type:Boolean,
        required:true
    },
    burntPercentage:{
        type:Number,
        required: function (){
            return this.isCropResidueBurnt === true
        }
    },
    leftPercentage:{
        type:Number,
        required: function (){
            return this.isCropResidueBurnt === true
        }
    },
    finalUse:{
        type:String,
        default:""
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

module.exports = mongoose.model('PostHarvestBaseline', schema);
