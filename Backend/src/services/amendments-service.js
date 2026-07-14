const Repository = require("../database/models/amendments");
const operationDate = require("../utils/functions/updateOperationDates");
const { POP_RESOURCES_DATA } = require("../config/index");
const {
  buildEditAuditLogs,
  buildFieldVerificationStatusUpdate,
  markNotificationsAsRead,
  buildConditionalFieldUpdates,
  buildInitialFieldVerification,
} = require("../utils");
const { FIELD_STATUS } = require("../config/verificationFields");
const DataCollectorNotificationRepository = require("../database/models/dataCollectorNotifications");

class Service {
  async Create(userInputs, id, user) {
    if (id) {
      let updateQuery = { $set: userInputs };
      let skippedFields = [],
        resubmittedFields = [];
      const exist = await Repository.findOne({ id });
      if (exist) {
        const mergedData = {
          ...exist.toObject(),
          ...userInputs,
        };

        if (
          mergedData.haveYouUsedAmendments &&
          (!mergedData.amendments_last_3yrs ||
            mergedData.amendments_last_3yrs.length === 0)
        ) {
          return {
            status: false,
            msg: "Amendment details are required.",
          };
        }
        const {
          cleanedData,
          $set: conditionalSet,
          $unset,
        } = buildConditionalFieldUpdates(
          "Amendments",
          exist,
          userInputs
        );

        updateQuery = {
          $set: {
            ...cleanedData,
            ...conditionalSet,
          },
        };

        if (Object.keys($unset).length > 0) {
          updateQuery.$unset = $unset;
        }

        const result = buildEditAuditLogs(exist, userInputs, user);
        skippedFields = result.verifiedFields || [];
        resubmittedFields = result.resubmittedFields || [];
        if (result.auditLogs.length > 0)
          updateQuery.$push = { auditLogs: { $each: result.auditLogs } };
        if (resubmittedFields.length > 0) {
          updateQuery.$set = {
            ...updateQuery.$set,
            ...buildFieldVerificationStatusUpdate(
              resubmittedFields,
              FIELD_STATUS.PENDING,
            ),
          };
        }
      }
      const data = await Repository.findOneAndUpdate({ id }, updateQuery, {
        new: true,
        useFindAndModify: false,
      });
      if (data) {
        if (resubmittedFields.length > 0) {
          await markNotificationsAsRead({
            resourceName: "amendments",
            resourceId: id,
            fieldNames: resubmittedFields,
            NotificationRepository: DataCollectorNotificationRepository,
          });
        }
        let msg = "Updated successfully";
        if (skippedFields.length > 0)
          msg = `Updated successfully. Verified fields skipped: ${skippedFields.join(
            ", ",
          )}`;
        return { status: true, msg, data };
      } else {
        return { status: false, msg: "Failed to update" };
      }
    } else {
      if (
        userInputs.haveYouUsedAmendments &&
        (!userInputs.amendments_last_3yrs ||
          userInputs.amendments_last_3yrs.length === 0)
      ) {
        return {
          status: false,
          msg: "Amendment details are required.",
        };
      }
      const {
        cleanedData
      } = buildConditionalFieldUpdates(
        "Amendments",
        {},
        userInputs
      );

      cleanedData.fieldVerification = buildInitialFieldVerification(
        "Amendments",
        cleanedData
      );

      const data = await Repository.create(cleanedData);
      if (data) return { status: true, msg: "Added successfully", data };
      else return { status: false, msg: "Failed to add" };
    }
  }

  async HardDelete(id) {
    const data = await Repository.findOneAndDelete({ id });
    if (data) {
      return { status: true, msg: "Deleted successfully", data };
    } else {
      return { status: false, msg: "Failed to delete" };
    }
  }

  async Get(query) {
    const { size = 20, page = 1, createdAfter, createdBefore } = query;
    if (createdAfter || createdBefore) {
      query.createdAt = {};

      if (createdAfter) {
        query.createdAt.$gte = new Date(createdAfter);
      }

      if (createdBefore) {
        query.createdAt.$lte = new Date(createdBefore);
      }
    }
    const limit = parseInt(size);
    const skip = (page - 1) * size;
    if (size) delete query.size;
    if (page) delete query.page;
    const count = await Repository.find(query).countDocuments();
    const data = await Repository.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);
    if (data) {
      return { status: true, msg: "Fetched successfully", data, count };
    } else {
      return { status: false, msg: "Failed to fetch" };
    }
  }
}

module.exports = Service;
