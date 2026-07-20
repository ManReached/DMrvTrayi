const Repository = require("../database/models/postHarvestBaseline");
const DataCollectorNotificationRepository = require("../database/models/dataCollectorNotifications");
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
const { RESOURCES_DATA, POP_RESOURCES_DATA, OVERALL_STATUS, FIELD_STATUS } = require("../config/index");
class Service {

    async Create(userInputs, id, user) {
        if (id) {
            console.log(user)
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

        if (mergedData.isCropResidueBurnt) {
          if (mergedData.burntPercentage == null) {
            return {
              status: false,
              msg: "Burnt percentage is required.",
            };
          }

          if (mergedData.leftPercentage == null) {
            return {
              status: false,
              msg: "Left percentage is required.",
            };
          }
        }
                const { resubmittedFields, auditLogs, verifiedFields } = buildEditAuditLogs(existingRecord, userInputs, user);
                const {
                    cleanedData,
                    $set: conditionalSet,
                    $unset,
                } = buildConditionalFieldUpdates(
                    "PostHarvestBaseline",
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

                    const fieldVerificationUpdates =
                        buildFieldVerificationStatusUpdate(
                            resubmittedFields,
                            FIELD_STATUS.PENDING
                        );

                    updateQuery.$set = {
                        ...updateQuery.$set,
                        ...fieldVerificationUpdates
                    };
                }
                 if (Object.keys($unset).length > 0) {
                    updateQuery.$unset = $unset;
                }

                const data = await Repository.findOneAndUpdate({ id }, updateQuery, { new: true, useFindAndModify: false });
                if (
                    data &&
                    resubmittedFields?.length > 0
                ) {
                    console.log('Resubmitted Fields', resubmittedFields)
                    await markNotificationsAsRead({
                        resourceName: 'postHarvestBaseline',
                        resourceId: id,
                        fieldNames: resubmittedFields,
                        NotificationRepository:
                            DataCollectorNotificationRepository,
                    });
                }
                if (data) {
                    return { status: true, msg: 'Updated successfully', data };
                } else {
                    return { status: false, msg: 'Failed to Update' };
                }
            }
        }
        else {
                  if (userInputs.isCropResidueBurnt) {
                    if (userInputs.burntPercentage == null) {
                      return {
                        status: false,
                        msg: "Burnt percentage is required.",
                      };
                    }
                    if (userInputs.leftPercentage == null) {
                      return {
                        status: false,
                        msg: "Left percentage is required.",
                      };
                    }
                  }
            const { cleanedData } =
                buildConditionalFieldUpdates(
                    "PostHarvestBaseline",
                    {},
                    userInputs
                );

            cleanedData.fieldVerification =
                buildInitialFieldVerification(
                    "PostHarvestBaseline",
                    cleanedData
                );

            const data = await Repository.create(cleanedData);
            if (data) {
                return { status: true, msg: 'Added successfully', data };
            } else {
                return { status: false, msg: 'Failed to add' };
            }
        }
    }

    async HardDelete(id) {
        const data = await Repository.findOneAndDelete({ id });
        if (data) {
            return { status: true, msg: 'Deleted successfully', data };
        } else {
            return { status: false, msg: 'Failed to delete' };
        }
    }

    async Get(query) {
        const { size = 20, page = 1, search,createdAfter,createdBefore} = query;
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
            query['$or'] = [
                {
                    name: {
                        $regex: search,
                        $options: 'i',
                    },
                },
            ];
            delete query.search;
        }
        const count = await Repository.find(query).countDocuments();
        const data = await Repository.find(query).sort({ createdAt: -1 }).limit(limit).skip(skip);
        if (data) {
            const res = search ? removeDuplicateObjects(data, 'id') : data;
            const total = search ? res.length : count;
            return { status: true, msg: 'Featched successfully', data: res, total };
        } else {
            return { status: false, msg: 'Failed to fetch' };
        }
    }
}

module.exports = Service;
