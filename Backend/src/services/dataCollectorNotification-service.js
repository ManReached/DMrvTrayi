const Repository = require("../database/models/dataCollectorNotifications");
const FarmerRepository = require("../database/models/farmerDetails");
const { v4: uuidv4 } = require("uuid");
const {FIELD_STATUS} = require('../config/index')

class Service {
  async Create(userInputs) {
    try {
      userInputs.id = uuidv4();
      const data = await Repository.create(userInputs);
      if (data) {
        return { status: true, msg: "Notification added successfully", data };
      } else {
        return { status: false, msg: "Failed to add notification" };
      }
    } catch (error) {
      return {
        status: false,
        msg: "Error creating notification",
        error: error.message,
      };
    }
  }

  async Get(req) {
    try {
      const { dataCollectorId, isRead = false, id, projectId } = req.query;
      const { stateId, districtId, blockId, villageId } = req.body;

      if (id) {
        const data = await Repository.findOne({ id })
          .select("-_id -__v")
          .lean();
        return data
          ? { status: true, msg: "Fetched successfully", data }
          : { status: false, msg: "Failed to fetch" };
      }

      const farmerFilter = {};
      if (stateId) farmerFilter.stateId = stateId;
      if (districtId) farmerFilter.districtId = districtId;
      if (blockId) farmerFilter.blockId = blockId;
      let villageArray = [];
      if (villageId) {
        villageArray = Array.isArray(villageId)
          ? villageId
          : villageId.split(",");
      }
      if (villageArray?.length) {
        farmerFilter.villageId = { $in: villageArray };
      }

      const farmerIds = await FarmerRepository.distinct("id", farmerFilter);

      let filter = {};
      if (dataCollectorId) filter.dataCollectorId = dataCollectorId;
      if (isRead !== undefined) filter.isRead = isRead;
      if (projectId) filter.projectId = projectId;
      if (farmerIds.length > 0) {
        filter.farmerId = { $in: farmerIds };
      } else {
        return {
          status: true,
          msg: "Fetched successfully",
          data: [],
        };
      }

      const notifications = await Repository.find(filter)
        .populate({
            path: "plot",
            select: "plotCode -_id"
        })
        .populate({
            path: "season",
            select: "seasonName cultivationYear seasonType -_id"
        })
        .select("-_id -__v")
        .sort({ createdAt: -1 })
        .lean();
      const countFilter = {
        farmerId: { $in: farmerIds },
        isRead: false,
      };

      if (projectId) countFilter.projectId = projectId;
      const groupedData = {};
      for (const notif of notifications) {
        const farmerKey = notif.farmerId || notif.farmerName;
        if (!groupedData[farmerKey]) {
          groupedData[farmerKey] = {
            dataCollectorId: notif.dataCollectorId,
            farmerId: notif.farmerId,
            farmerCode: notif.farmerCode || "",
            farmerName: notif.farmerName,
            noOfUnverifiedFields: 0,
            noOfMissingFields: 0,
            oldestDate: null,
            unverifiedFields: [],
            
          };
        }

        const { dataCollectorId, farmerId, farmerName,farmerCode, ...fieldData } = notif;

        groupedData[farmerKey].unverifiedFields.push(fieldData);
        groupedData[farmerKey].noOfUnverifiedFields += 1;
        if (
          notif.fieldStatus === FIELD_STATUS.UNVERIFIED &&
          (notif.fieldValue === "" ||
            notif.fieldValue === null ||
            notif.fieldValue === undefined)
        ) {
          groupedData[farmerKey].noOfMissingFields++;
        }

        if (fieldData.createdAt) {
          const currentPendingSince = groupedData[farmerKey].oldestDate;
          if (!currentPendingSince || new Date(fieldData.createdAt) < new Date(currentPendingSince)) {
            groupedData[farmerKey].oldestDate = fieldData.createdAt;
          }
        }
      }

      const farmers = Object.values(groupedData);

      return { status: true, msg: "Fetched successfully", data:{
        farmers,
        totalTasks: notifications.length
      } };
    } catch (error) {
      return {
        status: false,
        msg: "Error fetching notifications",
        error: error.message,
      };
    }
  }

  async Update(id, updateData) {
    try {
      const data = await Repository.findOneAndUpdate(
        { id },
        { $set: updateData },
        { new: true, useFindAndModify: false },
      );
      if (data) {
        return { status: true, msg: "Updated successfully", data };
      } else {
        return { status: false, msg: "Failed to update" };
      }
    } catch (error) {
      return {
        status: false,
        msg: "Error updating notification",
        error: error.message,
      };
    }
  }

  async MarkAsRead(id) {
    return await this.Update(id, { isRead: true });
  }

  async HardDelete(id) {
    try {
      const data = await Repository.findOneAndDelete({ id });
      if (data) {
        return { status: true, msg: "Deleted successfully", data };
      } else {
        return { status: false, msg: "Failed to delete" };
      }
    } catch (error) {
      return {
        status: false,
        msg: "Error deleting notification",
        error: error.message,
      };
    }
  }
}

module.exports = Service;
