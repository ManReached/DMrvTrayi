const Repository = require("../database/models/fossilFuels");
const { removeDuplicateObjects, buildEditAuditLogs, buildFieldVerificationStatusUpdate, markNotificationsAsRead, buildConditionalFieldUpdates, buildInitialFieldVerification } = require('../utils');
const { FIELD_STATUS } = require('../config/verificationFields');
const DataCollectorNotificationRepository = require('../database/models/dataCollectorNotifications');
class Service {

    async Create(userInputs, id, user) {
        if (id) {
            let updateQuery = { $set: userInputs };
            let skippedFields = [];
            const exist = await Repository.findOne({ id });
            let resubmittedFields = [];

            if (exist) {
                const {
                  cleanedData,
                  $set: conditionalSet,
                  $unset,
                } = buildConditionalFieldUpdates(
                  "FossilFuels",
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
                const auditLogs = result.auditLogs;
                skippedFields = result.verifiedFields || [];
                resubmittedFields = result.resubmittedFields || [];

                if (auditLogs.length > 0) {
                    updateQuery.$push = { auditLogs: { $each: auditLogs } };
                }

                if (resubmittedFields.length > 0) {
                    const fieldVerificationUpdates = buildFieldVerificationStatusUpdate(
                        resubmittedFields,
                        FIELD_STATUS.PENDING
                    );
                    updateQuery.$set = {
                        ...updateQuery.$set,
                        ...fieldVerificationUpdates,
                    };
                }
            }

            const data = await Repository.findOneAndUpdate({ id }, updateQuery, { new: true, useFindAndModify: false });
            if (data) {
                if (resubmittedFields.length > 0) {
                    await markNotificationsAsRead({
                        resourceName: 'fossilFuels',
                        resourceId: id,
                        fieldNames: resubmittedFields,
                        NotificationRepository: DataCollectorNotificationRepository,
                    });
                }
                let msg = 'Updated successfully';
                if (skippedFields.length > 0) {
                    msg = `Updated successfully. The following fields could not be edited because they are verified: ${skippedFields.join(", ")}`;
                }
                return { status: true, msg, data };
            } else {
                return { status: false, msg: 'Failed to Update' };
            }
        } else {
            const {
              cleanedData
            } = buildConditionalFieldUpdates(
              "FossilFuels",
              {},
              userInputs
            );

            cleanedData.fieldVerification = buildInitialFieldVerification(
              "FossilFuels",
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
        const { size = 20, page = 1, search ,createdAfter,createdBefore} = query;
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
