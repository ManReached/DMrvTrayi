const PlotRepository = require("../database/models/plotDetails");
const { POP_RESOURCES_DATA } = require("../config/index");

/**
 * Calculates verificationSummary for an array of farmer objects in batch.
 * Avoids N+1 database queries by batch querying resources per page.
 *
 * verificationSummary = {
 *   overallStatus: "VERIFIED" | "PENDING" | "UNVERIFIED",
 *   totalResources: number,
 *   verifiedResources: number,
 *   pendingResources: number,
 *   unverifiedResources: number,
 *   percentage: number
 * }
 */
async function calculateVerificationSummaries(farmers) {
  if (!farmers || !farmers.length) return farmers;

  const farmerIds = farmers
    .map((f) => f.id || (f._id ? f._id.toString() : null))
    .filter(Boolean);

  if (!farmerIds.length) return farmers;

  // Initialize summary tracker per farmer
  const summaryMap = {};
  for (const farmerId of farmerIds) {
    summaryMap[farmerId] = {
      overallStatus: "PENDING",
      totalResources: 0,
      verifiedResources: 0,
      pendingResources: 0,
      unverifiedResources: 0,
      percentage: 0,
    };
  }

  // 1. Account for FarmerDetails status (1 resource per farmer)
  for (const farmer of farmers) {
    const fId = farmer.id || (farmer._id ? farmer._id.toString() : null);
    if (!fId || !summaryMap[fId]) continue;

    const status = (farmer.status || "PENDING").toUpperCase();
    summaryMap[fId].totalResources += 1;
    if (status === "VERIFIED") {
      summaryMap[fId].verifiedResources += 1;
    } else if (status === "UNVERIFIED") {
      summaryMap[fId].unverifiedResources += 1;
    } else {
      summaryMap[fId].pendingResources += 1;
    }
  }

  // 2. Query PlotDetails for these farmerIds in batch
  try {
    const plots = await PlotRepository.find(
      { farmerId: { $in: farmerIds } },
      { farmerId: 1, status: 1 }
    ).lean();

    for (const plot of plots) {
      const fId = plot.farmerId;
      if (!fId || !summaryMap[fId]) continue;

      const status = (plot.status || "PENDING").toUpperCase();
      summaryMap[fId].totalResources += 1;
      if (status === "VERIFIED") {
        summaryMap[fId].verifiedResources += 1;
      } else if (status === "UNVERIFIED") {
        summaryMap[fId].unverifiedResources += 1;
      } else {
        summaryMap[fId].pendingResources += 1;
      }
    }
  } catch (err) {
    console.error("Error querying plotDetails for verification summaries:", err);
  }

  // 3. Query all POP resource models for these farmerIds in batch (parallel execution)
  const popKeys = Object.keys(POP_RESOURCES_DATA);
  const popPromises = popKeys.map(async (key) => {
    try {
      const Model = require(`../database/models/${key}`);
      const docs = await Model.find(
        { farmerId: { $in: farmerIds } },
        { farmerId: 1, status: 1 }
      ).lean();
      return docs;
    } catch (err) {
      return [];
    }
  });

  try {
    const popResults = await Promise.all(popPromises);
    for (const docs of popResults) {
      if (!docs || !docs.length) continue;
      for (const doc of docs) {
        const fId = doc.farmerId;
        if (!fId || !summaryMap[fId]) continue;

        const status = (doc.status || "PENDING").toUpperCase();
        summaryMap[fId].totalResources += 1;
        if (status === "VERIFIED") {
          summaryMap[fId].verifiedResources += 1;
        } else if (status === "UNVERIFIED") {
          summaryMap[fId].unverifiedResources += 1;
        } else {
          summaryMap[fId].pendingResources += 1;
        }
      }
    }
  } catch (err) {
    console.error("Error querying POP resources for verification summaries:", err);
  }

  // 4. Calculate percentage and overallStatus for each farmer
  for (const farmer of farmers) {
    const fId = farmer.id || (farmer._id ? farmer._id.toString() : null);
    if (!fId) continue;
    const summary = summaryMap[fId];
    if (summary) {
      if (summary.totalResources > 0) {
        summary.percentage =
          Math.round((summary.verifiedResources / summary.totalResources) * 1000) / 10;

        if (summary.verifiedResources === summary.totalResources && summary.totalResources > 0) {
          summary.overallStatus = "COMPLETED";
        } else {
          summary.overallStatus = "PENDING";
        }
      }
      farmer.verificationSummary = summary;
    }
  }

  return farmers;
}

module.exports = { calculateVerificationSummaries };
