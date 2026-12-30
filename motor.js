/* Regras do jogo. Roda no servidor; só aqui existem a resposta certa e os pontos. */
(function(f){typeof module==='object'?module.exports=f(require('./arbitro.js')):window.criarJogo=f(window.criaArbitro)})(function(criaArbitro){return function({jogadores,temas,perguntas,aoMudar,aoCorrida=()=>{},tempos}){
const NIVEIS=30, TERCO=10, T=tempos||{maluca:20000,duplas:42000,corrida:50000,impostor:71000,carta:1600,voto:5000,final:57000,decisiva:60000,aquece:12000,largada:3600,roleta:7500,contagem:5000,pergunta:60000};
/* Rodada Maluca: em qual nível cai e qual é a regra. 
   lanternas = os 2 últimos do placar ganham 3x se acertarem
   duplas    = duplas sorteadas: só ganha se os dois acertarem; se um errar, os dois perdem pontos
   corrida   = não tem pergunta: quem pegar a moeda dourada primeiro ganha PREMIO pontos
   impostor  = o grupo vota em uma resposta só, sem limite de tempo. 3 de cada 8 são impostores: sabem a certa e só ganham se o grupo errar.
               Cada um do lado vencedor ganha PREMIO_GRUPO; o outro lado não ganha nada
   final     = a última pergunta, fora dos temas e sem relógio. O PRIMEIRO que responder arrisca tudo: acertou, dobra o total; errou, fica com zero. Aí começam os 60 segundos dos outros.
               Os outros respondem depois, sem risco, valendo pontos normais */
const MALUCAS={8:'lanternas',14:'duplas',22:'corrida',27:'impostor',30:'final'}, PREMIO=5000, PREMIO_GRUPO=3000, SEM_TEMA=['corrida','impostor','final'];
const mistura=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const P=jogadores.map(j=>({...j,online:false,pronto:false,leu:false,noJogo:false,pontos:0,lugar:0,mudou:0,resp:null,ganho:0,acertos:0}));
let fase='sala',nivel=0,ordem=[],q=null,fimEm=0,resto=0,pausado=false,timer=null,anulada=false,lider=null,troca=null,visto=null,desde=Date.now(),faseAnt='',maluca=null,corre=null,vez=0,caso=null,usadas=[],podio=null;const ultimoFogo={};

/* a partida tem 3 partes de 10 níveis (fácil, média e difícil). Em cada parte saem os 8 temas e 2 deles repetem,
   sempre dois diferentes. Assim cada tema sai 3 ou 4 vezes, e todo dono pega o seu tanto no começo quanto no fim.
   Um tema só volta depois de pelo menos 2 outros. */
function sorteiaTemas(){
  const t=[...new Set(P.map(p=>p.tema))], extra=TERCO-t.length; let o;
  /* a corrida e os impostores não usam tema: na parte em que eles caem, menos temas se repetem */
  const sem=Object.keys(MALUCAS).map(Number).filter(n=>SEM_TEMA.includes(MALUCAS[n])).sort((a,b)=>a-b);
  do{const r=mistura(t);let k=0;o=[];for(let b=0;b<NIVEIS/TERCO;b++){const x=extra-sem.filter(n=>Math.floor((n-1)/TERCO)===b).length;
    /* na última parte não cabem os 8: fica de fora um tema que já tinha repetido antes */
    if(x<0){const fora=mistura(r.slice(0,k)).slice(0,-x);o.push(...mistura(t.filter(i=>!fora.includes(i))))}else{o.push(...mistura([...t,...r.slice(k,k+x)]));k+=x}}}
  while(o.some((x,i)=>x===o[i-1]||x===o[i-2]));
  for(const n of sem)o.splice(n-1,0,null);
  return o;
}
/* final: enquanto ninguém arrisca, não há relógio. A pergunta só anda com a primeira resposta ou se o Roger encerrar */
const livre=()=>fase==='pergunta'&&maluca?.tipo==='final'&&!maluca.quem;
const falta=()=>livre()?0:pausado?resto:Math.max(0,fimEm-Date.now());
function agenda(ms){clearTimeout(timer);if(livre())return;fimEm=Date.now()+ms;timer=setTimeout(passa,ms)}
function passa(){
  if(fase==='maluca'&&maluca.tipo==='corrida')largada();
  else if(fase==='maluca'&&maluca.tipo==='impostor')abreCartas();
  else if(fase==='carta')abreVotacao();
  else if(fase==='voto')return decide();
  else if(fase==='maluca'&&maluca.tipo==='final')vaiFinal();
  else if(fase==='maluca'){fase='roleta';agenda(T.roleta)}
  else if(fase==='roleta'){fase='contagem';agenda(T.contagem)}
  else if(fase==='contagem'){fase='pergunta';agenda(dura())}
  else if(fase==='pergunta')return encerra();
  aoMudar();
}
/* os 2 últimos do placar; quem empata com o penúltimo também entra. Quem saiu do jogo há mais de 1 minuto não ocupa vaga */
function lanternas(){
  const no=P.filter(p=>p.noJogo), aqui=no.filter(p=>p.online||Date.now()-(p.saiu||0)<60000), r=(aqui.length?aqui:no).sort((a,b)=>a.pontos-b.pontos);
  const corte=r[Math.min(2,Math.max(1,r.length-1))-1];
  return corte?r.filter(p=>p.pontos<=corte.pontos).map(p=>p.id):[];
}
/* duplas ao acaso entre quem está jogando (quem saiu há mais de 1 minuto não entra). Número ímpar: a última vira trio. Sozinho não tem dupla */
function sorteiaDuplas(){
  const r=mistura(P.filter(p=>p.noJogo&&(p.online||Date.now()-(p.saiu||0)<60000)).map(p=>p.id)), d=[];
  while(r.length>1)d.push(r.splice(0,r.length===3?3:2));
  return d;
}
const dura=()=>fase==='maluca'?T[maluca.tipo]||T.maluca:fase==='pergunta'&&maluca?.tipo==='final'?T.decisiva:T[fase]||0;
/* corrida da moeda: aquecimento, 3-2-1 e vale até alguém pegar a moeda (ou o Roger encerrar) */
function largada(){
  clearTimeout(timer);corre?.para();vez++;fase='corrida';anulada=false;P.forEach(p=>{p.resp=null;p.ganho=0});
  corre=criaArbitro({ids:maluca.vagas,aquece:(T.aquece??12000)/1000,largada:(T.largada??3600)/1000,envia:aoCorrida,venceu(id){
    const p=P.find(x=>x.id===id);p.ganho=PREMIO;p.pontos+=PREMIO;chegada()}});
}
function chegada(){corre.para();fase='chegada';classifica();aoMudar()}
/* ---------- impostores: cartas secretas, votação do grupo e decisão ---------- */
const naRoda=()=>{const no=P.filter(p=>p.noJogo),on=no.filter(p=>p.online);return on.length?on:no};
/* 3 em 8; com menos gente a proporção se mantém, e os impostores são sempre minoria */
const quantos=n=>Math.max(1,Math.min(Math.round(n*3/8),Math.ceil(n/2)-1));
function novoCaso(){
  const C=perguntas.impostor;if(usadas.length>=C.length)usadas=usadas.slice(-1);
  const i=mistura(C.map((_,k)=>k).filter(k=>!usadas.includes(k)))[0], [texto,...r]=C[i], op=mistura(r.slice(0,4));usadas.push(i);
  q={tema:null,texto,ops:op,certa:op.indexOf(r[0]),porque:r[4]};
}
function abreCartas(){
  clearTimeout(timer);vez++;fase='carta';anulada=false;P.forEach(p=>{p.resp=null;p.ganho=0});
  const ids=mistura(naRoda().map(p=>p.id)), n=quantos(ids.length);
  caso={papel:Object.fromEntries(ids.map((id,i)=>[id,i<n?'impostor':'detetive'])),imp:ids.slice(0,n),viu:[],voto:{},firme:{},suspeita:{},fecha:false,escolha:null,empate:null,venceu:null};
}
/* todo mundo que está na sala já viu a própria carta? */
function confereCartas(){if(naRoda().every(p=>caso.viu.includes(p.id)))agenda(T.carta);else clearTimeout(timer)}
function abreVotacao(){clearTimeout(timer);fase='voto'}
const contagem=()=>{const c=[0,0,0,0];for(const id in caso.voto)c[caso.voto[id]]++;return c};
const lideres=()=>{const c=contagem(),m=Math.max(...c);return m?[0,1,2,3].filter(i=>c[i]===m):[]};
/* todos confirmaram e uma opção está na frente sozinha: começa a contagem final. Se alguém mudar de ideia, ela para */
function confereVotos(){
  const on=naRoda(), pronto=on.every(p=>caso.firme[p.id])&&lideres().length===1;
  if(pronto&&!caso.fecha){caso.fecha=true;agenda(T.voto)}else if(!pronto&&caso.fecha){caso.fecha=false;clearTimeout(timer)}
}
/* a mais votada é a escolha do grupo; se o Roger encerrar no empate, a sorte escolhe entre as empatadas */
function decide(){
  const l=lideres();if(!l.length)return;
  clearTimeout(timer);caso.fecha=false;caso.empate=l.length>1?l:null;caso.escolha=mistura(l)[0];caso.venceu=caso.escolha===q.certa?'detetive':'impostor';
  fase='veredito';P.forEach(p=>{p.ganho=caso.papel[p.id]===caso.venceu?PREMIO_GRUPO:0;p.pontos+=p.ganho});classifica();aoMudar();
}
function votante(p,m){
  const id=p.id;if(!caso.papel[id])return false;
  if(fase==='carta'){if(m.t!=='viu'||caso.viu.includes(id))return false;caso.viu.push(id);confereCartas();return true}
  if(m.t==='voto'&&Number.isInteger(m.op)&&m.op>=0&&m.op<4&&m.vez===vez){if(caso.voto[id]===m.op)return false;caso.voto[id]=m.op;delete caso.firme[id]}
  else if(m.t==='firma'&&m.vez===vez){const v=m.v!==false;if(caso.voto[id]==null||!!caso.firme[id]===v)return false;if(v)caso.firme[id]=true;else delete caso.firme[id]}
  /* desconfiar de alguém não vale pontos: é só para o grupo ver. Tocar de novo na mesma pessoa desfaz */
  else if(m.t==='suspeita'&&typeof m.quem==='string'&&m.quem!==id&&P.some(x=>x.id===m.quem&&caso.papel[x.id])){if(caso.suspeita[id]===m.quem)delete caso.suspeita[id];else caso.suspeita[id]=m.quem;return true}
  else return false;
  confereVotos();return true;
}
/* o que cada um sabe do caso: impostor vê os parceiros e a certa; detetive não vê nada; no fim, todos veem tudo */
function visaoCaso(id,adm){
  if(!caso){const n=naRoda().length;return{n:quantos(n),tot:n}}
  const fim=fase==='veredito'||fase==='placar', eu=caso.papel[id]||null, roda=P.filter(p=>caso.papel[p.id]).map(p=>p.id);
  return{n:caso.imp.length,tot:roda.length,vez,roda,viu:caso.viu,voto:caso.voto,firme:Object.keys(caso.firme),suspeita:caso.suspeita,fecha:caso.fecha,lideres:lideres(),eu,
    ...(adm||fim||eu==='impostor'?{impostores:caso.imp}:{}),...(eu==='impostor'&&fase==='voto'?{certa:q.certa}:{}),...(fim?{escolha:caso.escolha,empate:caso.empate,venceu:caso.venceu,porque:q.porque}:{})};
}
/* grande final: uma pergunta fora dos temas; maluca.quem = quem respondeu primeiro e arriscou tudo */
let usadasF=[];
function novaFinal(){
  const C=perguntas.final;if(usadasF.length>=C.length)usadasF=usadasF.slice(-1);
  const i=mistura(C.map((_,k)=>k).filter(k=>!usadasF.includes(k)))[0], [texto,...r]=C[i], op=mistura(r.slice(0,4));usadasF.push(i);
  q={tema:null,texto,ops:op,certa:op.indexOf(r[0]),porque:r[4]};
}
function vaiFinal(){clearTimeout(timer);anulada=false;pausado=false;maluca={tipo:'final',ids:[],quem:null};P.forEach(p=>{p.resp=null;p.ganho=0});fase='contagem';agenda(T.contagem)}
function abreNivel(){
  nivel++;anulada=false;corre?.para();corre=null;caso=null;
  if(MALUCAS[nivel]==='final'){novaFinal();P.forEach(p=>{p.resp=null;p.ganho=0});pausado=false;maluca={tipo:'final',ids:[],quem:null};fase='maluca';return agenda(dura())}
  if(MALUCAS[nivel]==='impostor'){novoCaso();P.forEach(p=>{p.resp=null;p.ganho=0});pausado=false;maluca={tipo:'impostor',ids:[]};fase='maluca';return agenda(dura())}
  if(MALUCAS[nivel]==='corrida'){
    q=null;P.forEach(p=>{p.resp=null;p.ganho=0});pausado=false;const aqui=P.filter(p=>p.noJogo&&p.online);
    maluca={tipo:'corrida',ids:[],vagas:mistura((aqui.length?aqui:P.filter(p=>p.noJogo)).map(p=>p.id))};fase='maluca';return agenda(dura());
  }
  const tema=ordem[nivel-1],[texto,...ops]=perguntas[tema][nivel-1];
  const op=mistura(ops);q={tema,texto,ops:op,certa:op.indexOf(ops[0])};
  P.forEach(p=>{p.resp=null;p.ganho=0});pausado=false;
  const tipo=MALUCAS[nivel];maluca=tipo==='lanternas'?{tipo,ids:lanternas()}:tipo==='duplas'?{tipo,ids:[],duplas:sorteiaDuplas()}:null;
  if(maluca?.duplas&&!maluca.duplas.length)maluca=null;
  fase=maluca?'maluca':'roleta';agenda(dura());
}
/* tabela: 60 s restantes = 1000, cada segundo a menos = -5, 1 s = 705.
   No próprio tema vale 1,5x, para ganhar ou para perder. No tema dos outros, acertar vale 1x e errar não custa nada.
   Na Rodada Maluca, quem está entre os últimos ganha 3x se acertar, seja de quem for o tema (não soma com o 1,5x); errar custa o de sempre.
   Nas duplas: os dois acertaram, cada um ganha o seu; alguém errou, os dois perdem como num erro no próprio tema.
   Quem errou paga pelo próprio tempo, e quem acertou paga o mesmo que o parceiro que errou. */
const PROPRIO=1.5, MALUCO=3;
const acertou=p=>!!p.resp&&p.resp.op===q.certa, perda=p=>-Math.floor((700+5*(p.resp?p.resp.s:1))*PROPRIO);
function conta(p){
  const dono=p.tema===q.tema, s=p.resp?p.resp.s:1, base=700+5*s, certo=acertou(p);
  /* final: quem respondeu primeiro dobra o total ou fica com zero. Quem tinha muito pouco (ou negativo) e acertou fica pelo menos com os pontos da pergunta */
  if(maluca?.tipo==='final'){if(p.id===maluca.quem)return certo?Math.max(2*p.pontos,base)-p.pontos:-Math.max(0,p.pontos);return certo?base:0}
  const par=maluca?.duplas?.find(d=>d.includes(p.id))?.map(i=>P.find(x=>x.id===i)), errou=par?.filter(x=>!acertou(x));
  if(errou?.length)return certo?Math.min(...errou.map(perda)):perda(p);
  if(certo)return maluca?.tipo==='lanternas'&&maluca.ids.includes(p.id)?base*MALUCO:dono?Math.floor(base*PROPRIO):base;
  return dono?-Math.floor(base*PROPRIO):0;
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
/* pódio: depois do último nível não existe placar. O Roger revela um lugar por vez, do 3º ao campeão, e até lá os pontos ficam escondidos de todo mundo.
   passo 0 = abertura; 3, 2 e 1 = o lugar que está sendo revelado. Com menos de 3 jogadores, começa no lugar que existir.
   Empate em pontos: fica na frente quem acertou mais; se ainda empatar, quem já liderava */
function abrePodio(){
  clearTimeout(timer);const r=P.filter(p=>p.noJogo).sort((a,b)=>b.pontos-a.pontos||b.acertos-a.acertos||(b.id===lider)-(a.id===lider)||a.nome.localeCompare(b.nome));
  if(!r.length)return;r.forEach((p,i)=>{p.lugar=i+1;p.mudou=0});lider=r[0].id;podio={passo:0,vez:0,ordem:r.map(p=>p.id)};fase='podio';
}
const oculto=()=>fase==='podio'||fase==='resposta'&&nivel===NIVEIS&&!anulada;
/* o que já dá para mostrar: só os lugares revelados, ou o que está sendo revelado agora */
function visaoPodio(){
  if(!podio||fase!=='podio'&&fase!=='fim')return null;const l={};
  for(let k=1;k<=Math.min(3,podio.ordem.length);k++)if(fase==='fim'||podio.passo&&k>=podio.passo){const p=P.find(x=>x.id===podio.ordem[k-1]);l[k]={id:p.id,pontos:p.pontos,acertos:p.acertos}}
  return{passo:podio.passo,vez:podio.vez,n:podio.ordem.length,lugares:l,...(fase==='fim'?{ordem:podio.ordem}:{})};
}
/* depois que o campeão aparece, cada toque na tela solta um fogo que todo mundo vê */
function fogo(id,m){
  if(fase!=='fim'&&!(fase==='podio'&&podio.passo===1))return;const{x,y}=m,t=Date.now();
  if(typeof x!=='number'||typeof y!=='number'||!(x>=0&&x<=1&&y>=0&&y<=1)||t-(ultimoFogo[id]||0)<140)return;
  ultimoFogo[id]=t;aoCorrida({t:'fogo',id,x:Math.round(x*1000)/1000,y:Math.round(y*1000)/1000});
}
function encerra(){
  clearTimeout(timer);pausado=false;fase='resposta';
  P.filter(p=>p.noJogo).forEach(p=>{p.ganho=conta(p);p.pontos+=p.ganho;if(p.resp?.op===q.certa)p.acertos++});
  classifica();aoMudar();
}
const jogo={
  conecta(id,on){const p=P.find(x=>x.id===id);if(!p)return;p.online=on;if(!on){p.saiu=Date.now();if(fase==='sala')p.pronto=false}if(on&&!['sala','podio','fim'].includes(fase)){p.noJogo=true;if(fase==='corrida')corre.entra(id);
    /* voltou durante a explicação da corrida: ganha lugar na largada */
    else if(fase==='maluca'&&maluca.tipo==='corrida'&&!maluca.vagas.includes(id))maluca.vagas=[...maluca.vagas,id];
    /* chegou depois do sorteio das cartas: entra como detetive */
    else if((fase==='carta'||fase==='voto')&&!caso.papel[id])caso.papel[id]='detetive'}
    if(fase==='carta')confereCartas();aoMudar()},
  jogador(id,m){
    const p=P.find(x=>x.id===id);if(!p)return;
    if(m.t==='fogo')return fogo(id,m);
    if(fase==='corrida')return corre.recebe(id,m);
    if(fase==='carta'||fase==='voto'){if(votante(p,m))aoMudar();return}
    /* o jogador alterna entre pronto e não pronto; em qualquer dos dois, já passou pelas regras */
    if(m.t==='pronto'&&fase==='sala'){p.pronto=m.v!==false;p.leu=true}
    else if(m.t==='responde'&&fase==='pergunta'&&!pausado&&!p.resp&&Number.isInteger(m.op)&&m.op>=0&&m.op<4&&m.nivel===nivel){
      const abre=livre(),ms=abre?60000:falta();if(ms<=0)return;
      p.resp={op:m.op,s:Math.min(60,Math.max(1,Math.ceil(ms/1000)))};
      /* final: a primeira resposta liga o relógio dos outros */
      if(abre){maluca={...maluca,quem:id};agenda(dura())}
      if(P.every(x=>!x.noJogo||x.resp))return encerra();
    }else return;
    aoMudar();
  },
  admin(m){
    if(m.t==='fogo')return fogo('admin',m);
    if(m.t==='comecar'&&fase==='sala'&&P.some(p=>p.online)){
      ordem=sorteiaTemas();nivel=0;caso=podio=null;lider=troca=visto=null;P.forEach(p=>Object.assign(p,{noJogo:p.online,pontos:0,lugar:0,mudou:0,acertos:0}));abreNivel();
    }
    else if(m.t==='pausar'&&['roleta','contagem','pergunta'].includes(fase)){
      if(pausado){pausado=false;agenda(resto)}else{resto=falta();pausado=true;clearTimeout(timer)}
    }
    else if(m.t==='encerrar'&&fase==='pergunta')return encerra();
    /* corrida: encerrar sem vencedor, ou correr de novo (se alguém já tinha pegado a moeda, os pontos voltam) */
    else if(m.t==='encerrar'&&fase==='corrida')return chegada();
    else if(m.t==='pular'&&fase==='maluca'&&maluca.tipo==='corrida')largada();
    /* impostores: pular a explicação, abrir a votação sem esperar todos, encerrar com o que já foi votado, ou sortear tudo de novo */
    else if(m.t==='pular'&&fase==='maluca'&&maluca.tipo==='impostor')abreCartas();
    else if(m.t==='votar'&&fase==='carta')abreVotacao();
    else if(m.t==='encerrar'&&fase==='voto')return decide();
    else if(m.t==='trocar'&&(fase==='carta'||fase==='maluca'&&maluca.tipo==='impostor'))novoCaso();
    /* final: trocar a pergunta antes de começar, ou fazer outra depois do resultado (os pontos voltam) */
    else if(m.t==='pular'&&fase==='maluca'&&maluca.tipo==='final')vaiFinal();
    else if(m.t==='trocar'&&fase==='maluca'&&maluca.tipo==='final')novaFinal();
    else if(m.t==='recomecar'&&fase==='resposta'&&maluca?.tipo==='final'){if(!anulada)P.forEach(p=>{if(p.resp?.op===q.certa)p.acertos--;p.pontos-=p.ganho});classifica();novaFinal();vaiFinal()}
    else if(m.t==='recomecar'&&['carta','voto','veredito'].includes(fase)){P.forEach(p=>{p.pontos-=p.ganho;p.ganho=0});classifica();novoCaso();abreCartas()}
    else if(m.t==='recomecar'&&['corrida','chegada'].includes(fase)){P.forEach(p=>{p.pontos-=p.ganho;p.ganho=0});classifica();const on=P.filter(p=>p.noJogo&&p.online);if(on.length)maluca.vagas=mistura(on.map(p=>p.id));largada()}
    else if(m.t==='anular'&&['resposta','chegada','veredito'].includes(fase)&&!anulada){
      anulada=true;P.forEach(p=>{if(q&&p.resp?.op===q.certa)p.acertos--;p.pontos-=p.ganho;p.ganho=0});classifica();
    }
    else if(m.t==='placar'&&['resposta','chegada','veredito'].includes(fase)){corre?.para();if(nivel<NIVEIS)abrePlacar();else abrePodio()}
    else if(m.t==='proximo'&&fase==='placar'&&nivel<NIVEIS)abreNivel();
    /* o passo vem junto: dois cliques seguidos não pulam um lugar */
    else if(m.t==='proximo'&&fase==='podio'){if(m.passo!==undefined&&m.passo!==podio.passo)return;if(podio.passo===1)fase='fim';else podio.passo=podio.passo?podio.passo-1:Math.min(3,podio.ordem.length)}
    else if(m.t==='repetir'&&fase==='podio'&&podio.passo)podio.vez++;
    else if(m.t==='zerar'){clearTimeout(timer);corre?.para();corre=null;fase='sala';nivel=0;q=maluca=caso=podio=null;pausado=false;P.forEach(p=>Object.assign(p,{noJogo:false,pontos:0,lugar:0,mudou:0,resp:null,ganho:0,pronto:false,leu:p.leu||p.noJogo}))}
    else return;
    aoMudar();
  },
  /* o que cada um pode ver: a resposta certa só chega ao jogador na revelação */
  visao(id){
    const parte=fase+(podio?`${podio.passo}.${podio.vez}`:'');if(parte!==faseAnt){faseAnt=parte;desde=Date.now()}
    const adm=id==='admin', esconde=oculto(), rev=['resposta','placar','chegada','veredito'].includes(fase), ve=q&&(adm||rev||fase==='voto'||(fase==='pergunta'&&!pausado));
    return {fase,nivel,niveis:NIVEIS,pausado,falta:falta(),total:dura(),livre:livre(),faz:Date.now()-desde,lider:fase==='placar'||fase==='fim'?lider:null,troca:fase==='placar'?troca:null,anulada,temas,tema:q&&!['sala','fim','podio','maluca'].includes(fase)?q.tema:null,podio:visaoPodio(),
      maluca:['sala','podio','fim'].includes(fase)?null:maluca?.tipo==='impostor'?{...maluca,...visaoCaso(id,adm)}:maluca,
      corrida:corre&&(fase==='corrida'||fase==='chegada')?{vez,...corre.estado(),...(fase==='chegada'?{resumo:corre.resumo()}:{})}:null,...(adm&&fase==='placar'&&MALUCAS[nivel+1]?{vemMaluca:MALUCAS[nivel+1]}:{}),
      pergunta:ve?{texto:q.texto,ops:q.ops,...(adm||rev?{certa:q.certa}:{}),...(rev&&maluca?.tipo==='final'?{porque:q.porque}:{})}:null,
      jogadores:P.map(p=>({id:p.id,nome:p.nome,tema:p.tema,online:p.online,pronto:p.pronto,leu:p.leu,noJogo:p.noJogo,
        /* enquanto o pódio não termina, os pontos que vão para as telas são os de antes da pergunta final */
        ...(esconde?{pontos:p.pontos-p.ganho,lugar:0,mudou:0,acertos:0,ganho:0}:{pontos:p.pontos,lugar:p.lugar,mudou:p.mudou,acertos:p.acertos,ganho:rev?p.ganho:0}),antes:p.antes||0,pontosAntes:p.pontosAntes||0,
        respondeu:!!p.resp,...(adm||rev||p.id===id?{resp:p.resp}:{}),...(adm?{codigo:p.codigo}:{})}))};
  }
};
return jogo;
}});
