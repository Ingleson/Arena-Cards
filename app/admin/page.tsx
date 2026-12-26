"use client";
import { useState } from "react";
export default function Login(){
 const [password,setPassword]=useState(""),[pending,setPending]=useState(false),[error,setError]=useState("");
 return <main className="loading admin-screen">
  <div className="panel admin-login">
   <div className="logo-mark">AC</div>
   <h1>Área administrativa</h1>
   <p>Entre para cadastrar jogadores, gerenciar avaliações e gerar cartinhas.</p>
   <form onSubmit={async e=>{
    e.preventDefault();setPending(true);setError("");
    try{
     const r=await fetch("/api/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"login",password})});
     const d=await r.json() as {error?:string};
     if(!r.ok)throw new Error(d.error||"Não foi possível entrar.");
     window.location.assign("/");
    }catch(e){setError((e as Error).message);setPending(false)}
   }}>
    <label htmlFor="password">Senha administrativa</label>
    <input id="password" type="password" required autoComplete="current-password" placeholder="Digite sua senha" value={password} onChange={e=>setPassword(e.target.value)}/>
    {error&&<p role="alert" className="login-error">{error}</p>}
    <button disabled={pending||!password} className="button primary full" type="submit">{pending?"Entrando...":"Entrar"}</button>
   </form>
   <a className="text-button" href="/">Voltar ao Arena Cards</a>
  </div>
 </main>
}
