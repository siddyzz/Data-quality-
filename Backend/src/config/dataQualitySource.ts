// src/providers/dataQualityDataSource.ts
import { DataSource, DataSourceOptions } from "typeorm";
import dotenv from "dotenv";
import logger from "../providers/logger";
dotenv.config();

const dbSourceConfig: DataSourceOptions = {
  type: "mysql",
  host: process.env.SOURCE_DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.SOURCE_DB_USER,
  password: process.env.SOURCE_DB_PASS,
  database: process.env.SOURCE_DB_NAME,

  synchronize: false,
  ssl:
    process.env.DB_SSL === "true"
      ? {
          rejectUnauthorized: false,
          ca: process.env.DB_SSL_CA || undefined,
        }
      : false,
};

export const initializeDataQualityDataSource =
  async (): Promise<DataSource> => {
    const dataSource = new DataSource(dbSourceConfig);
    try {
      await dataSource.initialize();
      logger.info("DataQuality database connection initialized.");
      return dataSource;
    } catch (error) {
      logger.error("Error initializing DataQuality database:", error);
      throw error;
    }
  };

export const closeDataQualityDataSource = async (dataSource: DataSource) => {
  try {
    logger.info("DataQuality database connection closed.");
    await dataSource.destroy();
  } catch (error) {
    logger.error("Error closing DataQuality database connection:", error);
  }
};
