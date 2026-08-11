
const Repository = require("../database/models/amendments");
const operationDate = require('../utils/functions/updateOperationDates');
const { POP_RESOURCES_DATA } = require('../config/index');
const { buildEditAuditLogs, buildFieldVerificationStatusUpdate, markNotificationsAsRead,buildInitialFieldVerification, syncFieldVerification } = require('../utils');
const { FIELD_STATUS } = require('../config/verificationFields');
const DataCollectorNotificationRepository = require('../database/models/dataCollectorNotifications');
const { calculateVerificationSummaries } = require('../utils/verificationSummary');


class Service {

    async Create(userInputs, id, user) {
        if (id) {
            let updateQuery = { $set: userInputs };
            let skippedFields = [], resubmittedFields = [];
            const exist = await Repository.findOne({ id });
            if (exist) {
                const result = buildEditAuditLogs(exist, userInputs, user);
                skippedFields = result.verifiedFields || [];
                resubmittedFields = result.resubmittedFields || [];
                const mergedPlot = {
                    ...exist.toObject(),
                    ...userInputs,
                };

                userInputs.fieldVerification =
                    syncFieldVerification(
                        "Amendments",
                        exist.fieldVerification,
                        mergedPlot,
                        resubmittedFields
                    );


                if (result.auditLogs.length > 0) updateQuery.$push = { auditLogs: { $each: result.auditLogs } };
            }
            const data = await Repository.findOneAndUpdate({ id }, updateQuery, { new: true, useFindAndModify: false });
            if (data) {
                if (resubmittedFields.length > 0) {
                    await markNotificationsAsRead({ resourceName: 'amendments', resourceId: id, fieldNames: resubmittedFields, NotificationRepository: DataCollectorNotificationRepository });
                }
                let msg = 'Updated successfully';
                if (skippedFields.length > 0) msg = `Updated successfully. Verified fields skipped: ${skippedFields.join(', ')}`;
                return { status: true, msg, data:[data] };
            } else {
                return { status: false, msg: 'Failed to update' };
            }
        } else {
            userInputs.fieldVerification =
                buildInitialFieldVerification(
                    "Amendments",
                    userInputs
                );
            const data = await Repository.create(userInputs);
            if (data)
                return { status: true, msg: 'Added successfully', data:[data] };
            else
                return { status: false, msg: 'Failed to add' };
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

        const { size = 20, page = 1,createdAfter,createdBefore } = query;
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
            let res = data.map(doc => doc.toJSON());
            await calculateVerificationSummaries(res);
            return { status: true, msg: 'Fetched successfully', data: res, count };
        } else {
            return { status: false, msg: 'Failed to fetch' };
        }
    }
}

module.exports = Service;
