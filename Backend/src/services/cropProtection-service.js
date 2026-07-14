
const Repository = require("../database/models/cropProtection");
const operationDate = require('../utils/functions/updateOperationDates');
const { POP_RESOURCES_DATA } = require('../config/index');
const { v4: uuidv4 } = require('uuid');
const { buildEditAuditLogs, buildFieldVerificationStatusUpdate, markNotificationsAsRead, buildConditionalFieldUpdates, buildInitialFieldVerification } = require('../utils');
const { FIELD_STATUS } = require('../config/verificationFields');
const DataCollectorNotificationRepository = require('../database/models/dataCollectorNotifications');


class Service {
    async Create(userInputs, id, newItem, objectId, user) {
        let results;

        if (id) {
            if (newItem) {
                const data = await Repository.findOne({ id });
                userInputs.objectId = uuidv4();
                data.operations.push(userInputs);
                data.save();
                results = { status: true, msg: 'New Item successfully', data };
            } else if (objectId) {
                userInputs.objectId = objectId;
                let existingDoc = await Repository.findOne({ id, 'operations.objectId': objectId });
                if (existingDoc) {
                    const fakeNewData = { operations: [{ objectId, operationName: userInputs.operationName, operationItems: userInputs.operationItems || {} }] };
                    const result = buildEditAuditLogs(existingDoc, fakeNewData, user);
                    userInputs.operationItems = fakeNewData.operations[0].operationItems;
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
                const data = await Repository.findOneAndUpdate(
                    { id, 'operations.objectId': objectId },
                    { $set: { 'operations.$': userInputs } },
                    { new: true, useFindAndModify: false }
                );
                if (data) {
                    if (userInputs._resubmittedFields?.length > 0) {
                        await markNotificationsAsRead({ resourceName: 'cropProtection', resourceId: id,operationId: objectId, fieldNames: userInputs._resubmittedFields.map(f => f.fieldName), NotificationRepository: DataCollectorNotificationRepository });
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
                    const {
                      cleanedData,
                      $set: conditionalSet,
                      $unset,
                    } = buildConditionalFieldUpdates(
                      "CropProtectionOperations",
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
                        await markNotificationsAsRead({ resourceName: 'cropProtection', resourceId: id, fieldNames: resubmittedFields, NotificationRepository: DataCollectorNotificationRepository });
                    }
                    let msg = 'Updated successfully';
                    if (skippedFields.length > 0) msg = `Updated successfully. Verified fields skipped: ${skippedFields.join(', ')}`;
                    results = { status: true, msg, data };
                } else {
                    results = { status: false, msg: 'Failed to update' };
                }
            }
        } else {
            // Create a new item

            // Ensure operations have unique `objectId` if provided
            if (userInputs.operations.length > 0) {
                userInputs.operations.map(operation => {
                    operation.objectId = uuidv4();
                });
            }

            // Create new item using `userInputs`
            const {
              cleanedData
            } = buildConditionalFieldUpdates(
              "CropProtectionOperations",
              {},
              userInputs
            );

            cleanedData.fieldVerification = buildInitialFieldVerification(
              "CropProtectionOperations",
              cleanedData
            );

            const data = await Repository.create(cleanedData);

            // Check if creation was successful
            if (data) {
                results = { status: true, msg: 'Added successfully', data };
            } else {
                results = { status: false, msg: 'Failed to add' };
            }
        }

        // Post-processing: Check and update operation dates
        if (results.status) {
            for (const operation of results.data.operations) {
                if (operation.operationItems.dateOfOperation) {
                    // Call operationDate function to handle operation date
                    const { status, msg } = await operationDate(
                        {
                            id: operation.objectId,
                            dateOfOperation: operation.operationItems.dateOfOperation,
                            seasonId: results.data.seasonId,
                        },
                        POP_RESOURCES_DATA.cropProtection + ` (${operation.operationName})`
                    );

                    // Handle failure case if operation date update fails
                    if (!status) {
                        return { status: true, msg: 'Failed to Note operation date. Please update the data with same values', errorMsg: msg, data: results.data };
                    }
                }
            }
            return results; // Return results if all operations are successful
        } else {
            return results; // Return failure results if initial operation failed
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
