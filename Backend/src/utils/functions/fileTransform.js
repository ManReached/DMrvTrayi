module.exports.transformFileFields = (ret, fields) => {
  fields.forEach((field) => {
    const value = ret[field];

    if (!value) {
      ret[field] = "";
      return;
    }

    if (typeof value === "object") {
      ret[field] = value.url || "";
    }
  });

  return ret;
};