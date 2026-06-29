import { executeDatabaseOperation } from "../config/database";
import { DataQuality } from "../models/dataQuality";
import { DataQualityConfig } from "../models/dataQualityConfig";
import { Connection } from "../models/connection";
import logger from "../providers/logger";
import { DataSource } from "typeorm";
import { DataValidityType } from "../models/DataValidityType";
import { DataValidationConfig } from "../models/DataValidationConfig";
import { CompletenessResult } from "../models/CompletenessResult";
// import { UniquenessDistributionResult } from "../models/UniquenessDistributionResult";
import { DataValidityResult } from "../models/dataValidityResult";
import {
  closeDataQualityDataSource,
  initializeDataQualityDataSource,
} from "../config/dataQualitySource";
import { UniquenessDistributionResult } from "../models/UniquenessDistributionResult";
 
export class DataQualityService {
  static async getDataQuality(connectionId: number | undefined) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
        const dataQualityRepo = dataSource.getRepository(DataQuality);
        const dataQualityConfigRepo =
          dataSource.getRepository(DataQualityConfig);
 
        const dataQuality = await dataQualityRepo.findOne({
          where: { id: connectionId },
        });
 
        if (!dataQuality) {
          logger.warn(`No DataQuality found for id=${connectionId}`);
          return {
            success: true,
            data: [],
            message: "No DataQuality records found",
          };
        }
 
        let data;
        if (dataQuality.quality?.toLowerCase() === "validity") {
          logger.info(
            `Fetching joined records for Validity, id=${connectionId}`
          );
 
          data = await dataSource
            .getRepository(DataQuality)
            .createQueryBuilder("dq")
            .innerJoin(DataQualityConfig, "dqc", "dq.id = dqc.DataQualityId")
            .innerJoin(
              DataValidationConfig,
              "dvc",
              "dqc.id = dvc.dataqualityconfig_id"
            )
            .innerJoin(DataValidityType, "dvt", "dvc.validation_id = dvt.id")
            .where("dq.id = :id", { id: connectionId })
            .select([
              "dqc.id AS configId",
              "dqc.ConnectionId AS connectionId",
              "dqc.Objectname AS objectname",
              "dqc.Attribute AS attribute",
              "dvc.validation_params AS validationParams",
              "dvc.id AS validationId",
              "dvt.type AS type",
 
              "dvc.rule_name As rule_name",
              "dqc.severity AS severity"

            ])
            .getRawMany();
        } else {
          logger.info(
            `Fetching basic DataQualityConfig for id=${connectionId}`
          );
 
          data = await dataQualityConfigRepo.find({
            where: { dataQualityId: connectionId },
          });
        }
 
        return {
          success: true,
          data,
          message: "Data Quality records retrieved successfully",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to fetch Data Quality records: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to fetch Data Quality records: ${(error as Error).message}`
      );
    }
  }
 
  // static async getAllTableNames() {
  //   try {
  //     console.log("Fetching all table names...");
  //     return await executeDatabaseOperation(async (dataSource: DataSource) => {
  //       if (!dataSource.isInitialized) {
  //         throw new Error("DataSource is not initialized!");
  //       }
 
  //       const query = `
  //         SELECT table_name
  //         FROM information_schema.tables
  //         WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE' AND
  //         TABLE_NAME NOT IN('Connection','DataQuality','seq_1_to_10000');
  //       `;
  //       const result = await dataSource.manager.query(query);
  //       // eslint-disable-next-line @typescript-eslint/no-explicit-any
  //       const tableNames = result.map((row: any) => row.TABLE_NAME);
 
  //       if (tableNames.length === 0) {
  //         logger.warn("No tables found in the database.");
  //       }
 
  //       return {
  //         success: true,
  //         data: tableNames,
  //         message: "Table names retrieved successfully",
  //       };
  //     });
  //   } catch (error) {
  //     logger.error(`Failed to fetch table names: ${(error as Error).message}`);
  //     throw new Error(
  //       `Failed to fetch table names: ${(error as Error).message}`
  //     );
  //   }
  // }
 
  static async getColumnNamesByTable(tableName: string) {
    try {
      const decodedTableName = decodeURIComponent(tableName);
      console.log(`Fetching column names for table: ${decodedTableName}`);
 
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const query = `SELECT Column_name from information_schema.columns WHERE table_schema = DATABASE() AND table_name=?`;
        const result = await dataSource.manager.query(query, [
          decodedTableName,
        ]);
 
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const columnNames = result.map((row: any) => row.COLUMN_NAME);
 
        if (columnNames.length === 0) {
          logger.warn(`No columns found for table: ${decodedTableName}`);
        }
 
        return {
          success: true,
          data: columnNames,
          message: `Column names for table '${decodedTableName}' retrieved successfully`,
        };
      });
    } catch (error) {
      logger.error(`Failed to fetch column names: ${(error as Error).message}`);
      throw new Error(
        `Failed to fetch column names: ${(error as Error).message}`
      );
    }
  }
 
  static async getSourceTables(): Promise<string[]> {
    const dataSource: DataSource = await initializeDataQualityDataSource();
 
    try {
      if (!dataSource.isInitialized) {
        throw new Error("DataSource is not initialized!");
      }
 
      const query = `
      SELECT  DISTINCT TABLE_NAME from information_schema.columns WHERE table_schema = DATABASE()
      `;
 
      const result = await dataSource.manager.query(query);
 
      // Extract table names from result
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const tables = result.map((row: any) => row.TABLE_NAME);
 
      if (tables.length === 0) {
        logger.warn("No tables found in dataquality-dev");
      }
 
      return tables;
    } finally {
      await closeDataQualityDataSource(dataSource);
    }
  }
 
  static async getSourceColumnsNames(tableName: string) {
    const decodedTableName = decodeURIComponent(tableName);
    console.log(`Fetching column names for table: ${decodedTableName}`);
 
    const dataSource: DataSource = await initializeDataQualityDataSource();
 
    try {
      if (!dataSource.isInitialized) {
        throw new Error("DataSource is not initialized!");
      }
 
      const query = `
      SELECT COLUMN_NAME, DATA_TYPE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE table_schema = DATABASE() AND TABLE_NAME = ?`;
 
      const result = await dataSource.manager.query(query, [decodedTableName]);
 
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const columns = result.map((row: any) => ({
        name: row.COLUMN_NAME,
        type: row.DATA_TYPE,
      }));
 
      if (columns.length === 0) {
        logger.warn(`No columns found for table: ${decodedTableName}`);
      }
 
      return {
        success: true,
        data: columns,
        message: `Column names and types for table '${decodedTableName}' retrieved successfully`,
      };
    } catch (error) {
      logger.error(`Failed to fetch column names: ${(error as Error).message}`);
      throw new Error(
        `Failed to fetch column names: ${(error as Error).message}`
      );
    } finally {
      await closeDataQualityDataSource(dataSource);
    }
  }
 
  static async getDataQualityId() {
    try {
      console.log("Entering service to fetch Data Quality records...");
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        const dataQualityRepo = dataSource.getRepository(DataQuality);
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const dataQualityRecords = await dataQualityRepo.find();
 
        if (dataQualityRecords.length === 0) {
          logger.warn("No DataQuality records found.");
        }
 
        return {
          success: true,
          data: dataQualityRecords,
          message: "Data Quality records retrieved successfully",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to fetch Data Quality records: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to fetch Data Quality records: ${(error as Error).message}`
      );
    }
  }
  static async getConnection() {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        const connectionrepo = dataSource.getRepository(Connection);
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const connectionRecords = await connectionrepo.find();
 
        if (connectionRecords.length === 0) {
          logger.warn("No DataQuality records found.");
        }
        return {
          success: true,
          data: connectionRecords,
          message: "Data Quality records retrieved successfully",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to fetch Data Quality records: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to fetch Data Quality records: ${(error as Error).message}`
      );
    }
  }
  static async getById(id: number) {
    try {
      console.log("Entering service to fetch DataQualityConfig by Id...");
 
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        const dataQualityRepo = dataSource.getRepository(DataQualityConfig);
 
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        console.log("DataQualityConfig Repository: ", dataQualityRepo);
 
        const dataQualityRecord = await dataQualityRepo.findOne({
          where: { id: id },
        });
 
        if (!dataQualityRecord) {
          logger.warn(`DataQualityConfig with Id ${id} not found.`);
          return {
            success: false,
            message: `DataQualityConfig with Id ${id} not found.`,
          };
        }
 
        console.log("Fetched DataQualityConfig:", dataQualityRecord);
 
        return {
          success: true,
          data: dataQualityRecord,
          message: "DataQualityConfig retrieved successfully",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to fetch DataQualityConfig by Id: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to fetch DataQualityConfig by Id: ${(error as Error).message}`
      );
    }
  }
 
  static async createDataQualityConfig(data: {
    dataQualityId: number;
    connectionId: number;
    database: string;
    objectname: string;
    attribute: string;
    severity: string;
  }) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        const dataQualityRepo = dataSource.getRepository(DataQualityConfig);
 
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const newRecord = dataQualityRepo.create(data);
        const savedRecord = await dataQualityRepo.save(newRecord);
        console.log(savedRecord);
 
        return {
          success: true,
          data: savedRecord,
          message: "DataQualityConfig created successfully",
        };
      });
    
    } catch (error) {
      logger.error(
        `Failed to create DataQualityConfig: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to create DataQualityConfig: ${(error as Error).message}`
      );
    }
  }
 
  static async updateDataQualityConfig(
    id: number,
    updates: Partial<DataQualityConfig>
  ) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        const repo = dataSource.getRepository(DataQualityConfig);
 
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const existing = await repo.findOne({ where: { id: id } });
        if (!existing) {
          logger.warn(`DataQualityConfig with Id ${id} not found.`);
          return {
            success: false,
            message: `DataQualityConfig with Id ${id} not found.`,
          };
        }
 
        const updated = repo.merge(existing, updates);
        const saved = await repo.save(updated);
 
        return {
          success: true,
          data: saved,
          message: "DataQualityConfig updated successfully",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to update DataQualityConfig: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to update DataQualityConfig: ${(error as Error).message}`
      );
    }
  }
  static async updateDataValidationConfig(
    id: number,
    updates: Partial<DataValidationConfig>
  ) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        const repo = dataSource.getRepository(DataValidationConfig);
 
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const existing = await repo.findOne({
          where: { id },
        });
        if (!existing) {
          logger.warn(`DataValidationConfig with Id ${id} not found.`);
          return {
            success: false,
            message: `DataValidationConfig with Id ${id} not found.`,
          };
        }
 
        const updated = repo.merge(existing, updates);
        const saved = await repo.save(updated);
 
        return {
          success: true,
          data: saved,
          message: "DataValidationConfig updated successfully",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to update DataValidationConfig: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to update DataValidationConfig: ${(error as Error).message}`
      );
    }
  }
 
  static async deleteDataQualityConfig(id: number) {
    return await executeDatabaseOperation(async (dataSource: DataSource) => {
      console.log("Deleting validity rows for config:", id);
      const dqRepo = dataSource.getRepository(DataQualityConfig);
      const dvRepo = dataSource.getRepository(DataValidationConfig);
 
      const existing = await dqRepo.findOne({ where: { id } });
      if (!existing) {
        return { success: false, message: `Config with id ${id} not found.` };
      }
 
      // Delete validation configs linked to this config
      await dvRepo.delete({ dataqualityconfig_id: id });
 
      // Finally delete the dataquality config
      await dqRepo.delete(id);
 
      return {
        success: true,
        message: `Config ${id} and its validities deleted.`,
      };
    });
  }
 
  static async getCompletenessCharts(selectedDate?: string) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const crRepo = dataSource.getRepository(CompletenessResult);
 
        // -------------------------------
        // CASE 1: selectedDate IS provided
        // -------------------------------
        if (selectedDate) {
          // find latest runTime for that date
          const latestRunSubquery = crRepo
            .createQueryBuilder("sub")
            .select("MAX(sub.ran_time)", "maxRunTime")
            .where("DATE(sub.ran_time) = :selectedDate", { selectedDate });
 
          return await crRepo
            .createQueryBuilder("b")
            .select([
              "a.Attribute AS Attribute",
              "a.ConnectionId AS ConnectionId",
              "a.DataQualityId AS DataQualityId",
              "a.Objectname AS Objectname",
              "a.id AS id",
              "b.min_date AS min_date",
              "b.max_date AS max_date",
              "b.expected_days AS expected_days",
              "b.actual_days AS actual_days",
              "b.missing_days AS missing_days",
              "b.missing_days_values AS missing_days_values",
              "b.missing_percentage AS missing_percentage",
              "b.invalid_count AS invalid_count",
              "b.invalid_percentage AS invalid_percentage",
              "b.valid_percentage AS valid_percentage",
              "b.total_count AS total_count",
              "b.ran_time AS ran_time",
            ])
            .innerJoin(DataQualityConfig, "a", "a.id = b.dataqualityconfig_id")
            .where("a.DataQualityId = :id", { id: 1 })
            .andWhere(`b.ran_time = (${latestRunSubquery.getQuery()})`)
            .setParameters(latestRunSubquery.getParameters())
            .orderBy("b.ran_time", "DESC")
            .getRawMany();
        }
 
        // CASE 2: selectedDate IS NOT provided
 
        const latestOverallRunSubquery = crRepo
          .createQueryBuilder("sub")
          .select("MAX(sub.ran_time)", "maxRunTime");
 
        return await crRepo
          .createQueryBuilder("b")
          .select([
            "a.Attribute AS Attribute",
            "a.ConnectionId AS ConnectionId",
            "a.DataQualityId AS DataQualityId",
            "a.Objectname AS Objectname",
            "a.id AS id",
            "b.min_date AS min_date",
            "b.max_date AS max_date",
            "b.expected_days AS expected_days",
            "b.actual_days AS actual_days",
            "b.missing_days AS missing_days",
            "b.missing_days_values AS missing_days_values",
            "b.missing_percentage AS missing_percentage",
            "b.invalid_count AS invalid_count",
            "b.invalid_percentage AS invalid_percentage",
            "b.valid_percentage AS valid_percentage",
            "b.total_count AS total_count",
            "b.ran_time AS ran_time",
          ])
          .innerJoin(DataQualityConfig, "a", "a.id = b.dataqualityconfig_id")
          .where("a.DataQualityId = :id", { id: 1 })
          .andWhere(`b.ran_time = (${latestOverallRunSubquery.getQuery()})`)
          .setParameters(latestOverallRunSubquery.getParameters())
          .orderBy("b.ran_time", "DESC")
          .getRawMany();
      });
    } catch (error) {
      logger.error(
        `Failed to fetch completeness chart data: ${(error as Error).message}`
      );
      throw error;
    }
  }
 
  static async getUniquenessCounts(
    connectionId: string,
    objectname: string,
    selectedDate?: string
  ) {
    return await executeDatabaseOperation(async (dataSource: DataSource) => {
      if (!dataSource.isInitialized) {
        throw new Error("DataSource is not initialized!");
      }
 
      const udrRepo = dataSource.getRepository(UniquenessDistributionResult);
 
      if (selectedDate) {
        const latestRanTimeSubquery = udrRepo
          .createQueryBuilder("sub")
          .select("MAX(sub.ranTime)", "maxRanTime")
          .where("DATE(sub.ranTime) = :selectedDate", { selectedDate });
 
        return await udrRepo
          .createQueryBuilder("ur")
          .select([
            "ur.value AS value",
            "ur.percentage AS Percentage",
            "ur.DataQualityConfigId AS DataQualityConfigId",
            "ur.ranTime AS ranTime",
            "dq.Attribute AS Attribute",
            "dq.ConnectionId AS ConnectionId",
            "dq.Objectname AS Objectname",
          ])
          .innerJoin(DataQualityConfig, "dq", "dq.id = ur.DataQualityConfigId")
          .where("dq.Objectname = :objectname", { objectname })
          .andWhere("dq.ConnectionId = :connectionId", { connectionId })
          .andWhere(`ur.ranTime = (${latestRanTimeSubquery.getQuery()})`)
          .setParameters(latestRanTimeSubquery.getParameters())
          .orderBy("ur.ranTime", "DESC")
          .getRawMany();
      }
 
      const latestRanTimeSubquery = udrRepo
        .createQueryBuilder("sub")
        .select("MAX(sub.ranTime)", "maxRanTime")
        .innerJoin(
          DataQualityConfig,
          "dqc_sub",
          "dqc_sub.id = sub.DataQualityConfigId"
        )
        .where("dqc_sub.ConnectionId = :connectionId", { connectionId })
        .andWhere("dqc_sub.Objectname = :objectname", { objectname });
 
      return await udrRepo
        .createQueryBuilder("vd")
        .select([
          "dqc.Attribute AS Attribute",
          "dqc.ConnectionId AS ConnectionId",
          "dqc.Objectname AS Objectname",
          "vd.value AS value",
          "vd.percentage AS Percentage",
          "vd.DataQualityConfigId AS DataQualityConfigId",
          "vd.ranTime AS ranTime",
        ])
        .innerJoin(DataQualityConfig, "dqc", "dqc.id = vd.DataQualityConfigId")
        .where("dqc.ConnectionId = :connectionId", { connectionId })
        .andWhere("dqc.Objectname = :objectname", { objectname })
        .andWhere(`vd.ranTime = (${latestRanTimeSubquery.getQuery()})`)
        .setParameters(latestRanTimeSubquery.getParameters())
        .orderBy("vd.ranTime", "DESC")
        .getRawMany();
    });
  }
 
  static async getValidationsByConnectionAndObject(
    connectionId: number,
    objectname: string,
    selectedDate?: string
  ) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const repo = dataSource.getRepository(DataQualityConfig);
 
        if (selectedDate) {
          const subQuery = repo
            .createQueryBuilder("dqc_sub")
            .subQuery()
            .select("MAX(sub.ran_time)", "maxRan")
            .from(DataValidityResult, "sub")
            .innerJoin(
              DataQualityConfig,
              "cfg",
              "cfg.id = sub.dataqualityconfig_id"
            )
            .where("cfg.connectionId = :connectionId", { connectionId })
            .andWhere("cfg.objectname = :objectname", { objectname })
            .andWhere("DATE(sub.ran_time) = DATE(:selectedDate)", {
              selectedDate,
            })
            .getQuery();
 
          const result = await repo
            .createQueryBuilder("dqc")
            .innerJoin("dqc.validationConfigs", "dvc")
            .innerJoin("dvc.validationType", "vt")
            .innerJoin("dqc.validationResults", "dvr")
            .select([
              "dqc.objectname AS objectname",
              "dqc.attribute AS attribute",
              "dqc.connectionId AS connectionId",
 
              "dvc.rule_name AS rule_name",
              "dvc.validation_params AS validation_params",
              "vt.type AS validation_type",
 
              "dvr.invalid_values AS invalid_values",
              "dvr.count_of_invalid_values AS count_of_invalid_values",
              "dvr.ran_time AS ran_time",
            ])
            .where("dqc.connectionId = :connectionId", { connectionId })
            .andWhere("dqc.objectname = :objectname", { objectname })
            .andWhere(`dvr.ran_time = (${subQuery})`)
            .setParameters({ connectionId, objectname, selectedDate })
            .orderBy("dvr.ran_time", "DESC")
            .getRawMany();
 
          return {
            success: true,
            data: result,
            message: "Latest validity results for selected date",
          };
        }
 
        // ------------------------------------------
        // CASE 2: NO selectedDate → latest run overall
        // ------------------------------------------
        const subQueryLatest = repo
          .createQueryBuilder("dqc_sub")
          .subQuery()
          .select("MAX(sub.ran_time)", "maxRan")
          .from(DataValidityResult, "sub")
          .innerJoin(
            DataQualityConfig,
            "cfg",
            "cfg.id = sub.dataqualityconfig_id"
          )
          .where("cfg.connectionId = :connectionId", { connectionId })
          .andWhere("cfg.objectname = :objectname", { objectname })
          .getQuery();
 
        const result = await repo
          .createQueryBuilder("dqc")
          .innerJoin("dqc.validationConfigs", "dvc")
          .innerJoin("dvc.validationType", "vt")
          .innerJoin("dqc.validationResults", "dvr")
          .select([
            "dqc.objectname AS objectname",
            "dqc.attribute AS attribute",
            "dqc.connectionId AS connectionId",
 
            "dvc.rule_name AS rule_name",
            "dvc.validation_params AS validation_params",
            "vt.type AS validation_type",
 
            "dvr.invalid_values AS invalid_values",
            "dvr.count_of_invalid_values AS count_of_invalid_values",
            "dvr.ran_time AS ran_time",
          ])
          .where("dqc.connectionId = :connectionId", { connectionId })
          .andWhere("dqc.objectname = :objectname", { objectname })
          .andWhere(`dvr.ran_time = (${subQueryLatest})`)
          .setParameters({ connectionId, objectname })
          .orderBy("dvr.ran_time", "DESC")
          .getRawMany();
 
        return {
          success: true,
          data: result,
          message: "Latest validity results (no date filter)",
        };
      });
    } catch (error) {
      logger.error(`Failed to fetch validations: ${(error as Error).message}`);
      throw new Error(
        `Failed to fetch validations: ${(error as Error).message}`
      );
    }
  }
 
  static async getDateColumnsByTable(tableName: string) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const query = `
        SELECT a.TABLE_NAME, b.COLUMN_NAME
  FROM information_schema.tables a
  INNER JOIN information_schema.columns b
    ON a.table_name = b.table_name AND a.table_schema = b.table_schema
  WHERE a.table_type = 'BASE TABLE'
    AND b.DATA_TYPE = 'date'
    AND LOWER(a.table_name) = LOWER(?)
      `;
 
        const result = await dataSource.manager.query(query, [tableName]);
 
        return {
          success: true,
          data: result,
          message: "Date columns for table retrieved successfully",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to fetch date columns by table: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to fetch date columns by table: ${(error as Error).message}`
      );
    }
  }
  static async getDateColumns() {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const query = `
    select a.TABLE_NAME ,b.COLUMN_NAME from Information_schema.tables a inner join Information_schema.Columns b on a.Table_name = b.Table_name
where a.table_type='BASE TABLE' and b.DATA_TYPE='date'
       
      `;
 
        const result = await dataSource.manager.query(query);
 
        return {
          success: true,
          data: result,
          message: "Date columns for table retrieved successfully",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to fetch date columns by table: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to fetch date columns by table: ${(error as Error).message}`
      );
    }
  }
  static async getTables(filename: string) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const repo = dataSource.getRepository(DataQualityConfig);
        const result = await repo
          .createQueryBuilder("dqc")
          .innerJoin(Connection, "c", "dqc.ConnectionId = c.id")
          .where("c.Filename = :filename", { filename })
          .select("DISTINCT dqc.Objectname", "Objectname")
          .getRawMany();
 
        const tableNames = result.map(
          (row: { Objectname: string }) => row.Objectname
        );
        return {
          success: true,
          data: tableNames,
          message: "Table names retrieved successfully",
        };
      });
    } catch (error) {
      logger.error(`Failed to fetch table names: ${(error as Error).message}`);
      throw error;
    }
  }
 
  static async getValidationTypes() {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource not initialized");
        }
 
        const repository = dataSource.getRepository(DataValidityType);
        const validationTypes = await repository.find(); // You can add .orderBy or .where if needed
 
        return {
          success: true,
          data: validationTypes,
          message: "Validation types fetched successfully",
        };
      });
    } catch (error) {
      logger.error(
        "Failed to fetch validation types: " + (error as Error).message
      );
      throw error;
    }
  }
 
  static async getCompletenessChartFilter(
    attribute: string,
    selectedDate?: string
  ) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const repo = dataSource.getRepository(CompletenessResult);
 
        if (selectedDate) {
          const result = await repo
            .createQueryBuilder("cr")
            .innerJoin("cr.dataQualityConfig", "dqc")
            .select([
              "dqc.connectionId AS ConnectionId",
              "dqc.objectname AS Objectname",
              "dqc.attribute AS Attribute",
 
              "cr.min_date AS min_date",
              "cr.max_date AS max_date",
              "cr.expected_days AS expected_days",
              "cr.actual_days AS actual_days",
              "cr.missing_days AS missing_days",
              "cr.missing_percentage AS missing_percentage",
              "cr.missing_days_values AS missing_days_values",
              "cr.valid_percentage AS valid_percentage",
              "cr.ran_time AS ran_time",
            ])
            .where("dqc.attribute = :attribute", { attribute })
            .andWhere(
              `cr.ran_time = (
                SELECT MAX(sub.ran_time)
                FROM completeness_result sub
                INNER JOIN dataqualityconfig dqc_sub
                  ON dqc_sub.id = sub.dataqualityconfig_id
                WHERE dqc_sub.attribute = :attribute
                  AND DATE(sub.ran_time) = DATE(:selectedDate)
            )`
            )
            .setParameters({ attribute, selectedDate })
            .orderBy("cr.ran_time", "DESC")
            .getRawMany();
 
          return {
            success: true,
            data: result,
            message: "Latest completeness for selected date",
          };
        }
 
        // ---------------------------
        // CASE 2: Latest run OVERALL (no date)
        // ---------------------------
        const result = await repo
          .createQueryBuilder("cr")
          .innerJoin("cr.dataQualityConfig", "dqc")
          .select([
            "dqc.connectionId AS ConnectionId",
            "dqc.objectname AS Objectname",
            "dqc.attribute AS Attribute",
 
            "cr.min_date AS min_date",
            "cr.max_date AS max_date",
            "cr.expected_days AS expected_days",
            "cr.actual_days AS actual_days",
            "cr.missing_days AS missing_days",
            "cr.missing_percentage AS missing_percentage",
            "cr.missing_days_values AS missing_days_values",
            "cr.valid_percentage AS valid_percentage",
            "cr.ran_time AS ran_time",
          ])
          .where("dqc.attribute = :attribute", { attribute })
          .andWhere(
            `cr.ran_time = (
              SELECT MAX(sub.ran_time)
              FROM completeness_result sub
              INNER JOIN dataqualityconfig dqc_sub
                ON dqc_sub.id = sub.dataqualityconfig_id
              WHERE dqc_sub.attribute = :attribute
          )`
          )
          .setParameters({ attribute })
          .orderBy("cr.ran_time", "DESC")
          .getRawMany();
 
        return {
          success: true,
          data: result,
          message: "Latest completeness (no date filter)",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to fetch completeness chart filter: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to fetch completeness chart filter: ${(error as Error).message}`
      );
    }
  }
 
  static async dataValidationConfig(payload: Partial<DataValidationConfig>) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        const repo = dataSource.getRepository(DataValidationConfig);
 
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const created = repo.create(payload);
        const saved = await repo.save(created);
 
        return {
          success: true,
          data: saved,
          message: "DataValidationConfig created successfully",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to create DataValidationConfig: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to create DataValidationConfig: ${(error as Error).message}`
      );
    }
  }
 
  static async getOverallPercentage(tableNameParam: string) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
        console.log(
          "Fetching overall percentage for object_name:",
          tableNameParam
        );
 
        const query = `SELECT * FROM vw_object_level_dq_summary WHERE object_name = ?`;
        const result = await dataSource.manager.query(query, [tableNameParam]);
        if (result.length === 0) {
          logger.warn("No overall percentage data found.");
        }
        console.log("Query result:", result);
        return {
          success: true,
          data: result,
          message: "Overall percentage data retrieved successfully",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to fetch overall percentage data: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to fetch overall percentage data: ${(error as Error).message}`
      );
    }
  }
  static async getUniquenessResults(
    tableNameParam: string,
    selectedDate?: string
  ) {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        console.log(
          "Fetching uniqueness results for object_name:",
          tableNameParam,
          "selectedDate:",
          selectedDate
        );
 
        let query = "";
        const params: string[] = [];
 
        // ✅ CASE 1: If selectedDate provided → fetch latest run for that specific date
        if (selectedDate) {
          query = `
          WITH latest_runs AS (
              SELECT
                  dataqualityconfig_id,
                  DATE(CONVERT_TZ(ranTime, '+00:00', '+05:30')) AS dateRun,
                  MAX(ranTime) AS latest_ranTime
              FROM uniqueness_result
              WHERE DATE(CONVERT_TZ(ranTime, '+00:00', '+05:30')) = ?
              GROUP BY dataqualityconfig_id, DATE(CONVERT_TZ(ranTime, '+00:00', '+05:30'))
          )
          SELECT
              ur.dataqualityconfig_id,
              dqc.attribute AS Attribute,
              ur.UniqueCount AS valid,
              CONCAT(ROUND(((ur.UniqueCount / ur.totalCount) * 100), 2), '%') AS valid_percentage,
              ur.totalCount AS total_count,
              ur.ranTime AS ranTime,
              DATE(CONVERT_TZ(ur.ranTime, '+00:00', '+05:30')) AS dateRun
          FROM uniqueness_result ur
          JOIN latest_runs lr
              ON ur.dataqualityconfig_id = lr.dataqualityconfig_id
             AND ur.ranTime = lr.latest_ranTime
          JOIN dataqualityconfig dqc
              ON ur.dataqualityconfig_id = dqc.id
          WHERE dqc.Objectname = ?
          ORDER BY dqc.attribute;
        `;
          params.push(selectedDate, tableNameParam);
        }
 
        // ✅ CASE 2: No date provided → fetch latest run per day for all days
        else {
          query = `
          WITH latest_runs AS (
              SELECT
                  dataqualityconfig_id,
                  DATE(CONVERT_TZ(ranTime, '+00:00', '+05:30')) AS dateRun,
                  MAX(ranTime) AS latest_ranTime
              FROM uniqueness_result
              GROUP BY dataqualityconfig_id, DATE(CONVERT_TZ(ranTime, '+00:00', '+05:30'))
          )
          SELECT
              ur.dataqualityconfig_id,
              dqc.attribute AS Attribute,
              ur.UniqueCount AS valid,
              CONCAT(ROUND(((ur.UniqueCount / ur.totalCount) * 100), 2), '%') AS valid_percentage,
              ur.totalCount AS total_count,
              ur.ranTime AS ranTime,
              DATE(CONVERT_TZ(ur.ranTime, '+00:00', '+05:30')) AS dateRun
          FROM uniqueness_result ur
          JOIN latest_runs lr
              ON ur.dataqualityconfig_id = lr.dataqualityconfig_id
             AND ur.ranTime = lr.latest_ranTime
          JOIN dataqualityconfig dqc
              ON ur.dataqualityconfig_id = dqc.id
          WHERE dqc.Objectname = ?
          ORDER BY dqc.attribute;
        `;
          params.push(tableNameParam);
        }
 
        const result = await dataSource.manager.query(query, params);
 
        if (result.length === 0) {
          logger.warn("No uniqueness results data found.");
        }
 
        return {
          success: true,
          data: result,
          message:
            "Uniqueness results retrieved successfully (per-day latest runs)",
        };
      });
    } catch (error) {
      logger.error(
        `Failed to fetch uniqueness results: ${(error as Error).message}`
      );
      throw new Error(
        `Failed to fetch uniqueness results: ${(error as Error).message}`
      );
    }
  }
 
  static async getFilteredDateColumns() {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        console.log("Fetching filtered date columns...");
 
        const query = `
        SELECT DISTINCT run_date
        FROM (
            SELECT DATE(ran_time) AS run_date FROM completeness_result
            UNION ALL
            SELECT DATE(ranTime) AS run_date FROM uniqueness_result
            UNION ALL
            SELECT DATE(ran_time) AS run_date FROM datavalidity_result
        ) AS combined
        ORDER BY run_date DESC`;
 
        const result = await dataSource.query(query);
 
        return result.map(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (row: any) => new Date(row.run_date).toISOString().split("T")[0]
        );
      });
    } catch (error) {
      console.error("Error fetching filtered date columns:", error);
      throw error;
    }
  }
 
  static async getQualitySummary() {
    try {
      return await executeDatabaseOperation(async (dataSource: DataSource) => {
        if (!dataSource.isInitialized) {
          throw new Error("DataSource is not initialized!");
        }
 
        const query = `
      (
        SELECT
          dqc.connectionId,
          dqc.Objectname,
          dqc.Attribute,
           dqc.severity,
          'validity' AS result_type,
          (100 - vr.invalid_percentage) AS valid_percentage,
          NULL AS timeliness_percentage
        FROM dataqualityconfig dqc
        JOIN datavalidity_result vr
          ON dqc.id = vr.dataqualityconfig_id
        WHERE vr.ran_time = (
          SELECT MAX(vr2.ran_time)
          FROM datavalidity_result vr2
          WHERE vr2.dataqualityconfig_id = dqc.id
        )
      )
 
      UNION ALL
 
      (
        SELECT
          dqc.connectionId,
          dqc.Objectname,
          dqc.Attribute,
           dqc.severity,
          'completeness' AS result_type,
          cr.valid_percentage AS valid_percentage,
          NULL AS timeliness_percentage
        FROM dataqualityconfig dqc
        JOIN completeness_result cr
          ON dqc.id = cr.dataqualityconfig_id
        WHERE cr.ran_time = (
          SELECT MAX(cr2.ran_time)
          FROM completeness_result cr2
          WHERE cr2.dataqualityconfig_id = dqc.id
        )
      )
 
      UNION ALL
 
      (
        SELECT
          dqc.connectionId,
          dqc.Objectname,
          dqc.Attribute,
           dqc.severity,
          'uniqueness' AS result_type,
          (ur.UniqueCount / ur.totalCount) * 100 AS valid_percentage,
          NULL AS timeliness_percentage
        FROM dataqualityconfig dqc
        JOIN uniqueness_result ur
          ON dqc.id = ur.dataqualityconfig_id
        WHERE ur.ranTime = (
          SELECT MAX(ur2.ranTime)
          FROM uniqueness_result ur2
          WHERE ur2.dataqualityconfig_id = dqc.id
        )
      )
 
      UNION ALL
 
      --  TIMELINESS (ONLY DATE ATTRIBUTES)
      (
        SELECT
          dqc.connectionId,
          dqc.Objectname,
          dqc.Attribute,
           dqc.severity,
          'timeliness' AS result_type,
          NULL AS valid_percentage,
          CASE
            WHEN cr.expected_days > 0 AND cr.actual_days IS NOT NULL
            THEN (cr.actual_days / cr.expected_days) * 100
            ELSE 0
          END AS timeliness_percentage
        FROM dataqualityconfig dqc
        JOIN completeness_result cr
          ON dqc.id = cr.dataqualityconfig_id
        WHERE
          cr.expected_days IS NOT NULL
          AND cr.actual_days IS NOT NULL
          AND cr.ran_time = (
            SELECT MAX(cr2.ran_time)
            FROM completeness_result cr2
            WHERE cr2.dataqualityconfig_id = dqc.id
          )
      );
      `;
 
        const result = await dataSource.query(query);
        return result;
      });
    } catch (error) {
      logger.error("Error fetching quality summary. " + error);
      throw error;
    }
  }
 
  static async SummaryPercentage(
    connectionId: number,
    objectname: string,
    selectedDate?: string
  ) {
    return await executeDatabaseOperation(async (dataSource: DataSource) => {
      const queryRunner = dataSource.createQueryRunner();
 
      // If DATE is selected → use DATE filter
      if (selectedDate) {
        const sql = `
  SELECT
      (
          SELECT 100 - AVG(v.invalid_percentage)
          FROM dataqualityconfig AS dqc
          JOIN datavalidity_result AS v
              ON dqc.id = v.dataqualityconfig_id
          WHERE DATE(v.ran_time) = ?
          AND dqc.objectname = ?
          AND dqc.ConnectionId = ?
      ) AS overall_valid_percentage,
 
      (
          SELECT AVG((u.UniqueCount / u.totalCount) * 100)
          FROM dataqualityconfig AS dqc
          JOIN uniqueness_result AS u
              ON dqc.id = u.dataqualityconfig_id
          WHERE DATE(u.ranTime) = ?
          AND dqc.objectname = ?
          AND dqc.ConnectionId = ?
      ) AS overall_uniqueness_percentage,
 
      (
          SELECT AVG(valid_percentage)
          FROM dataqualityconfig AS dqc
          JOIN completeness_result AS c
              ON dqc.id = c.dataqualityconfig_id
          WHERE DATE(c.ran_time) = ?
          AND dqc.objectname = ?
          AND dqc.ConnectionId = ?
      ) AS overall_completeness_percentage;
`;
 
        return await queryRunner.query(sql, [
          selectedDate,
          objectname,
          connectionId,
 
          selectedDate,
          objectname,
          connectionId,
 
          selectedDate,
          objectname,
          connectionId,
        ]);
      }
 
      // No DATE → use latest runtime
      const sql = `
  SELECT
      (
          SELECT 100 - AVG(v.invalid_percentage)
          FROM dataqualityconfig AS dqc
          JOIN datavalidity_result AS v
              ON dqc.id = v.dataqualityconfig_id
          WHERE v.ran_time = (
              SELECT MAX(r2.ran_time)
              FROM datavalidity_result r2
              WHERE r2.dataqualityconfig_id = dqc.id
          )
          AND dqc.objectname = ?
          AND dqc.ConnectionId = ?
      ) AS overall_valid_percentage,
 
      (
          SELECT AVG((u.UniqueCount / u.totalCount) * 100)
          FROM dataqualityconfig AS dqc
          JOIN uniqueness_result AS u
              ON dqc.id = u.dataqualityconfig_id
          WHERE u.ranTime = (
              SELECT MAX(r2.ranTime)
              FROM uniqueness_result r2
              WHERE r2.dataqualityconfig_id = dqc.id
          )
          AND dqc.objectname = ?
          AND dqc.ConnectionId = ?
      ) AS overall_uniqueness_percentage,
 
      (
          SELECT AVG(valid_percentage)
          FROM dataqualityconfig AS dqc
          JOIN completeness_result AS c
              ON dqc.id = c.dataqualityconfig_id
          WHERE c.ran_time = (
              SELECT MAX(r2.ran_time)
              FROM completeness_result r2
              WHERE r2.dataqualityconfig_id = dqc.id
          )
          AND dqc.objectname = ?
          AND dqc.ConnectionId = ?
      ) AS overall_completeness_percentage;
`;
 
      return await queryRunner.query(sql, [
        objectname,
        connectionId,
 
        objectname,
        connectionId,
 
        objectname,
        connectionId,
      ]);
    });
  }
}
 