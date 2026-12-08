// Creates the tables (and the default funds) if they don't exist yet. Safe to run on every deploy.
import { readFileSync } from "node:fs";
import pg from "pg";

try { process.loadEnvFile(".env"); } catch {} // already in the environment is fine too
const sql = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(sql);
await client.end();
console.log("Database is ready.");
