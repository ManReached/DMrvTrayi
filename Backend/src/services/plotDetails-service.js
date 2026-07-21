const Repository = require("../database/models/plotDetails");
const SeasonRepository = require("../database/models/seasonDetails");
const DataCollectorNotificationRepository = require("../database/models/dataCollectorNotifications");
const DateRepository = require("../database/models/operationDates");
const SoilRepository = require("../database/models/soilInformation");
const { RESOURCES_DATA, POP_RESOURCES_DATA } = require("../config/index");
const { buildEditAuditLogs,calculatePlotArea,calculateTotalSurveyArea,markNotificationsAsRead,buildFieldVerificationStatusUpdate,buildConditionalFieldUpdates,buildInitialFieldVerification} = require("../utils");

class Service {
  async Create(userInputs, id, user) {
  try {
    if (id) {
      const exist = await Repository.findOne({ id });

      let resubmittedFields = [];
      let skippedFields = [];

      if (exist) {
        const {
          resubmittedFields,
          auditLogs,
          verifiedFields,
        } = buildEditAuditLogs(exist, userInputs, user);

        skippedFields = verifiedFields || [];

        // Prevent updating verified fields
        skippedFields.forEach((field) => {
          delete userInputs[field];
        });

        if (userInputs.plotBoundries) {
          const areaData = calculatePlotArea(
            userInputs.plotBoundries
          );

          userInputs.calculatedAreaUnderProjectInAcres =
            areaData.acres;
        }
        if (Array.isArray(userInputs.surveyDetails)) {
          userInputs.totalLandUnderSurveyInAcres =
            calculateTotalSurveyArea(userInputs.surveyDetails);
        }

        const {
          cleanedData,
          $set: conditionalSet,
          $unset,
        } = buildConditionalFieldUpdates(
          "PlotDetails",
          exist,
          userInputs
        );

        let updateQuery = {
          $set: {
            ...cleanedData,
            ...conditionalSet,
          },
        };

        if (Object.keys($unset).length > 0) {
          updateQuery.$unset = $unset;
        }

        if (auditLogs?.length > 0) {
          updateQuery.$push = {
            auditLogs: {
              $each: auditLogs,
            },
          };
        }

        if (resubmittedFields.length > 0) {
          const fieldVerificationUpdates =
            buildFieldVerificationStatusUpdate(
              resubmittedFields,
              FIELD_STATUS.PENDING
            );

          updateQuery.$set = {
            ...updateQuery.$set,
            ...fieldVerificationUpdates,
          };
        }

        const data = await Repository.findOneAndUpdate(
          { id },
          updateQuery,
          {
            new: true,
            useFindAndModify: false,
          }
        );

        if (
          data &&
          resubmittedFields.length > 0
        ) {
          await markNotificationsAsRead({
            resourceName: "plotDetails",
            resourceId: id,
            fieldNames: resubmittedFields,
            NotificationRepository:
              DataCollectorNotificationRepository,
          });
        }

        if (data) {
          let msg = "Updated successfully";

          if (skippedFields.length > 0) {
            msg =
              `Updated successfully. The following fields could not be edited because they are verified: ` +
              skippedFields.join(", ");
          }

          return {
            status: true,
            msg,
            data,
          };
        }

        return {
          status: false,
          msg: "Failed to update",
        };
      }

      return {
        status: false,
        msg: "Plot not found",
      };
    }

    const exist = await Repository.findOne({
      latitude: userInputs.latitude,
      longitude: userInputs.longitude,
    });

    if (exist) {
      return {
        status: false,
        msg: "Plot already exists at this location",
      };
    }

    const plots = await Repository.countDocuments({
      farmerId: userInputs.farmerId,
    });

    if (userInputs.plotBoundries) {
      const areaData = calculatePlotArea(
        userInputs.plotBoundries
      );

      userInputs.calculatedAreaUnderProjectInAcres =
        areaData.acres;
    }
    if (Array.isArray(userInputs.surveyDetails)) {
        userInputs.totalLandUnderSurveyInAcres =
          calculateTotalSurveyArea(userInputs.surveyDetails);
      }
    userInputs.plotCode = `plot-${plots + 1}(${userInputs.totalAreaUnderProjectInAcres})`;

    const {
      cleanedData
    } = buildConditionalFieldUpdates(
      "PlotDetails",
      {},
      userInputs
    );

    cleanedData.fieldVerification = buildInitialFieldVerification(
      "PlotDetails",
      cleanedData
    );

    const data = await Repository.create(cleanedData);

    if (data) {
      return {
        status: true,
        msg: "Added successfully",
        data,
      };
    }

    return {
      status: false,
      msg: "Failed to add",
    };
  } catch (error) {
    return {
      status: false,
      msg: "An error occurred",
      error: error.message,
    };
  }
}

  async HardDelete(id) {
    // Find and delete main data entry with matching `id`
    const data = await Repository.findOneAndDelete({ id });

    // Check if main data deletion was successful
    if (data) {
      // If main data deletion was successful, proceed with related deletions

      // Delete associated soil data based on `plotId`
      await SoilRepository.findOneAndDelete({ plotId: id });

      // Find all seasons related to the `plotId`
      const seasons = await SeasonRepository.find({ plotId: id });

      // Check if there are seasons found
      if (seasons && seasons.length) {
        // Loop through each season found
        for (const season of seasons) {
          // Delete the season entry
          const deletedSeason = await SeasonRepository.findOneAndDelete({
            id: season.id,
          });

          // Check if season deletion was successful
          if (deletedSeason) {
            // If season deletion was successful, delete associated data in other repositories

            // Loop through keys in POP_RESOURCES_DATA (assumed to be constants for different resources)
            for (const key of Object.keys(POP_RESOURCES_DATA)) {
              let Database;
              try {
                // Load the appropriate database model dynamically
                Database = require(`../database/models/${key}`);
              } catch (error) {
                // Handle error if model loading fails
                return {
                  status: false,
                  msg: `Error loading ${key} resource`,
                  error,
                };
              }

              // Delete entries related to the current season in the loaded database model
              await Database.findOneAndDelete({ seasonId: season.id });
            }

            // Also delete dates related to the current season
            await DateRepository.findOneAndDelete({ seasonId: season.id });
          }
        }
      }

      // Return success message after all deletions
      return { status: true, msg: "Deleted successfully", data };
    } else {
      // Return failure message if main data deletion fails
      return { status: false, msg: "Failed to delete" };
    }
  }

  async Get(query) {
    const { size = 20, page = 1,farmerId,createdAfter,createdBefore } = query;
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
    const data = await Repository.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);
    if (data) {
      return { status: true, msg: "Fetched successfully", data, count };
    } else {
      return { status: false, msg: "Failed to fetch" };
    }
  }

  async UpdateAll(req) {
    // Destructure `user` object from request
    const { _id, fullName } = req.user;

    // Destructure `offlineData` from request body
    const { offlineData } = req.body;

    // Check if `offlineData` array has any elements
    if (!!offlineData.length) {
      let allSkippedFields = new Set();
      // Loop through each `inputs` object in `offlineData`
      for (const inputs of offlineData) {
        // Check if `inputs` has an `id` property
        const exist = inputs.id
          ? await Repository.findOne({ id: inputs.id })
          : null;

        // If `inputs` with matching `id` exists, update it
        if (exist) {
          // Update `updatedByName` and `updatedById` with current user details
          inputs.updatedByName = fullName;
          inputs.updatedById = _id;

          const { cleanedData, $set: conditionalSet, $unset } = buildConditionalFieldUpdates(
            "PlotDetails",
            exist,
            inputs
          );

          let updateQuery = { 
            $set: {
              ...cleanedData,
              ...conditionalSet,
            } 
          };

          if (Object.keys($unset).length > 0) {
            updateQuery.$unset = $unset;
          }

          const { auditLogs, verifiedFields } = buildEditAuditLogs(exist, inputs, req.user);
          if (verifiedFields && verifiedFields.length > 0) {
             verifiedFields.forEach(f => allSkippedFields.add(f));
          }
          if (auditLogs.length > 0) {
             updateQuery.$push = { auditLogs: { $each: auditLogs } };
          }

          // Find and update the existing data with `inputs`
          const data = await Repository.findOneAndUpdate(
            { id: exist.id },
            updateQuery,
            { new: true, useFindAndModify: false }
          );

          // Check if update was successful
          if (!data) {
            return { status: false, msg: "Failed to update" };
          }
        } else {
          // If `inputs` does not have an `id`, it's a new entry

          // Count existing plots for the farmer to generate `plotCode`
          const plots = await Repository.find({
            farmerId: inputs.farmerId,
          }).countDocuments();

          // Update `addedByName`, `addedById`, and generate `plotCode`
          inputs.addedByName = fullName;
          inputs.addedById = _id;
          inputs.plotCode = `plot-${plots + 1}(${
            inputs.totalAreaUnderProjectInAcres
          })`;

          const { cleanedData } = buildConditionalFieldUpdates(
            "PlotDetails",
            {},
            inputs
          );

          cleanedData.fieldVerification = buildInitialFieldVerification(
            "PlotDetails",
            cleanedData
          );

          // Create a new entry in the repository with `cleanedData`
          const data = await Repository.create(cleanedData);

          // Check if creation was successful
          if (!data) {
            return { status: false, msg: "Failed to add" };
          }
        }
      }
      // Return success message after syncing all data
      let msg = "Data Synced";
      if (allSkippedFields.size > 0) {
        msg = `Data Synced. Some fields could not be edited because they are verified: ${Array.from(allSkippedFields).join(", ")}`;
      }
      return { status: true, msg };
    } else {
      // Return error message if `offlineData` is empty
      return { status: false, msg: "Got empty data" };
    }
  }
}

module.exports = Service;
