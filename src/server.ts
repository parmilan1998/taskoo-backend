import "reflect-metadata";
import app from "./app";
import { AppDataSource } from "./config/data-source";
import config from "./config";

async function startServer() {
  try {
    // Initialize database connection
    console.log("🔄 Initializing database connection...");
    await AppDataSource.initialize();
    console.log("✅ Database connection established successfully");

    // Run migrations if configured
    if (config.database.migrationsRun) {
      console.log("🔄 Running database migrations...");
      await AppDataSource.runMigrations();
      console.log("✅ Database migrations completed");
    }

    // Start the server
    const server = app.listen(config.server.port, () => {
      console.log(
        `🚀 Server is running on http://localhost:${config.server.port} in ${config.server.nodeEnv}`
      );
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);

      server.close(async () => {
        console.log("🔄 HTTP server closed");

        try {
          await AppDataSource.destroy();
          console.log("✅ Database connection closed");
          console.log("👋 Graceful shutdown completed");
          process.exit(0);
        } catch (error) {
          console.error("❌ Error during database shutdown:", error);
          process.exit(1);
        }
      });
    };

    // Handle shutdown signals
    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));

    // Handle uncaught exceptions
    process.on("uncaughtException", (error) => {
      console.error("❌ Uncaught Exception:", error);
      gracefulShutdown("uncaughtException");
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (reason, promise) => {
      console.error("❌ Unhandled Rejection at:", promise, "reason:", reason);
      gracefulShutdown("unhandledRejection");
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

// Start the server
startServer();
