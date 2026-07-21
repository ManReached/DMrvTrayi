
const Repository = require("../database/models/farmOperations");
const operationDate = require('../utils/functions/updateOperationDates');
const { POP_RESOURCES_DATA } = require('../config/index')
const { v4: uuidv4 } = require('uuid');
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

    async Create(userInputs, id, newItem, objectId, user) {
        let results;
        if (id) {
            if (newItem) {
                const data = await Repository.findOne({ id });
                userInputs.objectId = uuidv4();
                const { cleanedData } =
                    buildConditionalFieldUpdates(
                        "FarmInnerOperations",
                        {},
                        userInputs.operationItems
                    );

                cleanedData.fieldVerification =
                    buildInitialFieldVerification(
                        "FarmInnerOperations",
                        cleanedData
                    );

                userInputs.operationItems = cleanedData;
                data.operations.push(userInputs)
                await data.save();
                results = { status: true, msg: 'New Item successfully', data };
            } else if (objectId) {
                // Try matching by objectId field first, then fall back to _id (for legacy clients)
                let matchFilter = { id, 'operations.objectId': objectId };
                let updateFilter = { id, 'operations.objectId': objectId };

                let existingDoc = await Repository.findOne(matchFilter);
                 let conditionalSet = {};
                 let conditionalUnset = {};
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
                    const existingOperation =
                        existingDoc.operations.find(
                            op => op.objectId === resolvedObjectId
                        );
                    if (!existingOperation) {
                        return {
                            status: false,
                            msg: "Operation not found"
                        };
                    }
                    const conditionalResult =
                        buildConditionalFieldUpdates(
                            "FarmInnerOperations",
                            existingOperation.operationItems,
                            fakeNewData.operations[0].operationItems
                        );

                    const cleanedData =
                        conditionalResult.cleanedData;

                    conditionalSet =
                        conditionalResult.$set;

                    conditionalUnset =
                        conditionalResult.$unset;
                   
                    let fieldVerifPlain = {};
                    if (existingOperation.operationItems.fieldVerification) {
                        if (typeof existingOperation.operationItems.fieldVerification.toJSON === 'function') {
                            fieldVerifPlain = existingOperation.operationItems.fieldVerification.toJSON();
                        } else if (existingOperation.operationItems.fieldVerification instanceof Map) {
                            fieldVerifPlain = Object.fromEntries(existingOperation.operationItems.fieldVerification);
                        } else {
                            fieldVerifPlain = { ...existingOperation.operationItems.fieldVerification };
                        }
                        // Remove any remaining Mongoose internal keys
                        Object.keys(fieldVerifPlain).forEach(key => {
                            if (key.startsWith('$')) delete fieldVerifPlain[key];
                        });
                    }

                    userInputs.operationItems = {
                        ...cleanedData,
                        fieldVerification: fieldVerifPlain
                    };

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
                for (const [path, value] of Object.entries(conditionalSet)) {

                    if (!path.startsWith("fieldVerification.")) {
                        continue;
                    }

                    const field =
                        path.replace("fieldVerification.", "");

                    userInputs.operationItems.fieldVerification[field] =
                        value;
                }
                for (const path of Object.keys(conditionalUnset)) {

                    if (path.startsWith("fieldVerification.")) {

                        const field =
                            path.replace("fieldVerification.", "");

                        delete userInputs.operationItems.fieldVerification[field];

                    } else {

                        delete userInputs.operationItems[path];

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
                            operationId: userInputs.objectId,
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
                userInputs.operations.forEach(operation => {

                    operation.objectId = uuidv4();

                    const { cleanedData } =
                        buildConditionalFieldUpdates(
                            "FarmInnerOperations",
                            {},
                            operation.operationItems
                        );

                    cleanedData.fieldVerification =
                        buildInitialFieldVerification(
                            "FarmInnerOperations",
                            cleanedData
                        );

                    operation.operationItems = cleanedData;
                });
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
