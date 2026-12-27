/* Regras do jogo. Roda no servidor; só aqui existem a resposta certa e os pontos. */
(function(f){typeof module==='object'?module.exports=f:window.criarJogo=f})(function({jogadores,temas,perguntas,aoMudar}){
const NIVEIS=10, T={roleta:7500,contagem:5000,pergunta:60000};
const mistura=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const P=jogadores.map(j=>({...j,online:false,pronto:false,noJogo:false,pontos:0,lugar:0,mudou:0,resp:null,ganho:0,acertos:0}));
let fase='sala',nivel=0,ordem=[],q=null,fimEm=0,resto=0,pausado=false,timer=null,anulada=false,lider=null,troca=null,visto=null,desde=Date.now(),faseAnt='';

/* cada tema sai uma vez; as 3 vagas que sobram repetem temas diferentes, nunca em sequência */
function sorteiaTemas(){
  const t=[...new Set(P.map(p=>p.tema))]; let o;
  do o=mistura([...t,...mistura(t).slice(0,NIVEIS-t.length)]); while(o.some((x,i)=>x===o[i-1]));
  return o;
}
const falta=()=>pausado?resto:Math.max(0,fimEm-Date.now());
function agenda(ms){clearTimeout(timer);fimEm=Date.now()+ms;timer=setTimeout(passa,ms)}
function passa(){
  if(fase==='roleta'){fase='contagem';agenda(T.contagem)}
  else if(fase==='contagem'){fase='pergunta';agenda(T.pergunta)}
  else if(fase==='pergunta')return encerra();
  aoMudar();
}
function abreNivel(){
  nivel++;anulada=false;const tema=ordem[nivel-1],[texto,...ops]=perguntas[tema][nivel-1];
  const op=mistura(ops);q={tema,texto,ops:op,certa:op.indexOf(ops[0])};
  P.forEach(p=>{p.resp=null;p.ganho=0});fase='roleta';pausado=false;agenda(T.roleta);
}
/* tabela: 60 s restantes = 1000, cada segundo a menos = -5, 1 s = 705 */
function conta(p){
  const dono=p.tema===q.tema, s=p.resp?p.resp.s:1, base=700+5*s, certo=!!p.resp&&p.resp.op===q.certa;
  if(certo)return dono?base:Math.floor(base*1.5);
  return dono?-Math.floor(base*1.5):0;
}
function classifica(){
  const antes=new Map(P.map(p=>[p.id,p.lugar]));
  const r=P.filter(p=>p.noJogo).sort((a,b)=>b.pontos-a.pontos||a.nome.localeCompare(b.nome));
  r.forEach((p,i)=>{p.lugar=i&&r[i-1].pontos===p.pontos?r[i-1].lugar:i+1;p.mudou=antes.get(p.id)?antes.get(p.id)-p.lugar:0});
}
/* quem lidera ao abrir o placar; no empate, quem já liderava continua; senão, quem ganhou mais (e mais rápido) na rodada */
function abrePlacar(){
  const r=P.filter(p=>p.noJogo), base=visto||[...r].sort((a,b)=>a.nome.localeCompare(b.nome)).map(p=>[p.id,0]), m=new Map(base.map(([id,pts],i)=>[id,[i,pts]]));
  r.forEach(p=>{const x=m.get(p.id)||[r.length-1,0];p.antes=Math.min(x[0],r.length-1);p.pontosAntes=x[1]});
  const topo=r.filter(p=>p.lugar===1).sort((a,b)=>b.ganho-a.ganho||(b.resp?.s||0)-(a.resp?.s||0)||a.nome.localeCompare(b.nome)), antigo=lider;
  if(topo.length===r.length&&r.length>1&&!lider)troca=null;
  else{if(!topo.some(p=>p.id===lider))lider=topo[0].id;troca=lider===antigo?null:{de:antigo,para:lider}}
  visto=[...r].sort((a,b)=>b.pontos-a.pontos||(b.id===lider)-(a.id===lider)||a.nome.localeCompare(b.nome)).map(p=>[p.id,p.pontos]);
  fase='placar';
}
function encerra(){
  clearTimeout(timer);pausado=false;fase='resposta';
  P.filter(p=>p.noJogo).forEach(p=>{p.ganho=conta(p);p.pontos+=p.ganho;if(p.resp?.op===q.certa)p.acertos++});
  classifica();aoMudar();
}
const jogo={
  conecta(id,on){const p=P.find(x=>x.id===id);if(!p)return;p.online=on;if(!on&&fase==='sala')p.pronto=false;if(on&&fase!=='sala'&&fase!=='fim')p.noJogo=true;aoMudar()},
  jogador(id,m){
    const p=P.find(x=>x.id===id);if(!p)return;
    if(m.t==='pronto'&&fase==='sala')p.pronto=true;
    else if(m.t==='responde'&&fase==='pergunta'&&!pausado&&!p.resp&&Number.isInteger(m.op)&&m.op>=0&&m.op<4&&m.nivel===nivel){
      const ms=falta();if(ms<=0)return;
      p.resp={op:m.op,s:Math.min(60,Math.max(1,Math.ceil(ms/1000)))};
      if(P.every(x=>!x.noJogo||x.resp))return encerra();
    }else return;
    aoMudar();
  },
  admin(m){
    if(m.t==='comecar'&&fase==='sala'&&P.some(p=>p.online)){
      ordem=sorteiaTemas();nivel=0;lider=troca=visto=null;P.forEach(p=>Object.assign(p,{noJogo:p.online,pontos:0,lugar:0,mudou:0,acertos:0}));abreNivel();
    }
    else if(m.t==='pausar'&&['roleta','contagem','pergunta'].includes(fase)){
      if(pausado){pausado=false;agenda(resto)}else{resto=falta();pausado=true;clearTimeout(timer)}
    }
    else if(m.t==='encerrar'&&fase==='pergunta')return encerra();
    else if(m.t==='anular'&&fase==='resposta'&&!anulada){
      anulada=true;P.forEach(p=>{if(p.resp?.op===q.certa)p.acertos--;p.pontos-=p.ganho;p.ganho=0});classifica();
    }
    else if(m.t==='placar'&&fase==='resposta')abrePlacar();
    else if(m.t==='proximo'&&fase==='placar'){if(nivel<NIVEIS)abreNivel();else fase='fim'}
    else if(m.t==='zerar'){clearTimeout(timer);fase='sala';nivel=0;q=null;pausado=false;P.forEach(p=>Object.assign(p,{noJogo:false,pontos:0,lugar:0,mudou:0,resp:null,ganho:0,pronto:false}))}
    else return;
    aoMudar();
  },
  /* o que cada um pode ver: a resposta certa só chega ao jogador na revelação */
  visao(id){
    if(fase!==faseAnt){faseAnt=fase;desde=Date.now()}
    const adm=id==='admin', rev=['resposta','placar'].includes(fase), ve=q&&(adm||rev||(fase==='pergunta'&&!pausado));
    return {fase,nivel,niveis:NIVEIS,pausado,falta:falta(),total:T[fase]||0,faz:Date.now()-desde,lider:fase==='placar'||fase==='fim'?lider:null,troca:fase==='placar'?troca:null,anulada,temas,tema:q&&fase!=='sala'&&fase!=='fim'?q.tema:null,
      pergunta:ve?{texto:q.texto,ops:q.ops,...(adm||rev?{certa:q.certa}:{})}:null,
      jogadores:P.map(p=>({id:p.id,nome:p.nome,tema:p.tema,online:p.online,pronto:p.pronto,noJogo:p.noJogo,pontos:p.pontos,lugar:p.lugar,mudou:p.mudou,antes:p.antes||0,pontosAntes:p.pontosAntes||0,acertos:p.acertos,
        respondeu:!!p.resp,ganho:rev?p.ganho:0,...(adm||rev||p.id===id?{resp:p.resp}:{}),...(adm?{codigo:p.codigo}:{})}))};
  }
};
return jogo;
});
