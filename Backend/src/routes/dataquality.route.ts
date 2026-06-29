import { Router } from "express";
import { DataQualityController } from "../controllers/dataquality.controller"; // Import the controller

const DataQualityRoute = Router();

/**
 * Route to get all data quality records
 */
DataQualityRoute.get("/dataquality", async (req, res, next) => {
  try {
    await DataQualityController.getAllDataQualities(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get("/dataqualityid", async (req, res, next) => {
  try {
    await DataQualityController.getAllDataQualitiesid(req, res);
  } catch (error) {
    next(error); // If an error occurs, pass it to the error handling middleware
  }
});

DataQualityRoute.get("/connection", async (req, res, next) => {
  try {
    await DataQualityController.getConnections(req, res);
  } catch (error) {
    next(error);
  }
});

// DataQualityRoute.get("/table", async (req, res, next) => {
//   try {
//     await DataQualityController.getAllTables(req, res);
//   } catch (error) {
//     next(error);
//   }
// });
DataQualityRoute.get("/columns", async (req, res, next) => {
  try {
    await DataQualityController.getColumns(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get("/sourceTables", async (req, res, next) => {
  try {
    await DataQualityController.getSourceTables(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get("/sourceColumns", async (req, res, next) => {
  try {
    await DataQualityController.getSourceColumns(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get("/dataconfig/:id", async (req, res, next) => {
  try {
    await DataQualityController.getById(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.post("/dataconfig", async (req, res, next) => {
  try {
    await DataQualityController.createDataQualityConfig(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.put("/dataconfig/:id", async (req, res, next) => {
  try {
    await DataQualityController.updateDataQualityConfig(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.put("/datavalidation/:id", async (req, res, next) => {
  try {
    await DataQualityController.updateDataValidationConfig(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.delete("/dataconfig/:id", async (req, res, next) => {
  try {
    await DataQualityController.deleteDataQualityConfig(req, res);
  } catch (error) {
    next(error);
  }
});
DataQualityRoute.get("/completenessChart", async (req, res, next) => {
  try {
    await DataQualityController.getCompletenessCharts(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get("/uniquenessCounts", async (req, res, next) => {
  try {
    await DataQualityController.getUniquenessCounts(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get(
  "/completenessDateColumnsByTable",
  async (req, res, next) => {
    try {
      await DataQualityController.getDateColumnsByTable(req, res);
    } catch (error) {
      next(error);
    }
  }
);

DataQualityRoute.get("/completenessDateColumns", async (req, res, next) => {
  try {
    await DataQualityController.getDateColumns(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get("/getTables", async (req, res, next) => {
  try {
    await DataQualityController.getTables(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get("/getValidationTypes", async (req, res, next) => {
  try {
    await DataQualityController.getValidationTypes(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.post("/dataValidationConfig", async (req, res, next) => {
  try {
    await DataQualityController.dataValidationConfig(req, res);
  } catch (error) {
    next(error);
  }
});
DataQualityRoute.get("/completenessChartFilter", async (req, res, next) => {
  try {
    await DataQualityController.getCompletenessChartFilter(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get("/validations", async (req, res, next) => {
  try {
    await DataQualityController.getValidations(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get("/overallpercentage", async (req, res, next) => {
  try {
    await DataQualityController.getOverallPercentage(req, res);
  } catch (error) {
    next(error);
  }
});
DataQualityRoute.get("/uniquenessResults", async (req, res, next) => {
  try {
    await DataQualityController.getUniquenessResults(req, res);
  } catch (error) {
    next(error);
  }
});

DataQualityRoute.get("/filteredDateColumns", async (req, res, next) => {
  try {
    await DataQualityController.getFilteredDateColumns(req, res);
  } catch (error) {
    next(error);
  }

});
DataQualityRoute.get("/summaryPercentage", async (req, res, next) => {
  try {
    await DataQualityController.SummaryPercentage(req, res);
  } catch (error) {
    next(error);
  }
});
DataQualityRoute.get("/qualitySummary", async (req, res, next) => {
  try {
    await DataQualityController.getQualitySummary(req, res);
  } catch (error) {
    next(error);
  }
});

export default DataQualityRoute;
