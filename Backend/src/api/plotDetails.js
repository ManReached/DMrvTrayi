const Service = require("../services/plotDetails-service");
const UserAuth = require("./middlewares/auth");
const AuthRole = require("./middlewares/authRole");
const { v4: uuidv4 } = require('uuid');

module.exports = (app) => {

    const service = new Service();

    app.post("/plotDetails", UserAuth, async (req, res, next) => {
        try {
            const { id } = req.query;
            const { _id, fullName } = req.user;
            let inputs = req.body;
            if (id) {
                inputs.updatedByName = fullName;
                inputs.updatedById = _id;
            } else {
                inputs.id = uuidv4();
                inputs.addedByName = fullName;
                inputs.addedById = _id;
            }
            const data = await service.Create(inputs, id, req.user);
            return res.json(data);
        } catch (error) {
            if (error.code === 11000 && error.keyPattern) {
                res.status(400).json({ error: `${Object.keys(error.keyPattern)[0]} already exists` });
            } else if (error.name === 'ValidationError') {
                return res.status(400).json({ error: error.message });
            } else {
                console.error(error);
                res.status(500).json({ error: 'Internal Server Error' });
            }
        }
    });

    app.delete("/plotDetails", UserAuth, async (req, res, next) => {
        try {
            const { id } = req.query;
            const data = await service.HardDelete(id);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.get("/plotDetails", UserAuth, async (req, res, next) => {
        try {
            const data = await service.Get(req.query);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });

    app.post("/plotDetails/offline", UserAuth, async (req, res, next) => {
        try {
            const data = await service.UpdateAll(req);
            return res.json(data);
        } catch (error) {
            if (error.code === 11000 && error.keyPattern) {
                res.status(400).json({ error: `${Object.keys(error.keyPattern)[0]} already exists` });
            } else if (error.name === 'ValidationError') {
                return res.status(400).json({ error: error.message });
            } else {
                console.error(error);
                res.status(500).json({ error: 'Internal Server Error' });
            }
        }
    });

    // Field-level verification — restricted to VerificationOfficer / SuperAdmin
    app.patch("/plotDetails/verifyField", AuthRole(['SuperAdmin', 'VerificationOfficer']), async (req, res, next) => {
        try {
            const { plotId, fieldName, status, comments } = req.body;
            if (!plotId || !fieldName || !status) {
                return res.status(400).json({ status: false, msg: 'plotId, fieldName and status are required' });
            }
            const data = await service.VerifyField({ plotId, fieldName, status, comments }, req.user);
            return res.json(data);
        } catch (err) {
            next(err);
        }
    });
};
