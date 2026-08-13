const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const algorithm = "aes-256-ctr";
const key = "d6F3Efeqabcdefghij1234567890ABCD";
const iv = crypto.randomBytes(16);
const { APP_SECRET } = require("../config");
const { FIELD_STATUS, OVERALL_STATUS, MANDATORY_VERIFICATION_FIELDS,CONDITIONAL_VERIFICATION_FIELDS } = require("../config/verificationFields");
const turf = require("@turf/turf");
//Utility functions
module.exports.generateRandomNumber = (size = 4) => {
  const min = Math.pow(10, size - 1);
  const max = Math.pow(10, size) - 1;
  const otp = Math.floor(min + Math.random() * (max - min + 1));
  return otp;
};
module.exports.calculateTotalSurveyArea = (surveyDetails = []) => {
  return surveyDetails.reduce((total, survey) => {
    return total + (Number(survey.landUnderSurveyInAcres) || 0);
  }, 0);
};
module.exports.removeDuplicateObjects = (arr, prop = "id") => {
  return arr.filter((obj, index, array) => {
    const firstIndex = array.findIndex((item) => item[prop] === obj[prop]);
    return index === firstIndex;
  });
};


module.exports.GenerateSalt = async () => {
  return await bcrypt.genSalt();
};

module.exports.GeneratePassword = async (password, salt) => {
  return await bcrypt.hash(password, salt);
};

module.exports.isObjectEmpty = (obj) => {
  return Object.keys(obj).length && obj.constructor === Object;
};

module.exports.isValueAvaliableInObject = (obj, value) => {
  const res = [];
  for (let key in obj) {
    if (obj.hasOwnProperty(key) && obj[key].toString().includes(value)) {
      res.push(obj[key].toString());
    }
  }
  return res;
};

module.exports.Encrypt = (password) => {
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(password, "utf8", "hex");
  encrypted += cipher.final("hex");
  return {
    iv: iv.toString("hex"),
    encryptedPassword: encrypted,
  };
};

module.exports.Decrypt = async (passwordData) => {
  if (this.isObjectEmpty(passwordData)) {
    const decipher = crypto.createDecipheriv(
      algorithm,
      key,
      Buffer.from(passwordData.iv, "hex"),
    );
    let decrypted = decipher.update(
      passwordData.encryptedPassword,
      "hex",
      "utf8",
    );
    decrypted += decipher.final("utf8");
    return decrypted;
  } else {
    return null;
  }
};

module.exports.ValidatePassword = async (enteredPassword, savedPassword) => {
  return bcrypt.compareSync(enteredPassword, savedPassword);
};

module.exports.ValidateDuplicateExistence = async(Repository, id, fields, filter = {}) => {
  const conditions = [];

  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined && value !== null && value !== "") {
      conditions.push({ [key]: value });
    }
  }

  if (!conditions.length) return null;

  return await Repository.findOne({
     ...filter,
    ...(id && { id: { $ne: id } }),
    $or: conditions,
  });
}
module.exports.GenerateSignature = async (payload) => {
  try {
    return jwt.sign(payload, APP_SECRET, { expiresIn: "30d" });
  } catch (error) {
    console.log(error.message);
    return error;
  }
};

module.exports.convertObjectToEnum = async (obj) => {
  const enumArr = [];
  Object.values(obj).map((val) => enumArr.push(val));
  return enumArr;
};

module.exports.ValidateSignature = async (req) => {
  try {
    const signature = req.get("Authorization");
    const payload = jwt.verify(signature.split(" ")[1], APP_SECRET);
    // console.log(payload, req.url);
    req.user = payload;
    return true;
  } catch (error) {
    console.log(error.message);
    return false;
  }
};

module.exports.convertToCamelCase = (inputString) => {
  const words = inputString.split(" ");
  const capitalizedWords = words.map((word, index) =>
    index === 0
      ? word.toLowerCase()
      : word.charAt(0).toUpperCase() + word.slice(1),
  );
  const camelCaseString = capitalizedWords.join("");
  return camelCaseString;
};

module.exports.convertToLowerCase = (inputString) => {
  return inputString.toLowerCase().replace(/\s+/g, "");
};

module.exports.convertFirstLetterToUppercase = (string) => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

module.exports.removePrefix = (number) => {
  if (number.toString().length > 10 && number.toString().startsWith("91")) {
    return number.toString().slice(2);
  } else {
    return number.toString();
  }
};
module.exports.addPrefix = (number) => {
  if (number?.toString().length < 11) {
    return "91" + number?.toString();
  } else {
    return number?.toString();
  }
};

const convertBooleanToApplicable = (data) => {
  for (let key in data) {
    const fields = [
      "isDynamicSeasonCompleted",
      "isBaselineSeasonCompleted",
      "isBaselineCompleted",
      "isSoliTestCompleted",
    ];
    if (fields.includes(key)) {
      switch (data[key]) {
        case true:
          // Update the value to 'Applicable'
          data[key] = "Completed";
          break;
        case false:
          // Update the value to 'Not Applicable'
          data[key] = "Not Complete";
          break;
      }
    } else if (key === "isDynamicOngoing") {
      switch (data[key]) {
        case true:
          // Update the value to 'Dynamic'
          data[key] = "Yes";
          break;
        case false:
          // Update the value to 'Baseline'
          data[key] = "No";
          break;
      }
    } else if (key === "seasonType") {
      switch (data[key]) {
        case 1:
          // Update the value to 'Dynamic'
          data[key] = "Dynamic";
          break;
        case 0:
          // Update the value to 'Baseline'
          data[key] = "Baseline";
          break;
      }
    } else {
      switch (data[key]) {
        case true:
          // Update the value to 'Applicable'
          data[key] = "Applicable";
          break;
        case false:
          // Update the value to 'Not Applicable'
          data[key] = "Not Applicable";
          break;
      }
    }
  }
  return data;
};

module.exports.convertApplicableToBoolean = (data) => {
  for (let key in data) {
    const fields = [
      "isDynamicSeasonCompleted",
      "isBaselineSeasonCompleted",
      "isBaselineCompleted",
      "isSoliTestCompleted",
    ];
    if (fields.includes(key)) {
      switch (data[key]) {
        case "Completed":
          // Update the value to 'true'
          data[key] = true;
          break;
        case "Not Complete":
          // Update the value to 'Not false'
          data[key] = false;
          break;
      }
    } else if (key === "isDynamicOngoing") {
      switch (data[key]) {
        case "Yes":
          // Update the value to 'true'
          data[key] = true;
          break;
        case "No":
          // Update the value to 'false'
          data[key] = false;
          break;
      }
    } else if (key === "seasonType") {
      switch (data[key]) {
        case "Dynamic":
          // Update the value to '1'
          data[key] = 1;
          break;
        case "Baseline":
          // Update the value to '0'
          data[key] = 0;
          break;
      }
    } else {
      switch (data[key]) {
        case "Applicable":
          // Update the value to 'true'
          data[key] = true;
          break;
        case "Not Applicable":
          // Update the value to 'false'
          data[key] = false;
          break;
      }
    }
  }
  return data;
};

module.exports.dateValidate = (dateString) => {
  const iso8601Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/;

  if (!iso8601Regex.test(dateString)) {
    let date = new Date(dateString);
    return date.toISOString();
  }
  return dateString;
};

function replaceNullWithEmptyString(obj) {
  for (let key in obj) {
    if (obj[key] === null) {
      obj[key] = "";
    } else if (key === "operations") {
      for (let i = 0; i < obj[key].length; i++) {
        for (let j in obj[key][i].operationItems) {
          if (obj[key][i].operationItems[j] === null) {
            obj[key][i].operationItems[j] = "";
          }
        }
      }
    }
  }
  return obj;
}

function getFieldVerification(resource, fieldName) {
  if (!resource.fieldVerification) return null;
  if (typeof resource.fieldVerification.get === "function") {
    return resource.fieldVerification.get(fieldName);
  }
  return resource.fieldVerification[fieldName];
}

module.exports.isValidFieldVerificationKey = (fieldName) => {
  return (
    typeof fieldName === "string" &&
    fieldName.trim() !== "" &&
    !fieldName.includes(".") &&
    !fieldName.includes("$")
  );
};

module.exports.manualUpdateVerifiationCheck = (resource) => {
  if (!resource) {
    return {
      status: false,
      msg: "Resource not found",
    };
  }

  const invalidFields = [];

  // Check root level fieldVerification
  const fieldVerification = resource.fieldVerification;

  if (
    fieldVerification &&
    (
      (typeof fieldVerification.size === "number" &&
        fieldVerification.size > 0) ||
      (typeof fieldVerification === "object" &&
        Object.keys(fieldVerification).length > 0)
    )
  ) {
    const entries =
      typeof fieldVerification.entries === "function"
        ? Array.from(fieldVerification.entries())
        : Object.entries(fieldVerification);

    for (const [fieldName, verification] of entries) {
      if (verification?.status !== FIELD_STATUS.VERIFIED) {
        invalidFields.push({
          fieldName,
          status: verification?.status || "UNVERIFIED",
        });
      }
    }
  }

  // Check operation level fieldVerification
  if (Array.isArray(resource?.operations)) {
    for (const operation of resource.operations) {
      const operationVerification =
        operation?.operationItems?.fieldVerification;

      if (
        !operationVerification ||
        Object.keys(operationVerification).length === 0
      ) {
        invalidFields.push({
          operationId: operation.objectId,
          fieldName: "fieldVerification",
          status: "MISSING",
        });
        continue;
      }

      const operationEntries =
        typeof operationVerification.entries === "function"
          ? Array.from(operationVerification.entries())
          : Object.entries(operationVerification);

      for (const [fieldName, verification] of operationEntries) {
        if (verification?.status !== FIELD_STATUS.VERIFIED) {
          invalidFields.push({
            operationId: operation.objectId,
            fieldName,
            status: verification?.status || "UNVERIFIED",
          });
        }
      }

      // Check fertilizer level fieldVerification
      if (Array.isArray(operation?.operationItems?.fertilizer)) {
        for (const fert of operation.operationItems.fertilizer) {
          const fertVerification = fert.fieldVerification;
          if (fertVerification) {
            const fertEntries =
              typeof fertVerification.entries === "function"
                ? Array.from(fertVerification.entries())
                : Object.entries(fertVerification);

            for (const [fieldName, verification] of fertEntries) {
              if (verification?.status !== FIELD_STATUS.VERIFIED) {
                invalidFields.push({
                  operationId: operation.objectId,
                  innerObjectId: fert.innerObjectId,
                  fieldName,
                  status: verification?.status || "UNVERIFIED",
                });
              }
            }
          }
        }
      }
    }
  }

  // If resource has neither root fieldVerification nor operation fieldVerification
  const hasRootVerification =
    fieldVerification &&
    Object.keys(fieldVerification).length > 0;

  const hasOperationVerification =
    Array.isArray(resource?.operations) &&
    resource.operations.some(
      (op) =>
        (op?.operationItems?.fieldVerification &&
          Object.keys(op.operationItems.fieldVerification).length > 0) ||
        (Array.isArray(op?.operationItems?.fertilizer) &&
          op.operationItems.fertilizer.some(
            (fert) =>
              fert?.fieldVerification &&
              Object.keys(fert.fieldVerification).length > 0
          ))
    );

  if (!hasRootVerification && !hasOperationVerification) {
    return {
      status: false,
      msg: "No field verifications found",
    };
  }

  if (invalidFields.length > 0) {
    return {
      status: false,
      msg: "All fields must be VERIFIED before updating overall status",
      invalidFields,
    };
  }

  return {
    status: true,
  };
};

const getNestedValue = (obj, path) => {
  return path.split(".").reduce((curr, key) => curr?.[key], obj);
};

module.exports.buildInitialFieldVerification = (
  modelName,
  data = {}
) => {
  let fields = [...(MANDATORY_VERIFICATION_FIELDS[modelName] || [])];

  // Get conditional config for this model
  const conditionalFields =
    CONDITIONAL_VERIFICATION_FIELDS[modelName] || {};

  // Process each condition
  for (const [conditionField, mappings] of Object.entries(
    conditionalFields
  )) {
    // Remove all possible conditional fields first
    Object.values(mappings)
      .flat()
      .forEach((field) => {
        fields = fields.filter((f) => f !== field);
      });

    // Get current value of the condition
    const conditionValue = getNestedValue(data, conditionField);

    // Add only matching fields
    if (mappings.hasOwnProperty(conditionValue)) {
      fields.push(...mappings[conditionValue]);
    }
  }

  // Remove duplicates
  fields = [...new Set(fields)];

  // Build verification object
  const verification = {};

  fields.forEach((field) => {
    verification[field] = {
      status: FIELD_STATUS.PENDING,
      verifiedById: "",
      verifiedByName: "",
      verifiedByRole: "",
      verifiedAt: null,
      comments: "",
    };
  });

  return verification;
};


module.exports.syncFieldVerification = (
  modelName,
  existingVerification = {},
  data = {},
  resubmittedFields = []
) => {
 let verification = {};

if (existingVerification instanceof Map) {
  for (const [field, value] of existingVerification.entries()) {
    verification[field] =
      typeof value?.toObject === "function"
        ? value.toObject()
        : JSON.parse(JSON.stringify(value));
  }
} else {
  verification = JSON.parse(
    JSON.stringify(existingVerification || {})
  );
}
  // Build what the verification SHOULD look like
  const expectedVerification =
    module.exports.buildInitialFieldVerification(
      modelName,
      data
    );

  // Remove fields that are no longer applicable
  Object.keys(verification).forEach((field) => {
    if (!expectedVerification[field]) {
      delete verification[field];
    }
  });

  // Add newly applicable fields
  Object.entries(expectedVerification).forEach(([field, value]) => {
    if (!verification[field]) {
      verification[field] = value;
    }
  });

  // Reset edited UNVERIFIED fields back to PENDING
  if (Array.isArray(resubmittedFields)) {
    for (const item of resubmittedFields) {
      const field =
    typeof item === "string"
      ? item
      : item.fieldName;
      if (verification[field]) {
        verification[field] = {
          ...verification[field],
          status: FIELD_STATUS.PENDING,
          verifiedById: "",
          verifiedByName: "",
          verifiedByRole: "",
          verifiedAt: null,
          comments: "",
        };
      }
    }
  }

  return verification;
};

module.exports.buildVerificationUpdate = (
  { resource, fieldName, status, comments },
  user,
) => {
  const previousVerification = getFieldVerification(resource, fieldName);
  const previousStatus = previousVerification?.status || "UNVERIFIED";
  const fieldValue =
    typeof resource.get === "function"
      ? resource.get(fieldName)
      : resource[fieldName];
  const updatedAt = new Date();
  return {
    setPath: `fieldVerification.${fieldName}`,
    verification: {
      status,
      verifiedById: user?.id || "",
      verifiedByName: user?.fullName || "",
      verifiedAt: updatedAt,
      verifiedByRole: user?.role || "",
      comments: comments || "",
    },
    auditLog: {
      fieldName,
      action: "STATUS_CHANGED",
      previousValue: fieldValue,
      newValue: fieldValue,
      previousStatus,
      newStatus: status,
      updatedById: user?.id || "",
      updatedByRole: user?.role || "",
      updatedByName: user?.fullName || "",
      comments: comments || "",
      updatedAt,
    },
  };
};

module.exports.buildEditAuditLogs = (oldDoc, newData, user) => {
  const auditLogs = [];
  const updatedAt = new Date();

  const getOldVal = (key) =>
    typeof oldDoc.get === "function"
      ? oldDoc.get(key)
      : oldDoc[key];

  const verifiedFields = [];
  const resubmittedFields = [];

  for (const key of Object.keys(newData)) {

    if (
      [
        "_id",
        "__v",
        "updatedAt",
        "createdAt",
        "updatedById",
        "updatedByName",
        "auditLogs",
        "fieldVerification",
        "isTermsAccepted",
        "consent_accept_terms_conditions",
        "farmer_accept_terms_conditions",
        "consent_document",
        "farmer_agreement_url",
        "otp"
      ].includes(key)
    ) {
      continue;
    }

    // Handle Operations
    if (key === "operations" && Array.isArray(newData.operations)) {
      const oldOperations = getOldVal("operations") || [];

      newData.operations.forEach((newOp) => {
        const oldOp = oldOperations.find(
          (o) => o.objectId === newOp.objectId
        );

        if (!oldOp) {
          if (!newOp.operationItems) {
            newOp.operationItems = {};
          }

          if (!newOp.operationItems.auditLogs) {
            newOp.operationItems.auditLogs = [];
          }

          return;
        }

        if (newOp.operationItems && oldOp.operationItems) {
          const oldItems =
            typeof oldOp.get === "function"
              ? oldOp.get("operationItems")
              : oldOp.operationItems;

          const newItems = newOp.operationItems;

          if (!newItems.auditLogs) {
            newItems.auditLogs = [];
          }

          const existingInnerLogs = oldItems.auditLogs || [];
          newItems.auditLogs = [...existingInnerLogs];

          for (const itemKey of Object.keys(newItems)) {

            if (
              [
                "_id",
                "__v",
                "updatedAt",
                "createdAt",
                "updatedById",
                "updatedByName",
                "auditLogs",
                "fieldVerification",
                "isTermsAccepted",
        "consent_accept_terms_conditions",
        "farmer_accept_terms_conditions",
        "consent_document",
        "farmer_agreement_url",
        "otp"
              ].includes(itemKey)
            ) {
              continue;
            }

            let verification = null;

            if (oldItems.fieldVerification) {
              if (
                typeof oldItems.fieldVerification.get === "function"
              ) {
                verification =
                  oldItems.fieldVerification.get(itemKey);
              } else {
                verification =
                  oldItems.fieldVerification[itemKey];
              }
            }

            const oldVal =
              typeof oldItems.get === "function"
                ? oldItems.get(itemKey)
                : oldItems[itemKey];

            const newVal = newItems[itemKey];

            // VERIFIED fields cannot be edited
            if (
              verification?.status === FIELD_STATUS.VERIFIED
            ) {
              newItems[itemKey] = oldVal;

              verifiedFields.push(
                `${newOp.operationName || "operation"}.${itemKey}`
              );

              continue;
            }

            const valueChanged =
              JSON.stringify(oldVal) !==
              JSON.stringify(newVal);

            if (!valueChanged) {
              continue;
            }

            // UNVERIFIED -> PENDING only when value changes
            if (
              verification?.status ===
              FIELD_STATUS.UNVERIFIED
            ) {
              resubmittedFields.push({
                operationId: newOp.objectId,
                fieldName: itemKey,
              });
            }

            newItems.auditLogs.push({
              fieldName: itemKey,
              action: "VALUE_CHANGED",
              previousValue: oldVal,
              newValue: newVal,
              previousStatus: "",
              newStatus: "",
              updatedById: user?.id || "",
              updatedByRole: user?.role || "",
              updatedByName: user?.fullName || "",
              comments: "",
              updatedAt,
              id: uuidv4(),
            });
          }
        }
      });

      continue;
    }

    const verification = getFieldVerification(oldDoc, key);

    // VERIFIED fields cannot be edited
    if (
      verification?.status === FIELD_STATUS.VERIFIED
    ) {
      delete newData[key];
      verifiedFields.push(key);
      continue;
    }

    const oldVal = getOldVal(key);
    const newVal = newData[key];

    const valueChanged =
      JSON.stringify(oldVal) !==
      JSON.stringify(newVal);

    if (!valueChanged) {
      continue;
    }

    // UNVERIFIED -> PENDING only if value changed
    if (
      verification?.status === FIELD_STATUS.UNVERIFIED
    ) {
      resubmittedFields.push(key);
    }

    auditLogs.push({
      fieldName: key,
      action: "VALUE_CHANGED",
      previousValue: oldVal,
      newValue: newVal,
      previousStatus: "",
      newStatus: "",
      updatedById: user?.id || "",
      updatedByRole: user?.role || "",
      updatedByName: user?.fullName || "",
      comments: "",
      updatedAt,
    });
  }

  return {
    auditLogs,
    verifiedFields,
    resubmittedFields,
  };
};


module.exports.buildFieldVerificationStatusUpdate = (
  fieldNames = [],
  status
) => {
  const updates = {};

  for (const fieldName of fieldNames) {
    updates[
      `fieldVerification.${fieldName}.status`
    ] = status;

    updates[
      `fieldVerification.${fieldName}.verifiedById`
    ] = "";

    updates[
      `fieldVerification.${fieldName}.verifiedByName`
    ] = "";

    updates[
      `fieldVerification.${fieldName}.verifiedByRole`
    ] = "";

    updates[
      `fieldVerification.${fieldName}.verifiedAt`
    ] = null;

    updates[
      `fieldVerification.${fieldName}.comments`
    ] = "";
  }
  return updates;
};

function isFieldVerificationComplete(fieldVerification) {
  if (!fieldVerification) return true;

  const verification =
    fieldVerification instanceof Map
      ? Object.fromEntries(fieldVerification)
      : fieldVerification;

  return Object.values(verification).every(
    (field) => field?.status === FIELD_STATUS.VERIFIED
  );
}

module.exports.validateOverallVerificationEligibility = (document) => {
  // Root verification
  if (!isFieldVerificationComplete(document.fieldVerification)) {
    return {
      status: false,
      msg: "Root level verification is incomplete.",
    };
  }

  // Operations
  if (Array.isArray(document.operations)) {
    for (const operation of document.operations) {
      if (
        !isFieldVerificationComplete(
          operation.operationItems?.fieldVerification
        )
      ) {
        return {
          status: false,
          msg: `Operation '${operation.operationName}' verification is incomplete.`,
        };
      }

      // Fertilizers
      const fertilizers = operation.operationItems?.fertilizer || [];

      for (const fertilizer of fertilizers) {
        if (!isFieldVerificationComplete(fertilizer.fieldVerification)) {
          return {
            status: false,
            msg: `Fertilizer verification is incomplete.`,
          };
        }
      }
    }
  }

  return {
    status: true,
    msg: "All verification completed.",
  };
};
module.exports.markNotificationsAsRead = async ({
  resourceName,
  resourceId,
  operationId = null,
  fieldNames = [],
  NotificationRepository,
}) => {
  if (!fieldNames?.length) {
    return;
  }

  // Operation field notifications
  if (typeof fieldNames[0] === "object") {
    const operations = {};

    for (const item of fieldNames) {
      if (!item.operationId || !item.fieldName) {
        continue;
      }

      if (!operations[item.operationId]) {
        operations[item.operationId] = [];
      }

      operations[item.operationId].push(item.fieldName);
    }

    const updatePromises = Object.entries(operations).map(
      ([opId, fields]) =>
        NotificationRepository.updateMany(
          {
            resourceId,
            operationId: opId,
            resourceName,
            fieldName: { $in: fields },
            fieldStatus: FIELD_STATUS.UNVERIFIED,
            isRead: false,
          },
          {
            $set: {
              isRead: true,
            },
          }
        )
    );

    await Promise.all(updatePromises);
    return;
  }

  // Root field notifications OR single operation update
  const filter = {
    resourceId,
    resourceName,
    fieldName: { $in: fieldNames },
    fieldStatus: FIELD_STATUS.UNVERIFIED,
    isRead: false,
  };

  if (operationId) {
    filter.operationId = operationId;
  }

  await NotificationRepository.updateMany(
    filter,
    {
      $set: {
        isRead: true,
      },
    }
  );
};

module.exports.removeFieldsFromObject = (
  data,
  options = [],
  convert = true,
) => {
  delete data._id;
  delete data.__v;
  delete data.otp;
  delete data.password;
  delete data.emailVerification;
  delete data.phoneVerification;
  delete data.deviceToken;
  delete data.JWT_token;
  delete data.addedById;
  delete data.updatedById;
  delete data.updatedAt;
  delete data.createdAt;
  delete data.isDeleted;
  delete data.addedByName;
  delete data.updatedByName;
  delete data.auditLogs;
  if (options.length) {
    options.forEach((option) => {
      delete data[option];
    });
  }
  replaceNullWithEmptyString(data);
  if (convert) {
    return (data = convertBooleanToApplicable(data));
  }
  return data;
};
module.exports.calculatePlotArea = (plotBoundries = []) => {
  if (!Array.isArray(plotBoundries) || plotBoundries.length < 3) {
    return {
      squareMeters: 0,
      acres: 0,
      hectares: 0,
    };
  }

  const coordinates = plotBoundries
    .filter(
      (point) =>
        point &&
        point.latitude != null &&
        point.longitude != null
    )
    .map((point) => [
      Number(point.longitude),
      Number(point.latitude),
    ]);

  if (coordinates.length < 3) {
    return {
      squareMeters: 0,
      acres: 0,
      hectares: 0,
    };
  }

  const firstPoint = coordinates[0];
  const lastPoint = coordinates[coordinates.length - 1];

  if (
    firstPoint[0] !== lastPoint[0] ||
    firstPoint[1] !== lastPoint[1]
  ) {
    coordinates.push(firstPoint);
  }

  const polygon = turf.polygon([coordinates]);
  const squareMeters = turf.area(polygon);
  return {
    squareMeters: Number(squareMeters.toFixed(2)),
    acres: Number((squareMeters / 4046.8564224).toFixed(4)),
    hectares: Number((squareMeters / 10000).toFixed(4)),
  };
};


