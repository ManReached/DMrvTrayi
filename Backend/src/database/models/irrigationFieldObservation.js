const mongoose = require("mongoose");

const objectSchema = new mongoose.Schema({

  operationName: {
    type: String,
    required: true,
  },

  objectId: {
    type: String,
    required: true,
  },

  operationItems: {

    dryDate: {
      type: Date,
      default: null
    },
    wetDate:{
      type: Date,
      default: null
    },
    wetPhotograph: {
      originalName: {
        type: String,
        default: ""
      },

      blobName: {
        type: String,
        default: ""
      },

      url: {
        type: String,
        default: ""
      },

      timeStamp: {
        type: Date,
        default: null
      },

      coords: {
        type: Array,
        default: []
      }
    },
    dryPhotograph: {
      originalName: {
        type: String,
        default: ""
      },

      blobName: {
        type: String,
        default: ""
      },

      url: {
        type: String,
        default: ""
      },

      timeStamp: {
        type: Date,
        default: null
      },

      coords: {
        type: Array,
        default: []
      }
    },
    waterLoggedPhotograph: {
      originalName: {
        type: String,
        default: ""
      },

      blobName: {
        type: String,
        default: ""
      },

      url: {
        type: String,
        default: ""
      },

      timeStamp: {
        type: Date,
        default: null
      },

      coords: {
        type: Array,
        default: []
      }
    },
    water_depth_cm: {
      type: Number,
      min: 0,
      default: null
    }
  }
});



const schema = new mongoose.Schema(

{
  id: {
    type: String,
    required: true,
    unique: true
  },

  addedByName: {
    type: String,
    default: ""
  },

  addedById: {
    type: String,
    default: ""
  },

  updatedByName: {
    type: String,
    default: ""
  },

  updatedById: {
    type: String,
    default: ""
  },

  seasonId: {
    type: String,
    required: true
  },

  plotId: {
    type: String,
    required: true
  },

  farmerId: {
    type: String,
    required: true
  },

  operations: {
    type: [objectSchema],
    default: []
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
});



module.exports = mongoose.model(
  "IrrigationFieldObservation",
  schema
);