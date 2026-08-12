import { Effect } from "effect";
import { Hono } from "hono";
import { getBreedById, listBreeds } from "../../repositories/BreedRepository.js";
import { runtime } from "../../runtime.js";

export const publicRoutes = new Hono();

publicRoutes.get("/breeds", async (c) => {
  const breeds = await runtime.runPromise(listBreeds);
  return c.json(breeds);
});

publicRoutes.get("/breeds/:id", async (c) => {
  const id = c.req.param("id");
  const result = await runtime.runPromise(Effect.either(getBreedById(id)));

  if (result._tag === "Left") {
    if (result.left._tag === "NotFoundError") {
      return c.json({ error: result.left.message }, 404);
    }
    return c.json({ error: "Internal server error" }, 500);
  }
  return c.json(result.right);
});
