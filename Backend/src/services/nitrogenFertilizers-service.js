
const Repository = require("../database/models/nitrogenFertilizers");
const operationDate = require('../utils/functions/updateOperationDates');
const { POP_RESOURCES_DATA } = require('../config/index')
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
                data.operations.push(userInputs)
                data.save();
                results = { status: true, msg: 'New Item successfully', data };
            } else if (objectId) {
                userInputs.objectId = objectId;
                let existingDoc = await Repository.findOne({ id, 'operations.objectId': objectId });
                if (existingDoc) {
                    const fakeNewData = { operations: [{ objectId: objectId, operationName: userInputs.operationName, operationItems: userInputs.operationItems || {} }] };
                    const result = buildEditAuditLogs(existingDoc, fakeNewData, user);
                    const updatedItems = fakeNewData.operations[0].operationItems;
                    userInputs.operationItems = updatedItems;

                    if (result.verifiedFields.length > 0) {
                        userInputs._skippedFields = result.verifiedFields;
                    }

                    if (result.resubmittedFields.length > 0) {
                        userInputs._resubmittedFields = result.resubmittedFields;
                        if (!userInputs.operationItems.fieldVerification) {
                            userInputs.operationItems.fieldVerification = {};
                        }
                        for (const resub of result.resubmittedFields) {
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
                    { id: id, 'operations.objectId': objectId },
                    { $set: { 'operations.$': userInputs } },
                    { new: true, useFindAndModify: false } // Set useFindAndModify to false to use native findOneAndUpdate
                );
                if (data) {
                    if (userInputs._resubmittedFields?.length > 0) {
                         await markNotificationsAsRead({
                             resourceName: 'nitrogenFertilizers',
                             resourceId: id,
                             operationId: objectId,
                             fieldNames: userInputs._resubmittedFields.map(f => f.fieldName),
                             NotificationRepository: DataCollectorNotificationRepository,
                         });
                    }
                    let msg = 'Object Updated successfully';
                    if (userInputs._skippedFields?.length > 0) {
                         msg = `Object Updated successfully. The following fields could not be edited because they are verified: ${userInputs._skippedFields.join(", ")}`;
                    }
                    results = { status: true, msg, data };
                } else {
                    results = { status: false, msg: 'Failed to update' };
                }
            } else {
                let updateQuery = { $set: userInputs };
                let exist = await Repository.findOne({ id });
                let skippedFields = [];
                let resubmittedFields = [];
                if (exist) {
                     const {
                       cleanedData,
                       $set: conditionalSet,
                       $unset,
                     } = buildConditionalFieldUpdates(
                       "nitrogenFertilizers",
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
                     if (result.auditLogs.length > 0) {
                         updateQuery.$push = { auditLogs: { $each: result.auditLogs } };
                     }
                     if (result.verifiedFields.length > 0) {
                         skippedFields = result.verifiedFields;
                     }
                     if (result.resubmittedFields.length > 0) {
                         resubmittedFields = result.resubmittedFields;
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
                const data = await Repository.findOneAndUpdate({ id }, updateQuery,
                    { new: true, useFindAndModify: false });
                if (data) {
                     if (resubmittedFields.length > 0) {
                         await markNotificationsAsRead({
                             resourceName: 'nitrogenFertilizers',
                             resourceId: id,
                             fieldNames: resubmittedFields,
                             NotificationRepository: DataCollectorNotificationRepository,
                         });
                     }
                     let msg = 'Updated successfully';
                     if (skippedFields.length > 0) {
                         msg = `Updated successfully. The following fields could not be edited because they are verified: ${skippedFields.join(", ")}`;
                     }
                     results = { status: true, msg, data };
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
            const {
              cleanedData
            } = buildConditionalFieldUpdates(
              "nitrogenFertilizers",
              {},
              userInputs
            );

            cleanedData.fieldVerification = buildInitialFieldVerification(
              "nitrogenFertilizers",
              cleanedData
            );

            const data = await Repository.create(cleanedData);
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
                        POP_RESOURCES_DATA.nitrogenFertilizers + ` (${operation.operationName})`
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

        const { size = 20, page = 1 ,createdBefore,createdAfter} = query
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
