const Service = require("../services/verification-service");
const UserAuth = require("./middlewares/auth");
const AuthRole = require("./middlewares/authRole");
const { v4: uuidv4 } = require('uuid');

module.exports = (app) => {
    const service = new Service();

    app.post("/verification/fieldUpdate", UserAuth, AuthRole(['VerificationOfficer']), async (req, res, next) => {
        try {
            const data = await service.updateFieldVerification(req);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/verification/bulkFieldUpdate", UserAuth, AuthRole(['VerificationOfficer']), async (req, res, next) => {
        try {
            const data = await service.bulkFieldUpdate(req);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/verification/resourceStatusUpdate",UserAuth, AuthRole(['VerificationOfficer']), async (req, res, next) => {
        try {
            const data = await service.updateResourceVerificationStatus(req);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.get("/verification/status", UserAuth, AuthRole(['VerificationOfficer']), async (req, res, next) => {
        try {
            const data = await service.getVerificationStatus(req);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.get("/verification/statistics", UserAuth, AuthRole(['VerificationOfficer']), async (req, res, next) => {
        try {
            const data = await service.overallresourceStatistics(req);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });
    app.get("/verification/farmerStatistics", UserAuth, AuthRole(['VerificationOfficer']), async (req, res, next) => {
        try {
            const data = await service.farmerResourceStatistics(req);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

}