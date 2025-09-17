import dotenv from "dotenv";

// Load environment variables
dotenv.config();

export interface DatabaseConfig {
  type: "postgres";
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize: boolean;
  logging: boolean;
  migrationsRun: boolean;
}

export interface ServerConfig {
  nodeEnv: string;
  port: number;
}

export interface SecurityConfig {
  jwtSecret: string;
  bcryptRounds: number;
}

export interface CorsConfig {
  origin: string[];
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface AppConfig {
  server: ServerConfig;
  database: DatabaseConfig;
  security: SecurityConfig;
  cors: CorsConfig;
  rateLimit: RateLimitConfig;
  logLevel: string;
}

const config: AppConfig = {
  server: {
    nodeEnv: process.env.NODE_ENV || "development",
    port: parseInt(process.env.PORT || "3000", 10),
  },
  database: {
    type: "postgres",
    port: parseInt(process.env.DB_PORT || "5432", 10),
    username: process.env.DB_USERNAME || "taskoo_user",
    password: process.env.DB_PASSWORD || "taskoo_password",
    database: process.env.DB_DATABASE || "taskoo_db",
    synchronize: process.env.TYPEORM_SYNCHRONIZE === "true",
    logging: process.env.TYPEORM_LOGGING === "true",
    migrationsRun: process.env.TYPEORM_MIGRATIONS_RUN === "true",
  },
  security: {
    jwtSecret: process.env.JWT_SECRET || "fallback-secret-key",
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || "10", 10),
  },
  cors: {
    origin: process.env.CORS_ORIGIN?.split(",") || ["http://localhost:3000"],
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "100", 10),
  },
  logLevel: process.env.LOG_LEVEL || "info",
};

export default config;
