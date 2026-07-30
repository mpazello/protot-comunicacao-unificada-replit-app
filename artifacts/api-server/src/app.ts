import express, { type Express } from "express";
import cors from "cors";
import session from "express-session";
import ConnectPgSimple from "connect-pg-simple";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { pool } from "@workspace/db";

const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable must be set.");
}

const app: Express = express();

// Trust the first reverse proxy (Replit / any TLS-terminating proxy).
// This makes Express use X-Forwarded-Proto when evaluating req.secure,
// which in turn lets express-session emit the Secure flag on the session
// cookie even though the Node process itself only sees plain HTTP.
// Without this setting, secure cookies would never be sent in production.
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },

const PgSession = ConnectPgSimple(session);
export default app;
