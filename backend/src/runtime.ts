import { ManagedRuntime } from "effect";
import { config } from "./config.js";
import { makeDatabaseLayer } from "./db/Database.js";

export const runtime = ManagedRuntime.make(makeDatabaseLayer(config.databaseUrl));
