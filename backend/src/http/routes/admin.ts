import { Effect } from "effect";
import { Hono } from "hono";
import { validateBreedInput } from "../../domain/Breed.js";
import {
  createBreed,
  deleteBreed,
  updateBreed,
} from "../../repositories/BreedRepository.js";
import { runtime } from "../../runtime.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

export const adminRoutes = new Hono();

adminRoutes.use("*", authMiddleware);

adminRoutes.post("/breeds", async (c) => {
  const body = await c.req.json().catch(() => null);
  let input;
  try {
    input = validateBreedInput(body);
  } catch (error) {
    return c.json({ error: (error as Error).message }, 400);
  }

  const breed = await runtime.runPromise(createBreed(input));
  return c.json(breed, 201);
});

adminRoutes.put("/breeds/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  let input;
  try {
    input = validateBreedInput(body);
  } catch (error) {
    return c.json({ error: (error as Error).message }, 400);
  }

  const result = await runtime.runPromise(Effect.either(updateBreed(id, input)));
  if (result._tag === "Left") {
    if (result.left._tag === "NotFoundError") {
      return c.json({ error: result.left.message }, 404);
    }
    return c.json({ error: "Internal server error" }, 500);
  }
  return c.json(result.right);
});

adminRoutes.delete("/breeds/:id", async (c) => {
  const id = c.req.param("id");
  const result = await runtime.runPromise(Effect.either(deleteBreed(id)));
  if (result._tag === "Left") {
    if (result.left._tag === "NotFoundError") {
      return c.json({ error: result.left.message }, 404);
    }
    return c.json({ error: "Internal server error" }, 500);
  }
  return c.body(null, 204);
});
