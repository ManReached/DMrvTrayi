const {
  RESOURCES_DATA,
  POP_RESOURCES_DATA,
  OVERALL_STATUS,
  FIELD_STATUS,
} = require("../config/index");
const {
  buildVerificationUpdate,
  isValidFieldVerificationKey,
  validateOverallVerificationEligibility,
  manualUpdateVerifiationCheck,
} = require("../utils/index");
const NotificationService = require("./dataCollectorNotification-service");
const FarmerRepository = require("../database/models/farmerDetails");
const notification = require("../utils/functions/fcm");
const PlotRepository = require("../database/models/plotDetails");
const SeasonRepository = require("../database/models/seasonDetails");
const DataCollectorRepository = require("../database/models/dataCollector");
const { v4: uuid } = require("uuid");
class Service {
  async updateFieldVerification(req) {
    const { resource, fieldName, id, objectId, innerObjectId } = req.query;
    const { status, comments = "" } = req.body;

    
    try {
      if (innerObjectId && !objectId) {
        return {
          status: false,
          msg: "objectId is required when innerObjectId is provided",
        };
      }

      if (!isValidFieldVerificationKey(fieldName)) {
        return {
          status: false,
          msg: "Invalid field name",
        };
      }

      if (!Object.values(FIELD_STATUS).includes(status)) {
        return {
          status: false,
          msg: "Invalid status value",
        };
      }

      let Database;

      try {
        Database = require(`../database/models/${resource}`);
      } catch (error) {
        return {
          status: false,
          msg: "resource not found",
          error: error.message,
        };
      }

      const rootDocument = await Database.findOne({ id });

      if (!rootDocument) {
        return {
          status: false,
          msg: `${resource} not found`,
        };
      }

      if (rootDocument.status === OVERALL_STATUS.VERIFIED) {
        return {
          status: false,
          msg: "Cannot update field verification for a verified resource",
        };
      }

      let targetResourceForUpdate = rootDocument;

      if (objectId && innerObjectId) {
        const operation = rootDocument.operations.find(
          (op) => op.objectId === objectId,
        );

        if (!operation) {
          return {
            status: false,
            msg: `Object with id ${objectId} not found in resource operations`,
          };
        }

        const fertilizer = operation.operationItems?.fertilizer?.find(
          (f) => f.innerObjectId === innerObjectId,
        );

        if (!fertilizer) {
          return {
            status: false,
            msg: `Fertilizer with id ${innerObjectId} not found in operation`,
          };
        }
        targetResourceForUpdate = fertilizer;
      } else if (objectId) {
        const operation = rootDocument.operations.find(
          (op) => op.objectId === objectId,
        );

        if (!operation) {
          return {
            status: false,
            msg: `Object with id ${objectId} not found in resource operations`,
          };
        }
        targetResourceForUpdate = operation.operationItems || operation;
      }

      const verificationUpdate = buildVerificationUpdate(
        {
          resource: targetResourceForUpdate,
          fieldName,
          status,
          comments,
        },
        req.user,
      );

      let query = { id };
      let update = {};
      let options = { new: true };

      if (objectId && innerObjectId) {
        query["operations.objectId"] = objectId;

        update = {
          $set: {
            [`operations.$[op].operationItems.fertilizer.$[fert].fieldVerification.${fieldName}`]:
              verificationUpdate.verification,
          },
          $push: {
            "operations.$[op].operationItems.fertilizer.$[fert].auditLogs":
              verificationUpdate.auditLog,
          },
        };
        options.arrayFilters = [
          { "op.objectId": objectId },
          { "fert.innerObjectId": innerObjectId },
        ];
      } else if (objectId) {
        query["operations.objectId"] = objectId;

        update = {
          $set: {
            [`operations.$.operationItems.fieldVerification.${fieldName}`]:
              verificationUpdate.verification,
          },
          $push: {
            "operations.$.operationItems.auditLogs":
              verificationUpdate.auditLog,
          },
        };
      } else {
        update = {
          $set: {
            [verificationUpdate.setPath]: verificationUpdate.verification,
          },
          $push: {
            auditLogs: verificationUpdate.auditLog,
          },
        };
      }

      const updatedDocument = await Database.findOneAndUpdate(
        query,
        update,
        options,
      );
      if (status === FIELD_STATUS.VERIFIED) {
        const validation =
          validateOverallVerificationEligibility(updatedDocument);

        const overallStatus = validation.status
          ? OVERALL_STATUS.VERIFIED
          : OVERALL_STATUS.PENDING;

        if (updatedDocument.status !== overallStatus) {
          await Database.updateOne(
            { id },
            {
              $set: {
                status: overallStatus,
              },
            },
          );
        }
      }
      if (status === FIELD_STATUS.UNVERIFIED) {
        try {
          let farmerId;
          let farmerName = "";
          let farmerCode = "";
          let dcId = "";
          let projectId = "";
          let plotId = "";
          let seasonId = "";
          if (resource === "farmerDetails") {
            farmerCode = rootDocument.farmerCode || "";
            farmerId = rootDocument.id;
            farmerName = rootDocument.farmerName || "";
            dcId = rootDocument.dcId || "";
            projectId = rootDocument.projectId || "";
          } else {
            farmerId = rootDocument.farmerId;

            const farmer = await FarmerRepository.findOne({
              id: farmerId,
            });

            if (farmer) {
              farmerName = farmer.farmerName || "";
              farmerCode = farmer.farmerCode || "";
              projectId = farmer.projectId || "";
              dcId = farmer.dcId || "";
            }
          }
          const plot = await PlotRepository.findOne({ id: rootDocument.plotId });
          if (plot) {
            plotId = plot?.id || "";
          }
          const season = await SeasonRepository.findOne({
            id: rootDocument.seasonId,
          });
          if (season) {
            seasonId = season?.id || "";
          }
          if (dcId) {
            let fieldValue;

            if (objectId && innerObjectId) {
              const operation = updatedDocument.operations.find(
                (op) => op.objectId === objectId,
              );
              const fertilizer = operation?.operationItems?.fertilizer?.find(
                (f) => f.innerObjectId === innerObjectId,
              );
              fieldValue = fertilizer?.[fieldName];
            } else if (objectId) {
              const operation = updatedDocument.operations.find(
                (op) => op.objectId === objectId,
              );

              fieldValue = operation?.operationItems?.[fieldName];
            } else {
              fieldValue = updatedDocument[fieldName];
            }

            const notificationService = new NotificationService();

            await notificationService.Create({
              dataCollectorId: dcId,
              farmerId,
              farmerCode,
              projectId,
              farmerName: farmerName || "Unknown",
              plotId,
              seasonId,
              fieldName,
              fieldValue: fieldValue?.toString?.() ?? "",
              operationId: objectId || null,
              innerObjectId: innerObjectId || null,
              fieldStatus: FIELD_STATUS.UNVERIFIED,
              resourceId: id,
              resourceName: resource,
            });

            const dataCollector = await DataCollectorRepository.findOne({
              id: dcId,
            });
            if (dataCollector?.deviceToken) {
              await notification({
                to: dataCollector.deviceToken,
                notification: {
                  title: "Field Verification Required",
                  body: `${fieldName} for Farmer ${farmerCode} has been marked as Unverified. Please review and update the details.`,
                },
                data: {
                  farmerId,
                  plotId,
                  seasonId,
                  resourceId: id,
                  resourceName: resource,
                  fieldName,
                  status: FIELD_STATUS.UNVERIFIED,
                },
              });
            }
          }
        } catch (error) {
          console.error(
            "Error creating notification for unverified field:",
            error,
          );
        }
      }
      console.log("notification created successfully for unverified field");
      return {
        status: true,
        msg: "Field verification updated successfully",
        data: updatedDocument,
      };
    } catch (error) {
      console.error(error);

      return {
        status: false,
        msg: "Failed to update field verification",
        error: error.message,
      };
    }
  }

  async bulkFieldUpdate(req) {
    try {
      const { resource, id } = req.query;
      const { user } = req;

      let Database;
      try {
        Database = require(`../database/models/${resource}`);
      } catch (error) {
        return {
          status: false,
          msg: "Resource not found",
          error: error.message,
        };
      }

      const document = await Database.findOne({ id });

      if (!document) {
        return {
          status: false,
          msg: `${resource} not found`,
        };
      }

      const now = new Date();

      const verifyResource = (resource) => {
        if (!resource?.fieldVerification) return;

        resource.auditLogs ??= [];

        for (const [field] of resource.fieldVerification.entries()) {
          const verification = resource.fieldVerification.get(field);

          if (verification.status !== FIELD_STATUS.PENDING) continue;

          verification.status = FIELD_STATUS.VERIFIED;
          verification.verifiedById = user.id;
          verification.verifiedByName = user.name;
          verification.verifiedByRole = user.role;
          verification.verifiedAt = now;
          verification.comments = "";

          resource.auditLogs.push({
            id: uuid(),
            fieldName: field,
            action: "STATUS_CHANGED",
            previousStatus: FIELD_STATUS.PENDING,
            newStatus: FIELD_STATUS.VERIFIED,
            updatedById: user.id,
            updatedByName: user.name,
            updatedByRole: user.role,
            comments: "",
            updatedAt: now,
          });
        }
        resource.markModified("fieldVerification");

        if ("status" in resource) {
          resource.status = OVERALL_STATUS.VERIFIED;
        }
      };

      // Root document
      verifyResource(document);

      // Operations
      if (Array.isArray(document.operations)) {
        for (const operation of document.operations) {
          verifyResource(operation.operationItems || operation);

          // Fertilizers
          if (Array.isArray(operation.operationItems?.fertilizer)) {
            operation.operationItems.fertilizer.forEach(verifyResource);
          }
        }
      }

      document.markModified("operations");
      document.markModified("fieldVerification");

      const validation = validateOverallVerificationEligibility(document);

      document.status = validation.status
        ? OVERALL_STATUS.VERIFIED
        : OVERALL_STATUS.PENDING;
      await document.save();

      return {
        status: true,
        msg: "All pending fields verified successfully",
        data: document,
      };
    } catch (error) {
      console.error(error);

      return {
        status: false,
        msg: "Failed to verify pending fields",
        error: error.message,
      };
    }
  }
  async updateResourceVerificationStatus(req) {
    const { resource, id } = req.query;
    const { status, comments = "" } = req.body;

    if (!Object.values(OVERALL_STATUS).includes(status)) {
      return {
        status: false,
        msg: "Invalid status value",
      };
    }
    try {
      let Database;
      try {
        Database = require(`../database/models/${resource}`);
      } catch (error) {
        return {
          status: false,
          msg: "resource not found",
        };
      }
      const document = await Database.findOne({ id });
      if (!document) {
        return {
          status: false,
          msg: `${resource} not found`,
        };
      }
      if (status === OVERALL_STATUS.VERIFIED) {
        const validation = manualUpdateVerifiationCheck(document);
        if (!validation.status) {
          return validation;
        }
      }
      const verificationUpdate = buildVerificationUpdate(
        {
          resource: document,
          fieldName: "status",
          status,
          comments,
        },
        req.user,
      );
      const updatedDocument = await Database.findOneAndUpdate(
        { id },
        {
          $set: {
            status: status,
          },
          $push: {
            auditLogs: verificationUpdate.auditLog,
          },
        },
        {
          new: true,
        },
      );
      return {
        status: true,
        msg: `${resource} verification updated successfully`,
        data: updatedDocument,
      };
    } catch (error) {
      console.error(error);
      return {
        status: false,
        msg: "Failed to update resource verification status",
        error: error.message,
      };
    }
  }

  async getVerificationStatus(req) {
    const { resource, id } = req.query;
    try {
      let Database;
      try {
        Database = require(`../database/models/${resource}`);
      } catch (error) {
        return {
          status: false,
          msg: "resource not found",
        };
      }
      const document = await Database.findOne({ id }).lean();
      if (!document) {
        return {
          status: false,
          msg: `${resource} not found`,
        };
      }
      const fieldVerification = document.fieldVerification || {};
      const verificationEntries =
        fieldVerification instanceof Map
          ? Array.from(fieldVerification.entries())
          : Object.entries(fieldVerification);
      const fields = verificationEntries.map(([fieldName, verification]) => {
        const value = document[fieldName];
        const audits = (document.auditLogs || [])
          .filter((log) => log.fieldName === fieldName)
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

        return {
          fieldName,
          value,
          verification,
          audits,
        };
      });
      const overallAudits = (document.auditLogs || [])
        .filter((log) => log.fieldName === "status")
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      return {
        status: true,
        msg: "Verification status fetched successfully",
        data: {
          resource,
          id,
          overallStatus: document.status,
          overallAudits,
          fields,
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: false,
        msg: "Failed to fetch verification status",
        error: error.message,
      };
    }
  }

  async overallresourceStatistics(req) {
    const { resource } = req.query;
    let Database;
    try {
      Database = require(`../database/models/${resource}`);
    } catch (error) {
      return {
        status: false,
        msg: "resource not found",
      };
    }
    const query = req.query || {};
    const totalCount = await Database.countDocuments(query);
    const verifiedCount = await Database.countDocuments({
      ...query,
      status: OVERALL_STATUS.VERIFIED,
    });
    const unverifiedCount = await Database.countDocuments({
      ...query,
      status: OVERALL_STATUS.UNVERIFIED,
    });
    return {
      status: true,
      msg: "Resource statistics fetched successfully",
      data: {
        resource,
        totalCount,
        verifiedCount,
        unverifiedCount,
      },
    };
  }
  catch(error) {
    console.error(error);
    return {
      status: false,
      msg: "Failed to fetch resource statistics",
      error: error.message,
    };
  }

  async farmerResourceStatistics(req) {
    try {
      const query = req.query || {};
      const totalCount = await FarmerRepository.countDocuments(query);
      const verifiedCount = await FarmerRepository.countDocuments({
        ...query,
        status: OVERALL_STATUS.VERIFIED,
      });
      const unverifiedCount = await FarmerRepository.countDocuments({
        ...query,
        status: OVERALL_STATUS.UNVERIFIED,
      });
      return {
        status: true,
        msg: "Farmer resource statistics fetched successfully",
        data: {
          totalCount,
          verifiedCount,
          unverifiedCount,
        },
      };
    } catch (error) {
      console.error(error);
      return {
        status: false,
        msg: "Failed to fetch farmer resource statistics",
        error: error.message,
      };
    }
  }
}

module.exports = Service;
