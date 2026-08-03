
const Repository = require("../database/models/farmOperations");
const operationDate = require('../utils/functions/updateOperationDates');
const { POP_RESOURCES_DATA } = require('../config/index')
const { v4: uuidv4 } = require('uuid');
const { buildEditAuditLogs, buildFieldVerificationStatusUpdate, markNotificationsAsRead } = require('../utils');
const { FIELD_STATUS } = require('../config/verificationFields');
const DataCollectorNotificationRepository = require('../database/models/dataCollectorNotifications');

class Service {

    async Create(userInputs, id, newItem, objectId, user) {
        let results;
        if (id) {
            if (newItem) {
                const data = await Repository.findOne({ id });
                userInputs.objectId = uuidv4();
                data.operations.push(userInputs)
                data.save();
                results = { status: true, msg: 'New Item successfully', data };
            } else if (objectId) {
                // Try matching by objectId field first, then fall back to _id (for legacy clients)
                let matchFilter = { id, 'operations.objectId': objectId };
                let updateFilter = { id, 'operations.objectId': objectId };

                let existingDoc = await Repository.findOne(matchFilter);

                // Fallback: client may be sending MongoDB _id as objectId param
                if (!existingDoc) {
                    matchFilter = { id, 'operations._id': objectId };
                    existingDoc = await Repository.findOne(matchFilter);
                    if (existingDoc) {
                        // Find the actual objectId from the matched operation
                        const matchedOp = existingDoc.operations.find(op => op._id?.toString() === objectId);
                        if (matchedOp) {
                            userInputs.objectId = matchedOp.objectId || objectId;
                            updateFilter = { id, 'operations._id': objectId };
                        }
                    }
                } else {
                    userInputs.objectId = objectId;
                }

                if (existingDoc) {
                    const resolvedObjectId = userInputs.objectId;
                    // Wrap incoming changes as a fake top-level doc for buildEditAuditLogs
                    const fakeNewData = { operations: [{ objectId: resolvedObjectId, operationName: userInputs.operationName, operationItems: userInputs.operationItems || {} }] };
                    const { verifiedFields, resubmittedFields } = buildEditAuditLogs(existingDoc, fakeNewData, user);
                    const updatedItems = fakeNewData.operations[0].operationItems;
                    userInputs.operationItems = updatedItems;

                    if (verifiedFields.length > 0) {
                        userInputs._skippedFields = verifiedFields;
                    }

                    if (resubmittedFields.length > 0) {
                        userInputs._resubmittedFields = resubmittedFields;
                        if (!userInputs.operationItems.fieldVerification) {
                            userInputs.operationItems.fieldVerification = {};
                        }
                        for (const resub of resubmittedFields) {
                            if (!userInputs.operationItems.fieldVerification[resub.fieldName]) {
                                userInputs.operationItems.fieldVerification[resub.fieldName] = {};
                            }
                            userInputs.operationItems.fieldVerification[resub.fieldName].status = FIELD_STATUS.PENDING;
                            userInputs.operationItems.fieldVerification[resub.fieldName].verifiedById = '';
                            userInputs.operationItems.fieldVerification[resub.fieldName].verifiedByName = '';
                            userInputs.operationItems.fieldVerification[resub.fieldName].verifiedByRole = '';
                            userInputs.operationItems.fieldVerification[resub.fieldName].verifiedAt = null;
                            userInputs.operationItems.fieldVerification[resub.fieldName].comments = '';
                        }
                    }
                }

                const data = await Repository.findOneAndUpdate(
                    updateFilter,
                    { $set: { 'operations.$': userInputs } },
                    { new: true, useFindAndModify: false }
                );
                if (data) {
                    if (userInputs._resubmittedFields?.length > 0) {
                        await markNotificationsAsRead({
                            resourceName: 'farmOperations',
                            resourceId: id,
                            fieldNames: userInputs._resubmittedFields.map(f => f.fieldName),
                            NotificationRepository: DataCollectorNotificationRepository,
                        });
                    }
                    results = { status: true, msg: 'Objected Updated successfully', data, skippedFields: userInputs._skippedFields };
                } else {
                    results = { status: false, msg: 'Failed to update' };
                }
            } else {
                const data = await Repository.findOneAndUpdate({ id }, { $set: userInputs },
                    { new: true, useFindAndModify: false });
                if (data) {
                    results = { status: true, msg: 'Updated successfully', data };
                } else {
                    results = { status: false, msg: 'Failed to update' };
                }
            }
        } else {
            if (userInputs.operations.length > 0) {
                userInputs.operations.map(operation => {
                    operation.objectId = uuidv4();
                })
            }
            const data = await Repository.create(userInputs);
            if (data) {
                results = { status: true, msg: 'Added successfully', data };
            } else {
                results = { status: false, msg: 'Failed to add' };
            }
        }
        if (results.status) {
            for (const operation of results.data.operations) {
                if (operation.operationItems.dateOfOperation) {
                    const { status, msg } = await operationDate(
                        {
                            id: operation.objectId,
                            dateOfOperation: operation.operationItems.dateOfOperation,
                            seasonId: results.data.seasonId,
                        },
                        POP_RESOURCES_DATA.farmOperations + ` (${operation.operationName})`
                    )
                    if (!status) {
                        return { status: true, msg: 'Failed to Note operation date. please update the data with same values', errorMsg: msg, data: results.data };
                    }
                }
            }
            return results;
        } else {
            return results;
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
        const { size = 20, page = 1 ,createdAfter,createdBefore} = query;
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
        const data = await Repository.find(query).sort({ createdAt: -1 }).limit(limit).skip(skip);
        const count = await Repository.find(query).countDocuments();
        if (data) {
            return { status: true, msg: 'Fetched successfully', data, count };
        } else {
            return { status: false, msg: 'Failed to fetch' };
        }
    }
}

module.exports = Service;
