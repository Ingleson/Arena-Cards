export type PhotoSource = "arena" | "cards";
// The private invitation is required when a participant loads photos via /api/arena.
export function photoUrl(id:string, source:PhotoSource="arena"){
  if(source==="cards") return "/api/cards?photo="+encodeURIComponent(id);
  const vote=typeof window!=="undefined"?new URLSearchParams(window.location.search).get("vote"):null;
  return "/api/arena?photo="+encodeURIComponent(id)+(vote?"&vote="+encodeURIComponent(vote):"");
}
