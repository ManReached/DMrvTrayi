const Repository = require("../database/models/customer");
const FarmerRepository = require("../database/models/farmerDetails");
const generateCustomerCode = require("../utils/functions/generateCustomerCode");
const {
  removeDuplicateObjects,
} = require("../utils");

class Service {
  async Create(userInputs, id, session = null) {
    const options = session ? { session } : {};
    if (id) {
      const data = await Repository.findOneAndUpdate(
        { id },
        { $set: userInputs },
        { new: true, useFindAndModify: false, session },
      );
      if (data) {
        return { status: true, msg: "Updated successfully", data };
      } else {
        return { status: false, msg: "Failed to Update" };
      }
    } else {
      const exist = await Repository.findOne({
        farmerId:userInputs.farmerId
      })

      if (exist) {
        return {
          status: false,
          msg:"Customer details already exists for this Farmer",
        };
      }
      let customerCode = await generateCustomerCode(
              userInputs.stateName,
              userInputs.districtName,
              userInputs.blockName,
            );
      userInputs.customerCode = customerCode
      const data = await Repository.create(userInputs, options);
      if (data) {
        return { status: true, msg: "Added successfully", data };
      } else {
        return { status: false, msg: "Failed to add" };
      }
    }
  }

  async HardDelete(id) {

    const data = await Repository.findOneAndDelete({ id });
    if (data) {
      return { status: true, msg: "Deleted successfully", data };
    } else {
      return { status: false, msg: "Failed to delete" };
    }
  }

  async Get(query) {
    const { size = 20, page = 1, search } = query;
    const limit = parseInt(size);
    const skip = (page - 1) * size;
    if (size) delete query.size;
    if (page) delete query.page;
    if (search) {
      query["$or"] = [
        {
          name: {
            $regex: search,
            $options: "i",
          },
        },
        {
          customerCode: {
            $regex: search,
            $options: "i",
          },
        },
        {
          mobile: {
            $regex: search,
            $options: "i",
          },
        },
      ];
      delete query.search;
    }
    const count = await Repository.find(query).countDocuments();
    const data = await Repository.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);
    if (data) {
      const res = search ? removeDuplicateObjects(data, "id") : data;
      const total = search ? res.length : count;
      return { status: true, msg: "Featched successfully", data: res, total };
    } else {
      return { status: false, msg: "Failed to fetch" };
    }
  }
}

module.exports = Service;
