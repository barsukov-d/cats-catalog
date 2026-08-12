import bcrypt from "bcryptjs";
import pg from "pg";
import { config } from "../config.js";

async function main() {
  const username = config.adminUsername;
  const password = config.adminPassword;
  if (!username || !password) {
    throw new Error(
      "ADMIN_USERNAME and ADMIN_PASSWORD must be set in the environment to seed the admin account.",
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const pool = new pg.Pool({ connectionString: config.databaseUrl });
  try {
    await pool.query(
      `INSERT INTO admin_users (username, password_hash)
       VALUES ($1, $2)
       ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [username, passwordHash],
    );
    console.log(`Admin account "${username}" seeded successfully.`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
