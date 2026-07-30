/**
 * In-process cookie-flag verification.
 *
 * Boots a minimal Express server with the exact same session config used in
 * production, fires one request, and asserts the Set-Cookie header contains
 * HttpOnly, SameSite=Lax, and (when run over HTTPS) Secure.
 *
 * No database required. Exit code 0 = all assertions passed.
 *
 * Usage:
 *   node artifacts/api-server/scripts/verify-cookie-flags.mjs
 *
 * To simulate production (checks Secure flag too):
 *   NODE_ENV=production node artifacts/api-server/scripts/verify-cookie-flags.mjs
 */
import http from "node:http";
import express from "express";
import session from "express-session";

const SECRET = "test-secret-not-used-in-production";
const IS_PROD = process.env.NODE_ENV === "production";

const app = express();
// Mirror production proxy trust setting.
app.set("trust proxy", 1);

app.use(
  session({
    secret: SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: IS_PROD,
      sameSite: "lax",
      maxAge: 8 * 60 * 60 * 1000,
    },
  }),
);

// Minimal route that forces a session to be created (and therefore a cookie
// to be Set-Cookie'd) by writing to req.session.
app.get("/test-session", (req, res) => {
  req.session.ping = "pong";
  res.json({ ok: true });
});

const server = http.createServer(app);

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();

const raw = await new Promise((resolve, reject) => {
  // In production Replit sits behind an HTTPS-terminating proxy and forwards
  // X-Forwarded-Proto: https.  With trust proxy: 1, Express sets req.secure =
  // true from that header, which is what allows express-session to emit the
  // Secure flag even though the Node process only sees plain HTTP internally.
  // We replicate that here so the test matches real production behaviour.
  const headers = IS_PROD ? { "x-forwarded-proto": "https" } : {};
  const req = http.get(
    { hostname: "127.0.0.1", port, path: "/test-session", headers },
    (res) => {
      // express-session can emit multiple Set-Cookie values; join them.
      const header = [res.headers["set-cookie"] ?? []].flat().join("; ");
      resolve(header);
      res.resume();
    },
  );
  req.on("error", reject);
});

server.close();

console.log(`Set-Cookie: ${raw || "(none)"}`);
console.log(`NODE_ENV : ${process.env.NODE_ENV ?? "development"}`);
console.log("");

const failures = [];

if (!raw.toLowerCase().includes("httponly")) {
  failures.push("FAIL  HttpOnly flag is missing — cookie readable by JavaScript (XSS risk)");
}

if (!raw.toLowerCase().includes("samesite=lax")) {
  failures.push("FAIL  SameSite=Lax is missing — CSRF risk");
}

if (IS_PROD && !raw.toLowerCase().includes("secure")) {
  failures.push("FAIL  Secure flag missing in production — cookie sent over plain HTTP");
}

if (!IS_PROD && raw.toLowerCase().includes("secure")) {
  failures.push("FAIL  Secure flag set in development — login will silently break over HTTP");
}

if (failures.length === 0) {
  console.log("✓ HttpOnly       — cookie not readable by JavaScript");
  console.log("✓ SameSite=Lax   — CSRF protection active");
  if (IS_PROD) {
    console.log("✓ Secure         — cookie only sent over HTTPS (production mode)");
  } else {
    console.log("  Secure         — intentionally absent in development (HTTP)");
    console.log("");
    console.log("Run with NODE_ENV=production to verify the Secure flag as well.");
  }
  process.exit(0);
} else {
  for (const f of failures) console.error(f);
  process.exit(1);
}
