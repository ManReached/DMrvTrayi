const PlotRepository = require("../database/models/plotDetails");
const FarmerRepository = require("../database/models/farmerDetails");
const DataCollectorNotificatinRepository = require("../database/models/dataCollectorNotifications");
const DataCollectorRepository = require("../database/models/dataCollector");
const ProjectRepository = require("../database/models/projects");
const { v4: uuidv4 } = require("uuid");
const {OVERALL_STATUS,FIELD_STATUS} = require("../config/verificationFields")

class Service {
    async getDashboardOverview(req) {
    
    const { id } = req.user;
    let {projectId,createdAfter,createdBefore} = req.query;
    if (createdAfter || createdBefore) {
    query.createdAt = {};

    if (createdAfter) {
        query.createdAt.$gte = new Date(createdAfter);
    }

    if (createdBefore) {
        query.createdAt.$lte = new Date(createdBefore);
    }
}
    try {
        let query = {...req.query};
        if (id && req.user.role === "DataCollector") {
            query.dcId = id;
        }
        if (projectId) query.projectId = projectId;
        if(projectId){
            const project = await ProjectRepository.findOne({id: projectId});
            if(!project) {
                return {
                    status: false,
                    msg: "Project not found"
                }
            }
        }
        const farmerIds = await FarmerRepository.distinct("id", query);
        let projectName = null;
        if (farmerIds.length > 0) {
            const firstFarmer = await FarmerRepository.findOne(query).select("projectId projectName");
            projectId = projectId || (firstFarmer ? firstFarmer.projectId : null);
            projectName = firstFarmer ? firstFarmer.projectName : null;
        }

        // Default response when no farmers exist
        if (!farmerIds.length) {
            return {
                status: true,
                data: {
                    projectId: projectId || null,
                    projectName: projectName,
                    farmerStatistics: {
                        totalFarmers: 0,
                        verifiedFarmers: 0,
                        pendingFarmers: 0,
                        unverifiedFarmers: 0
                    },
                    plotStatistics: {
                        totalPlots: 0,
                        verifiedPlots: 0,
                        pendingPlots: 0,
                        unverifiedPlots: 0,
                        totalLandInAcres: 0,
                        verifiedLandInAcres: 0,
                        pendingLandInAcres: 0,
                        unverifiedLandInAcres: 0
                    },
                    tasksStatistics: {
                        unverifiedFields: 0
                    }

                }
            };
        }
        const unverifiedFields =
            await DataCollectorNotificatinRepository.countDocuments({
                farmerId: { $in: farmerIds },
                isRead: false,
                fieldStatus: FIELD_STATUS.UNVERIFIED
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
                            $cond: [{ $eq: ["$status", OVERALL_STATUS.VERIFIED] }, 1, 0]
                        }
                    },
                    pendingFarmers: {
                        $sum: {
                            $cond: [{ $eq: ["$status", OVERALL_STATUS.PENDING] }, 1, 0]
                        }
                    },
                    unverifiedFarmers: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $ne: ["$status", OVERALL_STATUS.VERIFIED] },
                                        { $ne: ["$status", OVERALL_STATUS.PENDING] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        const fStats = farmerStats[0] || {
            totalFarmers: 0,
            verifiedFarmers: 0,
            pendingFarmers: 0,
            unverifiedFarmers: 0
        };

        // Plot Statistics Aggregation
        const plotStats = await PlotRepository.aggregate([
            { $match: { farmerId: { $in: farmerIds } } },
            {
                $project: {
                    status: 1,
                    area: {
                        $convert: {
                            input: "$totalAreaUnderProjectInAcres",
                            to: "double",
                            onError: 0.0,
                            onNull: 0.0
                        }
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    totalPlots: { $sum: 1 },
                    verifiedPlots: {
                        $sum: {
                            $cond: [{ $eq: ["$status", OVERALL_STATUS.VERIFIED] }, 1, 0]
                        }
                    },
                    pendingPlots: {
                        $sum: {
                            $cond: [{ $eq: ["$status", OVERALL_STATUS.PENDING] }, 1, 0]
                        }
                    },
                    unverifiedPlots: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $ne: ["$status", OVERALL_STATUS.VERIFIED] },
                                        { $ne: ["$status", OVERALL_STATUS.PENDING] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    },
                    verifiedLandInAcres: {
                        $sum: {
                            $cond: [{ $eq: ["$status", OVERALL_STATUS.VERIFIED] }, "$area", 0.0]
                        }
                    },
                    pendingLandInAcres: {
                        $sum: {
                            $cond: [{ $eq: ["$status", OVERALL_STATUS.PENDING] }, "$area", 0.0]
                        }
                    },
                    unverifiedLandInAcres: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $ne: ["$status", OVERALL_STATUS.VERIFIED] },
                                        { $ne: ["$status", OVERALL_STATUS.PENDING] }
                                    ]
                                },
                                "$area",
                                0.0
                            ]
                        }
                    }
                }
            }
        ]);

        const pStats = plotStats[0] || {
            totalPlots: 0,
            verifiedPlots: 0,
            pendingPlots: 0,
            unverifiedPlots: 0,
            verifiedLandInAcres: 0.0,
            pendingLandInAcres: 0.0,
            unverifiedLandInAcres: 0.0
        };

        const totalLandInAcres = Number(
            (
                pStats.verifiedLandInAcres +
                pStats.pendingLandInAcres +
                pStats.unverifiedLandInAcres
            ).toFixed(2)
        );

        const verifiedLandInAcres = Number(pStats.verifiedLandInAcres.toFixed(2));
        const pendingLandInAcres = Number(pStats.pendingLandInAcres.toFixed(2));
        const unverifiedLandInAcres = Number(pStats.unverifiedLandInAcres.toFixed(2));

        return {
            status: true,
            data: {
                projectId: projectId || null,
                projectName: projectName,
                farmerStatistics: {
                    totalFarmers: fStats.totalFarmers,
                    verifiedFarmers: fStats.verifiedFarmers,
                    pendingFarmers: fStats.pendingFarmers,
                    unverifiedFarmers: fStats.unverifiedFarmers
                },

                plotStatistics: {
                    totalPlots: pStats.totalPlots,
                    verifiedPlots: pStats.verifiedPlots,
                    pendingPlots: pStats.pendingPlots,
                    unverifiedPlots: pStats.unverifiedPlots,

                    totalLandInAcres,
                    verifiedLandInAcres,
                    pendingLandInAcres,
                    unverifiedLandInAcres
                },

                tasksStatistics: {
                    unverifiedFields
                }
            }
        };
    } catch (err) {
        console.error(
            'getDataCollectorDashboardStatistics Error:',
            err
        );

        return {
            status: false,
            msg: 'Failed to fetch dashboard statistics'
        };
    }
}
}

module.exports = Service;