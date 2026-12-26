import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";
if (!process.env.DATABASE_URL) {
  console.error("Configure DATABASE_URL no arquivo .env.local ou nas variáveis do ambiente.");
  process.exit(1);
}
const sql=neon(process.env.DATABASE_URL);
const schema=await readFile(new URL("../db/schema.sql",import.meta.url),"utf8");
const statements=schema.replace(/^\s*--.*$/gm,"").split(";").map(s=>s.trim()).filter(Boolean);
await sql.transaction(statements.map(s=>sql.query(s)));
console.log("Banco Arena Cards configurado com sucesso.");
