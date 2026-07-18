const Repository = require("../../database/models/customer");

const generateCustomerCode = async (state, district, block) => {
  try {
    // Current month & year (e.g. JUL26)
    const currentDate = new Date();
    const formattedDate =
      currentDate
        .toLocaleString("default", { month: "short" })
        .toUpperCase() +
      currentDate.getFullYear().toString().slice(-2);

    // Prefix
    const prefix = `CU/${state.substring(0, 2).toUpperCase()}/${district
      .substring(0, 3)
      .toUpperCase()}/${block.substring(0, 3).toUpperCase()}`;

    // Find latest customer with same prefix
    const latestCustomer = await Repository.findOne({
      customerCode: new RegExp(`^${prefix}`),
    }).sort({ createdAt: -1 });

    let sequence = 1;

    if (latestCustomer) {
      const lastSequence = latestCustomer.customerCode.split("/").pop();
      sequence = parseInt(lastSequence, 10) + 1;
    }

    return `${prefix}/${formattedDate}/${String(sequence).padStart(4, "0")}`;
  } catch (error) {
    throw error;
  }
};

module.exports = generateCustomerCode;