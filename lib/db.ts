import { neon } from "@neondatabase/serverless";
export function db(){
 const url=process.env.DATABASE_URL||process.env.POSTGRES_URL;
 if(!url)throw new Error("DATABASE_URL não configurada.");
 return neon(url);
}
