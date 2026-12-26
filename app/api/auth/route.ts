import { createHash } from "node:crypto";
import { db } from "../../../lib/db";
import { authConfigured, checkPassword, issueSession, cookieHeader, sameOrigin } from "../../../lib/auth";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const response=(payload:unknown,status=200,cookie?:string)=>Response.json(payload,{status,headers:{"Cache-Control":"no-store",...(cookie?{"Set-Cookie":cookie}:{})}});
export async function POST(req:Request){
 if(!sameOrigin(req))return response({error:"Origem inválida."},403);
 try{
   const body=await req.json() as {action?:string,password?:unknown};
   if(body.action==="logout")return response({ok:true},200,cookieHeader("",true));
   if(body.action!=="login"||typeof body.password!=="string"||body.password.length>512)return response({error:"Solicitação inválida."},400);
   if(!authConfigured())return response({error:"Configure ADMIN_PASSWORD e SESSION_SECRET na Vercel."},503);
   const sql=db();
   const ip=req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-forwarded-for")||"local";
   const key=createHash("sha256").update(ip.split(",")[0].trim()).digest("hex");
   const now=Date.now(),until=now+15*60*1000;
   const [attempt]=await sql`INSERT INTO arena_login_limits(key,count,expires) VALUES (${key},1,${until}) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN arena_login_limits.expires<=${now} THEN 1 ELSE arena_login_limits.count+1 END, expires=CASE WHEN arena_login_limits.expires<=${now} THEN ${until} ELSE arena_login_limits.expires END RETURNING count`;
   if(Number(attempt.count)>8)return response({error:"Muitas tentativas. Aguarde 15 minutos."},429);
   if(!checkPassword(body.password))return response({error:"Senha incorreta."},401);
   await sql`DELETE FROM arena_login_limits WHERE key=${key} OR expires<${now}`;
   return response({ok:true},200,cookieHeader(issueSession()));
 }catch(e){console.error("Arena auth:",e);return response({error:"Não foi possível entrar. Confira a conexão e as tabelas do banco."},500)}
}
