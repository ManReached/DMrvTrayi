
const Repository = require("../database/models/irrigationFieldObservation");
const operationDate = require('../utils/functions/updateOperationDates');
const { POP_RESOURCES_DATA } = require('../config/index');
const { v4: uuidv4 } = require('uuid');
const { buildEditAuditLogs, buildFieldVerificationStatusUpdate, markNotificationsAsRead, buildInitialFieldVerification, syncFieldVerification } = require('../utils');
const { calculateVerificationSummaries } = require('../utils/verificationSummary');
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
                            await markNotificationsAsRead({ resourceName: 'irrigationFieldObservation', resourceId: id,operationId: objectId, fieldNames: userInputs._resubmittedFields.map(f => f.fieldName), NotificationRepository: DataCollectorNotificationRepository });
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
                        const mergedPlot = {
                            ...exist.toObject(),
                            ...userInputs,
                        };

                        userInputs.fieldVerification =
                            syncFieldVerification(
                                "IrrigationFieldObservation",
                                exist.fieldVerification,
                                mergedPlot,
                                resubmittedFields
                            );
                        if (result.auditLogs.length > 0) updateQuery.$push = { auditLogs: { $each: result.auditLogs } };
                    }
                    const data = await Repository.findOneAndUpdate({ id }, updateQuery, { new: true, useFindAndModify: false });
                    if (data) {
                        if (resubmittedFields.length > 0) {
                            await markNotificationsAsRead({ resourceName: 'irrigationFieldObservation', resourceId: id, fieldNames: resubmittedFields, NotificationRepository: DataCollectorNotificationRepository });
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
                    userInputs.operations.map(operation => {
                        operation.objectId = uuidv4();
                    })
                }
                userInputs.fieldVerification =
                    buildInitialFieldVerification(
                        "IrrigationFieldObservation",
                        userInputs
                    );
                const data = await Repository.create(userInputs);
                if (data) {
                    results = { status: true, msg: 'Added successfully', data };
                } else {
                    results = { status: false, msg: 'Failed to add' };
                }
            }
            if (results.status) {
                for (const operation of results.data.operations) {
                const dates = [
                    operation?.operationItems?.wetDate,
                    operation?.operationItems?.dryDate
                ].filter(Boolean);
                for (const dateOfOperation of dates) {
                    const { status, msg } = await operationDate(
                        {
                            id: operation.objectId,
                            dateOfOperation,
                            seasonId: results.data.seasonId,
                        },
                        POP_RESOURCES_DATA.irrigationFieldObservation + ` (${operation.operationName})`
                    );

                    if (!status) {
                        return {
                            status: true,
                            msg: "Failed to Note operation date. please update the data with same values",
                            errorMsg: msg,
                            data: results.data,
                        };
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
            let res = data.map(doc => doc.toJSON());
            await calculateVerificationSummaries(res);
            return { status: true, msg: 'Fetched successfully', data: res, count };
        } else {
            return { status: false, msg: 'Failed to fetch' };
        }
    }
}

module.exports = Service;
