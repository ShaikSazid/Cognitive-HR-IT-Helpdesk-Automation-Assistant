import { pino } from "pino";
import { env } from "./env.js";

export const logger = pino({
    level: env.LOG_LEVEL,
    base: {
        service: "cognitive-helpdesk-ai",
        environment: env.NODE_ENV
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
        paths: [
            "password",
            "passwordHash",
            "accessToken",
            "refreshToken",
            "authorization",
            "req.headers.authorization",
            "req.headers.cookie",
            "res.headers['set-cookie']",
            "body.password",
            "body.accessToken",
            "body.refreshToken"
        ],
        censor: "[REDACTED]"
    },
    ...(env.NODE_ENV === "development" && {
        transport: {
            target: "pino-pretty",
            options: {
                colorize: true,
                translateTime: "SYS: standard",
                ignore: "pid,hostname"
            }
        }
    })
});