const ClientRepository = require("../database/models/clients");
const DataCollectorNotificationRepository = require("../database/models/dataCollectorNotifications");
const DCRepository = require("../database/models/dataCollector");
const Version = require("../database/models/version");
const FarmerRepository = require("../database/models/farmerDetails");
const PlotRepository = require("../database/models/plotDetails");
const SeasonRepository = require("../database/models/seasonDetails");
const SoilInformationRepository = require("../database/models/soilInformation");
const ProjectRepository = require("../database/models/projects");
const VillageRepository = require("../database/models/village");
const InterventionRepository = require("../database/models/intervention");
const operationDate = require("../utils/functions/updateOperationDates");
const Repository = require("../database/models/harvesting");
const { uploadFile } = require("../utils/functions/blobStorage");
const {
  removeFieldsFromObject,
  convertToCamelCase,
  buildEditAuditLogs,
} = require("../utils");
const { v4: uuidv4 } = require("uuid");
const { exportToExcelBuffer } = require("../utils/functions/reports");
const { RESOURCES_DATA, POP_RESOURCES_DATA } = require("../config/index");
const {
  OVERALL_STATUS,
  FIELD_STATUS,
} = require("../config/verificationFields");
const moment = require("moment");
const { cleanRiseApplications } = require("../api");
const JSZip = require("jszip");

// All Business logic will be here
class Service {
  async Count(clientId) {
    // Initialize data with default values
    let data = {
      projects: 0,
      dataCollector: 0,
      farmer: 0,
      plots: 0,
      seasons: 0,
      acres: 100,
    };

    // If clientId is provided, fetch details related to that client
    if (clientId) {
      // Fetch client details based on clientId
      const clientDetails = await ClientRepository.findOne(
        { id: clientId },
        { projects: 1 },
      );

      if (!clientDetails || !clientDetails.projects?.length) {
        return { status: true, msg: "Fetched successfully", data };
      }

      const projectIds = clientDetails.projects.map((p) => p.projectId);
      data.projects = projectIds.length;

      // 🚀 Parallel queries (NO large $in on farmerIds)
      const [dcCount, farmers] = await Promise.all([
        DCRepository.countDocuments({
          "projects.projectId": { $in: projectIds },
        }),

        FarmerRepository.find(
          {
            projectId: { $in: projectIds },
          },
          { id: 1 },
        ),
      ]);

      data.dataCollector = dcCount;
      data.farmer = farmers.length;
      const farmerIds = farmers.map((f) => f.id);

      const chunkSize = 1000;
      let plotsTotal = 0;
      let seasonsTotal = 0;

      for (let i = 0; i < farmerIds.length; i += chunkSize) {
        const chunk = farmerIds.slice(i, i + chunkSize);

        const [plotsCount, seasonsCount] = await Promise.all([
          PlotRepository.countDocuments({
            farmerId: { $in: chunk },
          }),
          SeasonRepository.countDocuments({
            farmerId: { $in: chunk },
          }),
        ]);

        plotsTotal += plotsCount;
        seasonsTotal += seasonsCount;
      }

      data.plots = plotsTotal;
      data.seasons = seasonsTotal;
    } else {
      const [client, dataCollector, farmer, plots, seasons, projects] =
        await Promise.all([
          ClientRepository.countDocuments(),
          DCRepository.countDocuments(),
          FarmerRepository.countDocuments(),
          PlotRepository.countDocuments(),
          SeasonRepository.countDocuments(),
          ProjectRepository.countDocuments(),
        ]);

      data = {
        farmer,
        projects,
        dataCollector,
        client,
        plots,
        seasons,
        acres: 100,
      };
    }

    // Check if data is populated (i.e., operation successful)
    if (data) {
      return { status: true, msg: "Fetched successfully", data };
    } else {
      return { status: false, msg: "Failed" };
    }
  }

  async UploadBulk(files) {
    // Initialize an array to store uploaded file data
    const data = [];

    // Loop through each file in the files array
    for (const file of files) {
      // Upload each file asynchronously and push the result to the data array
      data.push(await uploadFile(file));
    }

    // Check if data array is populated (i.e., files were uploaded successfully)
    if (data) {
      // Return success status along with uploaded data
      return { status: true, msg: "Uploaded successfully", data };
    } else {
      // Return failure status if data array is empty or falsy (though this scenario is unlikely with an array)
      return { status: false, msg: "Failed" };
    }
  }

  async Upload(file) {
    // Upload the file asynchronously and wait for the result
    const data = await uploadFile(file);

    // Check if data is truthy (indicating successful upload)
    if (data) {
      // Return success status along with uploaded data
      return { status: true, msg: "Uploaded successfully", data };
    } else {
      // Return failure status if data is falsy (indicating upload failure)
      return { status: false, msg: "Failed" };
    }
  }

  async Report(query, body) {
    // Destructuring query and body parameters
    const { resource = "dataCollector", clientId, page = 1, size = 10 } = query;
    const { start, end, filters } = body;
    let params;
    const limit = parseInt(size);
    const skip = (page - 1) * limit;
    // Setting up params based on start and end dates if provided
    if (start && end) {
      params = {
        ...filters,
        createdAt: {
          $gte: new Date(`${start}T00:00:00.000Z`),
          $lte: new Date(`${end}T23:59:59.999Z`),
        },
      };
    }

    // Initializing data and headers arrays
    let data = [];
    let headers = [];
    let Database;
    let totalCount = 0;
    try {
      // Attempting to load the appropriate Database model based on resource
      Database = require(`../database/models/${resource}`);
    } catch (error) {
      // Handling resource loading error
      return { status: false, msg: "resource not found", error };
    }

    // If clientId is provided, fetch client details
    if (clientId) {
      const clientDetails = await ClientRepository.findOne({ id: clientId });
      if (clientDetails) {
        // Iterating through client's projects
        for (const project of clientDetails.projects) {
          if (resource === "dataCollector") {
            // Adding project filter for dataCollector resource
            params.projects = {
              $elemMatch: {
                projectId: project.projectId,
              },
            };
            // Fetching data based on params
            const find = await Database.find(params).skip(skip).limit(limit);
            totalCount = await Database.countDocuments(params);
            if (find && find.length) {
              find.forEach((i, n) => {
                let res = i._doc;
                // Adding identifiers and formatting specific to resource type
                if (resource === "dataCollector")
                  (res.DCId = "DC" + String(n + 1).padStart(4, "0")),
                    (res = { DCId: res.DCId, ...res });
                if (resource === "clients")
                  (res.CLId = "CL" + String(n + 1).padStart(4, "0")),
                    (res = { CLId: res.CLId, ...res });
                // Adding project names if available
                if (i.projects && i.projects.length) {
                  i.projects.forEach((p, i) => {
                    res["project" + (i + 1)] = p.name;
                  });
                }
                // Removing unnecessary fields from the result object
                res = removeFieldsFromObject(res, [
                  "photo",
                  "referancePhoto",
                  "projects",
                  "plotBoundries",
                  "projectId",
                  "plotId",
                  "baselineSeasonId",
                  "dynamicSeasonId",
                  "farmerId",
                  "dcId",
                  "roleId",
                  "id",
                  "stateId",
                  "districtId",
                  "blockId",
                  "interventionId",
                  "cropId",
                  "cropTypeId",
                ]);
                data.push(res);
                // Collecting headers dynamically
                Object.keys(res).forEach((key) => {
                  if (!headers.includes(key)) {
                    headers.push(key);
                  }
                });
              });
            }
          } else {
            // Fetching data for other resources (projects, farmerDetails, etc.)
            let find = [];
            const farmerDetails = await FarmerRepository.find({
              ...params,
              projectId: project.projectId,
            })
              .skip(skip)
              .limit(limit);
            totalCount = await Database.countDocuments(params);
            if (resource === "projects") {
              params.id = project.projectId;
              find = await Database.find(params);
            } else if (resource === "farmerDetails") {
              find = farmerDetails;
            } else {
              // Handling nested arrays of data for other resource types
              let arrayOfArrays = [];
              for (const f of farmerDetails) {
                arrayOfArrays.push(
                  await Database.find({ ...params, farmerId: f.id }),
                );
              }
              find = [].concat(...arrayOfArrays);
            }
            if (find && find.length) {
              find.forEach((i, n) => {
                let res = i._doc;
                // Adding identifiers and formatting
                if (resource === "dataCollector")
                  (res.DCId = "DC" + String(n + 1).padStart(4, "0")),
                    (res = { DCId: res.DCId, ...res });
                if (resource === "clients")
                  (res.CLId = "CL" + String(n + 1).padStart(4, "0")),
                    (res = { CLId: res.CLId, ...res });
                // Adding project names if available
                if (i.projects && i.projects.length) {
                  i.projects.forEach((p, i) => {
                    res["project" + (i + 1)] = p.name;
                  });
                }
                // Removing unnecessary fields
                res = removeFieldsFromObject(res, [
                  "photo",
                  "referancePhoto",
                  "projects",
                  "plotBoundries",
                  "projectId",
                  "plotId",
                  "baselineSeasonId",
                  "dynamicSeasonId",
                  "farmerId",
                  "dcId",
                  "roleId",
                  "id",
                  "stateId",
                  "districtId",
                  "blockId",
                  "interventionId",
                  "cropId",
                  "cropTypeId",
                ]);
                data.push(res);
                // Collecting headers dynamically
                Object.keys(res).forEach((key) => {
                  if (!headers.includes(key)) {
                    headers.push(key);
                  }
                });
              });
            }
          }
        }
      }
    } else {
      // Fetching data if clientId is not provided
      const find = await Database.find(params).skip(skip).limit(limit);
      totalCount = await Database.countDocuments(params);
      if (find && find.length) {
        find.forEach((i, n) => {
          let res = i._doc;
          // Adding identifiers and formatting
          if (resource === "dataCollector")
            (res.DCId = "DC" + String(n + 1).padStart(4, "0")),
              (res = { DCId: res.DCId, ...res });
          if (resource === "clients")
            (res.CLId = "CL" + String(n + 1).padStart(4, "0")),
              (res.clientId = res.id),
              (res = { clientId: res.clientId, CLId: res.CLId, ...res });
          // Adding project names if available
          if (i.projects && i.projects.length) {
            i.projects.forEach((p, i) => {
              res["project" + (i + 1)] = p.name;
            });
          }
          // Removing unnecessary fields
          res = removeFieldsFromObject(res, [
            "photo",
            "referancePhoto",
            "userPermissions",
            "projects",
            "fieldCollectorIncharge",
            "plotBoundries",
            "projectId",
            "plotId",
            "baselineSeasonId",
            "dynamicSeasonId",
            "farmerId",
            "dcId",
            "roleId",
            "id",
            "stateId",
            "districtId",
            "blockId",
            "interventionId",
            "cropId",
            "cropTypeId",
          ]);
          data.push(res);
          // Collecting headers dynamically
          Object.keys(res).forEach((key) => {
            if (!headers.includes(key)) {
              headers.push(key);
            }
          });
        });
      }
    }

    // Uncomment the line below to export data to Excel
    // await exportToExcel(data, resource)

    // Returning response based on data availability
    if (data) {
      return {
        status: true,
        msg: "Fetched successfully",
        headers,
        data,
        totalCount,
      };
    } else {
      return { status: false, msg: "Failed" };
    }
  }

  async Labels(query) {
    // Initializing variables
    let Database;
    const { resource } = query;

    try {
      // Attempting to load the appropriate Database model based on resource
      Database = require(`../database/models/${resource}`);
    } catch (error) {
      // Handling resource loading error
      return { status: false, msg: "resource not found", error };
    }

    // Fields to exclude from the query result
    const includedFields = {
      __v: 0,
      _id: 0,
      otp: 0,
      JWT_token: 0,
      deviceToken: 0,
      password: 0,
      isDeleted: 0,
      emailVerification: 0,
      phoneVerification: 0,
      photo: 0,
      blockId: 0,
      roleId: 0,
      districtId: 0,
      stateId: 0,
      cropTypeId: 0,
      cropId: 0,
      dcId: 0,
      projectId: 0,
      updatedByName: 0,
      addedById: 0,
      updatedAt: 0,
      updatedById: 0,
      updatedByName: 0,
    };

    // Fetching a single document from the Database with specified fields excluded
    const find = await Database.findOne({}, includedFields);

    // Extracting keys from the document's _doc property
    const data = Object.keys(find._doc);

    // Returning response based on data availability
    if (data) {
      return { status: true, msg: "Fetched successfully", data };
    } else {
      return { status: false, msg: "Failed" };
    }
  }

  async Resource(query) {
    // Initialize an empty array to store data
    let data = [];

    // Determine the resource object based on query.isPOP flag
    let resource = query.isPOP
      ? { ...POP_RESOURCES_DATA, ...RESOURCES_DATA }
      : RESOURCES_DATA;

    // If clientId is provided in query, fetch client details and counts
    if (query.clientId) {
      // Fetch client details based on clientId
      const clientDetails = await ClientRepository.findOne({
        id: query.clientId,
      });

      // Initialize counters for data collectors (DC) and farmers
      let dcCount = 0;
      let farmerCount = 0;

      // Iterate through client's projects to count DCs and farmers
      for (const p of clientDetails.projects) {
        // Count data collectors (DC) for each project
        dcCount += await DCRepository.countDocuments({
          projects: { $elemMatch: { projectId: p.projectId } },
        });

        // Count farmers for each project
        farmerCount += await FarmerRepository.countDocuments({
          projectId: p.projectId,
        });
      }

      // Push data for each resource type related to client projects
      data.push(
        {
          name: "dataCollector",
          label: "Data Collectors",
          active: dcCount,
        },
        {
          name: "farmerDetails",
          label: "Farmer Details",
          active: farmerCount,
        },
        {
          name: "projects",
          label: "Projects",
          active: clientDetails.projects.length,
        },
      );
    } else {
      const keys = Object.keys(resource);

      data = await Promise.all(
        keys.map(async (key) => {
          try {
            const Database = require(`../database/models/${key}`);

            return {
              name: key,
              label: resource[key],
              active: await Database.countDocuments(),
            };
          } catch (error) {
            console.error(`Error loading ${key}`, error);

            return {
              name: key,
              label: resource[key],
              active: 0,
            };
          }
        }),
      );
    }

    // Return response based on whether data array has elements
    if (data.length > 0) {
      return { status: true, msg: "Fetched successfully", data };
    } else {
      return { status: false, msg: "No resources found" };
    }
  }

  async DCData(id) {
    try {
      // Find data collector (DC) by id
      const dc = await DCRepository.findOne({ id });

      // If DC is not found, return error message
      if (!dc) {
        return { status: false, msg: "DC not found" };
      }

      // Remove sensitive fields from DC document
      let data = removeFieldsFromObject({ ...dc._doc }, [], false);
      let projects = [];
      let seasonIds = [];

      // If DC is associated with projects, fetch project details
      if (!!dc.projects.length) {
        for (const proj of dc.projects) {
          // Find project data by project id
          const projectsData = await ProjectRepository.findOne({
            id: proj.projectId,
          });

          if (projectsData) {
            // Remove sensitive fields from project document
            let project = removeFieldsFromObject(
              { ...projectsData._doc, farmers: [] },
              [],
              false,
            );
            const crops = [];
            const regions = [];

            // Process each region in the project
            for (const region of project.regions) {
              // Map block IDs within the region
              const blockIds = region.blocks.map((block) => block.blockId);

              // Find villages associated with block IDs
              const getVillages = await VillageRepository.find({
                blockId: { $in: blockIds },
              });

              // Modify village data and add to region
              region.villages = getVillages.map((v) => {
                return {
                  blockId: v.blockId,
                  villageName: v.name,
                  villageId: v.id,
                  status: v.status,
                };
              });

              // Add modified region to regions array
              regions.push(region);
            }

            // Update project's regions with modified data
            project.regions = regions;

            // Process each crop in the project
            for (const pc of project.crops) {
              const popInterventions = [];

              // Process each intervention associated with the crop
              for (const iv of pc.interventions) {
                // Find intervention details by intervention ID
                const intervention = await InterventionRepository.findOne({
                  id: iv.interventionId,
                });

                // If intervention exists, add to popInterventions array
                intervention ? popInterventions.push(intervention) : null;
              }

              // Add crop with interventions to crops array
              crops.push({ ...pc._doc, interventions: popInterventions });
            }

            // Update project's crops with modified data
            project.crops = crops;

            // Fetch farmers associated with the project and DC
            const farmersData = await FarmerRepository.find({
              projectId: proj.projectId,
              dcId: id,
            });

            // Process each farmer
            for (const f of farmersData) {
              // Remove sensitive fields from farmer document
              let farmer = removeFieldsFromObject(
                { ...f._doc, plots: [] },
                [],
                false,
              );
              const plots = await PlotRepository.find({ farmerId: f.id });

              // Process each plot associated with the farmer
              for (const p of plots) {
                // Remove sensitive fields from plot document
                let plot = removeFieldsFromObject(
                  { ...p._doc, soilInformations: [], seasons: [] },
                  [],
                  false,
                );

                // Fetch soil information associated with the plot
                const soilInformations = await SoilInformationRepository.find({
                  plotId: p.id,
                });

                // Fetch seasons associated with the plot
                const seasons = await SeasonRepository.find({ plotId: p.id });

                // Process each soil information
                for (const l of soilInformations) {
                  plot.soilInformations.push(
                    removeFieldsFromObject({ ...l._doc }, [], false),
                  );
                }

                // Process each season
                for (const s of seasons) {
                  // Add season ID to seasonIds array
                  seasonIds.push(s.id);

                  // Find intervention details by intervention ID
                  const intervention = await InterventionRepository.findOne({
                    id: s.interventionId,
                  });

                  // Process each POP (Proof of Practice) associated with intervention
                  const popPromises = intervention.pop.map(async (pop) => {
                    let Database;
                    try {
                      // Load database model for POP
                      Database = require(`../database/models/${pop.popName}`);
                      // Find POP document by season ID
                      const find = await Database.findOne({ seasonId: s.id });

                      // Return status message based on POP submission
                      if (find) {
                        return {
                          status: true,
                          name: pop.popName,
                          msg: `${pop.popName} is submitted`,
                        };
                      }
                      return {
                        status: false,
                        name: pop.popName,
                        msg: `${pop.popName} is not submitted`,
                      };
                    } catch (error) {
                      console.log(error);
                    }
                  });

                  // Add season details to plot's seasons array
                  plot.seasons.push({
                    ...removeFieldsFromObject(s._doc, [], false),
                    seasonId: s.id,
                    farmerName: f.farmerName,
                    farmerCode: f.farmerCode,
                    interventionDetails: intervention ? intervention : [],
                    popStatus: await Promise.all(popPromises),
                  });
                }

                // Add plot to farmer's plots array
                farmer.plots.push(plot);
              }

              // Add farmer to project's farmers array
              project.farmers.push(farmer);
            }

            // Add project to projects array
            projects.push(project);
          }
        }

        // Update data object with projects information
        data.projects = projects;
      }

      // Return successful response with fetched data and season IDs
      return { status: true, msg: "Fetched successfully", data, seasonIds };
    } catch (error) {
      // Return error response if an error occurs
      return { status: false, msg: "An error occurred", error };
    }
  }

  async DCDataUpdate(id) {
    try {
      // Find data collector (DC) by id
      const dc = await DCRepository.findOne({ id }).lean(); // Use .lean() to avoid Mongoose metadata

      // If DC is not found, return error message
      if (!dc) {
        return { status: false, msg: "DC not found" };
      }

      // Remove sensitive fields from DC document
      let data = removeFieldsFromObject(dc, [], false);
      let projects = [];
      let seasonIds = [];

      // If DC is associated with projects, fetch project details
      if (dc.projects.length > 0) {
        const projectIds = dc.projects.map((proj) => proj.projectId);

        // Fetch all projects in one call
        const projectsData = await ProjectRepository.find({
          id: { $in: projectIds },
        }).lean(); // Use .lean() to return plain JavaScript objects

        if (projectsData.length > 0) {
          // Collect all relevant IDs for villages, interventions, farmers, and plots in parallel
          let blockIds = [];
          let cropInterventionIds = [];
          let farmerIds = [];
          let plotIds = [];
          const projectStatisticsMap = {};
          for (const project of projectsData) {
            const dashboardOverview = await this.getDashboardOverview({
              user: {
                id,
                role: "DataCollector",
              },
              query: {
                projectId: project.id,
              }
            });

            projectStatisticsMap[project.id] = dashboardOverview?.status
              ? dashboardOverview.data
              : {
                  projectId: project.id,
                  projectName: project.name,
                  farmerStatistics: {
                    totalFarmers: 0,
                    verifiedFarmers: 0,
                    pendingFarmers: 0,
                    unverifiedFarmers: 0,
                  },
                  plotStatistics: {
                    totalPlots: 0,
                    verifiedPlots: 0,
                    pendingPlots: 0,
                    unverifiedPlots: 0,
                    totalAreaInAcres: 0,
                    verifiedAreaInAcres: 0,
                    pendingAreaInAcres: 0,
                    unverifiedAreaInAcres: 0,
                  },
                  fieldStatistics: {
                    totalPlots: 0,
                    verifiedPlots: 0,
                    pendingPlots: 0,
                    unverifiedPlots: 0,
                    totalAreaInAcres: 0,
                    verifiedAreaInAcres: 0,
                    pendingAreaInAcres: 0,
                    unverifiedAreaInAcres: 0,
                  },
                  tasksStatistics: {
                    unverifiedFields: 0,
                  },
                };
            for (const region of project.regions || []) {
              blockIds.push(
                ...(region.blocks || []).map((block) => block.blockId),
              );
            }
            for (const crop of project.crops || []) {
              cropInterventionIds.push(
                ...(crop.interventions || []).map((iv) => iv.interventionId),
              );
            }
          }

          // Fetch villages, interventions, and farmers in parallel
          const [villages, interventions, farmersData, notifications] =
            await Promise.all([
              VillageRepository.find({
                blockId: { $in: blockIds },
              }).lean(),

              InterventionRepository.find({
                id: { $in: cropInterventionIds },
              }).lean(),

              FarmerRepository.find({
                projectId: { $in: projectIds },
                dcId: id,
              }).lean(),

              DataCollectorNotificationRepository.find({
                dataCollectorId: id,
                projectId: { $in: projectIds },
                isRead: false,
                fieldStatus: FIELD_STATUS.UNVERIFIED,
              }).lean(),
            ]);

          const villageMap = {};
          villages.forEach((village) => {
            villageMap[village.blockId] = villageMap[village.blockId] || [];
            villageMap[village.blockId].push({
              blockId: village.blockId,
              villageName: village.name,
              villageId: village.id,
              status: village.status,
            });
          });

          const interventionMap = {};
          interventions.forEach((intervention) => {
            interventionMap[intervention.id] = intervention;
          });

          farmersData.forEach((farmer) => {
            farmerIds.push(farmer.id);
          });
          const projectTasksMap = {};

          for (const notif of notifications) {
            const projectId = notif.projectId;

            if (!projectTasksMap[projectId]) {
              projectTasksMap[projectId] = {
                totalTasks: 0,
                farmers: {},
              };
            }

            const farmerKey = notif.farmerId;

            if (!projectTasksMap[projectId].farmers[farmerKey]) {
              projectTasksMap[projectId].farmers[farmerKey] = {
                farmerId: notif.farmerId,
                farmerName: notif.farmerName,
                noOfUnverifiedFields: 0,
                unverifiedFields: [],
              };
            }

            projectTasksMap[projectId].farmers[farmerKey].unverifiedFields.push(
              {
                id: notif.id,
                fieldName: notif.fieldName,
                fieldValue: notif.fieldValue,
                resourceId: notif.resourceId,
                operationId: notif.operationId,
                resourceName: notif.resourceName,
                fieldStatus: notif.fieldStatus,
                isRead: notif.isRead,
                createdAt: notif.createdAt,
                updatedAt: notif.updatedAt,
              },
            );

            projectTasksMap[projectId].farmers[farmerKey]
              .noOfUnverifiedFields++;

            projectTasksMap[projectId].totalTasks++;
          }

          Object.keys(projectTasksMap).forEach((projectId) => {
            projectTasksMap[projectId].farmers = Object.values(
              projectTasksMap[projectId].farmers,
            );
          });
          // Fetch all plots in one go
          const plots = await PlotRepository.find({
            farmerId: { $in: farmerIds },
          }).lean(); // .lean() for plain objects
          plots.forEach((plot) => {
            plotIds.push(plot.id);
          });

          // Fetch soil information and seasons in parallel
          const [soilInformations, seasons] = await Promise.all([
            SoilInformationRepository.find({ plotId: { $in: plotIds } }).lean(), // .lean() for plain objects
            SeasonRepository.find({ plotId: { $in: plotIds } }).lean(), // .lean() for plain objects
          ]);

          const soilInfoMap = {};
          soilInformations.forEach((soilInfo) => {
            soilInfoMap[soilInfo.plotId] = soilInfoMap[soilInfo.plotId] || [];
            soilInfoMap[soilInfo.plotId].push(soilInfo);
          });

          const seasonMap = {};
          const seasonInterventionIds = [];
          seasons.forEach((season) => {
            seasonMap[season.plotId] = seasonMap[season.plotId] || [];
            seasonMap[season.plotId].push(season);
            seasonIds.push(season.id);
            seasonInterventionIds.push(season.interventionId);
          });

          // Fetch interventions related to the seasons
          const seasonInterventions = await InterventionRepository.find({
            id: { $in: seasonInterventionIds },
          }).lean(); // .lean() for plain objects
          const seasonInterventionMap = {};
          seasonInterventions.forEach((intervention) => {
            seasonInterventionMap[intervention.id] = intervention;
          });

          // Process the projects, farmers, plots, and interventions
          for (const project of projectsData) {
            const projectData = removeFieldsFromObject(
              { ...project, farmers: [] }, // No _doc, just plain objects
              [],
              false,
            );

            // Process regions
            projectData.regions = (project.regions || []).map((region) => ({
              ...region,
              villages: (region.blocks || []).reduce((acc, block) => {
                return acc.concat(villageMap[block.blockId] || []);
              }, []), // Ensure that the villages array is populated
            }));

            // Process crops and interventions
            projectData.crops = (project.crops || []).map((crop) => ({
              ...crop,
              interventions: (crop.interventions || []).map(
                (iv) => interventionMap[iv.interventionId],
              ),
            }));

            // Process farmers and plots
            // Process farmers and plots
            // Process farmers and plots
            projectData.farmers = farmersData
              .filter((farmer) => farmer.projectId === project.id)
              .map((farmer) => {
                const farmerData = removeFieldsFromObject(farmer, [], false); // No _doc, just plain objects
                farmerData.plots = (
                  plots.filter((plot) => plot.farmerId === farmer.id) || []
                ).map((plot) => {
                  const plotData = removeFieldsFromObject(plot, [], false);
                  plotData.soilInformations = soilInfoMap[plot.id] || [];

                  // Add full farmer details to each season within plotData.seasons
                  plotData.seasons =
                    seasonMap[plot.id]?.map((season) => ({
                      ...season,
                      ...farmer, // Spread the entire farmer object here
                      interventionDetails:
                        seasonInterventionMap[season.interventionId] || {},
                      popStatus: seasonInterventionMap[season.interventionId]
                        ? seasonInterventionMap[season.interventionId].pop.map(
                            (pop) => {
                              return {
                                status: true,
                                name: pop.popName,
                                msg: `${pop.popName} is submitted`,
                              };
                            },
                          )
                        : [],
                    })) || [];

                  return plotData;
                });
                return farmerData;
              });

            projectData.statistics = projectStatisticsMap[project.id];
            projectData.tasks = projectTasksMap[project.id] || {
              totalTasks: 0,
              farmers: [],
            };
            projects.push(projectData);
          }

          // Update data object with projects information
          data.projects = projects;
        }
      }

      // Return successful response with fetched data and season IDs
      return { status: true, msg: "Fetched successfully", data, seasonIds };
    } catch (error) {
      // Return error response if an error occurs
      return { status: false, msg: "An error occurred", error };
    }
  }
  // async POPData(seasonIds, manditaryData = false) {
  //   // Initialize an empty array to store data
  //   let data = [];

  //   // Iterate through each season ID in seasonIds array
  //   for (const id of seasonIds) {
  //     // Initialize an empty object for storing results related to each season ID
  //     let result = {};

  //     // Iterate through each key in POP_RESOURCES_DATA object
  //     for (const key of Object.keys(POP_RESOURCES_DATA)) {
  //       let Database;
  //       try {
  //         // Attempt to load the database model for current key
  //         Database = require(`../database/models/${key}`);
  //       } catch (error) {
  //         // Return error response if loading database model fails
  //         return { status: false, msg: `Error loading ${key} resource`, error };
  //       }

  //       // Find document in database model based on seasonId
  //       const res = await Database.findOne({ seasonId: id });

  //       // If mandatory data is specified and document is found
  //       if (res && manditaryData) {
  //         // Merge manditaryData with fields removed from res._doc
  //         result[key] = {
  //           ...manditaryData,
  //           ...removeFieldsFromObject(res._doc, [
  //             "id",
  //             "seasonId",
  //             "plotId",
  //             "farmerId",
  //           ]),
  //         };
  //       } else {
  //         // If mandatory data is not specified or document is not found, add result with removed fields
  //         res
  //           ? (result[key] = removeFieldsFromObject({ ...res._doc }, [], false))
  //           : null;
  //       }
  //     }

  //     // Push result object for current season ID to data array
  //     data.push(result);
  //   }

  //   // Return success or failure response based on whether data array has elements
  //   if (!!data) {
  //     return { status: true, msg: "Fetched successfully", data };
  //   } else {
  //     return { status: false, msg: "No resources found" };
  //   }
  // }
  async POPData(seasonIds, manditaryData = false) {
    // Check if seasonIds is valid
    if (!Array.isArray(seasonIds) || seasonIds.length === 0) {
      return { status: false, msg: "Invalid or empty seasonIds provided" };
    }

    try {
      const { data } = await this._getPOPResourcesBySeasonIds(
        seasonIds,
        manditaryData,
      );

      // Return success or failure response based on whether data array has elements
      return data.length > 0
        ? { status: true, msg: "Fetched successfully", data }
        : { status: false, msg: "No resources found" };
    } catch (error) {
      return {
        status: false,
        msg: "An error occurred while fetching data",
        error,
      };
    }
  }

  async _getPOPResourcesBySeasonIds(seasonIds, manditaryData = false) {
    const allResults = {};
    const rawResults = {};

    await Promise.all(
      Object.keys(POP_RESOURCES_DATA).map(async (key) => {
        const Database = require(`../database/models/${key}`);
        const resources = await Database.find({
          seasonId: { $in: seasonIds },
        }).lean();

        resources.forEach((res) => {
          const seasonId = res.seasonId;

          if (!allResults[seasonId]) {
            allResults[seasonId] = {};
          }

          if (!rawResults[seasonId]) {
            rawResults[seasonId] = {};
          }

          rawResults[seasonId][key] = res;
          allResults[seasonId][key] = manditaryData
            ? {
                ...manditaryData,
                ...removeFieldsFromObject(res, [
                  "id",
                  "seasonId",
                  "plotId",
                  "farmerId",
                ]),
              }
            : removeFieldsFromObject(res, [], false);
        });
      }),
    );

    return {
      data: seasonIds.map((seasonId) => allResults[seasonId] || {}),
      allResults,
      rawResults,
    };
  }

  _calculateCultivationCostFromResource(resource) {
    let total = 0;

    if (!resource) {
      return total;
    }

    if (resource.operations) {
      for (let operation of resource.operations) {
        let op = operation.operationItems;

        total += op?.chemicals?.length
          ? op.chemicals.reduce((av, cv) => av + Number(cv.costOfChemical), 0)
          : 0;
        total += op?.fertilizer?.length
          ? op.fertilizer.reduce(
              (av, cv) => av + Number(cv.costOfTheFertilizer),
              0,
            )
          : 0;
        total += op.unitCostPerAcre ? Number(op.unitCostPerAcre) : 0;
        total += op.fuelCostPerAcre ? Number(op.fuelCostPerAcre) : 0;
        total += op.contractual ? Number(op.costPerAcre) : 0;
        total += op.isMachineHired ? Number(op.machineRentPerAcre) : 0;

        if (op.isLabour) {
          let hiredMaleLaboursFee = 0;
          let hiredFemaleLaboursFee = 0;
          let domesticMaleLaboursFee = 0;
          let domesticFemaleLaboursFee = 0;

          if (op.hiredMaleLabours)
            hiredMaleLaboursFee =
              Number(op.hiredMaleLabours) * Number(op.wagesPerDayPerMale);
          if (op.hiredFemaleLabours)
            hiredFemaleLaboursFee =
              Number(op.hiredFemaleLabours) * Number(op.wagesPerDayPerFemale);
          if (op.domesticMaleLabours)
            domesticMaleLaboursFee =
              Number(op.domesticMaleLabours) * Number(op.wagesPerDayPerMale);
          if (op.domesticFemaleLabours)
            domesticFemaleLaboursFee =
              Number(op.domesticFemaleLabours) *
              Number(op.wagesPerDayPerFemale);

          total +=
            hiredMaleLaboursFee +
            hiredFemaleLaboursFee +
            domesticFemaleLaboursFee +
            domesticMaleLaboursFee;
        }
      }

      return total;
    }

    total += resource.contractual ? Number(resource.costPerAcre) : 0;
    total += resource.isMachineHired ? Number(resource.machineRentPerAcre) : 0;
    total += resource.seedQuantityPerAcre
      ? Number(resource.amountAcurredForSeedInKG) *
        Number(resource.seedQuantityPerAcre)
      : 0;
    total += resource?.chemicalBioAgentCostPerAcre
      ? Number(resource.chemicalBioAgentCostPerAcre)
      : 0;
    total += resource.transportationCostForUsingVehicle
      ? Number(resource.transportationCostForUsingVehicle)
      : 0;
    total += resource.totalAmountForPurchasingTheMaterialPerAcre
      ? Number(resource.totalAmountForPurchasingTheMaterialPerAcre)
      : 0;
    total += resource.transportationCostFromHarvestToStorage
      ? Number(resource.transportationCostFromHarvestToStorage)
      : 0;
    total += resource.packingCostPerAcre
      ? Number(resource.packingCostPerAcre)
      : 0;

    if (resource.isLabour) {
      let hiredMaleLaboursFee = 0;
      let hiredFemaleLaboursFee = 0;
      let domesticMaleLaboursFee = 0;
      let domesticFemaleLaboursFee = 0;

      if (resource.hiredMaleLabours)
        hiredMaleLaboursFee =
          Number(resource.hiredMaleLabours) *
          Number(resource.wagesPerDayPerMale);
      if (resource.hiredFemaleLabours)
        hiredFemaleLaboursFee =
          Number(resource.hiredFemaleLabours) *
          Number(resource.wagesPerDayPerFemale);
      if (resource.domesticMaleLabours)
        domesticMaleLaboursFee =
          Number(resource.domesticMaleLabours) *
          Number(resource.wagesPerDayPerMale);
      if (resource.domesticFemaleLabours)
        domesticFemaleLaboursFee =
          Number(resource.domesticFemaleLabours) *
          Number(resource.wagesPerDayPerFemale);

      total +=
        hiredMaleLaboursFee +
        hiredFemaleLaboursFee +
        domesticFemaleLaboursFee +
        domesticMaleLaboursFee;
    }

    return total;
  }

  _buildCultivationCostResponse(resourcesByKey = {}) {
    const data = Object.keys(POP_RESOURCES_DATA).map((key) => ({
      popName: key,
      cost: this._calculateCultivationCostFromResource(resourcesByKey[key]),
    }));

    return { status: true, msg: "Fetched successfully", data };
  }
  //filter based on the state id district id block id village id
  async DCDataUpdateFilter(req) {
    try {
      const {
        stateId,
        districtId,
        blockId,
        villageId,
        cultivationYear,
        seasonName,
      } = req.body; // Expecting villageId to be an array
      const id = req.query.id ? req.query.id : req.user.id;

      // Find data collector (DC) by id
      const dc = await DCRepository.findOne({ id }).lean();

      // If DC is not found, return error message
      if (!dc) {
        return { status: false, msg: "DC not found" };
      }

      if (
        !stateId ||
        !districtId ||
        !blockId ||
        !villageId ||
        !Array.isArray(villageId) ||
        !cultivationYear ||
        !seasonName
      ) {
        return {
          status: false,
          msg: `Missing required parameters or villageId must be an array`,
        };
      }

      // Ensure village-based filtering is strictly applied
      const validVillages = await VillageRepository.find({
        id: { $in: villageId },
      }).lean();
      const validVillageIds = validVillages.map((village) => village.id);

      if (validVillageIds.length === 0) {
        return {
          status: false,
          msg: "No valid villages found for the provided villageId(s)",
        };
      }

      // Remove sensitive fields from DC document
      let data = removeFieldsFromObject(dc, [], false);
      let projects = [];
      let seasonIds = [];

      // If DC is associated with projects, fetch project details
      if (dc.projects.length > 0) {
        const projectIds = dc.projects.map((proj) => proj.projectId);

        // Fetch all projects in one call
        const projectsData = await ProjectRepository.find({
          id: { $in: projectIds },
          regions: {
            $elemMatch: {
              blocks: {
                $elemMatch: {
                  blockId: blockId,
                },
              },
            },
          },
        }).lean();

        if (projectsData.length > 0) {
          let blockIds = [];
          let cropInterventionIds = [];
          let farmerIds = [];
          let plotIds = [];
          const projectStatisticsMap = {};
          for (const project of projectsData) {
            const dashboardOverview = await this.getDashboardOverview({
              user: {
                id,
                role: "DataCollector",
              },
              query: {
                projectId: project.id,
              },
              body: {
                stateId,
                districtId,
                blockId,
                villageId,
              },
            });

            projectStatisticsMap[project.id] = dashboardOverview?.status
              ? dashboardOverview.data
              : {
                  projectId: project.id,
                  projectName: project.name,
                  farmerStatistics: {
                    totalFarmers: 0,
                    verifiedFarmers: 0,
                    pendingFarmers: 0,
                    unverifiedFarmers: 0,
                  },
                  plotStatistics: {
                    totalPlots: 0,
                    verifiedPlots: 0,
                    pendingPlots: 0,
                    unverifiedPlots: 0,
                    totalAreaInAcres: 0,
                    verifiedAreaInAcres: 0,
                    pendingAreaInAcres: 0,
                    unverifiedAreaInAcres: 0,
                  },
                  fieldStatistics: {
                    totalPlots: 0,
                    verifiedPlots: 0,
                    pendingPlots: 0,
                    unverifiedPlots: 0,
                    totalAreaInAcres: 0,
                    verifiedAreaInAcres: 0,
                    pendingAreaInAcres: 0,
                    unverifiedAreaInAcres: 0,
                  },
                  tasksStatistics: {
                    unverifiedFields: 0,
                  },
                };
            for (const region of project.regions || []) {
              blockIds.push(
                ...(region.blocks || []).map((block) => block.blockId),
              );
            }
            for (const crop of project.crops || []) {
              cropInterventionIds.push(
                ...(crop.interventions || []).map((iv) => iv.interventionId),
              );
            }
          }

          // Fetch villages, interventions, and farmers in parallel
          const [villages, interventions, farmersData, notifications] =
            await Promise.all([
              VillageRepository.find({
                blockId: { $in: blockIds },
                id: { $in: validVillageIds },
              }).lean(),

              InterventionRepository.find({
                id: { $in: cropInterventionIds },
              }).lean(),

              FarmerRepository.find({
                projectId: { $in: projectIds },
                dcId: id,
                villageId: { $in: validVillageIds },
              }).lean(),

              DataCollectorNotificationRepository.find({
                dataCollectorId: id,
                projectId: { $in: projectIds },
                isRead: false,
                fieldStatus: FIELD_STATUS.UNVERIFIED,
              }).lean(),
            ]);

          const villageMap = {};
          villages.forEach((village) => {
            villageMap[village.blockId] = villageMap[village.blockId] || [];
            villageMap[village.blockId].push({
              blockId: village.blockId,
              villageName: village.name,
              villageId: village.id,
              status: village.status,
            });
          });

          const interventionMap = {};
          interventions.forEach((intervention) => {
            interventionMap[intervention.id] = intervention;
          });

          farmersData.forEach((farmer) => {
            farmerIds.push(farmer.id);
          });
          const projectTasksMap = {};

          for (const notif of notifications) {
            const projectId = notif.projectId;

            if (!projectTasksMap[projectId]) {
              projectTasksMap[projectId] = {
                totalTasks: 0,
                farmers: {},
              };
            }

            const farmerKey = notif.farmerId;

            if (!projectTasksMap[projectId].farmers[farmerKey]) {
              projectTasksMap[projectId].farmers[farmerKey] = {
                farmerId: notif.farmerId,
                farmerName: notif.farmerName,
                noOfUnverifiedFields: 0,
                unverifiedFields: [],
              };
            }

            projectTasksMap[projectId].farmers[farmerKey].unverifiedFields.push(
              {
                id: notif.id,
                fieldName: notif.fieldName,
                fieldValue: notif.fieldValue,
                resourceId: notif.resourceId,
                operationId: notif.operationId,
                resourceName: notif.resourceName,
                fieldStatus: notif.fieldStatus,
                isRead: notif.isRead,
                createdAt: notif.createdAt,
                updatedAt: notif.updatedAt,
              },
            );

            projectTasksMap[projectId].farmers[farmerKey]
              .noOfUnverifiedFields++;

            projectTasksMap[projectId].totalTasks++;
          }

          Object.keys(projectTasksMap).forEach((projectId) => {
            projectTasksMap[projectId].farmers = Object.values(
              projectTasksMap[projectId].farmers,
            );
          });
          // Fetch all plots in one go
          const plots = await PlotRepository.find({
            farmerId: { $in: farmerIds },
          }).lean();
          plots.forEach((plot) => {
            plotIds.push(plot.id);
          });

          // Fetch soil information and seasons in parallel
          const [soilInformations, seasons] = await Promise.all([
            SoilInformationRepository.find({ plotId: { $in: plotIds } }).lean(),
            SeasonRepository.find({
              plotId: { $in: plotIds },
              cultivationYear: cultivationYear,
              seasonName: seasonName,
            }).lean(),
          ]);

          const soilInfoMap = {};
          soilInformations.forEach((soilInfo) => {
            soilInfoMap[soilInfo.plotId] = soilInfoMap[soilInfo.plotId] || [];
            soilInfoMap[soilInfo.plotId].push(soilInfo);
          });

          const seasonMap = {};
          const seasonInterventionIds = [];
          seasons.forEach((season) => {
            seasonMap[season.plotId] = seasonMap[season.plotId] || [];
            seasonMap[season.plotId].push(season);
            seasonIds.push(season.id);
            seasonInterventionIds.push(season.interventionId);
          });

          // Fetch interventions related to the seasons
          const seasonInterventions = await InterventionRepository.find({
            id: { $in: seasonInterventionIds },
          }).lean();
          const seasonInterventionMap = {};
          seasonInterventions.forEach((intervention) => {
            seasonInterventionMap[intervention.id] = intervention;
          });

          // Process the projects, farmers, plots, and interventions
          for (const project of projectsData) {
            const projectData = removeFieldsFromObject(
              { ...project, farmers: [] }, // No _doc, just plain objects
              [],
              false,
            );

            // Process regions
            projectData.regions = (project.regions || []).map((region) => ({
              ...region,
              villages: (region.blocks || []).reduce((acc, block) => {
                return acc.concat(villageMap[block.blockId] || []);
              }, []), // Ensure that the villages array is populated
            }));

            // Process crops and interventions
            projectData.crops = (project.crops || []).map((crop) => ({
              ...crop,
              interventions: (crop.interventions || []).map(
                (iv) => interventionMap[iv.interventionId],
              ),
            }));

            // Process farmers and plots
            projectData.farmers = farmersData
              .filter((farmer) => farmer.projectId === project.id)
              .map((farmer) => {
                const farmerData = removeFieldsFromObject(farmer, [], false); // No _doc, just plain objects
                farmerData.aadhaarPhotoFront =
                  farmer?.aadhaarPhotoFront?.url || "";
                farmerData.aadhaarPhotoBack =
                  farmer?.aadhaarPhotoBack?.url || "";
                  farmerData.aadhaarPhoto = farmer?.aadhaarPhoto?.url || "";
                farmerData.plots = (
                  plots.filter((plot) => plot.farmerId === farmer.id) || []
                ).map((plot) => {
                  const plotData = removeFieldsFromObject(plot, [], false);
                  plotData.soilInformations = soilInfoMap[plot.id] || [];

                  // Add full farmer details to each season within plotData.seasons
                  plotData.seasons =
                    seasonMap[plot.id]?.map((season) => ({
                      ...season,
                      ...farmer, // Spread the entire farmer object here
                      interventionDetails:
                        seasonInterventionMap[season.interventionId] || {},
                      popStatus: seasonInterventionMap[season.interventionId]
                        ? seasonInterventionMap[season.interventionId].pop.map(
                            (pop) => {
                              return {
                                status: true,
                                name: pop.popName,
                                msg: `${pop.popName} is submitted`,
                              };
                            },
                          )
                        : [],
                    })) || [];

                  return plotData;
                });
                return farmerData;
              });
            projectData.statistics = projectStatisticsMap[project.id];

            projectData.tasks = projectTasksMap[project.id] || {
              totalTasks: 0,
              farmers: [],
            };
            projects.push(projectData);
          }

          // Update data object with projects information
          data.projects = projects;
        }
      }

      // Return successful response with fetched data and season IDs
      return { status: true, msg: "Fetched successfully", data, seasonIds };
    } catch (error) {
      // Return error response if an error occurs
      console.error("Error fetching data: ", error);
      return { status: false, msg: "An error occurred", error };
    }
  }

  async UpdateOrCreatePops(req) {
    // Extract user details from request
    const { _id, fullName } = req.user;

    // Extract offlineData from request body
    const { offlineData } = req.body;

    let allSkippedFields = new Set();

    // Check if offlineData exists
    if (!!offlineData) {
      // Iterate through each key in offlineData object
      for (const key of Object.keys(offlineData)) {
        let Database;
        try {
          // Load database model for current key
          Database = require(`../database/models/${key}`);

          // Iterate through each entry (inputs) in offlineData[key] array
          for (const inputs of offlineData[key]) {
            // Ensure operations have objectId if missing
            if (inputs.operations && Array.isArray(inputs.operations)) {
              inputs.operations.forEach((operation) => {
                if (!operation.objectId) {
                  operation.objectId = operation._id || uuidv4();
                }
              });
            }

            // Check if inputs contain an id field to determine if data exists
            const exist = inputs.id
              ? await Database.findOne({ id: inputs.id })
              : null;

            // If data exists (update operation)
            if (exist) {
              // Update metadata fields
              inputs.updatedByName = fullName;
              inputs.updatedById = _id;

              let updateQuery = { $set: inputs };
              const { auditLogs, verifiedFields } = buildEditAuditLogs(
                exist,
                inputs,
                req.user,
              );
              if (verifiedFields && verifiedFields.length > 0) {
                verifiedFields.forEach((f) => allSkippedFields.add(f));
              }
              if (auditLogs.length > 0) {
                updateQuery.$push = { auditLogs: { $each: auditLogs } };
              }

              // Update document in database and retrieve updated data
              const data = await Database.findOneAndUpdate(
                { id: exist.id },
                updateQuery,
                { new: true, useFindAndModify: false },
              );

              // Handle successful update
              if (data) {
                // Handle operations associated with data
                if (data.operations && data.operations.length > 0) {
                  for (const operation of data.operations) {
                    // Call operationDate function to update operation details
                    const { status, msg } = await operationDate(
                      {
                        id: operation.objectId,
                        dateOfOperation:
                          operation.operationItems.dateOfOperation ||
                          operation.operationItems.dateOfApplication,
                        updatedAt: data.updatedAt,
                        seasonId: data.seasonId,
                      },
                      POP_RESOURCES_DATA[key] + ` (${operation.operationName})`,
                    );

                    // Return error if operationDate fails
                    if (!status) {
                      return {
                        status: true,
                        msg: "Failed to Note operation date. please update the data with same values",
                        errorMsg: msg,
                        data,
                      };
                    }
                  }
                } else {
                  // Call operationDate function for data without operations
                  const { status, msg } = await operationDate(
                    data,
                    POP_RESOURCES_DATA[key],
                  );

                  // Return error if operationDate fails
                  if (!status) {
                    return {
                      status: true,
                      msg: "Failed to Note operation date. please update the data with same values",
                      errorMsg: msg,
                      data,
                    };
                  }
                }
              } else {
                // Return error if update fails
                return { status: false, msg: "Failed to update" };
              }
            } else {
              // Check if seasonId exists to determine if season data exists
              const ifSeasonExist = inputs.seasonId
                ? await Database.find({ seasonId: inputs.seasonId })
                : null;

              // If season data exists (update operation)
              if (ifSeasonExist && ifSeasonExist.length) {
                // Update metadata fields
                inputs.updatedByName = fullName;
                inputs.updatedById = _id;

                let updateQuery = { $set: inputs };
                const { auditLogs, verifiedFields } = buildEditAuditLogs(
                  ifSeasonExist[0],
                  inputs,
                  req.user,
                );
                if (verifiedFields && verifiedFields.length > 0) {
                  verifiedFields.forEach((f) => allSkippedFields.add(f));
                }
                if (auditLogs.length > 0) {
                  updateQuery.$push = { auditLogs: { $each: auditLogs } };
                }

                // Update document in database and retrieve updated data
                const data = await Database.findOneAndUpdate(
                  { seasonId: inputs.seasonId },
                  updateQuery,
                  { new: true, useFindAndModify: false },
                );

                // Handle successful update
                if (data) {
                  // Handle operations associated with data
                  if (data.operations && data.operations.length > 0) {
                    for (const operation of data.operations) {
                      // Call operationDate function to update operation details
                      const { status, msg } = await operationDate(
                        {
                          id: operation.objectId,
                          dateOfOperation:
                            operation.operationItems.dateOfOperation ||
                            operation.operationItems.dateOfApplication,
                          updatedAt: data.updatedAt,
                          seasonId: data.seasonId,
                        },
                        POP_RESOURCES_DATA[key] +
                          ` (${operation.operationName})`,
                      );

                      // Return error if operationDate fails
                      if (!status) {
                        return {
                          status: true,
                          msg: "Failed to Note operation date. please update the data with same values",
                          errorMsg: msg,
                          data,
                        };
                      }
                    }
                  } else {
                    // Call operationDate function for data without operations
                    const { status, msg } = await operationDate(
                      data,
                      POP_RESOURCES_DATA[key],
                    );

                    // Return error if operationDate fails
                    if (!status) {
                      return {
                        status: true,
                        msg: "Failed to Note operation date. please update the data with same values",
                        errorMsg: msg,
                        data,
                      };
                    }
                  }
                } else {
                  // Return error if update fails
                  return { status: false, msg: "Failed to update" };
                }
              } else {
                // Data doesn't exist (create operation)

                // Update metadata fields
                inputs.addedByName = fullName;
                inputs.addedById = _id;

                // Create new document in database
                const data = await Database.create(inputs);

                // Handle successful creation
                if (data) {
                  // Handle operations associated with data
                  if (data.operations && data.operations.length > 0) {
                    for (const operation of data.operations) {
                      // Call operationDate function to update operation details
                      const { status, msg } = await operationDate(
                        {
                          id: operation.objectId,
                          dateOfOperation:
                            operation.operationItems.dateOfOperation ||
                            operation.operationItems.dateOfApplication,
                          updatedAt: data.updatedAt,
                          seasonId: data.seasonId,
                        },
                        POP_RESOURCES_DATA[key] +
                          ` (${operation.operationName})`,
                      );

                      // Return error if operationDate fails
                      if (!status) {
                        return {
                          status: true,
                          msg: "Failed to Note operation date. please update the data with same values",
                          errorMsg: msg,
                          data,
                        };
                      }
                    }
                  } else {
                    // Call operationDate function for data without operations
                    const { status, msg } = await operationDate(
                      data,
                      POP_RESOURCES_DATA[key],
                    );

                    // Return error if operationDate fails
                    if (!status) {
                      return {
                        status: true,
                        msg: "Failed to Note operation date. please update the data with same values",
                        errorMsg: msg,
                        data,
                      };
                    }
                  }
                } else {
                  // Return error if creation fails
                  return { status: false, msg: "Failed to add" };
                }
              }
            }
          }
        } catch (error) {
          // Return error if loading database model fails
          return { status: false, msg: `Error loading ${key} resource`, error };
        }
      }
      // Return success message if all operations are successful
      let msg = "Data Synced";
      if (allSkippedFields.size > 0) {
        msg = `Data Synced. Some fields could not be edited because they are verified: ${Array.from(
          allSkippedFields,
        ).join(", ")}`;
      }
      return { status: true, msg };
    } else {
      // Return error if offlineData is empty
      return { status: false, msg: "Got empty data" };
    }
  }
  // old one
  async FarmersReportWithPOPs(query, body) {
    try {
      const {
        start,
        villageId,
        blockId,
        districtId,
        stateId,
        end,
        projectIds,
        dcId,
        farmerNames,
        farmerMobiles,
        // cropId,
        // cropTypeId,
        cultivationYear,
        seasonName,
      } = body;
      const { clientId } = query;
      let params = { ...query };

      // Adjust query parameters based on date range if provided
      if (start && end) {
        params.createdAt = {
          $gte: new Date(`${start}T00:00:00.000Z`),
          $lte: new Date(`${end}T23:59:59.999Z`),
        };
      }
      // Add projectIds filter if provided
      if (projectIds && projectIds.length > 0) {
        params.projectId = { $in: projectIds };
      }
      if (stateId) params.stateId = stateId;
      if (districtId && districtId.length > 0)
        params.districtId = { $in: districtId };
      if (blockId && blockId.length > 0) params.blockId = { $in: blockId };
      if (villageId && villageId.length > 0)
        params.villageId = { $in: villageId };
      if (dcId && dcId.length > 0) params.dcId = { $in: dcId };
      // Initialize arrays to store fetched data
      const dataCollections = {
        registration: [],
        farmers: [],
        plotDetails: [],
        soliInformations: [],
        farmOperations: [],
        seedDetails: [],
        sowing: [],
        fertilizerApplications: [],
        nitrogenFertilizers: [],
        pumpDetails: [],
        irrigation: [],
        waterManagement: [],
        weeding: [],
        amendments: [],
        irrigationFieldObservation: [],
        fertilizerDetailsBaseline: [],
        organicAmendmentsBaseline: [],
        harvestBaseline: [],
        postHarvestBaseline: [],
        irrigationBaseline: [],
        landPreparationBaseline: [],
        soilAmendmentsBaseline: [],
        fossilFuelsBaseline: [],
        cropProtection: [],
        cropAttributes: [],
        harvesting: [],
        postHarvest: [],
        organicInputs: [],
        pesticides: [],
        fossilFuels: [],
        cleanRiseApplications: [],
        threshing: [],
        drying: [],
        storage: [],
        seasons: [],
        transplanting: [],
        finalSubmission: [],
        unMatchedFarmersNames: [],
        unMatchedFarmersMobile: [],
      };
      let projectNames = [];
      let projectsData = await ProjectRepository.find({
        id: { $in: projectIds },
      }).lean();
      for (const project of projectsData) {
        projectNames.push(project.name);
      }
      // Function to process and push data to respective collections
      const pushData = (collection, data) => {
        dataCollections[collection].push(data);
      };

      // Function to process and format POP data
      const processPopData = (popsData, commonFields) => {
        for (const pop of popsData.data) {
          const processingFunctions = {
            cropProtection: processCropProtection,
            farmOperations: processFarmOperations,
            fertilizerApplications: processFertilizerApplications,
            nitrogenFertilizers: processNitrogenFertilizers,
            postHarvest: processPostHarvest,
            organicInputs: processOrganicInputs,
            pesticides: processPesticides,
            fossilFuels: processFossilFuels,
            cleanRiseApplications: processCleanRiseApplications,
            irrigation: processIrrigation,
            waterManagement: processWaterManagement,
            fertilizerDetailsBaseline: processFertilizerDetailsBaseline,
            organicAmendmentsBaseline: processOrganicAmendmentsBaseline,
            harvestBaseline: processHarvestBaseline,
            postHarvestBaseline: processPostHarvestBaseline,
            irrigationBaseline: processIrrigationBaseline,
            landPreparationBaseline: processLandPreparationBaseline,
            soilAmendmentsBaseline: processSoilAmendmentsBaseline,
            fossilFuelsBaseline: processFossilFuelsBaseline,
            pumpdetails: processIrrigation,
            seedDetails: processSeedDetails,
            sowing: processSowing,
            amendments: processAmendments,
            weeding: processWeeding,
            cropAttributes: processCropAttributes,
            drying: processDrying,
            harvesting: processHarvesting,
            threshing: processThreshing,
            storage: processStorage,
            transplanting: processTransplanting,
            irrigationFieldObservation: processIrrigationFieldObservation,
          };

          for (const [key, func] of Object.entries(processingFunctions)) {
            if (pop[key]) func(pop[key], commonFields);
          }
        }
      };

      // Individual processing functions for each data type

      const processNitrogenFertilizers = (data, commonFields) => {
        for (const operation of data.operations) {
          pushData(
            "nitrogenFertilizers",
            formatNitrogenFertilizers(
              null,
              commonFields,
              operation,
              "Nitrogen Fertilizers",
            ),
          );
        }
      };
      const processOrganicInputs = (data, commonFields) => {
        pushData("organicInputs", formatOrganicInputs(data, commonFields));
      };
      const processPesticides = (data, commonFields) => {
        for (const operation of data.operations) {
          pushData(
            "pesticides",
            formatPesticides(null, commonFields, operation, "Pesticides"),
          );
        }
      };
      const processFossilFuels = (data, commonFields) => {
        pushData("fossilFuels", formatFossilFuels(data, commonFields));
      };
      const processCleanRiseApplications = (data, commonFields) => {
        pushData(
          "cleanRiseApplications",
          formatCleanRiseApplications(data, commonFields),
        );
      };
      const processPostHarvest = (data, commonFields) => {
        pushData("postHarvest", formatPostHarvest(data, commonFields));
      };
      const processWaterManagement = (data, commonFields) => {
        for (const operation of data.operations) {
          pushData(
            "waterManagement",
            formatWaterManagement(
              null,
              commonFields,
              operation,
              "Water Management",
            ),
          );
        }
      };
      const processCropProtection = (data, commonFields) => {
        for (const operation of data.operations) {
          for (const chemical of operation.operationItems.chemicals) {
            pushData(
              "cropProtection",
              formatOperationData(
                chemical,
                commonFields,
                operation,
                "Crop Protection",
              ),
            );
          }
        }
      };

      const processFarmOperations = (data, commonFields) => {
        for (const operation of data.operations) {
          pushData(
            "farmOperations",
            formatOperationData(
              null,
              commonFields,
              operation,
              "Farm Operations",
            ),
          );
        }
      };

      const processFertilizerApplications = (data, commonFields) => {
        for (const operation of data.operations) {
          for (const fertilizer of operation.operationItems.fertilizer) {
            pushData(
              "fertilizerApplications",
              formatOperationData(
                fertilizer,
                commonFields,
                operation,
                "Fertilizer Applications",
              ),
            );
          }
        }
      };
      const processIrrigation = (data, commonFields) => {
        for (const operation of data.operations) {
          const irrigationDetails = {
            ...commonFields,
            "Date of Operation": moment(
              operation.operationItems?.dateOfOperation,
            ).format("DD-MM-YYYY"),
            "How Many Hours/Irrigation": Number(
              operation.operationItems?.howManyHoursForIrrigation,
            ),
            "Unit Cost/Acre": operation.operationItems?.unitCostPerAcre || "", // Providing default value if not available
            "No. of Labour for Irrigation":
              operation.operationItems?.noOFLaboursForIrrigation || "", // Providing default value if not available
            "Upload date": moment(operation.createdAt).format("DD-MM-YYYY"),
            "Referance Image": operation?.operationItems?.referancePhoto?.url
              ? operation?.operationItems?.referancePhoto?.url
              : "",
            "Wages/Day (Male)": operation.operationItems?.wagesPerDayPerMale,
            "Wages/Day (Female)":
              operation.operationItems?.wagesPerDayPerFemale,
            "Domestic Male": operation.operationItems?.domesticMaleLabours,
            "Hired Male": operation.operationItems?.hiredMaleLabours,
            "Domestic Female": operation.operationItems?.domesticFemaleLabours,
            "Hired Female": operation.operationItems?.hiredFemaleLabours,
            "Place of Irrigation ": operation?.operationName || "",
          };
          let pumpDetails = {
            ...commonFields,
            "Number of Days Under Submerged Condition":
              data?.howManyDaysYouWillKeepLandUnderSubmergedCondition || "",
            "Is Controlled Irrigation Facility Available":
              data?.isControlledIrrigationFaclitiesAvalible ? "Yes" : "No",
            "Is Controlled Drainage Facility Available":
              data?.isControlledDrainageFaclitiesAvalible ? "Yes" : "No",
            "Duration of Flooding Pre-Plantation Days":
              data?.durationOfFloodingPrePlantationDays || "",
            "Pump Type": data?.pumpType || "",
            "Pump Company Name": data?.pumpCompanyName || "",
            "Pump HP": data?.pumpHP || "",
            "Source of Irrigation": data?.sourceOfIrrigation || "",
            "Diameter of Bore Outlet Pipe (Inch)":
              data?.diameterOfBoreOutletPipePumpInInches || "",
            "Depth of Borewell": data?.depthOfBorewell || "",
            "Upload date": moment(data.createdAt).format("DD-MM-YYYY"),
          };
          pushData("pumpDetails", pumpDetails);
          pushData("irrigation", irrigationDetails);
        }
      };

      const processSeedDetails = (data, commonFields) => {
        pushData("seedDetails", formatSeedDetails(data, commonFields));
      };
      const processFertilizerDetailsBaseline = (data, commonFields) => {
        pushData(
          "fertilizerDetailsBaseline",
          formatFertilizerDetailsBaseline(data, commonFields),
        );
      };
      const processOrganicAmendmentsBaseline = (data, commonFields) => {
        pushData(
          "organicAmendmentsBaseline",
          formatOrganicAmendmentsBaseline(data, commonFields),
        );
      };
      const processHarvestBaseline = (data, commonFields) => {
        pushData("harvestBaseline", formatHarvestBaseline(data, commonFields));
      };
      const processPostHarvestBaseline = (data, commonFields) => {
        pushData(
          "postHarvestBaseline",
          formatPostHarvestBaseline(data, commonFields),
        );
      };
      const processIrrigationBaseline = (data, commonFields) => {
        pushData(
          "irrigationBaseline",
          formatIrrigationBaseline(data, commonFields),
        );
      };

      const processLandPreparationBaseline = (data, commonFields) => {
        pushData(
          "landPreparationBaseline",
          formatLandPreparationBaseline(data, commonFields),
        );
      };
      const processSoilAmendmentsBaseline = (data, commonFields) => {
        pushData(
          "soilAmendmentsBaseline",
          formatSoilAmendmentsBaseline(data, commonFields),
        );
      };
      const processFossilFuelsBaseline = (data, commonFields) => {
        pushData(
          "fossilFuelsBaseline",
          formatFossilFuelsBaseline(data, commonFields),
        );
      };

      const processTransplanting = (data, commonFields) => {
        pushData("transplanting", formatTransplanting(data, commonFields));
      };
      const processSowing = (data, commonFields) => {
        pushData("sowing", formatSowing(data, commonFields));
      };
      const processIrrigationFieldObservation = (data, commonFields) => {
        for (const operation of data.operations) {
          pushData(
            "irrigationFieldObservation",
            formatIrrigationFieldObservation(
              null,
              commonFields,
              operation,
              "Irrigation Field Observation",
            ),
          );
        }
      };
      const processWeeding = (data, commonFields) => {
        pushData("weeding", formatWeeding(data, commonFields));
      };
      const processAmendments = (data, commonFields) => {
        pushData("amendments", formatAmendments(data, commonFields));
      };
      const processCropAttributes = (data, commonFields) => {
        pushData("cropAttributes", formatCropAttributes(data, commonFields));
      };

      const processDrying = (data, commonFields) => {
        pushData("drying", formatDrying(data, commonFields));
      };

      const processHarvesting = (data, commonFields) => {
        pushData("harvesting", formatHarvesting(data, commonFields));
      };

      const processThreshing = (data, commonFields) => {
        pushData("threshing", formatThreshing(data, commonFields));
      };

      const processStorage = (data, commonFields) => {
        pushData("storage", formatStorage(data, commonFields));
      };

      // Formatting functions
      const formatIrrigationFieldObservation = (
        item,
        commonFields,
        operation,
      ) => {
        const operationItems = operation?.operationItems || {};

        return {
          ...commonFields,

          "Wet - Date": operationItems?.wetDate
            ? moment(operationItems.wetDate).format("DD-MM-YYYY")
            : "",

          "Wet - Image": operationItems?.wetPhotograph?.url || "",

          "Dry - Date": operationItems?.dryDate
            ? moment(operationItems.dryDate).format("DD-MM-YYYY")
            : "",

          "Dry - Image": operationItems?.dryPhotograph?.url || "",

          "Water Logged Image":
            operationItems?.waterLoggedPhotograph?.url || "",

          "Water Depth in Plot (cm)": operationItems?.water_depth_cm ?? "",

          "Upload Date": item?.createdAt
            ? moment(item.createdAt).format("DD-MM-YYYY")
            : "",
        };
      };

      const formatAmendments = (data, commonFields) => {
        const amendmentFields = {};
        // Always include this
        amendmentFields["Used Amendments"] = data.haveYouUsedAmendments
          ? "Yes"
          : "No";

        // If amendments not used, return early

        data?.amendments_last_3yrs
          ?.sort((a, b) => a.year - b.year)
          ?.forEach((yearEntry) => {
            const year = yearEntry.year;

            yearEntry?.inputs?.forEach((input) => {
              const inputName = input.input_type
                .replace(/\//g, " ")
                .toUpperCase();

              const key = `Year ${year} - ${inputName} (Qty)`;
              amendmentFields[key] = input.quantity ?? "";
            });
          });

        return {
          ...commonFields,
          ...amendmentFields,
          "Upload date": moment(data.createdAt).format("DD-MM-YYYY"),
        };
      };
      const formatPostHarvest = (data, commonFields) => {
        return {
          ...commonFields,
          "Date of Operation": moment(data.dateOfHarvest).format("DD-MM-YYYY"),
          "Rice Yield (Quintals)": data.riceYieldInQuintals || "",
          "Rice Harvest (Quintals)": data.riceHarvestInQuintals || "",
          burningBiomassResidue: data.burningBiomassResidue ? "Yes" : "No",
          biomassResidueUsedFor: data.biomassResidueUsedFor || "",
        };
      };
      //BaseLine
      const formatHarvestBaseline = (data, commonFields) => {
        return {
          ...commonFields,
          "Date of Application": moment(data.createdAt).format("DD-MM-YYYY"),
          "Average Kharif Paddy Yield (Quintals/Acre) - 3 years ":
            data.kharifPaddyYieldPerAcreQuintals || "",
          "Average Rabi Paddy Yield (Quintals/Acre) - 3 years ":
            data.rabiPaddyYieldPerAcreQuintals || "",
        };
      };

      const formatFertilizerDetailsBaseline = (data, commonFields) => {
        return {
          ...commonFields,
          "Date of Application": moment(data.createdAt).format("DD-MM-YYYY"),
          "Whether Nitrogen Fertilizer Applied":
            data.isNitrogenFertilizerApplied,
          "Type of Fertilizer": data.typeOfFertilizer || "",
          "Kharif Season - Urea Quantity (Kg)":
            data.kharifSeason?.ureaQuantityInKg || "",
          "Kharif Season - DAP Quantity (Kg)":
            data.kharifSeason?.DAPQuantityInKg || "",
          "Rabi Season - Urea Quantity (Kg)":
            data.rabiSeason?.ureaQuantityInKg || "",
          "Rabi Season - DAP Quantity (Kg)":
            data.rabiSeason?.DAPQuantityInKg || "",
        };
      };

      const formatPostHarvestBaseline = (data, commonFields) => {
        return {
          ...commonFields,
          "Date of Application": moment(data.createdAt).format("DD-MM-YYYY"),
          "Average Crop Residue per Acre (Quintals) - Kharif":
            data.kharifCropResiduePerAcreQuintals || "",
          "Average Crop Residue per Acre (Quintals) - Rabi":
            data.rabiCropResiduePerAcreQuintals || "",
          "Is Crop Residue Burnt": data.isCropResidueBurnt,
          "If Burnt - Percentage of Crop Residue Burnt":
            data.burntPercentage || "",
          "If Burnt - Percentage of Crop Residue Left in Field":
            data.leftPercentage || "",
          "Final Use of Crop Residue": data.finalUse || "",
        };
      };
      const formatIrrigationBaseline = (data, commonFields) => {
        return {
          ...commonFields,
          "Date of Application": moment(data.createdAt).format("DD-MM-YYYY"),
          "Is Irrigation Facility Available":
            data.isIrrigationFacilitiesAvailable,
          "Source of Irrigation": data.source || "",
          "Pump Type of Bore": data.pumpTypeOfBore || "",
          "Pump HP": data.pumpHP || "",
          "Diameter of Pump": data.diameterOfPump || "",
          "Kharif Season - Number of Days Irrigated":
            data.kharifIrrigation?.numberOfDays || "",
          "Kharif Season - Average Time per Acre (Hours)":
            data.kharifIrrigation?.averageTimePerAcreInHours || "",
          "Rabi Season - Number of Days Irrigated":
            data.rabiIrrigation?.numberOfDays || "",
          "Rabi Season - Average Time per Acre (Hours)":
            data.rabiIrrigation?.averageTimePerAcreInHours || "",
        };
      };

      const formatLandPreparationBaseline = (data, commonFields) => {
        return {
          ...commonFields,
          "Date of Application": moment(data.createdAt).format("DD-MM-YYYY"),
          "Is Tillage Done in Last 3 Years": data.isTillageDoneInLast3Years,
          "Average Tillage Depth in Kharif (in cm)":
            data.averageTillageDepthinKharifInCm || "",
          "Average Tillage Depth in Rabi (in cm)":
            data.averageTillageDepthinRabiInCm || "",
          "Number of Tillage Operations": data.numberOfTillageOperations || "",
        };
      };

      const formatSoilAmendmentsBaseline = (data, commonFields) => {
        return {
          ...commonFields,
          "Calcitic Limestone/Dolomite Applied":
            data.calciticLimestoneDolomite?.isApplied,
          "Calcitic Limestone/Dolomite Quantity (Kg)":
            data.calciticLimestoneDolomite?.quantityInKg || "",
          "Date of Application of Calcitic Limestone/Dolomite": data
            .calciticLimestoneDolomite?.dateOfApplication
            ? moment(data.calciticLimestoneDolomite.dateOfApplication).format(
                "DD-MM-YYYY",
              )
            : "",
          "Biochar Applied": data.biochar?.isApplied ? "Yes" : "No",
          "Biochar Quantity (Kg)": data.biochar?.quantityInKg || "",
          "Date of Application of Biochar": data.biochar?.dateOfApplication
            ? moment(data.biochar.dateOfApplication).format("DD-MM-YYYY")
            : "",
          "Methanotrophs Applied": data.methanotrophs?.isApplied ? "Yes" : "No",
          "Methanotrophs Quantity (Kg)": data.methanotrophs?.quantityInKg || "",
          "Date of Application of Methanotrophs": data.methanotrophs
            ?.dateOfApplication
            ? moment(data.methanotrophs.dateOfApplication).format("DD-MM-YYYY")
            : "",
        };
      };

      const formatFossilFuelsBaseline = (data, commonFields) => {
        return {
          ...commonFields,
          "Is Fossil Fuel Used for Machinery":
            data.isFossilFuelUsedForMachinery,
          "Type of Fuel": data.typeOfFuel || "",
          "Kharif Season - Quantity Per Acre (Litres)":
            data.kharifSeasonQuantityPerAcreLitres || "",
          "Rabi Season - Quantity Per Acre (Litres)":
            data.rabiSeasonQuantityPerAcreLitres || "",
          "Reference Image": data.referancePhoto?.url
            ? data.referancePhoto?.url
            : "",
        };
      };

      const formatOrganicAmendmentsBaseline = (data, commonFields) => {
        return {
          ...commonFields,
          "Is Organic Amendment Applied": data.isOrganicAmendmentApplied,
          "Type of Fertilizer": data.typeOfFertilizer || "",
          "Average Kharif Quantity (Kg)": data.avgQunatityInKharifInKg || "",
          "Average Rabi Quantity (Kg)": data.avgQunatityInRabiInKg || "",
        };
      };

      const formatOrganicInputs = (data, commonFields) => {
        return {
          ...commonFields,
          "Date of Appplication": moment(data.dateOfApplication).format(
            "DD-MM-YYYY",
          ),
          "Are Organic Inputs Applied": data.isOrganicInputsApplied,
          "Organic Input Type": data.organicInputType || "",
          "Quantity Per Acre (Kg)": data.quantityInKgPerAcre || "",
          "Reference Image": data.referancePhoto?.url
            ? data.referancePhoto?.url
            : "",
        };
      };
      const formatWaterManagement = (item, commonFields, operation, type) => {
        return {
          ...commonFields,
          "Date of Operation": moment(
            operation.operationItems?.dateOfOperation,
          ).format("DD-MM-YYYY"),
          "Drainage Event": operation.operationName || "",
          "Refernce Image": operation.operationItems?.referncePhoto?.url
            ? operation.operationItems?.referncePhoto?.url
            : "",
        };
      };

      const formatPesticides = (item, commonFields, operation, type) => {
        return {
          ...commonFields,
          "Date of Application": moment(
            operation.operationItems?.dateOfApplication,
          ).format("DD-MM-YYYY"),
          "Name of the Pesticide": operation.operationItems?.nameOfThePesticide,
        };
      };

      const formatNitrogenFertilizers = (
        item,
        commonFields,
        operation,
        type,
      ) => {
        return {
          ...commonFields,
          "Date of Application": moment(
            operation.operationItems?.dateOfApplication,
          ).format("DD-MM-YYYY"),
          "Name of Fertilizer": item?.nameOfTheFertilizer || "",
          "Quantity/Acre": item?.quantityPerAcre || "",
          "Reference Image": operation.operationItems?.referancePhoto?.url
            ? operation.operationItems?.referancePhoto?.url
            : "",
        };
      };

      const formatFossilFuels = (data, commonFields) => {
        return {
          ...commonFields,
          "Date of Operation": moment(data.createdAt).format("DD-MM-YYYY"),
          "Name of Fossil Fuel in Litres":
            data.nameOfTheFossilFuelInLitres || "",
          "Quantity Per Season": data.quantityPerSeason || "",
          "Reference Image": data.referancePhoto?.url
            ? data.referancePhoto?.url
            : "",
        };
      };

      const formatCleanRiseApplications = (data, commonFields) => {
        return {
          ...commonFields,
          "Date of Operation": moment(data.dateOfApplication).format(
            "DD-MM-YYYY",
          ),
          "Name of Application": data.nameOfApplication || "",
          "Cost of Fertilizer": data.costOfFertilizer || "",
          "Quantity Per Acre": data.quantityPerAcre || "",
          "Reference Image": data.referancePhoto?.url
            ? data.referancePhoto?.url
            : "",
        };
      };

      const formatOperationData = (item, commonFields, operation, type) => {
        return {
          ...commonFields,
          "Operation Type": type,
          "Operation Name": operation.operationName,
          "Date of Operation": moment(
            operation.operationItems?.dateOfOperation,
          ).format("DD-MM-YYYY"),
          "Problem Type": operation.operationItems?.problemType,
          "Problem Name": operation.operationItems?.problemName,
          "Chemical/Fertilizer Name":
            item?.chemicalName || item?.nameOfTheFertilizer,
          Cost: item?.costOfChemical || item?.costOfTheFertilizer,
          "Quantity/Acre": item?.quantityPerAcre,
          Unit: item?.unit,
          "Tank Capacity": operation?.operationItems?.tankCapacity || "",
          Contractual: operation.operationItems?.contractual,
          "Cost/Acre": operation.operationItems?.costPerAcre,
          "Machine Type": operation.operationItems?.machineType,
          "Machine Applicapble": operation.operationItems?.isMachineHired,
          "Brand of Machine": operation.operationItems?.brandOfMachine || "",
          "Machine Status":
            operation.operationItems?.isMachineHired == true
              ? "Hired"
              : "Owned",
          "Machine Cost/Acre": operation.operationItems?.machineRentPerAcre,
          "Wages/Day (Male)": operation.operationItems?.wagesPerDayPerMale,
          "Wages/Day (Female)": operation.operationItems?.wagesPerDayPerFemale,
          "Domestic Male": operation.operationItems?.domesticMaleLabours,
          "Hired Male": operation.operationItems?.hiredMaleLabours,
          "Domestic Female": operation.operationItems?.domesticFemaleLabours,
          "Hired Female": operation.operationItems?.hiredFemaleLabours,
          Images: operation.operationItems?.referancePhoto?.url
            ? operation.operationItems?.referancePhoto?.url
            : "",
          "Upload date": moment(operation.createdAt).format("DD-MM-YYYY"),
        };
      };

      const formatSoilInformation = (soilInfo, commonFields) => {
        return {
          ...commonFields,
          "Soil Test": soilInfo.isSoilTest,
          "Soil Texture": soilInfo.soilTexture,
          "pH Level": soilInfo.phLevel,
          "Bulk Density": soilInfo.bulkDensity,
          "Organic Carbon": soilInfo.oraganicCorbon,
          "Total N": soilInfo.totalN,
          "Available-P": soilInfo.availableP,
          "Available-K": soilInfo.availableK,
          "Available-Zn": soilInfo.availableZn,
          "Available-Mg": soilInfo.availableMg,
          "Available-S": soilInfo.availableS,
          "Available-Fe": soilInfo.availableFe,
          "Available-CU": soilInfo.availableCU,
          "Available-Mn": soilInfo.availableMn,
          "Available-Ca": soilInfo.availableCa,
          "Available-B": soilInfo.availableB,
          "Upload date": moment(soilInfo.createdAt).format("DD-MM-YYYY"),
        };
      };
      const formatFinalSubmission = (costData, commonFields) => {
        return {
          ...commonFields,
          totalCost: costData?.data?.reduce((acc, item) => acc + item.cost, 0),
          ...costData?.data?.reduce((acc, item) => {
            acc[convertToCamelCase(item.popName)] = item.cost;
            return acc;
          }, {}),
        };
      };

      const formatPlotDetails = (plot, commonFields) => {
        return {
          ...commonFields,
          // "Plot Code": plot.plotCode,
          "Landmark/Address": plot.landmarkOrAddress,
          Latitude: plot.latitude,
          Longitude: plot.longitude,
          "Plot Boundaries":
            plot.plotBoundries && plot.plotBoundries.length > 0
              ? plot.plotBoundries
                  .map(
                    (boundary) =>
                      `Lat: ${boundary.latitude}, Lng: ${boundary.longitude}`,
                  )
                  .join("; ")
              : "",
          "Total Land Owned (Acres)": parseFloat(plot.totalLandOwnedInAcres),
          "Leased Land": parseFloat(plot.leasedLand),
          "Total Leased Land (Acres)": parseFloat(plot.totalLeasedLandInAcres),
          "Leased Land Cost/Plot/Year (Rs.)": plot.leasedLandCostPerAcreForYear,
          "Leased Land Period (Months)": plot.leasedLandPeriod,
          "Upload date": moment(plot.createdAt).format("DD-MM-YYYY"),
          // "Area Under Project": parseFloat(plot.totalAreaUnderProjectInAcres),
        };
      };

      const formatFarmer = (farmer, commonFields) => {
        return {
          ...commonFields,
          "Mobile Number": farmer.farmerMobile,
          "Postal Code": farmer.villageCode,
          Gender: farmer.gender,
          Age: farmer.age,
          "Education (Years)": farmer.educationInYears,
          "Marital Status": farmer.maritalStatus,
          "Family Size": farmer.familySize,
          "Farm experience (in years)": farmer.farmExperience,
          "Membership in Farmers’ Organization":
            farmer.membershipInFamilysOriganization == true ? "YES" : "NO",
          "Distance to Main Road": farmer.distanceToTheMainRoad,
          "Distance to Main Market": farmer.distanceToTheMainMarketYard,
          "Kisan Credit Card (KCC)":
            farmer.havingKisanCreditCard == true ? "YES" : "NO",
          "Opted for Institutional Crop Loan":
            farmer.optedForInstitutionalCropLoanInThisCroppingSeason == true
              ? "YES"
              : "NO",
          "Opted for Crop Insurance":
            farmer.optedForCropInsurance == true ? "YES" : "NO",
          "Assured Irrigation":
            farmer.havingAssuredIrrigation == true ? "YES" : "NO",
          Livestock: farmer.havingLiveStock == true ? "YES" : "NO",
          "Off-Farm Income": farmer.addOffFarmIncome == true ? "YES" : "NO",
          "Job Card Under MGNREGA":
            farmer.havingAJobCardUnderMGNREGA == true ? "YES" : "NO",
          Television: farmer.havingTelevision == true ? "YES" : "NO",
          Smartphone: farmer.havingSmartPhone == true ? "YES" : "NO",
          "Bank Account": farmer.havingBankAccount == true ? "YES" : "NO",
          "Bank Name": farmer.bankName,
          "Branch Name": farmer.branchName,
          "IFSC Code": farmer.ifscCode,
          "Account Number": farmer.accountNumber,
          "Upload date": moment(farmer.createdAt).format("DD-MM-YYYY"),
          "Aadhaar Number": farmer.aadhaarNumber,
          "Aadhaar Photo Front": farmer.aadhaarPhotoFront?.url,
          "Aadhaar Photo Back": farmer.aadhaarPhotoBack?.url,
        };
      };

      const formatRegistration = (farmer, commonFields) => {
        return {
          ...commonFields,
          "Date of Registration": moment(farmer.dateOfRegistration).format(
            "DD-MM-YYYY",
          ),
          "Farmer Category": farmer.farmerCategory,
          "Mobile Number": farmer.farmerMobile,
          "Upload date": moment(farmer.createdAt).format("DD-MM-YYYY"),
        };
      };

      const formatSeedDetails = (seedDetails, commonFields) => {
        return {
          ...commonFields,
          "Seed Variety": seedDetails.seedVariety,
          "Seed Quantity (Kg/Acre)": seedDetails.seedQuantityPerAcre,
          "Amount Incurred for Seed (Rs/Kg)":
            seedDetails.amountAcurredForSeedInKG,
          "Seed Treatment": seedDetails.seedTreatment,
          "Type of Seed Treatment": seedDetails.typeOfSeedTreatment,
          "Name of Seed Treatment":
            seedDetails.nameOfTheChemicalOrBioagentUsedForSeedTreatment,
          "Upload date": moment(seedDetails.createdAt).format("DD-MM-YYYY"),
          "Refernce Image": seedDetails?.referncePhoto?.url
            ? seedDetails?.referncePhoto?.url
            : "",
        };
      };

      const formatSowing = (sowing, commonFields) => {
        return {
          ...commonFields,
          "Date of Operation": moment(sowing.dateOfOperation).format(
            "DD-MM-YYYY",
          ),
          "Method of Sowing": sowing.methodOfSowing,
          Contractual: sowing.contractual,
          "Cost/Acre": sowing.costPerAcre,
          "Brand of Machine": sowing.brandOfMachine,
          "Machine Type": sowing.machineType,
          "Is Machine": sowing.isMachine,
          "Machine Applicapble": sowing.isMachineHired,
          "Machine Status": sowing.isMachineHired ? "Hired" : "Owned",
          "Machine Cost/Acre": sowing.machineCostPerAcre,
          "Wages/Day (Male)": sowing.wagesPerDayPerMale,
          "Wages/Day (Female)": sowing.wagesPerDayPerFemale,
          "Domestic Males": sowing.domesticMaleLabours,
          "Hired Males": sowing.hiredMaleLabours,
          "Domestic Females": sowing.domesticFemaleLabours,
          "Hired Females": sowing.hiredFemaleLabours,
          "Upload date": moment(sowing.createdAt).format("DD-MM-YYYY"),
          "Refernce Image": sowing?.referancePhoto?.url
            ? sowing?.referancePhoto?.url
            : "",
          "Plot Document Image": sowing?.plotDocumentPhoto?.url
            ? sowing?.plotDocumentPhoto?.url
            : "",
          "Plot Live Photo": sowing?.plotLivePhoto?.url
            ? sowing?.plotLivePhoto?.url
            : "",
        };
      };

      const formatWeeding = (weeding, commonFields) => {
        return {
          ...commonFields,
          "Date of Operation": moment(weeding.dateOfOperation).format(
            "DD-MM-YYYY",
          ),
          Contractual: weeding.contractual,
          "Cost/Acre": weeding.costPerAcre,
          "Brand of Machine": weeding.brandOfMachine,
          "Machine Applicapble": weeding.isMachineHired,
          "Machine Status": weeding.isMachineHired ? "Hired" : "Owned",
          "Machine Type": weeding.machineType,
          "Machine Cost/Acre": weeding.machineRentPerAcre,
          "Wages/Day (Male)": weeding.wagesPerDayPerMale,
          "Wages/Day (Female)": weeding.wagesPerDayPerFemale,
          "Domestic Males": weeding.domesticMaleLabours,
          "Hired Males": weeding.hiredMaleLabours,
          "Domestic Females": weeding.domesticFemaleLabours,
          "Hired Females": weeding.hiredFemaleLabours,
          "Upload date": moment(weeding.createdAt).format("DD-MM-YYYY"),
          "Refernce Image": weeding?.referncePhoto?.url
            ? weeding?.referncePhoto?.url
            : " ",
        };
      };

      const formatCropAttributes = (cropAttributes, commonFields) => {
        return {
          ...commonFields,
          "Sowing Depth (Cms)": cropAttributes.sowingDepthInCms,
          "Crop Density (Row-Row) (Cms)":
            cropAttributes.cropDensityRowToRowInCms,
          "Crop Density (Plant-Plant) (Cms)":
            cropAttributes.cropDensityPlantToPlantInCms,
          "Plant Height - 30 Days (Cms)":
            cropAttributes.plantHeightAfter30DaysInCms,
          "Plant Height - 60 Days (Cms)":
            cropAttributes.plantHeightAfter60DaysInCms,
          "Plant Height - 90 Days (Cms)":
            cropAttributes.plantHeightAfter90DaysInCms,
          "50% Flowering/Anthesis Date":
            cropAttributes.daysTo50PercentFlowering,
          "Number of Tillers/Hill": cropAttributes.numberOfTillersOrHill,
          "Number of Panicles/Hill": cropAttributes.numberOfPaniclesOrHill,
          "Number of Filled Grains/Panicle":
            cropAttributes.numberOfFilledGrainsPerPanicle,
          "Above Ground Biomass (3 Sqm Area) (Kg)": parseFloat(
            cropAttributes.aboveGroundBioMass3SquareMeterPerArea,
          ),
          "Grain Yield (3 Sqm Area) (Kg)": parseFloat(
            cropAttributes.grainYieldIn3SqmPerArea,
          ),
          "Yield/Acre (Quintals)": parseFloat(
            cropAttributes.yieldPerAcreInQuintals,
          ),

          "Upload date": moment(cropAttributes.createdAt).format("DD-MM-YYYY"),
          "Plant Height After 30 Days (Cms) Image": cropAttributes
            ?.plantHeightAfter30DaysInCmsPhoto?.url
            ? cropAttributes?.plantHeightAfter30DaysInCmsPhoto?.url
            : "",

          "Plant Height After 60 Days (Cms) Image": cropAttributes
            ?.plantHeightAfter60DaysInCmsPhoto?.url
            ? cropAttributes?.plantHeightAfter60DaysInCmsPhoto.url
            : "",

          "Plant Height After 90 Days (Cms) Image": cropAttributes
            ?.plantHeightAfter90DaysInCmsPhoto?.url
            ? cropAttributes.plantHeightAfter90DaysInCmsPhoto.url
            : "",
          "Flowering/Anthesis date (>50%)":
            cropAttributes.floweringOrAnthesisDateGreaterThen50Field,

          "50% Flowering/Anthesis Date Image": cropAttributes
            ?.floweringOrAnthesisDateGreaterThen50FieldPhoto?.url
            ? cropAttributes?.floweringOrAnthesisDateGreaterThen50FieldPhoto
                ?.url
            : "",
        };
      };

      const formatDrying = (drying, commonFields) => {
        return {
          ...commonFields,
          "Is Drying Done": drying.isDrying,
          "Date of Operation": moment(drying.dateOfOperation).format(
            "DD-MM-YYYY",
          ),
          Contractual: drying.contractual,
          "Cost/Acre": drying.costPerAcre,
          "Brand of Machine": drying.brandOfMachine,
          "Machine Type": drying.machineType,
          "Machine Applicapble": drying.isMachineHired,
          "Machine Status": drying.isMachineHired ? "Hired" : "Owned",
          "Machine Cost/Acre": drying.machineRentPerAcre,
          "Wages/Day (Male)": drying.wagesPerDayPerMale,
          "Wages/Day (Female)": drying.wagesPerDayPerFemale,
          "Domestic Males": drying.domesticMaleLabours,
          "Hired Males": drying.hiredMaleLabours,
          "Domestic Females": drying.domesticFemaleLabours,
          "Hired Females": drying.hiredFemaleLabours,
          "Upload date": moment(drying.createdAt).format("DD-MM-YYYY"),
          "Reference Image": drying?.referancePhoto?.url
            ? drying?.referancePhoto?.url
            : "",
        };
      };
      const formatTransplanting = (transplanting, commonFields) => {
        return {
          ...commonFields,
          "Date of Operation": moment(transplanting.dateOfOperation).format(
            "DD-MM-YYYY",
          ),
          contractual: transplanting.contractual,
          "Machine Applicapble": transplanting.isMachineHired,
          "Machine Status": transplanting.isMachineHired ? "Hired" : "Owned",
          "Brand of Machine": transplanting.brandOfMachine,
          "Machine Type": transplanting.machineType,
          "Wages/Day (Male)": transplanting.wagesPerDayPerMale,
          "Wages/Day (Female)": transplanting.wagesPerDayPerFemale,
          "Domestic Males": transplanting.domesticMaleLabours,
          "Hired Males": transplanting.hiredMaleLabours,
          "Domestic Females": transplanting.domesticFemaleLabours,
          "Hired Females": transplanting.hiredFemaleLabours,
          "Reference Image": transplanting?.referencePhoto?.url
            ? transplanting?.referencePhoto?.url
            : "",
          "Upload date": moment(transplanting.createdAt).format("DD-MM-YYYY"),
        };
      };
      const formatHarvesting = (harvesting, commonFields) => {
        const residueData = harvesting?.residue_management_last_3yrs?.[0];

        // default residue values
        const residueFields = {
          "Residue Management Year": residueData?.year || "",
          "Removed from Field (%)": "",
          "Soil Incorporation (%)": "",
          "Stubble Burning (%)": "",
          "Fodder for Cattle (%)": "",
          "Chemical Treatment (%)": "",
        };

        // map methods to columns
        residueData?.management_methods?.forEach((item) => {
          switch (item.method) {
            case "Removed from field":
              residueFields["Removed from Field (%)"] = item.percentage;
              break;
            case "Soil Incorporation":
              residueFields["Soil Incorporation (%)"] = item.percentage;
              break;
            case "Stubble Burning":
              residueFields["Stubble Burning (%)"] = item.percentage;
              break;
            case "Fodder for Cattle":
              residueFields["Fodder for Cattle (%)"] = item.percentage;
              break;
            case "Chemical Treatment":
              residueFields["Chemical Treatment (%)"] = item.percentage;
              break;
            default:
              break;
          }
        });
        return {
          ...commonFields,
          "Date of Operation": moment(harvesting.dateOfOperation).format(
            "DD-MM-YYYY",
          ),
          contractual: harvesting.contractual,
          "Residue Management": harvesting.residueManagement,
          "Residue Management": harvesting.residueManagement,
          ...residueFields,
          "Brand of Machine": harvesting.brandOfMachine,
          "Machine Type": harvesting.machineType,
          "Machine Applicapble": harvesting.isMachineHired,
          "Machine Status": harvesting.isMachineHired ? "Hired" : "Owned",
          "Machine Cost/Acre": harvesting.machineRentPerAcre,
          "Wages/Day (Male)": harvesting.wagesPerDayPerMale,
          "Wages/Day (Female)": harvesting.wagesPerDayPerFemale,
          "Domestic Males": harvesting.domesticMaleLabours,
          "Hired Males": harvesting.hiredMaleLabours,
          "Domestic Females": harvesting.domesticFemaleLabours,
          "Hired Females": harvesting.hiredFemaleLabours,
          "Upload date": moment(harvesting.createdAt).format("DD-MM-YYYY"),
          "Reference Image": harvesting?.referencePhoto?.url
            ? harvesting?.referencePhoto?.url
            : "",
        };
      };

      const formatThreshing = (threshing, commonFields) => {
        return {
          ...commonFields,
          "Is Threshing Done": threshing.isThreshing,
          "Date of Operation": moment(threshing.dateOfOperation).format(
            "DD-MM-YYYY",
          ),
          Contractual: threshing.contractual,
          "Cost/Acre": threshing.costPerAcre,
          "Machine Threshing Applicable": threshing.isMachine,
          "Brand of Machine": threshing.brandOfMachine,
          "Machine Type": threshing.machineType,
          "Machine Status": threshing.isMachineHired ? "Hired" : "Owned",
          "Machine Cost/Acre": threshing.machineRentPerAcre,
          "Wages/Day (Male)": threshing.wagesPerDayPerMale,
          "Wages/Day (Female)": threshing.wagesPerDayPerFemale,
          "Domestic Males": threshing.domesticMaleLabours,
          "Hired Males": threshing.hiredMaleLabours,
          "Domestic Females": threshing.domesticFemaleLabours,
          "Hired Females": threshing.hiredFemaleLabours,
          "Upload date": moment(threshing.createdAt).format("DD-MM-YYYY"),
          "Reference Image": threshing?.referencePhoto?.url
            ? threshing?.referencePhoto?.url
            : "",
        };
      };

      const formatStorage = (storage, commonFields) => {
        return {
          ...commonFields,
          "Date of Operation": moment(storage.dateOfOperation).format(
            "DD-MM-YYYY",
          ),
          "Net Economic Yield After Drying (Quintal/Acre)":
            storage.netEconomicYieldAfterDrying,
          "Selling Price of Quintal (Rs/Quintal)":
            storage.sellingPriceOfQuintal,
          "Total Amount for Purchasing the Material (Rs/Acre)":
            storage.totalAmountForPurchasingTheMaterial,
          "Transportation Cost Used": storage.transportationCostUsed,
          "Packing Cost/Acre": storage.packingCostPerAcre,
          Contractual: storage.contractual,
          "Wages/Day (Male)": storage.wagesPerDayPerMale,
          "Wages/Day (Female)": storage.wagesPerDayPerFemale,
          "Domestic Males": storage.domesticMaleLabours,
          "Hired Males": storage.hiredMaleLabours,
          "Domestic Females": storage.domesticFemaleLabours,
          "Hired Females": storage.hiredFemaleLabours,
          "Material Used for Storage": storage.materialUsed,
          "Chemical Treatment for Storage":
            storage.chemicalTreatmentStoragePurpose,
          "Total Amount for Purchasing the Material (Rs/Acre)":
            storage.totalAmountForPurchasingTheMaterial,
          "Transportation CostFor Using Vehicle":
            storage.transportationCostForUsingVehicle,
          "Do You Any Chemical Treatment For The Storage":
            storage.doYouUseAnyChemicalTreatmentForTheStoragePurpose,
          "Transportation Cost From Harvest To Storage":
            storage.transportationCostFromHarvestToStorage,

          "Is Storage Applicapble": storage.isStorage,
          Contractual: storage.contractual,
          "Cost/Acre": storage.costPerAcre,

          "Upload date": moment(storage.createdAt).format("DD-MM-YYYY"),
          "Reference Image": storage?.referencePhoto?.url
            ? storage.referencePhoto.url
            : "",
        };
      };

      const parseList = (value) => {
        if (!value) return [];
        const values = Array.isArray(value) ? value : [value];
        return values
          .flatMap((item) =>
            typeof item === "string" ? item.split(",") : [item],
          )
          .map((item) => (typeof item === "string" ? item.trim() : item))
          .filter((item) => item);
      };

      const escapeRegex = (value) =>
        typeof value === "string"
          ? value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
          : value;

      const farmerQuery = { ...params };
      const farmerNameValues = parseList(farmerNames);
      const farmerMobileValues = parseList(farmerMobiles);
      const regexClauses = [];

      if (farmerNameValues.length) {
        regexClauses.push(
          ...farmerNameValues.map((name) => ({
            farmerName: { $regex: escapeRegex(name), $options: "i" },
          })),
        );
      }
      if (farmerMobileValues.length) {
        regexClauses.push(
          ...farmerMobileValues.map((mobile) => ({
            farmerMobile: { $regex: escapeRegex(mobile), $options: "i" },
          })),
        );
      }

      if (regexClauses.length) {
        farmerQuery.$or = [...(farmerQuery.$or || []), ...regexClauses];
        delete farmerQuery.farmerName;
        delete farmerQuery.farmerMobile;
      }

      delete farmerQuery.clientId;

      const farmersData = await FarmerRepository.find(farmerQuery).lean();

      // Track unmatched farmer names and mobiles
      if (farmerNameValues.length > 0 || farmerMobileValues.length > 0) {
        // Pre-compile regex patterns once
        const namePatterns = farmerNameValues.map((name) => ({
          value: name,
          regex: new RegExp(escapeRegex(name), "i"),
        }));
        const mobilePatterns = farmerMobileValues.map((mobile) => ({
          value: mobile,
          regex: new RegExp(escapeRegex(mobile), "i"),
        }));

        const matchedNames = new Set();
        const matchedMobiles = new Set();

        // Single pass through farmers
        for (const farmer of farmersData) {
          // Check names
          for (const pattern of namePatterns) {
            if (
              !matchedNames.has(pattern.value) &&
              pattern.regex.test(farmer.farmerName)
            ) {
              matchedNames.add(pattern.value);
            }
          }

          // Check mobiles
          for (const pattern of mobilePatterns) {
            if (
              !matchedMobiles.has(pattern.value) &&
              pattern.regex.test(farmer.farmerMobile)
            ) {
              matchedMobiles.add(pattern.value);
            }
          }

          // Early exit if all matches found
          if (
            matchedNames.size === farmerNameValues.length &&
            matchedMobiles.size === farmerMobileValues.length
          ) {
            break;
          }
        }

        // Find unmatched names and mobiles
        const unMatchedNames = farmerNameValues.filter(
          (name) => !matchedNames.has(name),
        );
        const unMatchedMobiles = farmerMobileValues.filter(
          (mobile) => !matchedMobiles.has(mobile),
        );

        // Store unmatched farmers

        dataCollections["unMatchedFarmersNames"] = unMatchedNames;
        dataCollections["unMatchedFarmersMobile"] = unMatchedMobiles;
      }

      const farmerIds = farmersData.map((farmer) => farmer.id);
      const allPlots = await PlotRepository.find({
        farmerId: { $in: farmerIds },
      }).lean();
      const plotIds = allPlots.map((plot) => plot.id);

      const [allSoilInformation, allSeasons] = await Promise.all([
        SoilInformationRepository.find({
          plotId: { $in: plotIds },
        }).lean(),
        SeasonRepository.find({
          plotId: { $in: plotIds },
          seasonName: seasonName,
          cultivationYear: cultivationYear,
        }).lean(),
      ]);

      const plotsByFarmerId = allPlots.reduce((acc, plot) => {
        if (!acc[plot.farmerId]) {
          acc[plot.farmerId] = [];
        }
        acc[plot.farmerId].push(plot);
        return acc;
      }, {});

      const soilInformationByPlotId = allSoilInformation.reduce((acc, soil) => {
        if (!acc[soil.plotId]) {
          acc[soil.plotId] = [];
        }
        acc[soil.plotId].push(soil);
        return acc;
      }, {});

      const seasonsByPlotId = allSeasons.reduce((acc, season) => {
        if (!acc[season.plotId]) {
          acc[season.plotId] = [];
        }
        acc[season.plotId].push(season);
        return acc;
      }, {});

      const seasonIds = allSeasons.map((season) => season.id);
      const {
        allResults: popDataBySeasonId,
        rawResults: rawPopDataBySeasonId,
      } = seasonIds.length
        ? await this._getPOPResourcesBySeasonIds(seasonIds)
        : { allResults: {}, rawResults: {} };

      const fetchFarmerData = (farmer, baseCommonFields) => {
        const farmerPlots = plotsByFarmerId[farmer.id] || [];

        for (const plot of farmerPlots) {
          const soilInformationData = soilInformationByPlotId[plot.id] || [];

          for (const soilInfo of soilInformationData) {
            let cultivationData;
            let seasonCommonFields = baseCommonFields;
            const seasonsData = seasonsByPlotId[plot.id] || [];

            for (const season of seasonsData) {
              cultivationData = this._buildCultivationCostResponse(
                rawPopDataBySeasonId[season.id],
              );

              const last3YearsFields = {};

              season?.last_3yrs_history?.forEach((item) => {
                last3YearsFields[`Year ${item.year} Yield/Acre (Quintals)`] =
                  item.yield_per_acre_quintals ?? "";
              });

              seasonCommonFields = {
                ...baseCommonFields,
                "Plot code": plot.plotCode,
                "Data type (Baseline/Dynamic)":
                  season?.seasonType == 0 ? "Baseline" : "Dynamic",
                "Area Under Project": parseFloat(
                  plot.totalAreaUnderProjectInAcres,
                ),
                "Cultivation Year": season?.cultivationYear,
                "Crop season": season?.seasonName,
                "crop type": season.cropTypeName,
                "Crop name": season.cropName,
                Intervention: season.interventionName,
                ...last3YearsFields,
              };

              processPopData(
                { data: [popDataBySeasonId[season.id] || {}] },
                seasonCommonFields,
              );
            }

            pushData(
              "soliInformations",
              formatSoilInformation(soilInfo, seasonCommonFields),
            );

            pushData(
              "finalSubmission",
              formatFinalSubmission(cultivationData, seasonCommonFields),
            );
          }

          pushData("plotDetails", formatPlotDetails(plot, baseCommonFields));
        }

        pushData("farmers", formatFarmer(farmer, baseCommonFields));
        pushData("registration", formatRegistration(farmer, baseCommonFields));
      };

      // Fetching data if clientId is provided
      if (clientId) {
        const clientDetails = await ClientRepository.findOne({
          id: clientId,
        }).lean();

        for (const project of clientDetails.projects) {
          // params.projectId = project.projectId;
          for (const farmer of farmersData) {
            const commonFields = {
              Project: farmer.projectName,
              "Field Officer": farmer.dcName,
              "Farmer Code": farmer.farmerCode,
              "Name of the farmer": farmer.farmerName,
              District: farmer.districtName,
              Block: farmer.blockName,
              Village: farmer.villageName,
            };

            fetchFarmerData(farmer, commonFields);
          }
        }
      } else {
        for (const farmer of farmersData) {
          const commonFields = {
            Project: farmer.projectName,
            State: farmer.stateName,
            "Field Officer": farmer.dcName,
            "Farmer Code": farmer.farmerCode,
            "Name of the farmer": farmer.farmerName,
            District: farmer.districtName,
            Block: farmer.blockName,
            Village: farmer.villageName,
          };

          fetchFarmerData(farmer, commonFields);
        }
      }

      const excelBuffer = await exportToExcelBuffer(
        dataCollections,
        "POP_Report",
      );
      return {
        status: true,
        msg: "Fetched successfully",
        data: dataCollections,
        projectNames: projectNames,
        excelBuffer: excelBuffer,
      };
    } catch (error) {
      console.log(error, "==errortext");
      return { status: false, msg: "An error occurred", error: error.message };
    }
  }
  //new one
  async KMLReport(req) {
    try {
      const {
        stateId,
        districtId,
        blockId,
        villageId,
        dcId,
        farmerId,
        projectId,
        cultivationYear,
        seasonName,
        createdAt,
      } = req.query;

      const farmerCodes = req.body.farmerCodes || [];

      let farmerFilter = {};

      if (stateId) farmerFilter.stateId = stateId;
      if (districtId && districtId.length > 0)
        farmerFilter.districtId = { $in: districtId };
      if (blockId && blockId.length > 0)
        farmerFilter.blockId = { $in: blockId };
      if (villageId && villageId.length > 0)
        farmerFilter.villageId = { $in: villageId };
      if (farmerId) farmerFilter.id = farmerId;
      if (dcId && dcId.length > 0) farmerFilter.dcId = { $in: dcId };
      if (projectId) farmerFilter.projectId = projectId;

      // ✅ Normalize
      const normalizedCodes = [
        ...new Set(farmerCodes.map((c) => c.trim().toUpperCase())),
      ];

      if (normalizedCodes.length) {
        farmerFilter.farmerCode = { $in: normalizedCodes };
      }

      // 🟢 Fetch farmers
      const farmers = await FarmerRepository.find(farmerFilter);

      const farmerMap = {};
      farmers.forEach((f) => (farmerMap[f.id] = f));

      const farmerIds = farmers.map((f) => f.id);

      // 🟢 Seasons
      let seasonFilter = {
        farmerId: { $in: farmerIds },
      };

      if (cultivationYear) seasonFilter.cultivationYear = cultivationYear;
      if (seasonName) seasonFilter.seasonName = seasonName;

      if (createdAt && !isNaN(new Date(createdAt))) {
        seasonFilter.createdAt = {
          $gte: new Date(createdAt),
        };
      }

      const seasons = await SeasonRepository.find(seasonFilter);

      // Store multiple seasons per plot
      const seasonMap = {};

      seasons.forEach((s) => {
        if (!seasonMap[s.plotId]) {
          seasonMap[s.plotId] = [];
        }

        seasonMap[s.plotId].push(s);
      });

      // Fetch ALL plots of farmers
      const plots = await PlotRepository.find({
        farmerId: { $in: farmerIds },
      });

      const dcIds = [...new Set(farmers.map((f) => f.dcId))];
      const dcs = await DCRepository.find({ id: { $in: dcIds } });

      const dcMap = {};
      dcs.forEach((dc) => (dcMap[dc.id] = dc));

      let kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
<Document>
  <name>Filtered Farm Plots</name>`;

      for (const plot of plots) {
        const farmer = farmerMap[plot.farmerId];
        const dc = dcMap[farmer?.dcId];
        const plotSeasons = seasonMap[plot.id] || [];
        const season = plotSeasons[0];
        if (!plot.plotBoundries?.length) {
          continue;
        }
        const description = `
      <![CDATA[
      <b>Farmer:</b> ${farmer?.farmerName || "-"}<br/>
      <b>Mobile:</b> ${farmer?.farmerMobile || "-"}<br/>
      <b>DC:</b> ${dc?.fullName || "-"}<br/>
      <b>Project:</b> ${farmer?.projectName || "-"}<br/>
      <b>State:</b> ${plot.stateName || "-"}<br/>
      <b>District:</b> ${plot.districtName || "-"}<br/>
      <b>Block:</b> ${plot.blockName || "-"}<br/>
      <b>Village:</b> ${plot.villageName || "-"}<br/>
      <b>Area:</b> ${plot.totalAreaUnderProjectInAcres || 0} acres<br/>
      <b>Season:</b> ${season?.seasonName || "-"}<br/>
      <b>Year:</b> ${season?.cultivationYear || "-"}<br/>
      <b>Crop:</b> ${season?.cropName || "-"}<br/>
      ]]>`;

        let coords = plot.plotBoundries
          .map((b) => `${b.longitude},${b.latitude},0`)
          .join(" ");

        const first = plot.plotBoundries[0];
        coords += ` ${first.longitude},${first.latitude},0`;
        let farmerName = farmer?.farmerCode;
        if (farmer?.fieldLevelFarmerId) {
          farmerName = farmer.fieldLevelFarmerId;
        }
        kml += `
  <Placemark>
    <name>${farmerName}</name>
    <Polygon>
      <outerBoundaryIs>
        <LinearRing>
          <coordinates>${coords}</coordinates>
        </LinearRing>
      </outerBoundaryIs>
    </Polygon>
  </Placemark>`;

        kml += `
  <Placemark>
    <name>${farmer?.farmerName || "Point"}</name>
    <description>${description}</description>
    <Point>
      <coordinates>${first.longitude},${first.latitude},0</coordinates>
    </Point>
  </Placemark>`;
      }

      kml += `
</Document>
</kml>`;

      const fileParts = [];

      // District
      if (districtId) {
        const districtIds = Array.isArray(districtId)
          ? districtId
          : [districtId];

        if (districtIds.length === 1) {
          fileParts.push(plots[0]?.districtName || "District");
        } else {
          fileParts.push(`${districtIds.length}Districts`);
        }
      }

      // Block
      if (blockId) {
        const blockIds = Array.isArray(blockId) ? blockId : [blockId];

        if (blockIds.length === 1) {
          fileParts.push(plots[0]?.blockName || "Block");
        } else {
          fileParts.push(`${blockIds.length}Blocks`);
        }
      }

      // Village
      if (villageId) {
        const villageIds = Array.isArray(villageId) ? villageId : [villageId];

        if (villageIds.length === 1) {
          fileParts.push(plots[0]?.villageName || "Village");
        } else {
          fileParts.push(`${villageIds.length}Villages`);
        }
      }

      // DC
      if (dcId) {
        const dcIds = Array.isArray(dcId) ? dcId : [dcId];

        if (dcIds.length === 1) {
          fileParts.push(dcs[0]?.fullName || "DC");
        } else {
          fileParts.push(`${dcIds.length}DCs`);
        }
      }

      // Farmer
      if (farmerCodes?.length || farmerId) {
        if ((farmerCodes?.length || 0) <= 1 && !Array.isArray(farmerId)) {
          fileParts.push(farmers[0]?.farmerName || "Farmer");
        } else {
          fileParts.push(`${farmers.length}Farmers`);
        }
      }
      const today = new Date().toISOString().split("T")[0];
      fileParts.push(today);

      const fileName = fileParts.join("_").replace(/\s+/g, "_") + ".kml";

      return {
        status: true,
        msg: "KML generated successfully",
        kml,
        fileName,
      };
    } catch (error) {
      console.error("KML ERROR:", error);
      return {
        status: false,
        msg: "Error generating KML",
        error: error.message,
      };
    }
  }
  chunkArray(array, chunkSize) {
    const result = [];

    for (let i = 0; i < array.length; i += chunkSize) {
      result.push(array.slice(i, i + chunkSize));
    }

    return result;
  }
  escapeXML(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }
  async generateKMZ(kmlContent) {
    const zip = new JSZip();

    zip.file("doc.kml", kmlContent);

    const kmzBuffer = await zip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
      compressionOptions: {
        level: 9,
      },
    });

    return kmzBuffer;
  }

  generateKML(plots, farmerMap = {}, dcMap = {}, seasonMap = {}) {
    let kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
<Document>
  <name>Filtered Farm Plots</name>`;

    for (const plot of plots) {
      const farmer = farmerMap[plot.farmerId];
      const dc = dcMap[farmer?.dcId];
      const season = seasonMap[plot.id];
      if (!plot.plotBoundries?.length) {
        continue;
      }
      const description = `
      <![CDATA[
      <b>Farmer:</b> ${farmer?.farmerName || "-"}<br/>
      <b>Mobile:</b> ${farmer?.farmerMobile || "-"}<br/>
      <b>DC:</b> ${dc?.fullName || "-"}<br/>
      <b>Project:</b> ${farmer?.projectName || "-"}<br/>
      <b>State:</b> ${plot.stateName || "-"}<br/>
      <b>District:</b> ${plot.districtName || "-"}<br/>
      <b>Block:</b> ${plot.blockName || "-"}<br/>
      <b>Village:</b> ${plot.villageName || "-"}<br/>
      <b>Area:</b> ${plot.totalAreaUnderProjectInAcres || 0} acres<br/>
      <b>Season:</b> ${season?.seasonName || "-"}<br/>
      <b>Year:</b> ${season?.cultivationYear || "-"}<br/>
      <b>Crop:</b> ${season?.cropName || "-"}<br/>
      ]]>`;

      const validBoundaries = plot.plotBoundries.filter(
        (b) =>
          b &&
          b.latitude !== undefined &&
          b.longitude !== undefined &&
          !isNaN(Number(b.latitude)) &&
          !isNaN(Number(b.longitude)),
      );

      if (validBoundaries.length < 3) {
        console.log("INVALID POLYGON", plot.id);
        continue;
      }

      if (
        validBoundaries.some(
          (b) => isNaN(Number(b.latitude)) || isNaN(Number(b.longitude)),
        )
      ) {
        console.log("INVALID BOUNDARY", plot.id);
        continue;
      }

      let coords = validBoundaries
        .map((b) => `${Number(b.longitude)},${Number(b.latitude)},0`)
        .join(" ");

      const first = validBoundaries[0];

      coords += ` ${first.longitude},${first.latitude},0`;
      let farmerName = farmer?.farmerCode;
      if (farmer?.fieldLevelFarmerId) {
        farmerName = farmer.fieldLevelFarmerId;
      }
      kml += `
  <Placemark>
   <name>${this.escapeXML(farmerName)}</name>
    <Polygon>
      <outerBoundaryIs>
        <LinearRing>
          <coordinates>${coords}</coordinates>
        </LinearRing>
      </outerBoundaryIs>
    </Polygon>
  </Placemark>`;

      kml += `
  <Placemark>
  <name>${this.escapeXML(farmer?.farmerName || "Point")}</name>
    <description>${description}</description>
    <Point>
      <coordinates>${first.longitude},${first.latitude},0</coordinates>
    </Point>
  </Placemark>`;
    }

    kml += `
</Document>
</kml>`;

    return kml;
  }

  async KMLReportChunked(req) {
    try {
      const {
        stateId,
        districtId,
        blockId,
        villageId,
        dcId,
        farmerId,
        projectId,
        cultivationYear,
        seasonName,
        createdAt,
        farmerCreatedAfter,
      } = req.query;

      const farmerCodes = req.body.farmerCodes || [];

      let farmerFilter = {};

      if (stateId) farmerFilter.stateId = stateId;
      if (districtId && districtId.length > 0)
        farmerFilter.districtId = { $in: districtId };
      if (blockId && blockId.length > 0)
        farmerFilter.blockId = { $in: blockId };
      if (villageId && villageId.length > 0)
        farmerFilter.villageId = { $in: villageId };
      if (farmerId) farmerFilter.id = farmerId;
      if (dcId && dcId.length > 0) farmerFilter.dcId = { $in: dcId };
      if (projectId) farmerFilter.projectId = projectId;
      if (farmerCreatedAfter && !isNaN(new Date(farmerCreatedAfter))) {
        farmerFilter.createdAt = {
          $gte: new Date(farmerCreatedAfter),
        };
      }
      // ✅ Normalize
      const normalizedCodes = [
        ...new Set(farmerCodes.map((c) => c.trim().toUpperCase())),
      ];
      if (normalizedCodes.length) {
        farmerFilter.farmerCode = { $in: normalizedCodes };
      }

      // 🟢 Fetch farmers
      const farmers = await FarmerRepository.find(farmerFilter).lean();
      const farmerMap = {};
      farmers.forEach((f) => (farmerMap[f.id] = f));

      const farmerIds = farmers.map((f) => f.id);

      // 🟢 Seasons
      let seasonFilter = {
        farmerId: { $in: farmerIds },
      };

      if (cultivationYear) seasonFilter.cultivationYear = cultivationYear;
      if (seasonName) seasonFilter.seasonName = seasonName;

      if (createdAt && !isNaN(new Date(createdAt))) {
        seasonFilter.createdAt = {
          $gte: new Date(createdAt),
        };
      }

      const seasons = await SeasonRepository.find(seasonFilter).lean();
      const validPlotIds = [...new Set(seasons.map((s) => s.plotId))];
      const seasonMap = {};
      seasons.forEach((s) => {
        seasonMap[s.plotId] = s;
      });

      // 🟢 Pre-fetch Data Collectors (Moved above the loop to avoid TDZ Error)
      const dcIds = [...new Set(farmers.map((f) => f.dcId))];
      const dcs = await DCRepository.find({ id: { $in: dcIds } }).lean();
      const dcMap = {};
      dcs.forEach((dc) => (dcMap[dc.id] = dc));

      // 🟢 Process Plots using MongoDB Cursor (O(1) memory space scale)
      const plotCursor = PlotRepository.find({
        farmerId: { $in: farmerIds },
        id: { $in: validPlotIds },
      })
        .lean()
        .cursor();

      const finalZip = new JSZip();
      let currentChunkPlots = [];
      let currentFeatureCount = 0;
      let partIndex = 1;
      const MAX_KMZ_SIZE_BYTES = 4.5 * 1024 * 1024; // Strict 4.5 MB threshold limit

      for await (const plot of plotCursor) {
        currentChunkPlots.push(plot);
        currentFeatureCount += 2;

        // Build temporary KML of current chunk to check size
        const kmlContent = this.generateKML(
          currentChunkPlots,
          farmerMap,
          dcMap,
          seasonMap,
        );

        const tempKmzBuffer = await this.generateKMZ(kmlContent);

        // Dynamic size enforcement (Step 5)
        if (
          tempKmzBuffer.length > MAX_KMZ_SIZE_BYTES ||
          currentFeatureCount >= 1800
        ) {
          if (currentChunkPlots.length > 1) {
            // Remove the last plot which caused the overflow
            const lastPlot = currentChunkPlots.pop();

            // Finalize previous chunk
            const finalKml = this.generateKML(
              currentChunkPlots,
              farmerMap,
              dcMap,
              seasonMap,
            );
            const finalKmzBuffer = await this.generateKMZ(finalKml);
            finalZip.file(`part_${partIndex}.kmz`, finalKmzBuffer);

            partIndex++;

            // Start new chunk with the overflowed plot
            currentChunkPlots = [lastPlot];
            currentFeatureCount = 2;
          } else {
            // Edge case: A single plot exceeds 4.5MB on its own.
            // We must preserve it intact as per rule "Never partially split a plot / No data loss".
            finalZip.file(`part_${partIndex}.kmz`, tempKmzBuffer);
            partIndex++;
            currentChunkPlots = [];
            currentFeatureCount = 0;
          }
        }
      }

      // Finalize the last remaining chunk
      if (currentChunkPlots.length > 0) {
        const finalKml = this.generateKML(
          currentChunkPlots,
          farmerMap,
          dcMap,
          seasonMap,
        );
        const finalKmzBuffer = await this.generateKMZ(finalKml);
        finalZip.file(`part_${partIndex}.kmz`, finalKmzBuffer);
      }

      // 🟢 Build Filename Parts
      const fileParts = [];
      if (districtId) {
        const districtIds = Array.isArray(districtId)
          ? districtId
          : [districtId];
        fileParts.push(
          districtIds.length === 1
            ? farmers[0]?.districtName || "District"
            : `${districtIds.length}Districts`,
        );
      }
      if (blockId) {
        const blockIds = Array.isArray(blockId) ? blockId : [blockId];
        fileParts.push(
          blockIds.length === 1
            ? farmers[0]?.blockName || "Block"
            : `${blockIds.length}Blocks`,
        );
      }
      if (villageId) {
        const villageIds = Array.isArray(villageId) ? villageId : [villageId];
        fileParts.push(
          villageIds.length === 1
            ? farmers[0]?.villageName || "Village"
            : `${villageIds.length}Villages`,
        );
      }
      if (dcId) {
        const dcIds = Array.isArray(dcId) ? dcId : [dcId];
        fileParts.push(
          dcIds.length === 1 ? dcs[0]?.fullName || "DC" : `${dcIds.length}DCs`,
        );
      }
      if (farmerCodes?.length || farmerId) {
        fileParts.push(
          farmers.length === 1
            ? farmers[0]?.farmerName || "Farmer"
            : `${farmers.length}Farmers`,
        );
      }
      const today = new Date().toISOString().split("T")[0];
      fileParts.push(today);

      const fileName = fileParts.join("_").replace(/\s+/g, "_");

      const zipBuffer = await finalZip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE",
        compressionOptions: {
          level: 9,
        },
      });

      return {
        status: true,
        msg: "KMZ archive generated successfully",
        zipBuffer,
        fileName: fileName || "filtered_plots",
      };
    } catch (error) {
      console.error("KML ERROR:", error);
      return {
        status: false,
        msg: "Error generating KML",
        error: error.message,
      };
    }
  }

  async UpdateAllForSingleDatabase() {
    // Update all documents in the Repository collection
    const updateResult = await Repository.updateMany(
      {},
      {
        $set: {
          referancePhoto: {
            originalName: null, // Resetting originalName to null
            blobName: null, // Resetting blobName to null
            url: null, // Resetting url to null
            timeStamp: null, // Resetting timeStamp to null
            coords: null, // Resetting coords to null
          },
        },
      },
    );

    // If update was successful, return success message and update result
    if (updateResult) {
      return { status: true, msg: "Featched successfully", updateResult };
    } else {
      // If no documents were updated (though unlikely with updateMany), return user not found message
      return { status: false, msg: "User not found" };
    }
  }

  async CultivationReportCost(seasonId, prefetchedResources = null) {
    if (!seasonId) {
      return { status: false, msg: "SeasonId Missed!" };
    }

    try {
      if (prefetchedResources) {
        return this._buildCultivationCostResponse(prefetchedResources);
      }

      const { rawResults } = await this._getPOPResourcesBySeasonIds([seasonId]);
      return this._buildCultivationCostResponse(rawResults[seasonId]);
    } catch (error) {
      return {
        status: false,
        msg: "An error occurred while fetching data",
        error,
      };
    }
  }
  async MapData(req) {
    try {
      const {
        stateId,
        districtId,
        blockId,
        villageId,
        dcId,
        projectId,
        cultivationYear,
        seasonName,
        createdAt,
        farmerCodes,
        farmerCreatedAfter,
      } = req.query;

      let farmerFilter = {};

      if (stateId) farmerFilter.stateId = stateId;

      if (districtId && districtId.length > 0) {
        farmerFilter.districtId = { $in: districtId };
      }

      if (blockId && blockId.length > 0) {
        farmerFilter.blockId = { $in: blockId };
      }

      if (villageId && villageId.length > 0) {
        farmerFilter.villageId = { $in: villageId };
      }

      if (dcId && dcId.length > 0) {
        farmerFilter.dcId = { $in: dcId };
      }

      if (projectId) {
        farmerFilter.projectId = projectId;
      }
      if (farmerCreatedAfter && !isNaN(new Date(farmerCreatedAfter))) {
        farmerFilter.createdAt = {
          $gte: new Date(farmerCreatedAfter),
        };
      }

      // Farmer codes
      if (farmerCodes) {
        const codes = farmerCodes
          .split(",")
          .map((c) => c.trim().toUpperCase())
          .filter((c) => c);

        if (codes.length > 0) {
          farmerFilter.farmerCode = { $in: codes };
        }
      }

      // Fetch farmers
      const farmers = await FarmerRepository.find(farmerFilter).lean();

      const farmerIds = farmers.map((f) => f.id);

      const farmerMap = {};
      farmers.forEach((f) => {
        farmerMap[f.id] = f;
      });

      // Season filter
      let seasonFilter = {
        farmerId: { $in: farmerIds },
      };

      if (createdAt && !isNaN(new Date(createdAt))) {
        seasonFilter.createdAt = {
          $gte: new Date(createdAt),
        };
      }

      if (cultivationYear && cultivationYear !== "All Years") {
        seasonFilter.cultivationYear = cultivationYear;
      }

      if (seasonName) {
        seasonFilter.seasonName = seasonName;
      }

      // Fetch seasons
      const seasons = await SeasonRepository.find(seasonFilter).lean();

      // Multiple seasons per plot support
      const seasonMap = {};

      seasons.forEach((s) => {
        if (!seasonMap[s.plotId]) {
          seasonMap[s.plotId] = [];
        }

        seasonMap[s.plotId].push(s);
      });

      // Plot filter
      let plotFilter = {
        farmerId: { $in: farmerIds },
      };

      // Apply season-based plot filtering only if season filters exist
      if (cultivationYear || seasonName || createdAt) {
        const validPlotIds = [...new Set(seasons.map((s) => s.plotId))];

        plotFilter.id = { $in: validPlotIds };
      }

      // Fetch plots
      const plots = await PlotRepository.find(plotFilter).lean();

      // Result
      const result = plots.map((plot) => {
        const farmer = farmerMap[plot.farmerId];

        const plotSeasons = seasonMap[plot.id] || [];

        // Taking first season for now
        const season = plotSeasons[0];

        return {
          farmerName: farmer?.farmerName || "-",
          farmerCode: farmer?.farmerCode || "-",
          farmerMobile: farmer?.farmerMobile || "-",
          projectName: farmer?.projectName || "-",

          villageName: plot.villageName || farmer?.villageName || "-",

          districtName: plot.districtName || farmer?.districtName || "-",

          blockName: plot.blockName || farmer?.blockName || "-",

          stateName: plot.stateName || farmer?.stateName || "-",

          cropName: season?.cropName || "-",
          seasonName: season?.seasonName || "-",
          cultivationYear: season?.cultivationYear || "-",

          area: plot.totalAreaUnderProjectInAcres || 0,

          latitude: plot.latitude,
          longitude: plot.longitude,

          plotBoundaries: plot.plotBoundries || [],
        };
      });

      return {
        status: true,
        data: result,
      };
    } catch (error) {
      console.error("MapData Error:", error);

      return {
        status: false,
        msg: "Error fetching map data",
        error: error.message,
      };
    }
  }

  //version check Api
  async versionCheck() {
    let versionchcek = await Version.findOne();
    console.log(versionchcek, "-------------------");
    if (versionchcek) {
      return {
        status: true,
        msg: "Version Number Matched",
        data: versionchcek,
      };
    } else {
      return { status: false, msg: "Version Number Not Matched" };
    }
  }

  async EnrichExcelWithFarmerCodes(excelBuffer, columnMapping) {
    try {
      const startTime = Date.now();

      const ExcelJS = require("exceljs");
      const workbook = new ExcelJS.Workbook();

      const loadStart = Date.now();
      await workbook.xlsx.load(excelBuffer);
      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        throw new Error("No worksheet found in Excel file");
      }

      // Extract column headers
      const headerRow = worksheet.getRow(1);
      const headers = [];
      headerRow.eachCell((cell, colNumber) => {
        headers.push({ colNumber, value: cell.value });
      });

      // Validate that provided columns exist in Excel
      const farmerNameExcelCol = columnMapping.farmerNameColumn;
      const farmerMobileExcelCol = columnMapping.farmerMobileColumn;
      const databaseNameField = columnMapping.databaseNameField || "farmerName";
      const databaseMobileField =
        columnMapping.databaseMobileField || "farmerMobile";

      const nameColNum = headers.findIndex(
        (h) => h.value === farmerNameExcelCol,
      );
      const mobileColNum = headers.findIndex(
        (h) => h.value === farmerMobileExcelCol,
      );

      if (nameColNum === -1 && mobileColNum === -1) {
        throw new Error("Neither farmer name nor mobile column found in Excel");
      }

      // Add farmerCode column header
      const farmerCodeColNum = headers.length + 1;
      worksheet.getRow(1).getCell(farmerCodeColNum).value = "farmerCode";

      // Utility function to escape regex
      const escapeRegex = (value) =>
        typeof value === "string"
          ? value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
          : value;

      // Utility function to add country code prefix to mobile
      const addMobilePrefix = (mobile) => {
        if (!mobile) return mobile;
        const mobileStr = String(mobile).trim();
        return "91" + mobileStr;
      };

      // Cache for farmers to reduce database queries
      const farmerCache = {};
      const unMatchedRows = [];
      let cacheHits = 0;
      let cacheMisses = 0;
      let processedRows = 0;

      // Process each row (skip header row)
      const processStart = Date.now();
      for (let rowNum = 2; rowNum <= worksheet.rowCount; rowNum++) {
        const row = worksheet.getRow(rowNum);
        const farmerName =
          nameColNum !== -1 ? row.getCell(nameColNum + 1).value : null;
        let farmerMobile =
          mobileColNum !== -1 ? row.getCell(mobileColNum + 1).value : null;

        // Add "91" prefix to mobile number
        farmerMobile = addMobilePrefix(farmerMobile);

        let matchedFarmer = null;

        // Try to find farmer by name first (if available)
        if (farmerName) {
          const cacheKey = `name_${farmerName}`;
          if (cacheKey in farmerCache) {
            matchedFarmer = farmerCache[cacheKey];
            cacheHits++;
          } else {
            const queryStart = Date.now();
            const regex = new RegExp(escapeRegex(String(farmerName)), "i");
            const farmers = await FarmerRepository.findOne({
              [databaseNameField]: { $regex: regex },
            }).lean();
            const queryTime = Date.now() - queryStart;

            matchedFarmer = farmers || null;
            farmerCache[cacheKey] = matchedFarmer;
            cacheMisses++;
          }
        }

        // Try to find farmer by mobile if name didn't match
        if (!matchedFarmer && farmerMobile) {
          const cacheKey = `mobile_${farmerMobile}`;
          if (cacheKey in farmerCache) {
            matchedFarmer = farmerCache[cacheKey];
            cacheHits++;
          } else {
            const queryStart = Date.now();
            const regex = new RegExp(escapeRegex(String(farmerMobile)), "i");
            const farmers = await FarmerRepository.findOne({
              [databaseMobileField]: { $regex: regex },
            }).lean();
            const queryTime = Date.now() - queryStart;

            matchedFarmer = farmers || null;
            farmerCache[cacheKey] = matchedFarmer;
            cacheMisses++;
          }
        }

        // Add farmerCode or unmatched marker
        if (matchedFarmer && matchedFarmer.farmerCode) {
          row.getCell(farmerCodeColNum).value = matchedFarmer.farmerCode;
        } else {
          row.getCell(farmerCodeColNum).value = "NOT MATCHED";
          unMatchedRows.push({
            rowNumber: rowNum,
            farmerName: farmerName || "N/A",
            farmerMobile: farmerMobile || "N/A",
          });
        }

        processedRows++;
      }

      const processDuration = Date.now() - processStart;

      // Add unmatched summary sheet if there are unmatched rows
      if (unMatchedRows.length > 0) {
        const summaryWorksheet = workbook.addWorksheet("Unmatched Farmers");
        summaryWorksheet.columns = [
          { header: "Row Number", key: "rowNumber", width: 12 },
          { header: "Farmer Name", key: "farmerName", width: 30 },
          { header: "Farmer Mobile", key: "farmerMobile", width: 15 },
        ];

        unMatchedRows.forEach((row) => {
          summaryWorksheet.addRow(row);
        });
      }

      // Sanitize all cell strings before writing Excel
      const sanitizeString = (value) =>
        typeof value === "string"
          ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
          : value;
      const sanitizeCellValue = (value) => {
        if (typeof value === "string") {
          return sanitizeString(value);
        }
        if (Array.isArray(value)) {
          return value.map((item) =>
            typeof item === "string" ? sanitizeString(item) : item,
          );
        }
        if (value && typeof value === "object") {
          if (value.richText) {
            return {
              ...value,
              richText: value.richText.map((part) => ({
                ...part,
                text:
                  typeof part.text === "string"
                    ? sanitizeString(part.text)
                    : part.text,
              })),
            };
          }
          if (typeof value.text === "string") {
            return { ...value, text: sanitizeString(value.text) };
          }
        }
        return value;
      };
      workbook.eachSheet((sheet) => {
        sheet.eachRow((row) => {
          row.eachCell((cell) => {
            cell.value = sanitizeCellValue(cell.value);
          });
        });
      });

      // Generate Excel buffer
      const bufferStart = Date.now();
      const enrichedBuffer = await workbook.xlsx.writeBuffer();
      const bufferDuration = Date.now() - bufferStart;

      const totalDuration = Date.now() - startTime;
      return enrichedBuffer;
    } catch (error) {
      console.error("[ENRICH_EXCEL] ❌ Error enriching Excel:", error);
      throw error;
    }
  }

  async ParseExcelFarmerCodesAsJson(excelBuffer, columnMapping) {
    try {
      const ExcelJS = require("exceljs");
      const stringSimilarity = require("string-similarity");

      const workbook = new ExcelJS.Workbook();

      await workbook.xlsx.load(excelBuffer);

      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        throw new Error("No worksheet found in Excel file");
      }

      const headerRow = worksheet.getRow(1);

      const headers = [];

      headerRow.eachCell((cell, colNumber) => {
        headers.push({
          colNumber,
          value: String(cell.value).trim(),
        });
      });

      const farmerNameExcelCol = columnMapping.farmerNameColumn;

      const farmerMobileExcelCol = columnMapping.farmerMobileColumn;

      const databaseNameField = columnMapping.databaseNameField || "farmerName";

      const databaseMobileField =
        columnMapping.databaseMobileField || "farmerMobile";

      const nameColNum = headers.findIndex(
        (h) => h.value === farmerNameExcelCol,
      );

      const mobileColNum = headers.findIndex(
        (h) => h.value === farmerMobileExcelCol,
      );

      if (nameColNum === -1 && mobileColNum === -1) {
        throw new Error("Neither farmer name nor mobile column found in Excel");
      }

      // Helpers

      const normalize = (value = "") =>
        String(value)
          .toLowerCase()
          .replace(/[^a-z0-9 ]/g, "")
          .replace(/\s+/g, " ")
          .trim();

      const addMobilePrefix = (mobile) => {
        if (!mobile) return null;

        let mobileStr = String(mobile).replace(/\D/g, "").trim();

        if (!mobileStr.startsWith("91")) {
          mobileStr = `91${mobileStr}`;
        }

        return mobileStr;
      };

      const farmerCache = {};

      const rows = [];

      // Loop rows

      for (let rowNum = 2; rowNum <= worksheet.rowCount; rowNum++) {
        const row = worksheet.getRow(rowNum);

        const excelFarmerName =
          nameColNum !== -1 ? row.getCell(nameColNum + 1).value : null;

        let excelFarmerMobile =
          mobileColNum !== -1 ? row.getCell(mobileColNum + 1).value : null;

        excelFarmerMobile = addMobilePrefix(excelFarmerMobile);

        let matchedFarmer = null;

        let similarityScore = 0;

        let mobileMatchedFarmers = [];

        if (excelFarmerMobile) {
          const cacheKey = `mobile_${excelFarmerMobile}`;

          if (cacheKey in farmerCache) {
            mobileMatchedFarmers = farmerCache[cacheKey];
          } else {
            mobileMatchedFarmers = await FarmerRepository.find({
              [databaseMobileField]: {
                $regex: excelFarmerMobile,
                $options: "i",
              },
            }).lean();

            farmerCache[cacheKey] = mobileMatchedFarmers;
          }
        }

        if (mobileMatchedFarmers.length && excelFarmerName) {
          const normalizedExcelName = normalize(excelFarmerName);

          const dbFarmerNames = mobileMatchedFarmers.map((f) =>
            normalize(f.farmerName),
          );

          const similarityResult = stringSimilarity.findBestMatch(
            normalizedExcelName,
            dbFarmerNames,
          );

          similarityScore = similarityResult.bestMatch.rating;

          matchedFarmer = mobileMatchedFarmers[similarityResult.bestMatchIndex];
        }

        if (!matchedFarmer && excelFarmerName) {
          const cacheKey = `name_${normalize(excelFarmerName)}`;

          if (cacheKey in farmerCache) {
            matchedFarmer = farmerCache[cacheKey];
          } else {
            matchedFarmer =
              (await FarmerRepository.findOne({
                [databaseNameField]: {
                  $regex: normalize(excelFarmerName),
                  $options: "i",
                },
              }).lean()) || null;

            farmerCache[cacheKey] = matchedFarmer;
          }

          if (matchedFarmer) {
            similarityScore = 1;
          }
        }

        rows.push({
          rowNumber: rowNum,

          excelFarmerName: excelFarmerName || null,

          excelFarmerMobile: excelFarmerMobile || null,

          dbFarmerName: matchedFarmer?.farmerName || null,

          dbFarmerMobile: matchedFarmer?.farmerMobile || null,

          farmerCode: matchedFarmer?.farmerCode || null,

          similarityScore: Number(similarityScore.toFixed(2)),

          status: similarityScore >= 0.7 ? "MATCHED" : "NOT MATCHED",
        });
      }

      return rows;
    } catch (error) {
      console.error(
        "[ENRICH_EXCEL_JSON] ❌ Error parsing Excel to JSON:",
        error,
      );

      throw error;
    }
  }

  async GenerateFarmerCodesExcelBuffer(excelBuffer, columnMapping) {
    try {
      const rows = await this.ParseExcelFarmerCodesAsJson(
        excelBuffer,
        columnMapping,
      );

      // Main Farmers Sheet

      const matchedRows = rows.map((row) => ({
        rowNumber: row.rowNumber,

        excelFarmerName: row.excelFarmerName,

        excelFarmerMobile: row.excelFarmerMobile,

        dbFarmerName: row.dbFarmerName,

        dbFarmerMobile: row.dbFarmerMobile,

        farmerCode: row.farmerCode,

        similarityScore: row.similarityScore,

        status: row.status,
      }));

      // Separate unmatched rows

      const unmatchedRows = rows
        .filter((row) => row.status === "NOT MATCHED")
        .map((row) => ({
          rowNumber: row.rowNumber,

          excelFarmerName: row.excelFarmerName,

          excelFarmerMobile: row.excelFarmerMobile,
        }));

      // Generate Excel

      return await exportToExcelBuffer(
        {
          Farmers: matchedRows,

          UnmatchedFarmers: unmatchedRows,
        },
        "Farmer_Codes",
      );
    } catch (error) {
      console.error(
        "[GENERATE_FARMER_CODES_EXCEL] ❌ Error generating Excel buffer:",
        error,
      );

      throw error;
    }
  }

  async getDashboardOverview(req) {
    const { id } = req.user;
    let { projectId, createdAfter, createdBefore } = req.query;
    const { stateId, districtId, blockId, villageId } = req.body;
    if (createdAfter || createdBefore) {
      query.createdAt = {};
      if (stateId) {
        query.stateId = stateId;
      }
      if (districtId) {
        query.districtId = districtId;
      }
      if (blockId) {
        query.blockId = blockId;
      }
      if (villageId) {
        const villageArray = Array.isArray(villageId)
          ? villageId
          : villageId.split(",");
        query.villageId = { $in: villageArray };
      }
      if (createdAfter) {
        query.createdAt.$gte = new Date(createdAfter);
      }

      if (createdBefore) {
        query.createdAt.$lte = new Date(createdBefore);
      }
    }
    try {
      let query = { ...req.query };
      if (id && req.user.role === "DataCollector") {
        query.dcId = id;
      }
      if (projectId) query.projectId = projectId;
      if (projectId) {
        const project = await ProjectRepository.findOne({ id: projectId });
        if (!project) {
          return {
            status: false,
            msg: "Project not found",
          };
        }
      }
      const farmerIds = await FarmerRepository.distinct("id", query);
      let projectName = null;
      if (farmerIds.length > 0) {
        const firstFarmer = await FarmerRepository.findOne(query).select(
          "projectId projectName",
        );
        projectId = projectId || (firstFarmer ? firstFarmer.projectId : null);
        projectName = firstFarmer ? firstFarmer.projectName : null;
      }

      // Default response when no farmers exist
      if (!farmerIds.length) {
        return {
          status: true,
          data: {
            projectId: projectId || null,
            projectName,

            farmerStatistics: {
              totalFarmers: 0,
              verifiedFarmers: 0,
              pendingFarmers: 0,
              unverifiedFarmers: 0,
              onBoardedFarmers: 0,
            },

            plotStatistics: {
              totalPlots: 0,
              verifiedPlots: 0,
              pendingPlots: 0,
              unverifiedPlots: 0,

              totalAreaInAcres: 0,
              verifiedAreaInAcres: 0,
              pendingAreaInAcres: 0,
              unverifiedAreaInAcres: 0,
              missingFarmers: 0,
            },

            fieldStatistics: {
              totalPlots: 0,
              verifiedPlots: 0,
              pendingPlots: 0,
              unverifiedPlots: 0,
              totalAreaInAcres: 0,
              verifiedAreaInAcres: 0,
              pendingAreaInAcres: 0,
              unverifiedAreaInAcres: 0,
              missingFarmers: 0,
            },

            tasksStatistics: {
              unverifiedFields: 0,
            },
          },
        };
      }
      const unverifiedFields =
        await DataCollectorNotificationRepository.countDocuments({
          farmerId: { $in: farmerIds },
          isRead: false,
          fieldStatus: FIELD_STATUS.UNVERIFIED,
        });

      // Farmer Statistics Aggregation
      const farmerStats = await FarmerRepository.aggregate([
        { $match: query },
        {
          $group: {
            _id: null,
            totalFarmers: { $sum: 1 },
            verifiedFarmers: {
              $sum: {
                $cond: [{ $eq: ["$status", OVERALL_STATUS.VERIFIED] }, 1, 0],
              },
            },
            pendingFarmers: {
              $sum: {
                $cond: [{ $eq: ["$status", OVERALL_STATUS.PENDING] }, 1, 0],
              },
            },
            unverifiedFarmers: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ["$status", OVERALL_STATUS.VERIFIED] },
                      { $ne: ["$status", OVERALL_STATUS.PENDING] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]);

      const fStats = farmerStats[0] || {
        totalFarmers: 0,
        verifiedFarmers: 0,
        pendingFarmers: 0,
        unverifiedFarmers: 0,
      };

      // Plot Statistics Aggregation
      const plotStats = await PlotRepository.aggregate([
        {
          $match: {
            farmerId: { $in: farmerIds },
          },
        },
        {
          $project: {
            status: 1,

            plotArea: {
              $convert: {
                input: "$calculatedAreaUnderProjectInAcres",
                to: "double",
                onError: 0,
                onNull: 0,
              },
            },

            fieldArea: {
              $convert: {
                input: "$totalAreaUnderProjectInAcres",
                to: "double",
                onError: 0,
                onNull: 0,
              },
            },
          },
        },
        {
          $group: {
            _id: null,

            totalPlots: { $sum: 1 },

            verifiedPlots: {
              $sum: {
                $cond: [{ $eq: ["$status", OVERALL_STATUS.VERIFIED] }, 1, 0],
              },
            },

            pendingPlots: {
              $sum: {
                $cond: [{ $eq: ["$status", OVERALL_STATUS.PENDING] }, 1, 0],
              },
            },

            unverifiedPlots: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ["$status", OVERALL_STATUS.VERIFIED] },
                      { $ne: ["$status", OVERALL_STATUS.PENDING] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },

            // Plot Area Statistics (calculatedAreaUnderProjectInAcres)
            plotVerifiedArea: {
              $sum: {
                $cond: [
                  { $eq: ["$status", OVERALL_STATUS.VERIFIED] },
                  "$plotArea",
                  0,
                ],
              },
            },

            plotPendingArea: {
              $sum: {
                $cond: [
                  { $eq: ["$status", OVERALL_STATUS.PENDING] },
                  "$plotArea",
                  0,
                ],
              },
            },

            plotUnverifiedArea: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ["$status", OVERALL_STATUS.VERIFIED] },
                      { $ne: ["$status", OVERALL_STATUS.PENDING] },
                    ],
                  },
                  "$plotArea",
                  0,
                ],
              },
            },

            // Field Area Statistics (totalAreaUnderProjectInAcres)
            fieldVerifiedArea: {
              $sum: {
                $cond: [
                  { $eq: ["$status", OVERALL_STATUS.VERIFIED] },
                  "$fieldArea",
                  0,
                ],
              },
            },

            fieldPendingArea: {
              $sum: {
                $cond: [
                  { $eq: ["$status", OVERALL_STATUS.PENDING] },
                  "$fieldArea",
                  0,
                ],
              },
            },

            fieldUnverifiedArea: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ["$status", OVERALL_STATUS.VERIFIED] },
                      { $ne: ["$status", OVERALL_STATUS.PENDING] },
                    ],
                  },
                  "$fieldArea",
                  0,
                ],
              },
            },
          },
        },
      ]);
      const [farmersWithPlotDetails, farmersWithFieldDetails] =
        await Promise.all([
          PlotRepository.distinct("farmerId", {
            farmerId: { $in: farmerIds },
            calculatedAreaUnderProjectInAcres: {
              $nin: [null, "", 0],
            },
          }),

          PlotRepository.distinct("farmerId", {
            farmerId: { $in: farmerIds },
            totalAreaUnderProjectInAcres: {
              $nin: [null, "", 0],
            },
          }),
        ]);

      const plotMissingFarmers =
        fStats.totalFarmers - farmersWithPlotDetails.length;

      const fieldMissingFarmers =
        fStats.totalFarmers - farmersWithFieldDetails.length;

      const pStats = plotStats[0] || {
        totalPlots: 0,
        verifiedPlots: 0,
        pendingPlots: 0,
        unverifiedPlots: 0,

        plotVerifiedArea: 0,
        plotPendingArea: 0,
        plotUnverifiedArea: 0,

        fieldVerifiedArea: 0,
        fieldPendingArea: 0,
        fieldUnverifiedArea: 0,
      };

      const totalPlotArea = Number(
        (
          pStats.plotVerifiedArea +
          pStats.plotPendingArea +
          pStats.plotUnverifiedArea
        ).toFixed(2),
      );

      const totalFieldArea = Number(
        (
          pStats.fieldVerifiedArea +
          pStats.fieldPendingArea +
          pStats.fieldUnverifiedArea
        ).toFixed(2),
      );

      const plotVerifiedArea = Number(pStats.plotVerifiedArea.toFixed(2));

      const plotPendingArea = Number(pStats.plotPendingArea.toFixed(2));

      const plotUnverifiedArea = Number(pStats.plotUnverifiedArea.toFixed(2));

      const fieldVerifiedArea = Number(pStats.fieldVerifiedArea.toFixed(2));

      const fieldPendingArea = Number(pStats.fieldPendingArea.toFixed(2));

      const fieldUnverifiedArea = Number(pStats.fieldUnverifiedArea.toFixed(2));

      return {
        status: true,
        data: {
          projectId: projectId || null,
          projectName,

          farmerStatistics: {
            totalFarmers: fStats.totalFarmers,
            verifiedFarmers: fStats.verifiedFarmers,
            pendingFarmers: fStats.pendingFarmers,
            unverifiedFarmers: fStats.unverifiedFarmers,
            onBoardedFarmers: fStats.verifiedFarmers,
          },

          plotStatistics: {
            totalPlots: pStats.totalPlots,
            verifiedPlots: pStats.verifiedPlots,
            pendingPlots: pStats.pendingPlots,
            unverifiedPlots: pStats.unverifiedPlots,

            totalAreaInAcres: totalPlotArea,
            verifiedAreaInAcres: plotVerifiedArea,
            pendingAreaInAcres: plotPendingArea,
            unverifiedAreaInAcres: plotUnverifiedArea,
            missingFarmers: plotMissingFarmers,
          },

          fieldStatistics: {
            totalPlots: pStats.totalPlots,
            verifiedPlots: pStats.verifiedPlots,
            pendingPlots: pStats.pendingPlots,
            unverifiedPlots: pStats.unverifiedPlots,

            totalAreaInAcres: totalFieldArea,
            verifiedAreaInAcres: fieldVerifiedArea,
            pendingAreaInAcres: fieldPendingArea,
            unverifiedAreaInAcres: fieldUnverifiedArea,
            missingFarmers: fieldMissingFarmers,
          },

          tasksStatistics: {
            unverifiedFields,
          },
        },
      };
    } catch (err) {
      console.error("getDataCollectorDashboardStatistics Error:", err);

      return {
        status: false,
        msg: "Failed to fetch dashboard statistics",
      };
    }
  }
}

module.exports = Service;
