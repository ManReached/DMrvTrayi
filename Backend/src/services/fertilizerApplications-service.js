
const Repository = require("../database/models/fertilizerApplications");
const operationDate = require('../utils/functions/updateOperationDates');
const { POP_RESOURCES_DATA } = require('../config/index');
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
                        "fertilizerApplicationsOperations",
                        {},
                        userInputs.operationItems
                    );

                cleanedData.fieldVerification =
                    buildInitialFieldVerification(
                        "fertilizerApplicationsOperations",
                        cleanedData
                    );

                userInputs.operationItems = cleanedData;

                userInputs.objectId = uuidv4();

                data.operations.push(userInputs);

                await data.save();
                
                results = { status: true, msg: 'New Item successfully', data };
            } else if (objectId) {
                userInputs.objectId = objectId;
                let existingDoc = await Repository.findOne({ id, 'operations.objectId': objectId });
                let conditionalSet = {};
                let conditionalUnset = {};
                if (existingDoc) {
                    const fakeNewData = { operations: [{ objectId, operationName: userInputs.operationName, operationItems: userInputs.operationItems || {} }] };
                    const result = buildEditAuditLogs(existingDoc, fakeNewData, user);
                    const existingOperation =
                        existingDoc.operations.find(
                            op => op.objectId === objectId
                        );

                    if (!existingOperation) {
                        return {
                            status: false,
                            msg: "Operation not found"
                        };
                    }

                    const conditionalResult =
                        buildConditionalFieldUpdates(
                            "fertilizerApplicationsOperations",
                            existingOperation.operationItems,
                            fakeNewData.operations[0].operationItems
                        );
                   

                    const cleanedData =
                        conditionalResult.cleanedData;

                    conditionalSet =
                        conditionalResult.$set;

                    conditionalUnset =
                        conditionalResult.$unset;
                   userInputs.operationItems = {
                        ...cleanedData,
                        fieldVerification: existingOperation.operationItems.fieldVerification
                            ? JSON.parse(JSON.stringify(existingOperation.operationItems.fieldVerification))
                            : {}
                    };
                    if (result.verifiedFields.length > 0) userInputs._skippedFields = result.verifiedFields;
                    if (result.resubmittedFields.length > 0) {
                        userInputs._resubmittedFields = result.resubmittedFields;
                        if (!userInputs.operationItems.fieldVerification) userInputs.operationItems.fieldVerification = {};
                        for (const resub of result.resubmittedFields) {
                            userInputs.operationItems.fieldVerification[resub.fieldName] = {
                                status: FIELD_STATUS.PENDING, verifiedById: '', verifiedByName: '',
                                verifiedByRole: '', verifiedAt: null, comments: ''
                            };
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
                    { id, 'operations.objectId': objectId },
                    { $set: { 'operations.$': userInputs } },
                    { new: true, useFindAndModify: false }
                );
                if (data) {
                    if (userInputs._resubmittedFields?.length > 0) {
                        await markNotificationsAsRead({
                            resourceName: 'fertilizerApplications', resourceId: id,
                            fieldNames: userInputs._resubmittedFields.map(f => f.fieldName),operationId: objectId,
                            NotificationRepository: DataCollectorNotificationRepository,
                        });
                    }
                    let msg = 'Object Updated successfully';
                    if (userInputs._skippedFields?.length > 0) msg = `Object Updated successfully. Verified fields skipped: ${userInputs._skippedFields.join(', ')}`;
                    results = { status: true, msg, data };
                } else {
                    results = { status: false, msg: 'Failed to update' };
                }
            } else {
                let updateQuery = { $set: userInputs };
                let skippedFields = [], resubmittedFields = [];
                const exist = await Repository.findOne({ id });
                if (exist) {
                    const result = buildEditAuditLogs(exist, userInputs, user);
                    skippedFields = result.verifiedFields || [];
                    resubmittedFields = result.resubmittedFields || [];
                    if (result.auditLogs.length > 0) updateQuery.$push = { auditLogs: { $each: result.auditLogs } };
                    if (resubmittedFields.length > 0) {
                        updateQuery.$set = { ...updateQuery.$set, ...buildFieldVerificationStatusUpdate(resubmittedFields, FIELD_STATUS.PENDING) };
                    }
                }

                const data = await Repository.findOneAndUpdate({ id }, updateQuery, { new: true, useFindAndModify: false });
                if (data) {
                    if (resubmittedFields.length > 0) {
                        await markNotificationsAsRead({ resourceName: 'fertilizerApplications', resourceId: id, fieldNames: resubmittedFields, NotificationRepository: DataCollectorNotificationRepository });
                    }
                    let msg = 'Updated successfully';
                    if (skippedFields.length > 0) msg = `Updated successfully. Verified fields skipped: ${skippedFields.join(', ')}`;
                    results = { status: true, msg, data };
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
                            "fertilizerApplicationsOperations",
                            {},
                            operation.operationItems
                        );

                    cleanedData.fieldVerification =
                        buildInitialFieldVerification(
                            "fertilizerApplicationsOperations",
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
                if (operation.operationItems.dateOfApplication) {
                    const { status, msg } = await operationDate(
                        {
                            id: operation.objectId,
                            dateOfOperation: operation.operationItems.dateOfApplication,
                            seasonId: results.data.seasonId,
                        },
                        POP_RESOURCES_DATA.fertilizerApplications + ` (${operation.operationName})`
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
