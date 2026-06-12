const Service = require("../services/dataCollectorDashboard-service");
const UserAuth = require("./middlewares/auth");
const { v4: uuidv4 } = require('uuid');


module.exports = (app) => {

  const service = new Service();
  
  app.post("/dashboard-overview", UserAuth, async (req, res, next) => {
    try {
      const data = await service.getDashboardOverview(req);
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });

};
