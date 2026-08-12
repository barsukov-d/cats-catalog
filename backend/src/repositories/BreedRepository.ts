import { Effect } from "effect";
import { Database } from "../db/Database.js";
import { rowToBreed, type BreedInput } from "../domain/Breed.js";
import { NotFoundError } from "../domain/errors.js";

export const listBreeds = Effect.gen(function* () {
  const db = yield* Database;
  const rows = yield* db.query(
    `SELECT * FROM breeds ORDER BY created_at DESC`,
  );
  return rows.map(rowToBreed);
});

export const getBreedById = (id: string) =>
  Effect.gen(function* () {
    const db = yield* Database;
    const rows = yield* db.query(`SELECT * FROM breeds WHERE id = $1`, [id]);
    if (rows.length === 0) {
      return yield* Effect.fail(
        new NotFoundError({ message: `Breed with id "${id}" not found` }),
      );
    }
    return rowToBreed(rows[0]);
  });

export const createBreed = (input: BreedInput) =>
  Effect.gen(function* () {
    const db = yield* Database;
    const rows = yield* db.query(
      `INSERT INTO breeds (name, origin_country, description, characteristics, photo_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [input.name, input.originCountry, input.description, input.characteristics, input.photoUrl],
    );
    return rowToBreed(rows[0]);
  });

export const updateBreed = (id: string, input: BreedInput) =>
  Effect.gen(function* () {
    const db = yield* Database;
    const rows = yield* db.query(
      `UPDATE breeds
       SET name = $1, origin_country = $2, description = $3, characteristics = $4, photo_url = $5, updated_at = now()
       WHERE id = $6
       RETURNING *`,
      [input.name, input.originCountry, input.description, input.characteristics, input.photoUrl, id],
    );
    if (rows.length === 0) {
      return yield* Effect.fail(
        new NotFoundError({ message: `Breed with id "${id}" not found` }),
      );
    }
    return rowToBreed(rows[0]);
  });

export const deleteBreed = (id: string) =>
  Effect.gen(function* () {
    const db = yield* Database;
    const rows = yield* db.query(
      `DELETE FROM breeds WHERE id = $1 RETURNING id`,
      [id],
    );
    if (rows.length === 0) {
      return yield* Effect.fail(
        new NotFoundError({ message: `Breed with id "${id}" not found` }),
      );
    }
  });
