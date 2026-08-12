// Boots the whole cats-catalog stack for local dev / preview:
// embedded Postgres -> migrate -> seed -> backend + frontend dev servers.
import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const backendDir = path.join(root, "backend");
const frontendDir = path.join(root, "frontend");

const children = [];
let shuttingDown = false;

function spawnChild(command, args, options) {
  const child = spawn(command, args, { stdio: "inherit", ...options });
  children.push(child);
  return child;
}

function shutdown(code) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill("SIGTERM");
  }
  process.exit(code);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForDatabase(maxAttempts = 30) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const result = spawnSync("npm", ["run", "migrate"], {
      cwd: backendDir,
      stdio: "pipe",
    });
    if (result.status === 0) return;
    await sleep(1000);
  }
  throw new Error("Postgres did not become ready in time for migrations");
}

async function main() {
  console.log("[dev] starting embedded Postgres...");
  spawnChild("npm", ["run", "dev:pg"], { cwd: backendDir });

  await waitForDatabase();
  console.log("[dev] migrations applied");

  const seed = spawnSync("npm", ["run", "seed"], { cwd: backendDir, stdio: "inherit" });
  if (seed.status !== 0) {
    throw new Error("Seeding the admin account failed");
  }

  console.log("[dev] starting backend and frontend...");
  spawnChild("npm", ["run", "dev"], { cwd: backendDir });
  spawnChild("npm", ["run", "dev"], { cwd: frontendDir });
}

main().catch((error) => {
  console.error("[dev] fatal error:", error);
  shutdown(1);
});
