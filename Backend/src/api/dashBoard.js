const DashboardService = require("../services/dashboard-service");
const UserAuth = require("./middlewares/auth");
const multer = require("multer");
const importFromExcel = require("../utils/functions/importFromExcelTest");
const { v4: uuidv4 } = require("uuid");
const moment = require("moment");

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

module.exports = (app) => {
  const service = new DashboardService();

  app.post(
    "/uploadexcel",
    UserAuth,
    upload.single("excel"),
    async (req, res, next) => {
      try {
        if (!req.file) {
          return res.status(400).send("No file uploaded.");
        }
        const { _id, fullName } = req.user;
        const userData = {
          id: uuidv4(),
          addedByName: fullName,
          addedById: _id,
        };
        const result = await importFromExcel(req.file.buffer, userData);
        return res.json(result);
      } catch (err) {
        next(err);
      }
    }
  );

  app.post("/dashboard-overview", UserAuth, async (req, res, next) => {
      try {
        const data = await service.getDashboardOverview(req);
        return res.json(data);
      } catch (err) {
        next(err);
      }
    });
    
  app.get("/dashboard/stats", UserAuth, async (req, res, next) => {
    try {
      const data = await service.Count(
        req.query.clientId ? req.query.clientId : null
      );
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.post(
    "/bulkupload",
    UserAuth,
    upload.array("photos"),
    async (req, res, next) => {
      try {
        const data = await service.UploadBulk(req.files);
        return res.json(data);
      } catch (err) {
        next(err);
      }
    }
  );

  app.post(
    "/upload",
    UserAuth,
    upload.single("image"),
    async (req, res, next) => {
      try {
        const data = await service.Upload(req.file);
        return res.json(data);
      } catch (err) {
        
        next(err);
      }
    }
  );

  app.get("/labels", UserAuth, async (req, res, next) => {
    try {
      const data = await service.Labels(req.query);
      return res.json(data);
    } catch (err) {
      console.log("Status:", err.statusCode);
    console.log("Code:", err.details?.errorCode);
    console.log("Message:", err.message);
    console.log("RequestId:", err.details?.requestId);
      next(err);
    }
  });

  app.get("/resource", UserAuth, async (req, res, next) => {
    try {
      const data = await service.Resource(req.query);
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.get("/versioncheck", async (req, res, next) => {
    try {
      const data = await service.versionCheck();
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.get("/dcdata", UserAuth, async (req, res, next) => {
    try {
      const { id } = req.user;
      const data = await service.DCData(req.query.id ? req.query.id : id);
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });
  app.get("/dcdataupdate", UserAuth, async (req, res, next) => {
    try {
      const { id } = req.user;
      const data = await service.DCDataUpdate(
        req?.query?.id ? req.query.id : id
      );
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });
  //filters the farmers based on the state district block and village wise
  app.post("/dcdataupdatefilter", UserAuth, async (req, res, next) => {
    try {
      const { id } = req.user;
      const data = await service.DCDataUpdateFilter(
        req
      );
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.post("/popsdata", UserAuth, async (req, res, next) => {
    try {
      const data = await service.POPData(req.body.seasonIds);
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.post("/reports", UserAuth, async (req, res, next) => {
    try {
      const data = await service.Report(req.query, req.body);
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.get("/cultivationReportCost", async (req, res, next) => {
    try {
      const data = await service.CultivationReportCost(req.query.seasonId);
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.post("/farmersreportswithpops", UserAuth, async (req, res, next) => {
    try {
      const result = await service.FarmersReportWithPOPs(req.query, req.body);
      if (!result.status) {
        return res.status(500).json(result);
      }

      const fileName = `POP_Report_${moment().format('YYYY-MM-DD_HH-mm-ss')}.xlsx`;

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

      return res.send(Buffer.from(result.excelBuffer));
    } catch (err) {
      next(err);
    }
  });
  app.post("/kmlreport", UserAuth, async (req, res, next) => {
    try {
      const result = await service.KMLReportChunked(req);

      if (!result.status) {
        return res.status(404).json(result);
      }
      const today = new Date().toISOString().split("T")[0];

      let fileName = `filtered_plots_${today}.kml`;
      if (result.fileName) {
        fileName = result.fileName;
      }
      // 🔥 Force download
      res.writeHead(200, {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename=${fileName}.zip`,
        "Content-Length": result.zipBuffer.length,
      });

      return res.end(result.zipBuffer);
    } catch (err) {
      next(err);
    }
  });

  app.get("/map-data", UserAuth, async (req, res, next) => {
    try {
      const data = await service.MapData(req);
      return res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.post("/syncofflineData", UserAuth, async (req, res, next) => {
    try {
      const data = await service.UpdateOrCreatePops(req);
      return res.json(data);
    } catch (error) {
      if (error.code === 11000 && error.keyPattern) {
        res
          .status(400)
          .json({
            error: `${Object.keys(error.keyPattern)[0]} already exists`,
          });
      } else if (error.name === "ValidationError") {
        return res.status(400).json({ error: error.message });
      } else {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
      }
    }
  });
  // API to enrich Excel with farmer codes
  app.post(
    "/respectiveFarmerCodes",
    UserAuth,
    upload.single("excel"),
    async (req, res, next) => {
      try {

        if (!req.file) {
          return res.status(400).json({ status: false, msg: "No file uploaded" });
        }

        const { columnMapping, responseType } = req.body;
        if (!columnMapping) {
          return res.status(400).json({
            status: false,
            msg: "Column mapping configuration is required",
          });
        }

        let parsedMapping = columnMapping;
        if (typeof columnMapping === "string") {
          console.log("[API] 📝 Parsing columnMapping from string...");
          parsedMapping = JSON.parse(columnMapping);
        }

        const returnJson = String(responseType || req.query.responseType || "").toLowerCase() === "json";

        const startTime = Date.now();

        if (returnJson) {
          const result = await service.ParseExcelFarmerCodesAsJson(
            req.file.buffer,
            parsedMapping
          );
          const duration = Date.now() - startTime;
          return res.json({ status: true, msg: "Fetched successfully", data: result });
        }

        const enrichedBuffer = await service.GenerateFarmerCodesExcelBuffer(
          req.file.buffer,
          parsedMapping
        );
        const duration = Date.now() - startTime;

        const fileName = `Matched_Farmers_${moment().format('YYYY-MM-DD_HH-mm-ss')}.xlsx`;
        res.status(200);
        res.attachment(fileName);
        return res.send(enrichedBuffer);
      } catch (err) {
        console.error("[API] ❌ Exception in /respectiveFarmerCodes:", err);
        if (!res.headersSent) {
          return res.status(500).json({
            status: false,
            msg: "Error processing Excel file",
            error: err.message,
          });
        } else {
        }
      }
    }
  );


};
