import { Context, Effect, Layer } from "effect";
import pg from "pg";
import { DatabaseError } from "../domain/errors.js";

export class Database extends Context.Tag("Database")<
  Database,
  {
    readonly query: <T extends pg.QueryResultRow = any>(
      text: string,
      params?: unknown[],
    ) => Effect.Effect<T[], DatabaseError>;
  }
>() {}

export function makeDatabaseLayer(connectionString: string): Layer.Layer<Database> {
  const pool = new pg.Pool({ connectionString });

  return Layer.succeed(Database, {
    query: (text, params) =>
      Effect.tryPromise({
        try: async () => {
          const result = await pool.query(text, params);
          return result.rows;
        },
        catch: (cause) => new DatabaseError({ cause }),
      }),
  });
}
