import { db } from "../../../lib/db";
import { ATTRS, rating } from "../../model";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Row = { id: string; name: string; position: string; country: string; photo: string; created: number };
type Vote = { target: string; answers: number[] };
function response(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { "Cache-Control": "no-store" } });
}
function fail(message: string, status = 400) {
  return response({ error: message }, status);
}
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const photo = url.searchParams.get("photo");
    const sql = db();
    if (photo) {
      if (!/^[a-zA-Z0-9-]+$/.test(photo)) return fail("Imagem inválida.", 404);
      const [row] = await sql`SELECT encode(photo_bytes,'base64') AS image FROM arena_players WHERE photo=${photo}`;
      if (!row?.image) return fail("Imagem não encontrada.", 404);
      return new Response(new Uint8Array(Buffer.from(String(row.image), "base64")), {
        headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=300" }
      });
    }
    const players = await sql`SELECT id,name,position,country,photo,created FROM arena_players ORDER BY created,id` as Row[];
    const votes = await sql`SELECT target,answers FROM arena_votes` as Vote[];
    const settingRows = await sql`SELECT value FROM arena_settings WHERE key='open'`;
    const open = (settingRows[0]?.value as string | undefined) !== "0";
    const list = players.map(p => {
      const valid = votes.filter(v => v.target === p.id).map(v => v.answers);
      const stats = valid.length
        ? ATTRS.map((_, i) => Math.round(35 + 16 * valid.reduce((sum, a) => sum + (a[i * 2] + a[i * 2 + 1]) / 2 - 1, 0) / valid.length))
        : null;
      return {
        id: p.id,
        name: p.name,
        position: p.position,
        country: p.country,
        photo: p.photo,
        count: valid.length,
        stats,
        overall: stats ? rating(p.position, stats) : null
      };
    });
    return response({ open, players: list });
  } catch (e) {
    console.error("Cards GET:", e);
    return fail("Não foi possível carregar as cartinhas. Confira a configuração do banco.", 500);
  }
}
