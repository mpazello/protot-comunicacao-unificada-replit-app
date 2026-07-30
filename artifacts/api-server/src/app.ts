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
    },
  }),
);

// Allow same-origin and proxied requests; credentials (session cookie) included.
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Persist sessions in PostgreSQL so they survive server restarts.
const PgSession = ConnectPgSimple(session);

app.use(
  session({
    store: new PgSession({
      pool,
      tableName: "sessions",
      // createTableIfMissing breaks when bundled by esbuild (path to table.sql
      // becomes relative to dist/ instead of the package). The table is created
      // by the db initialisation script instead.
    }),
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 8 * 60 * 60 * 1000, // 8 hours
    },
  }),
);

app.use("/api", router);

export default app;
