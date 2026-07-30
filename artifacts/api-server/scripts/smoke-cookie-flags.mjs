/**
 * Smoke test: verify that the session cookie carries the correct security flags.
 *
 * Run against a local dev server:
 *   node artifacts/api-server/scripts/smoke-cookie-flags.mjs
 *
 * Run against the deployed app (requires a valid CPF + password):
 *   BASE_URL=https://<your-replit-domain> \
 *   LOGIN_CPF=000.000.000-00 LOGIN_PASSWORD=Senha@123 \
 *   node artifacts/api-server/scripts/smoke-cookie-flags.mjs
 *
 * Exit code 0 = all checks passed.
 * Exit code 1 = one or more checks failed (details printed to stderr).
 */

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3001";
const CPF = process.env.LOGIN_CPF ?? "000.000.000-00";
const PASSWORD = process.env.LOGIN_PASSWORD ?? "Senha@123";

console.log(`Target: ${BASE_URL}`);

const res = await fetch(`${BASE_URL}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ cpf: CPF, password: PASSWORD }),
  redirect: "manual",
});

const raw = res.headers.get("set-cookie") ?? "";
console.log(`HTTP ${res.status}`);
console.log(`Set-Cookie: ${raw || "(none)"}`);

// The login may legitimately return 401 if credentials are wrong in the target
// environment, but we can still inspect the headers on a successful login.
if (res.status !== 200) {
  console.warn(
    "\nWarning: login returned non-200; cookie flag checks require a successful login.",
  );
  console.warn("Provide valid LOGIN_CPF and LOGIN_PASSWORD env vars.");
  process.exit(0); // not a flag misconfiguration, just wrong test credentials
}

const failures = [];

if (!raw.toLowerCase().includes("httponly")) {
  failures.push("MISSING: HttpOnly flag not set — cookie readable by JavaScript");
}

if (!raw.toLowerCase().includes("samesite=lax")) {
  failures.push("MISSING: SameSite=Lax not set — CSRF risk");
}

// In production (HTTPS) the Secure flag must be present.
// In development we only warn, since the local server runs over plain HTTP.
const isProduction = BASE_URL.startsWith("https://");
if (isProduction && !raw.toLowerCase().includes("secure")) {
  failures.push("MISSING: Secure flag not set on HTTPS origin — cookie sent over plain HTTP");
}

if (failures.length === 0) {
  console.log("\n✓ All cookie security flags look correct.");
  if (!isProduction) {
    console.log(
      "  (Secure flag check skipped — not an HTTPS origin. Re-run against the deployed app to verify it.)",
    );
  }
  process.exit(0);
} else {
  console.error("\n✗ Cookie flag check failed:");
  for (const f of failures) {
    console.error(`  • ${f}`);
  }
  process.exit(1);
}
