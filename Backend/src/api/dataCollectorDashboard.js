const Service = require("../services/dataCollectorDashboard-service");
const UserAuth = require("./middlewares/auth");
const { v4: uuidv4 } = require('uuid');


module.exports = (app) => {

  const service = new Service();
  
  app.post("/plotStatistics", UserAuth, async (req, res, next) => {
    try {
      const data = await service.PlotStatistics(req);
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });

};
