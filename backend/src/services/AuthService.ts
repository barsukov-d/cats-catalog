import bcrypt from "bcryptjs";
import { Effect } from "effect";
import { SignJWT, jwtVerify } from "jose";
import { config } from "../config.js";
import { Database } from "../db/Database.js";
import { InvalidCredentialsError } from "../domain/errors.js";

const secret = new TextEncoder().encode(config.authSecret);
const TOKEN_TTL = "8h";

interface AdminUserRow {
  id: string;
  username: string;
  password_hash: string;
}

export const login = (username: string, password: string) =>
  Effect.gen(function* () {
    const db = yield* Database;
    const rows = yield* db.query<AdminUserRow>(
      `SELECT * FROM admin_users WHERE username = $1`,
      [username],
    );
    const user = rows[0];
    if (!user) {
      return yield* Effect.fail(new InvalidCredentialsError());
    }

    const passwordMatches = yield* Effect.tryPromise({
      try: () => bcrypt.compare(password, user.password_hash),
      catch: () => new InvalidCredentialsError(),
    });
    if (!passwordMatches) {
      return yield* Effect.fail(new InvalidCredentialsError());
    }

    const token = yield* Effect.tryPromise({
      try: () =>
        new SignJWT({ username: user.username })
          .setProtectedHeader({ alg: "HS256" })
          .setSubject(user.id)
          .setIssuedAt()
          .setExpirationTime(TOKEN_TTL)
          .sign(secret),
      catch: () => new InvalidCredentialsError(),
    });

    return { token, username: user.username };
  });

export async function verifyToken(token: string): Promise<{ sub: string; username: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    if (typeof payload.sub !== "string" || typeof payload.username !== "string") {
      return null;
    }
    return { sub: payload.sub, username: payload.username };
  } catch {
    return null;
  }
}
