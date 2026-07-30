import app from "./app";
import { logger } from "./lib/logger";
import { pool } from "@workspace/db";

// Ensure the sessions table exists before accepting any requests.
// connect-pg-simple's createTableIfMissing breaks when bundled by esbuild
// (it resolves table.sql relative to dist/ instead of the package), so we
// create it explicitly here instead.
await pool.query(`
  CREATE TABLE IF NOT EXISTS sessions (
    sid  varchar     NOT NULL COLLATE "default",
    sess json        NOT NULL,
    expire timestamp(6) NOT NULL,
    CONSTRAINT sessions_pkey PRIMARY KEY (sid) NOT DEFERRABLE INITIALLY IMMEDIATE
  ) WITH (OIDS=FALSE);
  CREATE INDEX IF NOT EXISTS "IDX_sessions_expire" ON sessions (expire);
`);

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
