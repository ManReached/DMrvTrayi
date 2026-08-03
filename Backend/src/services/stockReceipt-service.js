const Repository = require("../database/models/stockReceipt");

class Service {
  async Create(userInputs, id,session = null) {
    const options = session ? { session } : {};
    if (id) {
      const data = await Repository.findOneAndUpdate(
        { id },
        { $set: userInputs },
        {
          new: true,
          useFindAndModify: false,
          session
        }
      );

      if (data) {
        return {
          status: true,
          msg: "Updated successfully",
          data,
        };
      }

      return {
        status: false,
        msg: "Failed to update",
      };
    }

    const data = await Repository.create([userInputs],options);

    if (data) {
      return {
        status: true,
        msg: "Added successfully",
        data:data[0],
      };
    }

    return {
      status: false,
      msg: "Failed to add",
    };
  }

  async HardDelete(id) {
    const data = await Repository.findOneAndDelete({ id });

    if (data) {
      return {
        status: true,
        msg: "Deleted successfully",
        data,
      };
    }

    return {
      status: false,
      msg: "Failed to delete",
    };
  }

  async Get(query) {
    const { size = 20, page = 1, search } = query;

    const limit = parseInt(size);
    const skip = (page - 1) * limit;

    if (size) delete query.size;
    if (page) delete query.page;

    if (search) {
      query.$or = [
        {
          supplierName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          invoiceNumber: {
            $regex: search,
            $options: "i",
          },
        },
      ];

      delete query.search;
    }

    const total = await Repository.countDocuments(query);

    const data = await Repository.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    return {
      status: true,
      msg: "Fetched successfully",
      data,
      total,
    };
  }
}

module.exports = Service;