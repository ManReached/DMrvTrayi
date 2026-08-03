const Repository = require("../database/models/salesOrder");
const PaymentRepository = require("../database/models/payment");
const { removeDuplicateObjects } = require("../utils");

class Service {
  async Create(userInputs, id, session = null) {
    const options = session ? { session } : {};
    if (id) {
      const data = await Repository.findOneAndUpdate(
        { id },
        { $set: userInputs },
        { new: true, useFindAndModify: false, session }
      );
      if (data) {
        return { status: true, msg: "Updated successfully", data };
      } else {
        return { status: false, msg: "Failed to Update" };
      }
    } else {
      const data = await Repository.create([userInputs], options);
      if (data) {
        return { status: true, msg: "Added successfully", data: data[0] };
      } else {
        return { status: false, msg: "Failed to add" };
      }
    }
  }

  async UpdatePaymentRef(id, paymentId, paymentStatus, paymentMode) {
    const updateData = { lastUpdated: new Date() };
    if (paymentId) updateData.paymentId = paymentId;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (paymentMode) updateData.paymentMode = paymentMode;

    const data = await Repository.findOneAndUpdate(
      { id },
      { $set: updateData },
      { new: true, useFindAndModify: false, session }
    );
    if (data) {
      return { status: true, msg: "Payment reference updated successfully", data };
    } else {
      return { status: false, msg: "Failed to update payment reference" };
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
    const { size = 20, page = 1, search, includePayment } = query;
    const limit = parseInt(size);
    const skip = (page - 1) * size;

    const filterQuery = { ...query };
    delete filterQuery.size;
    delete filterQuery.page;
    delete filterQuery.search;
    delete filterQuery.includePayment;

    if (search) {
      filterQuery["$or"] = [
        {
          orderNumber: {
            $regex: search,
            $options: "i",
          },
        },
        {
          paymentId: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const count = await Repository.find(filterQuery).countDocuments();
    let data = await Repository.find(filterQuery)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    if (data) {
      if (includePayment === "true" || includePayment === true) {
        data = await Promise.all(
          data.map(async (order) => {
            if (order.paymentId) {
              const payment = await PaymentRepository.findOne({
                $or: [{ id: order.paymentId }, { razorpayPaymentId: order.paymentId }],
              }).lean();
              return { ...order, paymentDetails: payment || null };
            }
            return { ...order, paymentDetails: null };
          })
        );
      }

      const res = search ? removeDuplicateObjects(data, "id") : data;
      const total = search ? res.length : count;
      return { status: true, msg: "Fetched successfully", data: res, total };
    } else {
      return { status: false, msg: "Failed to fetch" };
    }
  }

  async GetById(id, includePayment = false) {
    const data = await Repository.findOne({ id }).lean();
    if (!data) {
      return { status: false, msg: "Sales order not found" };
    }

    if (includePayment && data.paymentId) {
      const payment = await PaymentRepository.findOne({
        $or: [{ id: data.paymentId }, { razorpayPaymentId: data.paymentId }],
      }).lean();
      data.paymentDetails = payment || null;
    }

    return { status: true, msg: "Fetched successfully", data };
  }
}

module.exports = Service;
