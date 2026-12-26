import { randomUUID } from "node:crypto";
import { db } from "../../../lib/db";
import { isAdmin, sameOrigin } from "../../../lib/auth";
import { ATTRS, POSITIONS, NATIONS, rating } from "../../model";
export const runtime="nodejs";
export const dynamic="force-dynamic";
type Row={id:string;name:string;position:string;country:string;photo:string;token:string;created:number};
type Vote={voter:string;target:string;answers:number[]};
function response(value:unknown,status=200){return Response.json(value,{status,headers:{"Cache-Control":"no-store"}})}
function fail(message:string,status=400){return response({error:message},status)}
function validToken(t:string|null){return t!==null&&/^[a-zA-Z0-9-]{60,90}$/.test(t)}
async function voterId(token:string|null){if(!validToken(token))return null;const sql=db();const rows=await sql`SELECT id FROM arena_players WHERE token=${token}`;return rows[0]?.id as string|undefined??null}
async function setting(key:string){const sql=db();const r=await sql`SELECT value FROM arena_settings WHERE key=${key}`;return r[0]?.value as string|undefined}
export async function GET(req:Request){
 try{
 const url=new URL(req.url),photo=url.searchParams.get("photo"),token=url.searchParams.get("vote");
 const admin=isAdmin(req);
 // An invitation only exposes the gallery to actual participants. No data to strangers.
 const voter=token?await voterId(token):null;
 if(!admin&&!voter){
  if(photo)return fail("Imagem não encontrada.",404);
  return response({admin:false,open:true,players:[],voter:null,completed:[],validToken:false,totalVotes:0});
 }
 const sql=db();
 if(photo){
   if(!/^[a-zA-Z0-9-]+$/.test(photo))return fail("Imagem inválida.",404);
   const [row]=await sql`SELECT encode(photo_bytes,'base64') AS image FROM arena_players WHERE photo=${photo}`;
   if(!row?.image)return fail("Imagem não encontrada.",404);
   return new Response(new Uint8Array(Buffer.from(String(row.image),"base64")),{headers:{"Content-Type":"image/webp","Cache-Control":"private, no-store"}});
 }
 const players=await sql`SELECT id,name,position,country,photo,token,created FROM arena_players ORDER BY created,id` as Row[];
 const votes=await sql`SELECT voter,target,answers FROM arena_votes` as Vote[];
 const completed=voter?votes.filter(v=>v.voter===voter).map(v=>v.target):[];
 const open=(await setting("open"))!=="0";
 const list=players.map(p=>{
   const valid=votes.filter(v=>v.target===p.id).map(v=>v.answers);
   const stats=valid.length?ATTRS.map((_,i)=>Math.round(35+16*valid.reduce((sum,a)=>sum+(a[i*2]+a[i*2+1])/2-1,0)/valid.length)):null;
   return {id:p.id,name:p.name,position:p.position,country:p.country,photo:p.photo,count:valid.length,stats,overall:stats?rating(p.position,stats):null,...(admin?{token:p.token,completed:votes.filter(v=>v.voter===p.id).length}:{})};
 });
 return response({admin,open,players:list,voter,completed,validToken:!!voter,totalVotes:votes.length});
 }catch(e){console.error("Arena GET:",e);return fail("Não foi possível carregar os dados. Confira a configuração do banco.",500)}
}
export async function POST(req:Request){
 if(!sameOrigin(req))return fail("Origem inválida.",403);
 try{
 const body=await req.json() as Record<string,unknown>;
 const action=body.action;
 const sql=db();
 if(action==="vote"){
   const voter=await voterId(String(body.token||""));
   const target=String(body.target||"");
   if(!voter||!target||voter===target)return fail("Avaliação inválida.",403);
   if(!Array.isArray(body.answers)||body.answers.length!==ATTRS.length*2||!body.answers.every((a:unknown)=>Number.isInteger(a)&&Number(a)>=1&&Number(a)<=5))return fail("Responda todas as perguntas.");
   if((await setting("open"))==="0")return fail("As avaliações estão encerradas.",403);
   const targetRows=await sql`SELECT id FROM arena_players WHERE id=${target}`;
   if(!targetRows.length)return fail("Jogador não encontrado.",404);
   const out=await sql`INSERT INTO arena_votes(voter,target,answers,created) VALUES (${voter},${target},${JSON.stringify(body.answers)}::jsonb,${Date.now()}) ON CONFLICT(voter,target) DO NOTHING RETURNING voter`;
   if(!out.length)return fail("Você já avaliou este jogador.",409);
   return response({ok:true});
 }
 if(!isAdmin(req))return fail("Acesso restrito ao administrador.",403);
 if(action==="save"){
  const name=String(body.name??"").trim(),position=String(body.position??""),country=String(body.country??"BR");
  if(!name||name.length>36||!POSITIONS.includes(position)||!NATIONS.some(n=>n[0]===country))return fail("Confira os dados do jogador.");
  const id=body.id?String(body.id):randomUUID();
  let photo:string|undefined;
  let encoded:string|null=null;
  if(body.removePhoto)photo="";
  if(typeof body.image==="string"&&body.image){
    if(body.image.length>900000||!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(body.image))return fail("Foto inválida ou muito grande.");
    encoded=body.image.split(",")[1];
    const bytes=Buffer.from(encoded,"base64");
    if(bytes.length<12||bytes.toString("ascii",0,4)!=="RIFF"||bytes.toString("ascii",8,12)!=="WEBP")return fail("Foto WebP inválida.");
    photo=randomUUID();
  }
  if(body.id){
    const out=photo===undefined
      ?await sql`UPDATE arena_players SET name=${name},position=${position},country=${country} WHERE id=${id} RETURNING id`
      :await sql`UPDATE arena_players SET name=${name},position=${position},country=${country},photo=${photo},photo_bytes=decode(${encoded},'base64') WHERE id=${id} RETURNING id`;
    if(!out.length)return fail("Jogador não encontrado.",404);
  }else{
    await sql`INSERT INTO arena_players(id,name,position,country,photo,photo_bytes,token,created) VALUES (${id},${name},${position},${country},${photo??""},decode(${encoded},'base64'),${randomUUID()+randomUUID()},${Date.now()})`;
  }
  return response({ok:true});
 }
 if(action==="delete"){await sql`DELETE FROM arena_players WHERE id=${String(body.id)}`;return response({ok:true})}
 if(action==="open"){await sql`INSERT INTO arena_settings(key,value) VALUES ('open',${body.open?"1":"0"}) ON CONFLICT(key) DO UPDATE SET value=excluded.value`;return response({ok:true})}
 if(action==="reset"){await sql`DELETE FROM arena_votes`;return response({ok:true})}
 return fail("Ação desconhecida.");
 }catch(e){console.error("Arena POST:",e);return fail("Não foi possível concluir a operação.",500)}
}
