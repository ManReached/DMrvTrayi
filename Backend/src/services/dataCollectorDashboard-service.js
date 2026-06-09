const PlotRepository = require("../database/models/plotDetails");
const FarmerRepository = require("../database/models/farmerDetails");
const DataCollectorNotificatinRepository = require("../database/models/dataCollectorNotifications");
const DataCollectorRepository = require("../database/models/dataCollector");
const ProjectRepository = require("../database/models/projects");
const { v4: uuidv4 } = require("uuid");
const {OVERALL_STATUS,FIELD_STATUS} = require("../config/verificationFields")

class Service {
    async getDataCollectorDashboardStatistics(req) {
    const { id } = req.user;
    let {projectId} = req.query;
    try {
        let query = { dcId: id };
        if(projectId) query.projectId = projectId;
        if(projectId){
            const project = await ProjectRepository.findOne({id: projectId});
            if(!project) {
                return {
                    status: false,
                    msg: "Project not found"
                }
            }
        }
        const farmers = await FarmerRepository.find(query);
        projectId = projectId || (farmers.length ? farmers[0].projectId : null);
        const projectName = farmers.length ? farmers[0].projectName : null;
        const farmerIds = farmers.map(farmer => farmer.id);
        let verifiedFarmers = 0;
        let pendingFarmers = 0;
        let unverifiedFarmers = 0;

        farmers.forEach(farmer => {
            if (farmer.status === OVERALL_STATUS.VERIFIED) {
                verifiedFarmers++;
            } else if (farmer.status === OVERALL_STATUS.PENDING) {
                pendingFarmers++;
            } else {
                unverifiedFarmers++;
            }
        });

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

        // Plot Statistics
        const plots = await PlotRepository.find({
            farmerId: { $in: farmerIds }
        });

        let verifiedPlots = 0;
        let pendingPlots = 0;
        let unverifiedPlots = 0;

        let verifiedLandInAcres = 0;
        let pendingLandInAcres = 0;
        let unverifiedLandInAcres = 0;

        for (const plot of plots) {
            const area = parseFloat(
                plot.totalAreaUnderProjectInAcres || 0
            );

            if (plot.status === OVERALL_STATUS.VERIFIED) {
                verifiedPlots++;
                verifiedLandInAcres += area;
            } else if (plot.status === OVERALL_STATUS.PENDING) {
                pendingPlots++;
                pendingLandInAcres += area;
            } else {
                unverifiedPlots++;
                unverifiedLandInAcres += area;
            }
        }

        return {
            status: true,
            data: {
                projectId: projectId || null,
                projectName: projectName,
                farmerStatistics: {
                    totalFarmers: farmers.length,
                    verifiedFarmers,
                    pendingFarmers,
                    unverifiedFarmers
                },

                plotStatistics: {
                    totalPlots: plots.length,
                    verifiedPlots,
                    pendingPlots,
                    unverifiedPlots,

                    totalLandInAcres: Number(
                        (
                            verifiedLandInAcres +
                            pendingLandInAcres +
                            unverifiedLandInAcres
                        ).toFixed(2)
                    ),

                    verifiedLandInAcres: Number(
                        verifiedLandInAcres.toFixed(2)
                    ),

                    pendingLandInAcres: Number(
                        pendingLandInAcres.toFixed(2)
                    ),

                    unverifiedLandInAcres: Number(
                        unverifiedLandInAcres.toFixed(2)
                    )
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