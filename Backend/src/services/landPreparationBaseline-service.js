const Repository = require("../database/models/landPreparationBaseline");
const DataCollectorNotificationRepository = require("../database/models/dataCollectorNotifications");
const operationDate = require('../utils/functions/updateOperationDates');
const {
  removePrefix,
  addPrefix,
  generateRandomNumber,
  GenerateSignature,
  removeDuplicateObjects,
  buildEditAuditLogs,
  buildFieldVerificationStatusUpdate,
  markNotificationsAsRead,
  buildInitialFieldVerification, syncFieldVerification
} = require("../utils");
const { RESOURCES_DATA, POP_RESOURCES_DATA, OVERALL_STATUS, FIELD_STATUS } = require("../config/index");
const { calculateVerificationSummaries } = require("../utils/verificationSummary");
class Service {

    async Create(userInputs, id, user) {
        if (id) {
            const existingRecord = await Repository.findOne({ id });
            let updateQuery = { $set: userInputs };
            let skippedFields = [];
            if (existingRecord) {
                const { resubmittedFields, auditLogs, verifiedFields } = buildEditAuditLogs(existingRecord, userInputs, user);
                skippedFields = verifiedFields || [];
                const mergedPlot = {
                    ...existingRecord.toObject(),
                    ...userInputs,
                };

                userInputs.fieldVerification =
                    syncFieldVerification(
                        "LandPreparationBaseline",
                        existingRecord.fieldVerification,
                        mergedPlot,
                        resubmittedFields
                    );
                if (auditLogs.length > 0) {
                    updateQuery.$push = { auditLogs: { $each: auditLogs } };
                }
                const data = await Repository.findOneAndUpdate({ id }, updateQuery, { new: true, useFindAndModify: false });
                if (
                    data &&
                    resubmittedFields?.length > 0
                ) {
                    await markNotificationsAsRead({
                        resourceName: 'landPreparationBaseline',
                        resourceId: id,
                        fieldNames: resubmittedFields,
                        NotificationRepository:
                            DataCollectorNotificationRepository,
                    });
                }
                if (data) {
                    if (data.dateOfApplication) {
                        const { status, msg } = await operationDate(data, POP_RESOURCES_DATA.landPreparationBaseline)
                        if (!status) {
                            return { status: true, msg: 'Failed to Note operation date. please update the data with same values', errorMsg: msg, data };
                        }
                    }
                    let msg = 'Updated successfully';
                    if (skippedFields.length > 0) {
                        msg = `Updated successfully. The following fields could not be edited because they are verified: ${skippedFields.join(", ")}`;
                    }
                    return { status: true, msg, data };
                } else {
                    return { status: false, msg: 'Failed to Update' };
                }
            }
        } else {
            userInputs.fieldVerification =
                buildInitialFieldVerification(
                    "LandPreparationBaseline",
                    userInputs
                );
            const data = await Repository.create(userInputs);
            if (data) {
                if (data.dateOfApplication) {
                    const { status, msg } = await operationDate(data, POP_RESOURCES_DATA.landPreparationBaseline)
                    if (!status) {
                        return { status: true, msg: 'Failed to Note operation date. please update the data with same values', errorMsg: msg, data };
                    }
                }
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
        const { size = 20, page = 1, search,createdAfter,createdBefore } = query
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
            let res = search ? removeDuplicateObjects(data.map(doc => doc.toJSON()), 'id') : data.map(doc => doc.toJSON());
            await calculateVerificationSummaries(res);
            const total = search ? res.length : count;
            return { status: true, msg: 'Featched successfully', data: res, total };
        } else {
            return { status: false, msg: 'Failed to fetch' };
        }
    }
}

module.exports = Service;
