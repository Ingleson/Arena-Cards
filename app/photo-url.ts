// The private invitation is required when a participant loads photos.
export function photoUrl(id:string){
  const vote=typeof window!=="undefined"?new URLSearchParams(window.location.search).get("vote"):null;
  return "/api/arena?photo="+encodeURIComponent(id)+(vote?"&vote="+encodeURIComponent(vote):"");
}
