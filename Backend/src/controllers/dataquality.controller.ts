import { Request, Response } from "express";
import { DataQualityService } from "../services/dataquality.service";
import logger from "../providers/logger";

export class DataQualityController {
  /**
   * Get All DataQuality Records
   */
  static async getAllDataQualities(req: Request, res: Response) {
    try {
      logger.info("Fetching all DataQuality records");
      const connectionIdParam = req.query.id;
      const connectionId =
        typeof connectionIdParam === "string"
          ? Number(connectionIdParam)
          : undefined;
      const data = await DataQualityService.getDataQuality(connectionId);
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching DataQuality records: " + error);
      res.status(500).send("Failed to fetch DataQuality records");
    }
  }
  // static async getAllTables(req: Request, res: Response) {
  //   try {
  //     logger.info("Fetching all DataQuality records");
  //     const data = await DataQualityService.getAllTableNames();
  //     res.status(200).json(data);
  //   } catch (error) {
  //     logger.error("Error fetching DataQuality records: " + error);
  //     res.status(500).send("Failed to fetch DataQuality records");
  //   }
  // }
  static async getColumns(req: Request, res: Response) {
    try {
      logger.info("Fetching all DataQuality records");
      const tableNameParam = req.query.tableName;
      const tableName =
        typeof tableNameParam === "string"
          ? tableNameParam
          : Array.isArray(tableNameParam)
          ? tableNameParam[0]
          : undefined;
      if (typeof tableName !== "string") {
        return res.status(400).json({ error: "tableName must be a string" });
      }
      const data = await DataQualityService.getColumnNamesByTable(tableName);
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching DataQuality records: " + error);
      res.status(500).send("Failed to fetch DataQuality records");
    }
  }
  static async getSourceTables(req: Request, res: Response) {
    try {
      logger.info("Fetching all Source Tables");
      const data = await DataQualityService.getSourceTables();
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching Source Tables: " + error);
      res.status(500).send("Failed to fetch Source Tables");
    }
  }
  static async getSourceColumns(req: Request, res: Response) {
    try {
      logger.info("Fetching all Source Columns");
      const tableNameParam = req.query.tableName;
      const tableName =
        typeof tableNameParam === "string"
          ? tableNameParam
          : Array.isArray(tableNameParam)
          ? tableNameParam[0]
          : undefined;
      if (typeof tableName !== "string") {
        return res.status(400).json({ error: "tableName must be a string" });
      }
      const data = await DataQualityService.getSourceColumnsNames(tableName);
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching DataQuality records: " + error);
      res.status(500).send("Failed to fetch DataQuality records");
    }
  }

  static async getAllDataQualitiesid(req: Request, res: Response) {
    try {
      logger.info("Fetching all DataQuality records");
      const data = await DataQualityService.getDataQualityId();
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching DataQuality records: " + error);
      res.status(500).send("Failed to fetch DataQuality records");
    }
  }

  static async getConnections(req: Request, res: Response) {
    try {
      logger.info("Fetching all DataQuality records");
      const data = await DataQualityService.getConnection();
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching DataQuality records: " + error);
      res.status(500).send("Failed to fetch DataQuality records");
    }
  }

  static async getById(req: Request, res: Response) {
    const { id } = req.params;

    try {
      logger.info(`Fetching DataQualityConfig by Id: ${id}`);
      const data = await DataQualityService.getById(Number(id));
      res.status(200).json(data);
    } catch (error) {
      logger.error(`Error fetching DataQualityConfig by Id: ${error}`);
      res.status(500).send("Failed to fetch DataQualityConfig by Id");
    }
  }
  static async createDataQualityConfig(req: Request, res: Response) {
    try {
      const { dataQualityId, connectionId, database, objectname, attribute, severity } =
        req.body;

      // Basic validation
      if (
        dataQualityId === undefined ||
        connectionId === undefined ||
        !database ||
        !objectname ||
        !attribute
      ) {
        return res.status(400).json({
          success: false,
          message: "Missing required fields in request body",
        });
      }

      const result = await DataQualityService.createDataQualityConfig({
        dataQualityId,
        connectionId,
        database,
        objectname,
        attribute,
        severity
      });

      res.status(201).json(result);
    } catch (error) {
      logger.error("Error creating DataQualityConfig: " + error);
      res.status(500).send("Failed to create DataQualityConfig");
    }
  }

  static async updateDataQualityConfig(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id, 10);
      //const id = typeof idParam === "string" ? parseInt(idParam, 10) : NaN;
      const { dataQualityId, connectionId, database, objectname, attribute, severity } =
        req.body;

      const result = await DataQualityService.updateDataQualityConfig(id, {
        connectionId,
        dataQualityId,
        database,
        objectname,
        attribute,
        severity
      });

      res.status(200).json(result);
    } catch (error) {
      logger.error("Error updating DataQualityConfig: " + error);
      res.status(500).send("Failed to update DataQualityConfig");
    }
  }
  static async updateDataValidationConfig(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id, 10);
      const {
        dataqualityconfig_id,
        validation_id,
        validation_params,
        rule_name,
        
      } = req.body;

      const result = await DataQualityService.updateDataValidationConfig(id, {
        dataqualityconfig_id,
        validation_id,
        validation_params,
        rule_name,
        
      });

      res.status(200).json(result);
    } catch (error) {
      logger.error("Error updating DataValidationConfig: " + error);
      res.status(500).send("Failed to update DataValidationConfig");
    }
  }

  static async deleteDataQualityConfig(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id)) {
        return res.status(400).json({ success: false, message: "Invalid ID" });
      }

      const result = await DataQualityService.deleteDataQualityConfig(id);

      res.status(200).json(result);
    } catch (error) {
      logger.error("Error deleting DataQualityConfig: " + error);
      res.status(500).send("Failed to delete DataQualityConfig");
    }
  }
  static async getCompletenessCharts(req: Request, res: Response) {
    try {
      logger.info("Fetching all DataQuality records");
      const { selectedDate } = req.query;

      const data = await DataQualityService.getCompletenessCharts(
        selectedDate as string
      );
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching DataQuality records: " + error);
      res.status(500).send("Failed to fetch DataQuality records");
    }
  }
  static async getUniquenessCounts(req: Request, res: Response) {
    try {
      const { connectionId, objectname, selectedDate } = req.query;

      const data = await DataQualityService.getUniquenessCounts(
        connectionId as string,
        objectname as string,
        selectedDate as string
      );

      return res.status(200).json({
        success: true,
        message: "Uniqueness counts retrieved successfully per-day latest runs",
        data,
      });
    } catch (error) {
      logger.error("Error fetching uniqueness counts: " + error);
      res.status(500).send("Failed to fetch uniqueness counts");
    }
  }
  static async getDateColumnsByTable(req: Request, res: Response) {
    console.log(req.query);
    try {
      const { tableName } = req.query;
      if (!tableName) {
        return res
          .status(400)
          .json({ success: false, message: "Table name is required" });
      }

      const data = await DataQualityService.getDateColumnsByTable(
        tableName as string
      );
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching date columns by table: " + error);
      res.status(500).send("Failed to fetch date columns by table");
    }
  }
  static async getDateColumns(req: Request, res: Response) {
    try {
      const data = await DataQualityService.getDateColumns();
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching date columns by table: " + error);
      res.status(500).send("Failed to fetch date columns by table");
    }
  }
  static async getTables(req: Request, res: Response) {
    try {
      const { filename } = req.query;

      if (!filename) {
        return res
          .status(400)
          .json({ success: false, message: "Filename is required" });
      }

      logger.info(`Fetching all table names for filename: ${filename}`);
      const data = await DataQualityService.getTables(filename as string);

      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching table names: " + (error as Error).message);
      res
        .status(500)
        .json({ success: false, message: "Failed to fetch table names" });
    }
  }
  static async getValidationTypes(req: Request, res: Response) {
    try {
      logger.info("Fetching all validation types");
      const data = await DataQualityService.getValidationTypes();
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching validation types: " + error);
      res.status(500).send("Failed to fetch validation types");
    }
  }
  static async dataValidationConfig(req: Request, res: Response) {
    try {
      const {
        dataqualityconfig_id,
        validation_id,
        validation_params,
        is_active,
        rule_name,
        
      } = req.body;

      const result = await DataQualityService.dataValidationConfig({
        dataqualityconfig_id,
        validation_id,
        validation_params,
        is_active,
        rule_name,
        
      });

      res.status(201).json(result);
    } catch (error) {
      logger.error(`Error creating DataValidationConfig: ${error}`);
      res.status(500).send("Failed to create DataValidationConfig");
    }
  }
  static async getCompletenessChartFilter(req: Request, res: Response) {
    try {
      const { attribute, selectedDate } = req.query;

      if (!attribute) {
        return res.status(400).json({ error: "Missing attribute" });
      }

      logger.info("Fetching all DataQuality records");
      const data = await DataQualityService.getCompletenessChartFilter(
        attribute.toString(),
        selectedDate as string
      );
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching DataQuality records: " + error);
      res.status(500).send("Failed to fetch DataQuality records");
    }
  }

  static async getValidations(req: Request, res: Response) {
    try {
      logger.info("Fetching DataQuality validation records");

      const { connectionId, objectname, selectedDate } = req.query;

      if (!connectionId || !objectname) {
        return res.status(400).json({
          error: "connectionId and objectname are required query parameters",
        });
      }

      const data = await DataQualityService.getValidationsByConnectionAndObject(
        Number(connectionId),
        String(objectname),
        selectedDate as string
      );

      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching DataQuality validations: " + error);
      res.status(500).send("Failed to fetch DataQuality validations");
    }
  }

  static async getOverallPercentage(req: Request, res: Response) {
    try {
      const tableNameParam = req.query.tableName;
      console.log("Inside the overall percentage controller");
      logger.info("Fetching overall percentage records");

      const data = await DataQualityService.getOverallPercentage(
        String(tableNameParam)
      );

      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching overall percentage records: " + error);
      res.status(500).send("Failed to fetch overall percentage records");
    }
  }
  static async getUniquenessResults(req: Request, res: Response) {
    try {
      const { tableName, selectedDate } = req.query;
      console.log("tablename and selected date:", tableName, selectedDate);
      logger.info("Fetching uniqueness records");

      const data = await DataQualityService.getUniquenessResults(
        String(tableName),
        selectedDate as string
      );
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching overall percentage records: " + error);
      res.status(500).send("Failed to fetch overall percentage records");
    }
  }
  static async getFilteredDateColumns(req: Request, res: Response) {
    try {
      logger.info("Fetching filtered date columns");
      const data = await DataQualityService.getFilteredDateColumns();
      res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching filtered date columns: " + error);
      res.status(500).send("Failed to fetch filtered date columns");
    }
  }
  
 static async SummaryPercentage(req: Request, res: Response) {
    try {
      logger.info("Fetching Overall Summary records");
 
      const { connectionId, objectname, selectedDate } = req.query;
 
      if (!connectionId || !objectname) {
        return res.status(400).json({
          error: "connectionId and objectname are required query parameters",
        });
      }
 
      const data = await DataQualityService.SummaryPercentage(
        Number(connectionId),
        String(objectname),
        selectedDate as string
      );
 
      return res.status(200).json(data);
    } catch (error) {
      logger.error("Error fetching Overall Summary: " + error);
      return res.status(500).send("Failed to fetch Overall Summary");
    }
  }
  static async getQualitySummary(req: Request, res: Response) {
  try {
    logger.info("Fetching quality summary for all objects");
 
    const data = await DataQualityService.getQualitySummary();
 
    res.status(200).json(data);
  } catch (error) {
    logger.error("Error fetching quality summary. " + error);
    res.status(500).send("Failed to fetch quality summary");
  }
}




}
