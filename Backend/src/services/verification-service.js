
const {
  removePrefix,
  addPrefix,
  generateRandomNumber,
  GenerateSignature,
  removeDuplicateObjects,
} = require("../utils");
const sendSMS = require("../utils/functions/sms");
const { RESOURCES_DATA, POP_RESOURCES_DATA, VERIFICATION_STATUSES } = require("../config/index");
const {buildVerificationUpdate, isValidFieldVerificationKey} = require("../utils/index");




class Service {
    async updateFieldVerification(req) {
  const { resource, fieldName, id } = req.query;
  const { status, comments = "" } = req.body;

  try {

    // Validate field name
    if (!isValidFieldVerificationKey(fieldName)) {
      return {
        status: false,
        msg: "Invalid field name",
      };
    }

    // Validate status
    // if (!isValidFieldVerificationSta(status)) {
    //   return {
    //     status: false,
    //     msg: "Invalid verification status",
    //   };
    // }

    let Database;

    try {

      // Dynamic model loading
      Database = require(`../database/models/${resource}`);

    } catch (error) {

      return {
        status: false,
        msg: "resource not found",
        error: error.message,
      };
    }

    // Find existing document
    const document = await Database.findOne({ id });
    if (!document) {
      return {
        status: false,
        msg: `${resource} not found`,
      };
    }

    // Build verification update
    
    const verificationUpdate = buildVerificationUpdate(
      {
        resource: document,
        fieldName,
        status,
        comments,
      },
      req.user
    );

    const updatedDocument = await Database.findOneAndUpdate(
      { id },

      {
        $set: {
          [verificationUpdate.setPath]:
            verificationUpdate.verification,
        },

        $push: {
          auditLogs:
            verificationUpdate.auditLog,
        },
      },

      {
        new: true,
      }
    );

    return {
      status: true,
      msg: "Field verification updated successfully",
      data: updatedDocument,
    };

  } catch (error) {

    console.error(error);

    return {
      status: false,
      msg: "Failed to update field verification",
      error: error.message,
    };
  }
}

    async updateResourceVerificationStatus() {}

    async getVerificationStatus () {}
}

module.exports = Service;
