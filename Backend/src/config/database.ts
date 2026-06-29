import { DataSource, DataSourceOptions } from "typeorm";
import dotenv from "dotenv";
import { DataQuality } from "../models/dataQuality";
import { DataQualityConfig } from "../models/dataQualityConfig";
import { Connection } from "../models/connection";
import logger from "../providers/logger";
import { DataValidationConfig } from "../models/DataValidationConfig";
import { DataValidityType } from "../models/DataValidityType";
import { DataValidityResult } from "../models/dataValidityResult";
import { CompletenessResult } from "../models/CompletenessResult";
import { UniquenessDistributionResult } from "../models/UniquenessDistributionResult";

dotenv.config();

const dbConfig: DataSourceOptions = {
  type: "mysql",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  entities: [
    DataQuality,
    DataQualityConfig,
    Connection,
    DataValidationConfig,
    DataValidityType,
    DataValidityResult,
    CompletenessResult,
    UniquenessDistributionResult,
  ],
  synchronize: false, // Make sure to control migrations manually in production
  ssl:
    process.env.DB_SSL === "true"
      ? {
          rejectUnauthorized: false,
          ca: process.env.DB_SSL_CA ? process.env.DB_SSL_CA : undefined,
        }
      : false, // SSL setup (optional, only if using SSL)
};

export const initializeDatabase = async () => {
  try {
    logger.info("Database initializing.");
    const dataSource = new DataSource(dbConfig);
    await dataSource.initialize();
    return dataSource;
  } catch (error) {
    logger.error("Error initializing database:", error);
    throw error;
  }
};

export const closeDatabase = async (dataSource: DataSource) => {
  try {
    logger.info("Database connection closed.");
    await dataSource.destroy();
  } catch (error) {
    logger.error("Error closing database connection:", error);
  }
};

export const executeDatabaseOperation = async (
  operation: (dataSource: DataSource) => Promise<unknown>,
  retries = 3,
  delay = 500
): Promise<unknown> => {
  let attempt = 0;
  while (attempt <= retries) {
    try {
      const dataSource = await initializeDatabase();
      try {
        logger.info("Executing the query");
        const result = await operation(dataSource);
        return result;
      } finally {
        await closeDatabase(dataSource);
      }
    } catch (error) {
      logger.error("Error executing database operation:", error);
      attempt++;
      if (attempt <= retries) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        throw error;
      }
    }
  }
};
