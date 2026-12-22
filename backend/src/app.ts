import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";
import { AppError } from "./utils/AppError.js";

import { httpLogger } from "./middlewares/httpLogger.middleware.js";

import { errorMiddleware } from "./middlewares/error.middleware.js";
import { notFoundMiddleware } from "./middlewares/notFound.middleware.js";

const app = express();

app.use(httpLogger);

app.use(helmet());

app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.use(express.json({ limit: "1mb" }));

app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Cognitive helpdesk API is running",
        timeStamp: new Date().toISOString(),
        upTime: process.uptime()
    });
});

if (env.NODE_ENV === "development") {
    app.get("/api/v1/test-error", () => {
        throw new AppError("Insufficient leave balance", 400);
    });

    app.get("/api/v1/test-server-error", () => {
        throw new Error("Something went wrong");
    });
}

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;