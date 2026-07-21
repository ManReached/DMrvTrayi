
const Repository = require("../database/models/weeding");
const operationDate = require('../utils/functions/updateOperationDates');
const { POP_RESOURCES_DATA } = require('../config/index');
const {
    buildEditAuditLogs,
    buildFieldVerificationStatusUpdate,
    markNotificationsAsRead,
    buildConditionalFieldUpdates,
    buildInitialFieldVerification,
} = require("../utils");
const { FIELD_STATUS } = require('../config/verificationFields');
const DataCollectorNotificationRepository = require('../database/models/dataCollectorNotifications');

class Service {

    async Create(userInputs, id, user) {
        if (id) {
           let updateQuery = {
                $set: {}
            };
            let skippedFields = [];
            let resubmittedFields = [];
            const exist = await Repository.findOne({ id });
            if (!exist) {
                return {
                    status: false,
                    msg: "Record not found"
                };
            }
            if (exist) {
                const result = buildEditAuditLogs(exist, userInputs, user);
                 const {
                    cleanedData,
                    $set: conditionalSet,
                    $unset,
                } = buildConditionalFieldUpdates(
                    "Weeding",
                    exist,
                    userInputs
                );
                updateQuery.$set = {
                    ...cleanedData,
                    ...conditionalSet,
                };
                skippedFields = result.verifiedFields || [];
                resubmittedFields = result.resubmittedFields || [];
                if (result.auditLogs.length > 0) {
                    updateQuery.$push = { auditLogs: { $each: result.auditLogs } };
                }
                if (resubmittedFields.length > 0) {
                    const fieldVerificationUpdates = buildFieldVerificationStatusUpdate(resubmittedFields, FIELD_STATUS.PENDING);
                    updateQuery.$set = { ...updateQuery.$set, ...fieldVerificationUpdates };
                }
                 if (Object.keys($unset).length > 0) {
                    updateQuery.$unset = $unset;
                }
            }

            const data = await Repository.findOneAndUpdate({ id }, updateQuery, { new: true, useFindAndModify: false });
            if (data) {
                if (resubmittedFields.length > 0) {
                    await markNotificationsAsRead({
                        resourceName: 'weeding',
                        resourceId: id,
                        fieldNames: resubmittedFields,
                        NotificationRepository: DataCollectorNotificationRepository,
                    });
                }
                if (data.dateOfOperation) {
                    const { status, msg } = await operationDate(data, POP_RESOURCES_DATA.weeding);
                    if (!status) {
                        return { status: true, msg: 'Failed to Note operation date. please update the data with same values', errorMsg: msg, data };
                    }
                }
                let msg = 'Updated successfully';
                if (skippedFields.length > 0) msg = `Updated successfully. The following fields could not be edited because they are verified: ${skippedFields.join(', ')}`;
                return { status: true, msg, data };
            } else {
                return { status: false, msg: 'Failed to update' };
            }
        } else {

            const { cleanedData } =
                           buildConditionalFieldUpdates(
                               "Weeding",
                               {},
                               userInputs
                           );
           
                       cleanedData.fieldVerification =
                           buildInitialFieldVerification(
                               "Weeding",
                               cleanedData
                           );
           
                       const data = await Repository.create(cleanedData);
            if (data) {
                if (data.dateOfOperation) {
                    const { status, msg } = await operationDate(data, POP_RESOURCES_DATA.weeding)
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

        const { size = 20, page = 1 ,createdAfter,createdBefore} = query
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
        const data = await Repository.find(query).sort({ createdAt: -1 }).limit(limit).skip(skip);
        if (data) {
            return { status: true, msg: 'Fetched successfully', data, count };
        } else {
            return { status: false, msg: 'Failed to fetch' };
        }
    }
}

module.exports = Service;
