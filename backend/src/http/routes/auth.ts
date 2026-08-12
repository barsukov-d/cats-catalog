import { Effect } from "effect";
import { Hono } from "hono";
import { login } from "../../services/AuthService.js";
import { runtime } from "../../runtime.js";

export const authRoutes = new Hono();

authRoutes.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (
    !body ||
    typeof body.username !== "string" ||
    typeof body.password !== "string"
  ) {
    return c.json({ error: "username and password are required" }, 400);
  }

  const result = await runtime.runPromise(
    Effect.either(login(body.username, body.password)),
  );

  if (result._tag === "Left") {
    return c.json({ error: "Invalid username or password" }, 401);
  }

  return c.json(result.right);
});
