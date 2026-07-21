const Repository = require("../database/models/landPreparationBaseline");
const DataCollectorNotificationRepository = require("../database/models/dataCollectorNotifications");
const operationDate = require("../utils/functions/updateOperationDates");
const {
  removePrefix,
  addPrefix,
  generateRandomNumber,
  GenerateSignature,
  removeDuplicateObjects,
  buildEditAuditLogs,
  buildFieldVerificationStatusUpdate,
  markNotificationsAsRead,
  buildConditionalFieldUpdates,
  buildInitialFieldVerification,
} = require("../utils");
const {
  RESOURCES_DATA,
  POP_RESOURCES_DATA,
  OVERALL_STATUS,
  FIELD_STATUS,
} = require("../config/index");
class Service {
  async Create(userInputs, id, user) {
    if (id) {
      console.log(user);
      const existingRecord = await Repository.findOne({ id });
      let updateQuery = {
        $set: {}
      };
      let skippedFields = [];
      if (existingRecord) {
        const mergedData = {
          ...existingRecord.toObject(),
          ...userInputs,
        };

        if (mergedData.isTillageDoneInLast3Years) {
          if (
            mergedData.averageTillageDepthinKharifInCm == null ||
            mergedData.averageTillageDepthinRabiInCm == null ||
            mergedData.numberOfTillageOperations == null
          ) {
            return {
              status: false,
              msg: "All land preparation details are required.",
            };
          }
        }
        const { resubmittedFields, auditLogs, verifiedFields } =
          buildEditAuditLogs(existingRecord, userInputs, user);
        const {
          cleanedData,
          $set: conditionalSet,
          $unset,
        } = buildConditionalFieldUpdates(
          "LandPreparationBaseline",
          existingRecord,
          userInputs
        );
        updateQuery.$set = {
          ...cleanedData,
          ...conditionalSet,
        };
        skippedFields = verifiedFields || [];
        if (auditLogs.length > 0) {
          updateQuery.$push = { auditLogs: { $each: auditLogs } };
        }
        if (resubmittedFields?.length > 0) {
          const fieldVerificationUpdates = buildFieldVerificationStatusUpdate(
            resubmittedFields,
            FIELD_STATUS.PENDING,
          );

          updateQuery.$set = {
            ...updateQuery.$set,
            ...fieldVerificationUpdates,
          };
        }
         if (Object.keys($unset).length > 0) {
                    updateQuery.$unset = $unset;
                }
        const data = await Repository.findOneAndUpdate({ id }, updateQuery, {
          new: true,
          useFindAndModify: false,
        });
        if (data && resubmittedFields?.length > 0) {
          console.log("Resubmitted Fields", resubmittedFields);
          await markNotificationsAsRead({
            resourceName: "landPreparationBaseline",
            resourceId: id,
            fieldNames: resubmittedFields,
            NotificationRepository: DataCollectorNotificationRepository,
          });
        }
        if (data) {
          if (data.dateOfApplication) {
            const { status, msg } = await operationDate(
              data,
              POP_RESOURCES_DATA.landPreparationBaseline,
            );
            if (!status) {
              return {
                status: true,
                msg: "Failed to Note operation date. please update the data with same values",
                errorMsg: msg,
                data,
              };
            }
          }
          return { status: true, msg: "Updated successfully", data };
        } else {
          return { status: false, msg: "Failed to Update" };
        }
      }
    } else {
      if (userInputs.isTillageDoneInLast3Years) {
        if (
          userInputs.averageTillageDepthinKharifInCm == null ||
          userInputs.averageTillageDepthinRabiInCm == null ||
          userInputs.numberOfTillageOperations == null
        ) {
          return {
            status: false,
            msg: "All land preparation details are required.",
          };
        }
      }

      const { cleanedData } =
        buildConditionalFieldUpdates(
          "LandPreparationBaseline",
          {},
          userInputs
        );

      cleanedData.fieldVerification =
        buildInitialFieldVerification(
          "LandPreparationBaseline",
          cleanedData
        );

      const data = await Repository.create(cleanedData);
      if (data) {
        console.log("data", data);
        if (data.dateOfApplication) {
          console.log("hello");
          const { status, msg } = await operationDate(
            data,
            POP_RESOURCES_DATA.landPreparationBaseline,
          );
          if (!status) {
            return {
              status: true,
              msg: "Failed to Note operation date. please update the data with same values",
              errorMsg: msg,
              data,
            };
          }
        }
        return { status: true, msg: "Added successfully", data };
      } else {
        return { status: false, msg: "Failed to add" };
      }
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
    const { size = 20, page = 1, search, createdAfter, createdBefore } = query;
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
    if (search) {
      query["$or"] = [
        {
          name: {
            $regex: search,
            $options: "i",
          },
        },
      ];
      delete query.search;
    }
    const count = await Repository.find(query).countDocuments();
    const data = await Repository.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);
    if (data) {
      const res = search ? removeDuplicateObjects(data, "id") : data;
      const total = search ? res.length : count;
      return { status: true, msg: "Featched successfully", data: res, total };
    } else {
      return { status: false, msg: "Failed to fetch" };
    }
  }
}

module.exports = Service;
