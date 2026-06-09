const PlotRepository = require("../database/models/plotDetails");
const FarmerRepository = require("../database/models/farmerDetails");
const { v4: uuidv4 } = require("uuid");
const {OVERALL_STATUS,FIELD_STATUS} = require("../config/verificationFields")
class Service {
    async PlotStatistics(req) {
    const { id } = req.user;

    try {
        // Get all farmers assigned to this Data Collector
        const farmers = await FarmerRepository.find({ dcId: id });

        const farmerIds = farmers.map(farmer => farmer.id);

        if (!farmerIds.length) {
            return {
                status: true,
                data: {
                    totalPlots: 0,
                    verifiedPlots: 0,
                    pendingPlots: 0,
                    unverifiedPlots: 0,
                    totalLandInAcres: 0,
                    verifiedLandInAcres: 0,
                    pendingLandInAcres: 0,
                    unverifiedLandInAcres: 0
                }
            };
        }

        const plots = await PlotRepository.find({
            farmerId: { $in: farmerIds }
        });

        let verifiedPlots = 0;
        let unverifiedPlots = 0;
        let pendingPlots = 0;
        let pendingLandInAcres = 0;
        let verifiedLandInAcres = 0;
        let unverifiedLandInAcres = 0;

        for (const plot of plots) {
            const area = parseFloat(plot.totalAreaUnderProjectInAcres || 0);

            if (plot.status === OVERALL_STATUS.VERIFIED) {
                verifiedPlots++;
                verifiedLandInAcres += area;
            } else if (plot.status === OVERALL_STATUS.PENDING) {
                pendingPlots++;
                pendingLandInAcres += area;
            }  
            else {
                unverifiedPlots++;
                unverifiedLandInAcres += area;
            }
        }

        return {
            status: true,
            data: {
                totalPlots: plots.length,
                verifiedPlots,
                pendingPlots,
                unverifiedPlots,
                totalLandInAcres: Number(
                    (verifiedLandInAcres + pendingLandInAcres + unverifiedLandInAcres).toFixed(2)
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
            }
        };
    } catch (err) {
        console.error('PlotStatistics Error:', err);

        return {
            status: false,
            msg: 'Failed to fetch plot statistics'
        };
    }
}
}

module.exports = Service;