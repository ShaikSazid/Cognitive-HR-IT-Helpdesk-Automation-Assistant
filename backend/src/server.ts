import app from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, environment: env.NODE_ENV }, "Server started successfully");
});

const shutdown = (signal: string): void => {
    logger.info({ signal }, "Graceful shutdown initiated");
    server.close((error) => {
        if (error) {
            logger.error(
                { err: error },
                "Error during server shutdown"
            );

            process.exitCode = 1;
            return;
        }

        logger.info("Server closed successfully");
    });
};

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));