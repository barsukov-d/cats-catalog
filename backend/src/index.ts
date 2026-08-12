import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { config } from "./config.js";
import { adminRoutes } from "./http/routes/admin.js";
import { authRoutes } from "./http/routes/auth.js";
import { publicRoutes } from "./http/routes/public.js";

const app = new Hono();

app.use(
  "/api/*",
  cors({
    origin: config.corsOrigin,
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  }),
);

app.get("/health", (c) => c.json({ status: "ok" }));

app.route("/api", publicRoutes);
app.route("/api/auth", authRoutes);
app.route("/api/admin", adminRoutes);

serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`Cats catalog backend listening on http://localhost:${info.port}`);
});
