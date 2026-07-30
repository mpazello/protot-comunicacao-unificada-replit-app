/**
 * One-time dev utility: set a password for all users that don't have one yet.
 * Usage: node artifacts/api-server/scripts/set-dev-password.mjs [password]
 *
 * Default password when none provided: Senha@123
 */
import bcrypt from "bcryptjs";
import pg from "pg";

const { Pool } = pg;

const password = process.argv[2] ?? "Senha@123";
const hash = await bcrypt.hash(password, 12);

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const result = await pool.query(
  `UPDATE users SET password_hash = $1 WHERE password_hash IS NULL RETURNING id, name, cpf`,
  [hash],
);

if (result.rowCount === 0) {
  console.log("No users without a password found — nothing to update.");
} else {
  console.log(`Updated ${result.rowCount} user(s):`);
  for (const row of result.rows) {
    console.log(`  • ${row.name} (CPF: ${row.cpf})`);
  }
  console.log(`Default password set to: ${password}`);
}

await pool.end();
