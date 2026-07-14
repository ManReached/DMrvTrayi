const Repository = require("../database/models/soilAmendmentsBaseline");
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
    let result;
    if (id) {
      console.log(user);
      const existingRecord = await Repository.findOne({ id });
      let updateQuery = { $set: userInputs };
      let skippedFields = [];
      if (existingRecord) {
        const mergedData = {
          ...existingRecord.toObject(),
          ...userInputs,
        };

        if (
          (mergedData.calciticLimestoneDolomite?.isApplied &&
            (mergedData.calciticLimestoneDolomite?.quantityInKg == null ||
              !mergedData.calciticLimestoneDolomite?.dateOfApplication)) ||
          (mergedData.biochar?.isApplied &&
            (mergedData.biochar?.quantityInKg == null ||
              !mergedData.biochar?.dateOfApplication)) ||
          (mergedData.methanotrophs?.isApplied &&
            (mergedData.methanotrophs?.quantityInKg == null ||
              !mergedData.methanotrophs?.dateOfApplication))
        ) {
          return {
            status: false,
            msg: "All soil amendment details are required.",
          };
        }
        const {
          cleanedData,
          $set: conditionalSet,
          $unset,
        } = buildConditionalFieldUpdates(
          "SoilAmendmentsBaseline",
          existingRecord,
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

        const { resubmittedFields, auditLogs, verifiedFields } =
          buildEditAuditLogs(existingRecord, userInputs, user);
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

        const data = await Repository.findOneAndUpdate({ id }, updateQuery, {
          new: true,
          useFindAndModify: false,
        });
        if (data && resubmittedFields?.length > 0) {
          console.log("Resubmitted Fields", resubmittedFields);
          await markNotificationsAsRead({
            resourceName: "soilAmendmentsBaseline",
            resourceId: id,
            fieldNames: resubmittedFields,
            NotificationRepository: DataCollectorNotificationRepository,
          });
        }
        if (data) {
          result = { status: true, msg: "Updated successfully", data };
        } else {
          result = { status: false, msg: "Failed to Update" };
        }
      }
    } else {
      if (
        (userInputs.calciticLimestoneDolomite?.isApplied &&
          (userInputs.calciticLimestoneDolomite?.quantityInKg == null ||
            !userInputs.calciticLimestoneDolomite?.dateOfApplication)) ||
        (userInputs.biochar?.isApplied &&
          (userInputs.biochar?.quantityInKg == null ||
            !userInputs.biochar?.dateOfApplication)) ||
        (userInputs.methanotrophs?.isApplied &&
          (userInputs.methanotrophs?.quantityInKg == null ||
            !userInputs.methanotrophs?.dateOfApplication))
      ) {
        return {
          status: false,
          msg: "All soil amendment details are required.",
        };
      }
      const {
        cleanedData
      } = buildConditionalFieldUpdates(
        "SoilAmendmentsBaseline",
        {},
        userInputs
      );

      cleanedData.fieldVerification = buildInitialFieldVerification(
        "SoilAmendmentsBaseline",
        cleanedData
      );

      const data = await Repository.create(cleanedData);
      if (data) {
        result = { status: true, msg: "Added successfully", data };
      } else {
        result = { status: false, msg: "Failed to add" };
      }
    }
    if (result.status) {
      const amendments = [
        "CalciticLimestoneDolomite",
        "Biochar",
        "Methanotrophs",
      ];

      for (const amendment of amendments) {
        const date = result.data[amendment]?.dateOfApplication;

        if (!date) continue;

        const { status, msg } = await operationDate(
          {
            id: `${result.data.id}-${amendment}`,
            dateOfOperation: date,
            seasonId: result.data.seasonId,
          },
          POP_RESOURCES_DATA.soilAmendmentsBaseline + ` (${amendment})`,
        );

        if (!status) {
          return {
            status: true,
            msg: "Failed to Note operation date. please update the data with same values",
            errorMsg: msg,
            data: result.data,
          };
        }
      }
      return result;
    } else {
      return result;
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
