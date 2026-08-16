import { existsSync } from "node:fs";
import EmbeddedPostgres from "embedded-postgres";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const url = new URL(config.databaseUrl);
const databaseName = url.pathname.replace(/^\//, "") || "cats_catalog";
const databaseDir = path.join(__dirname, "..", "..", ".pgdata");

const pg = new EmbeddedPostgres({
  databaseDir,
  user: url.username || "postgres",
  password: url.password || "postgres",
  port: Number(url.port) || 5433,
  persistent: true,
});

async function main() {
  // initialise() runs initdb, which fails if the data directory already
  // holds a cluster from a previous run — only call it the first time.
  if (!existsSync(path.join(databaseDir, "PG_VERSION"))) {
    await pg.initialise();
  }
  await pg.start();
  await pg.createDatabase(databaseName).catch(() => {
    // database already exists
  });
  console.log(
    `Embedded PostgreSQL running on port ${url.port || 5433}, database "${databaseName}". Press Ctrl+C to stop.`,
  );
}

async function shutdown() {
  console.log("\nStopping embedded PostgreSQL...");
  await pg.stop();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

main().catch((error) => {
  console.error("Failed to start embedded PostgreSQL:", error);
  process.exit(1);
});
