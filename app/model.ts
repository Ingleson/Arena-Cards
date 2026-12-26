export const ATTRS = [
  {abbr:"PAC",name:"Ritmo de jogo",questions:["Consegue reagir rapidamente às mudanças de jogada?","Acelera as transições e aproveita espaços antes da defesa se organizar?"]},
  {abbr:"SHO",name:"Finalização",questions:["Converte boas oportunidades em gols?","Escolhe bem o momento e o tipo de finalização, mesmo sob pressão?"]},
  {abbr:"PAS",name:"Passe",questions:["Encontra passes precisos mesmo em situações difíceis?","Cria jogadas e oportunidades com visão de jogo?"]},
  {abbr:"DRI",name:"Drible",questions:["Controla a bola bem em espaços apertados?","Consegue superar adversários com dribles e mudanças de direção?"]},
  {abbr:"DEF",name:"Defesa",questions:["Antecipa jogadas e intercepta passes do adversário?","Defende com bom posicionamento e desarma sem se precipitar?"]},
  {abbr:"PHY",name:"Físico / pressão",questions:["Mantém intensidade e concentração até o fim das partidas?","Consegue proteger a bola e vencer disputas usando bem os comandos do jogo?"]}
];
export const POSITIONS=["ATA","PE","PD","MEI","MC","VOL","LE","LD","ZAG","GOL","GER"];
export const NATIONS=[["BR","Brasil"],["AR","Argentina"],["PT","Portugal"],["ES","Espanha"],["FR","França"],["GB","Reino Unido"],["DE","Alemanha"],["IT","Itália"],["US","Estados Unidos"],["UY","Uruguai"],["OTHER","Outra"]];
export type Player={id:string;name:string;position:string;country:string;photo:string;count:number;stats:number[]|null;overall:number|null;token?:string;completed?:number};
export function rating(position:string, stats:number[]) {
 const w:Record<string,number[]>={ATA:[.2,.34,.14,.2,.04,.08],PE:[.26,.23,.19,.25,.02,.05],PD:[.26,.23,.19,.25,.02,.05],MEI:[.13,.16,.3,.27,.07,.07],MC:[.1,.1,.31,.2,.17,.12],VOL:[.1,.05,.24,.12,.31,.18],LE:[.23,.05,.2,.1,.27,.15],LD:[.23,.05,.2,.1,.27,.15],ZAG:[.12,.03,.13,.07,.43,.22],GOL:[.13,.08,.19,.08,.4,.12]};
 return Math.round(stats.reduce((sum,v,i)=>sum+v*(w[position]?.[i]??1/6),0));
}
export function flag(code:string){return code==="OTHER"?"🌐":String.fromCodePoint(...Array.from(code).map(c=>127397+c.charCodeAt(0)))}
