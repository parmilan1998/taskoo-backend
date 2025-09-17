import "reflect-metadata";
import { DataSource } from "typeorm";
import config from "./index";

// Import entities
import { Task } from "../database/entities/Task";

const dataSourceConfig: any = {
  type: config.database.type,
  host: process.env.DB_HOST || "localhost",
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.database,
  synchronize: config.database.synchronize,
  logging: config.database.logging,
  entities: [Task],
  migrationsTableName: "typeorm_migrations",
  migrationsRun: config.database.migrationsRun,
};

// Only include migrations and subscribers if they're needed
if (config.database.migrationsRun || process.env.NODE_ENV === "production") {
  dataSourceConfig.migrations = [
    process.env.NODE_ENV === "production"
      ? "dist/database/migrations/*.js"
      : "src/database/migrations/*.ts",
  ];
  dataSourceConfig.subscribers = [
    process.env.NODE_ENV === "production"
      ? "dist/database/subscribers/*.js"
      : "src/database/subscribers/*.ts",
  ];
}

export const AppDataSource = new DataSource(dataSourceConfig);

export default AppDataSource;
