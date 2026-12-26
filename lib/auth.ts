import { createHmac, createHash, timingSafeEqual } from "node:crypto";
export const COOKIE="arena_admin";
export const SESSION_SECONDS=60*60*24*7;
function equal(a:string,b:string){
 const x=createHash("sha256").update(a).digest(),y=createHash("sha256").update(b).digest();
 return timingSafeEqual(x,y);
}
function settings(){
 const pass=process.env.ADMIN_PASSWORD??"";
 const secret=process.env.SESSION_SECRET??"";
 if(pass.length<12||secret.length<32||pass.startsWith("CHANGE_ME")||secret.startsWith("CHANGE_ME"))return null;
 return {pass,secret};
}
export function authConfigured(){return settings()!==null}
export function checkPassword(password:string){
 const config=settings();return !!config&&equal(password,config.pass);
}
function sign(payload:string){
 const config=settings();
 if(!config)throw new Error("Credenciais de administração não configuradas.");
 // Including a password hash also invalidates sessions when the password changes.
 return createHmac("sha256",config.secret).update(payload+"."+createHash("sha256").update(config.pass).digest("hex")).digest("base64url");
}
export function issueSession(now=Date.now()){
 const payload=Buffer.from(JSON.stringify({exp:now+SESSION_SECONDS*1000})).toString("base64url");
 return payload+"."+sign(payload);
}
export function verifySession(token:string,now=Date.now()){
 if(!settings()||token.length>512)return false;
 try{
  const [payload,sig,extra]=token.split(".");
  if(!payload||!sig||extra!==undefined||!equal(sign(payload),sig))return false;
  const value=JSON.parse(Buffer.from(payload,"base64url").toString("utf8"));
  return typeof value.exp==="number"&&value.exp>now&&value.exp<=now+SESSION_SECONDS*1000+1000;
 }catch{return false}
}
export function isAdmin(req:Request){
 const cookie=(req.headers.get("cookie")||"").split(";").map(v=>v.trim()).find(v=>v.startsWith(COOKIE+"="));
 return cookie?verifySession(cookie.slice(COOKIE.length+1)):false;
}
export function cookieHeader(token:string,clear=false){
 const secure=process.env.NODE_ENV==="production"||process.env.VERCEL==="1"?"; Secure":"";
 return COOKIE+"="+token+"; Path=/; HttpOnly; SameSite=Strict; Max-Age="+(clear?0:SESSION_SECONDS)+secure;
}
export function sameOrigin(req:Request){
 const origin=req.headers.get("origin");
 if(!origin)return true;
 try{
   const host=req.headers.get("host");
   return new URL(origin).origin===new URL(req.url).origin || (host!==null&&new URL(origin).host===host);
 }catch{return false}
}
