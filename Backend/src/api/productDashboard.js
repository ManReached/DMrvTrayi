const ProductDashboardService = require("../services/productDashboard-service");
const UserAuth = require("./middlewares/auth");
const AuthRole = require("./middlewares/authRole");

module.exports = (app) => {
  const service = new ProductDashboardService();

  app.post(
    "/product/stock-entry",
    UserAuth,
    AuthRole(["WarehouseManager"]),
    async (req, res, next) => {
      try {
        const { _id, fullName } = req.user;

        const userInputs = {
          ...req.body,
          addedById: _id,
          addedByName: fullName,
        };

        const data = await service.StockEntry(userInputs);

        return res.json(data);
      } catch (err) {
        next(err);
      }
    }
  );
};