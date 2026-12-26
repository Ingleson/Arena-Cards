"use client";
import {useEffect,useRef} from "react";
import {Player,ATTRS} from "./model";
import {photoUrl,PhotoSource} from "./photo-url";

const WIDTH=1023, HEIGHT=1447;
const loadImage=(src:string)=>new Promise<HTMLImageElement|null>(resolve=>{
 const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=src;
});
let templatePromise:Promise<HTMLImageElement|null>|null=null;
function template(){return templatePromise??(templatePromise=loadImage("/card-template.webp"))}

export async function paint(canvas:HTMLCanvasElement,p:Player,photoSource:PhotoSource="arena"){
 const [base,photo]=await Promise.all([template(),p.photo?loadImage(photoUrl(p.photo,photoSource)):Promise.resolve(null)]);
 const c=canvas.getContext("2d");if(!c||!base)return;
 canvas.width=WIDTH;canvas.height=HEIGHT;
 c.clearRect(0,0,WIDTH,HEIGHT);
 // Use the supplied image intact, including its transparency and original artwork.
 c.drawImage(base,0,0,WIDTH,HEIGHT);

 if(photo){
   const layer=document.createElement("canvas");
   const w=470,h=590;
   layer.width=w;layer.height=h;
   const ctx=layer.getContext("2d")!;
   const scale=Math.max(w/photo.width,h/photo.height);
   ctx.drawImage(photo,(w-photo.width*scale)/2,Math.min(0,(h-photo.height*scale)*.26),photo.width*scale,photo.height*scale);
   // Feather the photo edges so that the supplied gold and marble remain visible.
   ctx.globalCompositeOperation="destination-in";
   const vertical=ctx.createLinearGradient(0,0,0,h);
   vertical.addColorStop(0,"transparent");vertical.addColorStop(.07,"black");vertical.addColorStop(.70,"black");vertical.addColorStop(1,"transparent");
   ctx.fillStyle=vertical;ctx.fillRect(0,0,w,h);
   const horizontal=ctx.createLinearGradient(0,0,w,0);
   horizontal.addColorStop(0,"transparent");horizontal.addColorStop(.055,"black");horizontal.addColorStop(.90,"black");horizontal.addColorStop(1,"transparent");
   ctx.fillStyle=horizontal;ctx.fillRect(0,0,w,h);
   c.drawImage(layer,388,257);
 }else{
   c.save();c.fillStyle="rgba(82,66,37,.17)";
   c.beginPath();c.ellipse(623,444,88,110,0,0,Math.PI*2);c.fill();
   c.beginPath();c.moveTo(410,755);c.bezierCurveTo(410,601,505,564,623,564);c.bezierCurveTo(747,564,842,614,842,755);c.quadraticCurveTo(623,798,410,755);c.fill();c.restore();
 }
 c.fillStyle="#4a391d";c.textAlign="center";
 c.font="900 120px Arial";c.fillText(p.overall===null?"–":String(p.overall),300,450);
 c.font="bold 52px Arial";c.fillText(p.position,300,565);
 const code=p.country;
 if(code==="BR"){
   const x=247,y=633,w=106,h=68;
   c.fillStyle="#187744";c.fillRect(x,y,w,h);
   c.fillStyle="#f9d447";c.beginPath();c.moveTo(x+w/2,y+7);c.lineTo(x+w-8,y+h/2);c.lineTo(x+w/2,y+h-7);c.lineTo(x+8,y+h/2);c.closePath();c.fill();
   c.fillStyle="#1d4798";c.beginPath();c.arc(x+w/2,y+h/2,17,0,Math.PI*2);c.fill();
   c.save();c.beginPath();c.arc(x+w/2,y+h/2,17,0,Math.PI*2);c.clip();c.strokeStyle="#fff";c.lineWidth=4;c.beginPath();c.moveTo(x+32,y+27);c.quadraticCurveTo(x+52,y+25,x+76,y+43);c.stroke();c.restore();
 }else{c.fillStyle="#4a391d";c.font="bold 38px Arial";c.fillText(code==="OTHER"?"INT":code,300,680)}

 c.fillStyle="#493619";c.textAlign="center";
 let size=65;const name=p.name.toUpperCase();do{c.font="900 "+size+"px Arial";if(c.measureText(name).width<=680)break;size--}while(size>25);
 c.save();c.shadowColor="rgba(255,255,255,.95)";c.shadowBlur=8;c.fillText(name,510,862);c.restore();

 ATTRS.forEach((a,i)=>{
   const col=i<3?0:1,row=i%3;
   const x=col?566:269,y=981+row*77;
   c.textAlign="left";c.fillStyle="#4a391d";c.font="900 56px Arial";c.fillText(p.stats?String(p.stats[i]):"–",x,y);
   c.font="bold 42px Arial";c.fillText(a.abbr,x+92,y);
 });
 c.textAlign="center";c.fillStyle="#796131";c.font="bold 22px Arial";
 c.fillText(p.count>0?p.count+" AVALIAÇ"+(p.count===1?"ÃO":"ÕES"):"SEM AVALIAÇÕES",510,1229);
}
export async function downloadCard(player:Player,photoSource:PhotoSource="arena"){
 const can=document.createElement("canvas");
 await paint(can,player,photoSource);
 const a=document.createElement("a");
 a.href=can.toDataURL("image/png");
 a.download=player.name.replace(/[^a-zA-Z0-9À-ž]+/g,"-")+"-arena.png";
 a.click();
}
export function Card({player,download=false,photoSource="arena"}:{player:Player;download?:boolean;photoSource?:PhotoSource}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{if(ref.current)void paint(ref.current,player,photoSource)},[player,photoSource]);
 return <div className="player-card"><canvas ref={ref} width={WIDTH} height={HEIGHT} aria-label={"Cartinha de "+player.name}/>{download&&<button type="button" className="button secondary full" onClick={()=>void downloadCard(player,photoSource)}>Baixar PNG ↓</button>}</div>
}
