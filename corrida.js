/* Corrida da moeda (Rodada Maluca do nível 22): a tela do jogo.
   O boneco de cada um é calculado aqui mesmo, sem esperar a internet; os outros chegam pelo servidor e são suavizados.
   intro(): título, passeio pelo mapa e o Pipoco explicando. abre(): aquecimento, 3-2-1 e corrida. chega(): comemoração. */
window.corrida=(()=>{
const S=PISTA,{L,P,O,F,Y,A,LARG,ALT,TOPO,MOEDA,MOLAS,OURO,DURA,CHUTAVEL,Q,onde,voo,toca,lim}=S, V=Math.PI*2, INK='#070713', X=s=>pecas.X(s), $=i=>document.getElementById(i);
const CORES={'#030b30':'#2c3d8f','#0b45e0':'#1f66ff','#ffffff':'#f1f5ff'}, corDe=c=>CORES[c]||c, mix=(a,b,u)=>a+(b-a)*u, suave=u=>u<0?0:u>1?1:u*u*(3-2*u);
let cen=null,folha=null,sec=null,cv,g,mu,m,W,H,D,k,VW,VH,ceu,vivo=0,ant=0,ligado=false,E=null,eu=null,modo='',J={},ordem=[],j=null,T0=0,obj=[],env=0,fila=[],part=[],est=[],texto=[],treme=0,cam={x:0,y:0,v:0},segue=null,fim=null,tx=0,toque=false,fase='',seco=0,ja=null,hud={},fala=[],intro=null,resto=0,cmd={e:0,d:0,p:0,pp:0,k:0},queda=null,bateu=0,flash=0,pedra=0,chamou=0,semFoco=false,alerta=-1e9,neves=0;
const T=()=>(performance.now()-T0)/1000, par=()=>jogo.parado;

/* ---------- preparo ---------- */
const carrega=u=>new Promise((r,n)=>{const i=new Image();i.onload=()=>r(i);i.onerror=n;i.src=u});
let pronto=null;
function prepara(){return pronto||(pronto=(async()=>{const insiste=async(u,n=6)=>{for(;;)try{return await carrega(u)}catch(e){if(!--n)throw e;await new Promise(r=>setTimeout(r,700))}};const[f]=await Promise.all([insiste('corrida/pipoco.png'),document.fonts.load('italic 900 20px Archivo').catch(()=>0)]);folha=f;const c=criaCenario();c.f=[];/* uma fatia por vez, com respiro no meio: o celular não trava */for(let n=0;n<c.fatias();n++){c.f.push(c.fundo(n));await new Promise(r=>setTimeout(r,0))}c.mv=P.filter(q=>q.mv||q.fino).map(q=>[q,c.plataforma(q)]);c.est=c.estouros();cen=c})())}
/* folha de sprites na cor do jogador, com contorno claro (dourado para você), virada para os dois lados */
function tinge(folha,cor,borda){
  const w=folha.width,h=folha.height,c=document.createElement('canvas');c.width=w*2;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(folha,0,0);const d=x.getImageData(0,0,w,h),a=d.data,n=[1,3,5].map(i=>parseInt(cor.slice(i,i+2),16)),b=[1,3,5].map(i=>parseInt(borda.slice(i,i+2),16)),o=[];
  for(let i=0;i<a.length;i+=4){if(a[i+3]&&a[i+1]===0&&a[i]===a[i+2]&&a[i]>150){const u=a[i]>220?1:.68;a[i]=n[0]*u;a[i+1]=n[1]*u;a[i+2]=n[2]*u+(u<1?8:0)}}
  for(let y=0;y<h;y++)for(let z=0;z<w;z++){const i=(y*w+z)*4;if(!a[i+3]&&(z&&a[i-1]===255||z<w-1&&a[i+7]===255||y&&a[i-w*4+3]===255||y<h-1&&a[i+w*4+3]===255))o.push(i)}
  for(const i of o){a[i]=b[0];a[i+1]=b[1];a[i+2]=b[2];a[i+3]=254}
  const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').putImageData(d,0,0);x.clearRect(0,0,w,h);x.drawImage(t,0,0);
  /* metade direita: cada quadro espelhado no próprio lugar */
  for(let r=0;r<3;r++)for(let q=0;q<7;q++){x.save();x.translate(w+q*72+72,r*72);x.scale(-1,1);x.drawImage(t,q*72,r*72,72,72,0,0,72,72);x.restore()}
  return c}
function veste(cor,borda){const c=tinge(folha,cor,borda);c.bn=cen.bonecoNeve(cor,borda);return c}
function boneco(c,f,x,y,d,q,al=1,giro=0){if(q===Q.neve){c.drawImage(f.bn,Math.round(x)-29+(Math.random()<.25?Math.round(Math.random()*2-1):0),Math.round(y)-75);return}const s=(d<0?504:0)+(q%7)*72,t=(q/7|0)*72;c.globalAlpha=al;if(q===Q.gira){c.save();c.translate(Math.round(x),Math.round(y)-26);c.rotate(giro*V/4*d);c.drawImage(f,s,t,72,72,-36,-36,72,72);c.restore()}else c.drawImage(f,s,t,72,72,Math.round(x)-36,Math.round(y)-68,72,72);c.globalAlpha=1}
/* plaquinha com a foto e o nome, em cima da cabeça */
function placa(n,cor,foto,meu){const e=D*(W<=600?.86:1),c=document.createElement('canvas'),x=c.getContext('2d'),h=Math.round(24*e),fo=`italic 900 ${Math.round(14*e)}px Archivo,sans-serif`;x.font=fo;const t=meu?'Você':n,w=Math.ceil(x.measureText(t).width)+h+Math.round(15*e);c.width=w+4;c.height=h+4;x.font=fo;
  x.fillStyle=INK;x.beginPath();x.moveTo(h*.5,3);x.lineTo(w+1,3+h*.08);x.lineTo(w-h*.2,h-1);x.lineTo(h*.5,h-1);x.fill();x.fillStyle=meu?'#ffcf4d':'#fff';x.beginPath();x.moveTo(h*.5,4);x.lineTo(w-e,4+h*.08);x.lineTo(w-h*.2-e,h-2);x.lineTo(h*.5,h-2);x.fill();
  x.fillStyle=INK;x.textBaseline='middle';x.fillText(t,h+Math.round(5*e),h/2+2+e*.5);const r=h/2;x.fillStyle=INK;x.beginPath();x.arc(r+2,r+2,r+1,0,V);x.fill();x.fillStyle=cor;x.beginPath();x.arc(r+2,r+2,r-.5*e,0,V);x.fill();
  if(foto){x.save();x.beginPath();x.arc(r+2,r+2,r-2.6*e,0,V);x.clip();x.drawImage(foto,2+2.6*e,2+2.6*e,(r-2.6*e)*2,(r-2.6*e)*2);x.restore()}return c}
function elenco(e){ /* monta (ou completa) a lista de quem corre */
  for(const q of e.jogadores){if(!q.noJogo)continue;const o=J[q.id]||(J[q.id]={id:q.id,b:[],at:.12,tr:-1e9,x:0,y:Y(0),d:1,q:0,vis:false,h:0,fant:null,anda:0});o.nome=q.nome;o.on=q.online;o.cor=corDe(e.temas[q.tema].cor);
    if(!o.f){o.f=veste(o.cor,q.id===eu?'#ffcf4d':'#ffffff');carrega(`fotos/${q.id}.webp`).catch(()=>null).then(i=>{o.foto=i;o.p=placa(o.nome,o.cor,i,q.id===eu)})}}
  ordem=Object.values(J)}
function mede(){
  W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,3);let w=Math.round(W*D),h=Math.round(H*D);const pega=(v,b,mi)=>{const n=Math.max(1,Math.floor(v/b));return v/(n+1)>=mi?n+1:n};
  k=Math.min(pega(w,344,318),pega(h,330,290));VW=Math.ceil(w/k);VH=Math.ceil(h/k);
  /* aparelho lento: mesmo enquadramento, com menos nitidez */
  if(k>teto){const s=teto/k;k=teto;D*=s;w=Math.round(w*s);h=Math.round(h*s)}cv.width=w;cv.height=h;mu.width=VW;mu.height=VH;g=cv.getContext('2d');m=mu.getContext('2d');m.imageSmoothingEnabled=false;
  ceu=cen.ceu(Math.ceil(VH+(ALT-VH)*.22)+4);folga=sec.classList.contains('dedos')&&H>W?Math.round(118*D/k):0;for(const o of ordem)if(o.foto!==undefined)o.p=placa(o.nome,o.cor,o.foto,o.id===eu)}
let folga=0,teto=9,peso=0; /* teto: ampliação máxima do desenho; cai sozinha se o aparelho não der conta */
const camMax=()=>ALT-VH-60+folga;
/* câmera da chegada: a moeda no meio da tela; no celular em pé, entre a foto do vencedor e os prêmios */
const topoFim=()=>H>W?MOEDA.y-VH*(eu?.45:.37):Math.max(-40,MOEDA.y+8-VH*.46);

/* ---------- comandos ---------- */
const TEC={ArrowLeft:'e',KeyA:'e',ArrowRight:'d',KeyD:'d',Space:'p',ArrowUp:'p',KeyW:'p',Enter:'k',NumpadEnter:'k'}, tecla={}, ponta=new Map();
const jogando=()=>ligado&&modo==='corrida'&&eu&&!fim;
addEventListener('keydown',e=>{if(!ligado||e.ctrlKey||e.metaKey||e.altKey)return;const c=TEC[e.code];if(!c||!eu)return;e.preventDefault();if(e.repeat)return;semFoco=false;tecla[e.code]=c;if(c==='p')cmd.pp=1;if(c==='k')cmd.k=1},true);
addEventListener('keyup',e=>{if(TEC[e.code]&&ligado&&eu)e.preventDefault();delete tecla[e.code]},true);
const solta=()=>{for(const q in tecla)delete tecla[q];ponta.clear();marca()};
addEventListener('blur',solta);document.addEventListener('visibilitychange',()=>{if(document.hidden)solta()});
const tem=c=>{for(const q in tecla)if(tecla[q]===c)return 1;for(const z of ponta.values())if(z[c])return 1;return 0};
/* dedos: a cruz da esquerda aceita diagonal (andar e pular com o mesmo dedo); à direita, pulo e chute */
function dedo(x,y,z={}){const r={},c=sec.querySelector('.cruz').getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height*.64;
  if(x<W*.5&&y>c.top-70){const a=x-cx,b=y-cy;if(Math.abs(a)>9&&Math.abs(a)>-b*.42)r[a<0?'e':'d']=1;if(b<-c.height*.20&&-b>Math.abs(a)*.38)r.p=1}
  else if(x>=W*.5){let me=null;for(const s of['pula','chuta']){const q=sec.querySelector('.'+s).getBoundingClientRect(),d=Math.hypot(x-(q.left+q.width/2),y-(q.top+q.height/2))-q.width/2;if(d<34&&(!me||d<me[1]))me=[s,d]}if(me)r[me[0]==='pula'?'p':'k']=1}
  if(r.p&&!z.p)cmd.pp=1;if(r.k&&!z.k)cmd.k=1;return r}
function marca(){if(!sec)return;for(const[c,s]of[['e','.v-e'],['d','.v-d'],['p','.v-p'],['p','.pula'],['k','.chuta']])sec.querySelector(s)?.classList.toggle('ap',[...ponta.values()].some(z=>z[c]))}
function dedos(v){if(!sec||toque===v)return;toque=v;sec.classList.toggle('dedos',v);if(ligado)mede()}
function ligaDedos(el){
  const f=e=>{if(e.pointerType==='mouse'&&!toque)return;e.preventDefault();if(e.type==='pointerdown')el.setPointerCapture?.(e.pointerId);ponta.set(e.pointerId,dedo(e.clientX,e.clientY,ponta.get(e.pointerId)));marca()};
  el.addEventListener('pointerdown',f);el.addEventListener('pointermove',e=>{if(ponta.has(e.pointerId))f(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,e=>{ponta.delete(e.pointerId);marca()});
  for(const n of['touchstart','touchmove','touchend','contextmenu','dblclick'])el.addEventListener(n,e=>e.cancelable&&e.preventDefault(),{passive:false})}
addEventListener('touchstart',()=>{if(ligado&&eu)dedos(true)},{passive:true});

/* ---------- efeitos ---------- */
const barulho=(n,x,y,v=1,t=1)=>{const d=Math.abs(y-(cam.y+VH/2))/VH;som.pista(n,v*lim(1.25-d*.9,0,1),t)};
const solto=(x,y,n,f)=>{if(par())n=Math.ceil(n/3);for(let i=0;i<n&&part.length<420;i++)part.push(Object.assign({x,y,vx:0,vy:0,g:0,t:0,v:.5,s:2,c:'#fff'},f(i,Math.random)))};
const poeira=(x,y,n=5)=>solto(x,y,n,(i,r)=>({x:x+(r()-.5)*16,vx:(r()-.5)*70,vy:-r()*30,v:.25+r()*.2,s:r()>.5?3:2,c:r()>.4?'#ffffff':'#cfe0ff'}));
const faisca=(x,y,n=12)=>solto(x,y,n,(i,r)=>{const a=r()*V,v=60+r()*170;return{vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:260,v:.3+r()*.3,s:r()>.6?3:2,c:['#ffcf4d','#ffffff','#ff7a1a'][i%3]}});
const cacos=(x,y,n,cs,h=0)=>solto(x,y,n,(i,r)=>{const a=r()*V,v=40+r()*190;return{y:y+(r()-.5)*h,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,g:620,v:.5+r()*.5,s:2+(r()*3|0),c:cs[i%cs.length]}});
const papel=(x,y,n)=>solto(x,y,n,(i,r)=>{const a=-V/4+(r()-.5)*2.2,v=120+r()*260;return{vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:240,ar:1.6,v:1.6+r()*1.6,s:3,c:['#ffcf4d','#ff4b63','#43d9ff','#5dea9a','#ffffff'][i%5],pp:1}});
const estouro=(x,y,n)=>est.push({x,y,t:0,n:n??(Math.random()*cen.est.length|0)});
function avisa(h){const d=document.createElement('p');d.innerHTML=h;hud.fala.append(d);while(hud.fala.children.length>(W<=600?2:3))hud.fala.firstChild.remove();setTimeout(()=>d.classList.add('sai'),2600);setTimeout(()=>d.remove(),3000)}
const nome=i=>i===eu?'Você':X(J[i]?.nome||''), nomeB=i=>`<b style="--c:${J[i]?.cor}">${nome(i)}</b>`;

/* ---------- conversa com o servidor ---------- */
function sinc(ms){const z=performance.now()-ms;if(!ja||z<T0){T0=z;ja=1}else T0+=Math.min(.25,z-T0)}
function recebe(q){
  if(q.t==='c'){sinc(q.T);if(modo!=='corrida')return;const t=T();for(const i in q.p){if(i===eu)continue;const o=J[i],s=q.p[i];if(!o)continue;const u=s[0]/1000,z=o.b.at(-1);if(z&&u<=z.t)continue;o.b.push({t:u,x:s[1],y:s[2],vx:s[3],vy:s[4],a:s[5],d:s[6],c:s[7]});if(o.b.length>30)o.b.shift();const al=t-u+.058;o.at+=(al-o.at)*(al>o.at?.5:.04)}}
  else if(q.t==='ce'){const e=q.e;if(modo!=='corrida')return;
    if(e.k==='chute'){const v=J[e.em];if(!v)return;avisa(`${nomeB(e.de)} chutou ${nomeB(e.em)}!`);
      if(e.em===eu){if(j&&!fim){S.apanha(j,e.d);impacto(j.x,j.y-24,1);env=0;navigator.vibrate?.(70)}}
      else{if(!v.fant||T()-v.fant.t>.9){tomba(v,e.d);impacto(v.x,v.y-24,e.de===eu?.6:0)}v.fant.ok=1}}
    else if(e.k==='obj'){const o=O[e.i],meu=e.de===eu&&obj[e.i]&&T()-obj[e.i][0]<1.2;if(!meu){obj[e.i]=[e.T/1000,e.d,e.de];ativa(o,e.d)}}
    else if(e.k==='arma'){const o=O[e.i],v=J[e.em];if(!o)return;avisa(armadilhas.TEXTO[o.k](nomeB(e.em)));if(v&&e.em!==eu&&o.k!=='monte'){tomba(v,e.d,o.k);v.fant.ok=1;impacto(v.x,v.y-26,0)}}
    else if(e.k==='bola'){const o=O[e.i];avisa(o.k==='neve'?`${nomeB(e.em)} ${e.em===eu?'levou':'levou'} a bola de neve ${e.de===eu?'que você chutou':'de '+nomeB(e.de)}!`:`${nomeB(e.em)} levou um enfeite na cabeça!`);if(e.em!==eu&&J[e.em]){const v=J[e.em];tomba(v,e.d,'obj');v.fant.ok=1;impacto(v.x,v.y-30,0)}}
    else if(e.k==='moeda')acaba(e.em,e.T/1000)}
}
function impacto(x,y,f){estouro(x,y);faisca(x,y);barulho('pancada',x,y,f?1:.75);if(f&&!par())treme=Math.max(treme,f)}
/* o amigo que levou o chute cai na sua tela na hora, com a mesma física, sem esperar a internet contar */
function tomba(o,d,tipo){const b=S.novo(o.x,o.y);b.chao=-1;S.apanha(b,d,tipo);o.fant={t:T(),j:b,r:0,b:0}}
/* alguma coisa do cenário levou um chute */
function ativa(o,d){const x=o.k==='gelo'?o.x+o.w/2:o.x;if(o.k==='gelo'){cacos(x,o.y-o.h/2,30,['#ffffff','#9fe0ff','#4aa6ea'],o.h);barulho('gelo',x,o.y)}else if(o.k==='presente'){cacos(x,o.y-36,14,['#ffcf4d','#d30f34','#43d9ff','#ffffff']);barulho('presente',x,o.y)}else if(o.k==='enfeite'){faisca(x,o.y,6);barulho('enfeite',x,o.y)}else if(o.k==='neve'){poeira(x,o.y,9);barulho('neve',x,o.y)}}
/* há quantos segundos a coisa i disparou */
const ha=i=>obj[i]?T()-obj[i][0]:1e9, ativo=i=>S.ativo({ha},i), ladoDe=i=>obj[i]?.[1]??1;
const dica=(h,ms)=>{const d=hud.dica;d.innerHTML=h;d.hidden=false;clearTimeout(d._t);d._t=setTimeout(()=>d.hidden=true,ms)};
const manda=q=>rede.manda(q);

/* ---------- o seu boneco ---------- */
function nasce(e){const v=e.corrida.vagas[eu],p=e.corrida.p[eu],t=e.corrida.T/1000;if(!v){j=null;return}j=S.novo(v[0],v[1],v[0]<LARG/2?1:-1);if(p&&t>0){j.x=p[1];j.y=Math.min(p[2],Y(0));j.chao=-1;j.prot=1.5}}
function anda(dt){
  const t=T(),aq=E.corrida.largada,f=t<-aq?'aquece':t<0?'larga':'vale';
  if(f!==fase){fase=f;if(f==='larga'){if(j){const v=E.corrida.vagas[eu]||[LARG/2,Y(0)];Object.assign(j,S.novo(v[0],v[1],v[0]<LARG/2?1:-1));poeira(j.x,j.y,8)}obj=O.map(()=>null);
    /* na contagem ninguém manda posição: cada um espera no próprio lugar da linha */
    for(const o of ordem){const v=E.corrida.vagas[o.id];o.fant=null;o.tr=-1e9;o.b=v?[{t:-.001,x:v[0],y:v[1],vx:0,vy:0,a:0,d:v[0]<LARG/2?1:-1,c:0}]:[]}}if(f==='vale'){for(let i=0;i<8;i++)poeira(LARG*(i+.5)/8,Y(0),5);if(!par())treme=.8}}
  if(!j||fim)return;
  const c={e:tem('e'),d:tem('d'),p:tem('p'),pp:cmd.pp,k:cmd.k};resto+=dt;const q=1/120,ctx={T:0,ha:i=>obj[i]?ctx.T-obj[i][0]:1e9,preso:f==='larga',teto:f==='aquece'?Y(8.05):null,fala:(n,v)=>{
    if(n==='pulo'){som.pista('pulo',.55);poeira(j.x,j.y,3);env=Math.min(env,.012)}else if(n==='chute'){som.pista('chute',.6);env=0;seco=0;ja2.clear()}else if(n==='pouso'){if(v>170){poeira(j.x,j.y,4);som.pista('pouso',lim(v/900,.1,.45))}}
    else if(n==='mola'){som.pista('mola',.9);poeira(j.x,j.y,6);mexeMola(j.x);env=0}else if(n==='tomba'){som.pista('tomba',.8);poeira(j.x,j.y,8);if(!par())treme=Math.max(treme,.5)}else if(n==='quica')som.pista('pouso',.5);else if(n==='sacode'){poeira(j.x,j.y-30,4);som.pista('neve',.35,1.4)}else if(n==='solta'){cacos(j.x,j.y-28,26,['#ffffff','#cfe0ff','#b4ccff'],30);som.pista('neve',.9);hud.dica.hidden=true;env=0}else if(n==='afunda')env=0}};
  let n=0;while(resto>=q&&n++<14){resto-=q;ctx.T=t-resto;j.ax=j.x;j.ay=j.y;S.passo(j,n===1?c:{...c,pp:0,k:0},q,ctx);confere(t);if(f!=='larga')armadas(ctx)}
  /* o clique só é gasto quando a física andou: em tela de 144 Hz ou mais há quadros sem passo nenhum, e ele se perdia */
  if(n)cmd.pp=cmd.k=0;
  if(resto>=q)resto=0;
  if(f==='vale'&&toca(j,MOEDA.x,MOEDA.y,MOEDA.r)&&t-tx>.12){tx=t;envia(t);manda({t:'moeda'})}
  if((env-=dt)<=0){env=.05;envia(t)}
}
const ja2=new Set();
const envia=t=>manda({t:'p',s:[Math.round(t*1000),Math.round(j.x),Math.round(j.y),Math.round(j.vx),Math.round(j.vy),S.pose(j)+(S.salvo(j)?64:0),j.d,j.chao]});
/* armadilhas: as que você acorda ao chegar perto e as que pegam você */
function armadas(c){
  for(const[i,d]of S.gatilho(j,c)){const k=O[i].k;obj[i]=[c.T,d,eu];manda({t:'obj',i,d});if(k!=='fino')alerta=c.T}
  const z=S.perigo(j,c,ladoDe);if(!z)return;manda({t:'caiu',i:z.i,d:z.d});env=0;navigator.vibrate?.(90);
  if(z.k==='monte'){S.congela(j);cacos(j.x,j.y-40,20,['#ffffff','#cfe0ff']);som.pista('neve',1);som.pista('tomba',.5,1.3);if(neves++<3)dica(toque?'Toque em <b>pular</b> várias vezes para sair da neve!':'Aperte <b>pular</b> várias vezes para sair da neve!',1700)}
  else{S.apanha(j,z.d,z.k);impacto(j.x,j.y-24,1)}}
/* quem o pé acertou, e o que caiu em cima de você */
function confere(t){
  if(S.chutando(j)&&fase!=='larga'){const b=S.pe(j);
    for(const o of ordem){if(o.id===eu||!o.vis||ja2.has(o.id)||o.prot)continue;if(b.x1>o.x-13&&b.x0<o.x+13&&b.y1>o.y-F.alt-4&&b.y0<o.y+4){ja2.add(o.id);manda({t:'acerta',v:o.id,d:j.d,junto:ja2.size>1});tomba(o,j.d);impacto(o.x,o.y-24,.6);seco=.055;navigator.vibrate?.(25)}}
    for(const o of O){const n='o'+o.i;if(!CHUTAVEL[o.k]||ja2.has(n)||ativo(o.i))continue;const w=o.k==='gelo';if(b.x1>(w?o.x:o.x-14)&&b.x0<(w?o.x+o.w:o.x+14)&&b.y1>(w?o.y-o.h:o.y-28)&&b.y0<o.y+13){ja2.add(n);const d=o.k==='luva'?(j.x<o.x?-1:1):j.d;obj[o.i]=[T(),d,eu];ativa(o,d);seco=.04;manda({t:'obj',i:o.i,d})}}}
  for(const o of O){if(o.k!=='enfeite'&&o.k!=='neve')continue;const q=obj[o.i];if(!q||q[2]===eu||S.salvo(j)||fase==='larga')continue;const v=voo(o,q[1],T()-q[0]);if(v&&toca(j,v.x,v.y,v.r)){S.apanha(j,q[1],'obj');impacto(j.x,j.y-34,1);manda({t:'levou',i:o.i});env=0;navigator.vibrate?.(70);if(o.k==='enfeite')cacos(v.x,v.y,12,['#ffcf4d','#ffffff','#ff4b63'])}}
}

/* ---------- os outros ---------- */
const PARADO={e:0,d:0,p:0,pp:0,k:0};
function outros(dt){const t=T();for(const o of ordem){if(o.id===eu)continue;const b=o.b;if(!fim)o.vis=b.length>0&&o.on!==false&&t-b.at(-1).t<4;/* sumiu do ar por 4 segundos: sai do desenho */if(!b.length)continue;
    const r=o.tr=Math.max(o.tr,t-o.at);let n=b.length-1;while(n>0&&b[n].t>r)n--;const p=b[n],q=b[n+1];let x,y,u=0;
    if(q&&r>=p.t&&Math.hypot(q.x-p.x,q.y-p.y)<8*L){u=(r-p.t)/(q.t-p.t);const pl=p.c>=0&&p.c===q.c&&P[p.c]?.mv?P[p.c]:null;if(pl){const a=onde(pl,p.t),z=onde(pl,q.t),h=onde(pl,t);x=mix(p.x-a[0],q.x-z[0],u)+h[0];y=h[1]}else{x=mix(p.x,q.x,u);y=mix(p.y,q.y,u)}}
    else{const e=lim(r-p.t,0,.12);x=p.x+p.vx*e;y=p.c>=0?p.y:p.y+p.vy*e}
    const w=u>.5&&q?q:p;let a=w.a&63,pr=!!(w.a&64),d=w.d;
    /* queda prevista: vale até a posição verdadeira dele também mostrar o tombo no chão; se o servidor não confirmar o chute, ele volta */
    const f=o.fant;if(f){const z=t-f.t,q=1/120;f.r+=dt;for(let i=0;f.r>=q&&i<14;i++){f.r-=q;S.passo(f.j,PARADO,q,{T:t-f.r,ha})}if(pr&&w.t>f.t-.15)f.conf=1;
      if(f.conf&&a!==Q.apanha&&a!==Q.gira||!f.ok&&z>.9||z>2.4)f.b=Math.min(1,f.b+dt/lim(Math.hypot(f.j.x-x,f.j.y-y)/700,.18,.45));
      if(f.b<1){const u=suave(f.b);x=mix(f.j.x,x,u);y=mix(f.j.y,y,u);if(u<.5){a=S.pose(f.j);d=f.j.d}pr=true}else if(z>1)o.fant=null}
    if(Math.abs(x-o.x)<60)o.anda+=Math.abs(x-o.x);if(a>=1&&a<=6)a=1+Math.floor(o.anda/19)%6;
    if(a!==o.q){if(a===Q.sobe&&o.q!==Q.gira&&o.vis)barulho('pulo',x,y,.16);if(a===Q.chuta+1&&o.vis)barulho('chute',x,y,.25);if(a===Q.tonto&&o.vis){poeira(x,y,6);barulho('tomba',x,y,.4)}}
    o.x=x;o.y=y;o.d=d;o.q=a;o.prot=pr;o.giro=(o.giro||0)+dt}}

/* ---------- câmera ---------- */
function lider(){return ordem.filter(o=>o.vis||o.id===eu&&j).reduce((a,o)=>!a||o.y<a.y?o:a,null)}
function camera(dt){
  let y,x=LARG/2;if(fim){const u=suave((T()-fim.T-.35)/.9);cam.y=mix(fim.cy,topoFim(),u);cam.x=mix(fim.cx,LARG/2-VW/2,u);return}
  const a=eu&&j?j:segue&&J[segue]?.vis?J[segue]:(()=>{const l=lider();if(l&&queda!==l.id&&(!J[queda]?.vis||J[queda].y-l.y>L*1.4||T()-chamou>3)){queda=l.id;chamou=T()}return J[queda]||{x:LARG/2,y:Y(0)}})();
  y=a.y-(VH-folga)*(eu?.60:.42);x=a.x;const v=lim(Math.abs(y-cam.y)/VH*14,2.4,11);cam.y+=(lim(y,-40,camMax())-cam.y)*Math.min(1,dt*v);const tx=VW>=LARG+8?LARG/2-VW/2:lim(a.x-VW/2,-14,LARG+14-VW);cam.x+=(tx-cam.x)*Math.min(1,dt*7)}

/* ---------- desenho ---------- */
const flocos=Array.from({length:90},(_,i)=>[Math.random(),Math.random(),.35+Math.random()*.65,Math.random()*6]);let molaT=[-9,-9,-9];
const mexeMola=x=>MOLAS.forEach((s,i)=>{if(Math.abs(s.x-x)<30)molaT[i]=T()});
let foguetes=[];
/* o que as armadilhas precisam para se desenhar */
const amb={get m(){return m},get cen(){return cen},get VW(){return VW},get VH(){return VH},get fim(){return fim?T()-fim.T:-1},cam,ha,lado:ladoDe,poeira,faisca,cacos,solto,barulho,treme(x,y,f){if(!par()&&modo==='corrida'&&Math.abs(y-(cam.y+VH/2))<VH*.6)treme=Math.max(treme,f)}};
/* janela muito larga e baixa: as pontas do cenário continuam espelhadas */
function pontas(n){const f=cen.f[n];return f.pontas||(f.pontas=[0,1].map(l=>{const w=cen.OX-10,h=f.height,c=Object.assign(document.createElement('canvas'),{width:w,height:h}),x=c.getContext('2d');x.scale(-1,1);x.drawImage(f,l?f.width-w:0,0,w,h,-w,0,w,h);return c}))}
function cenario(t){
  const cy=Math.round(cam.y),cx=Math.round(cam.x),px=x=>Math.round(x)-cx,py=y=>Math.round(y)-cy;
  /* céu e serra andam mais devagar: dá profundidade */
  const sy=-Math.round((cy+40)*.22);for(let x=0;x<VW;x+=256)m.drawImage(ceu,x,Math.min(0,sy));
  const fogo=cy<Y(76);if(fogo&&!par()){if(Math.random()<(fim?.09:.022)&&foguetes.length<7)foguetes.push({x:Math.random()*VW,y:VH*(.08+Math.random()*.5),t:0,c:['#ffcf4d','#ff4b63','#43d9ff','#5dea9a','#c79bff'][Math.random()*5|0],n:14+(Math.random()*8|0)});
    foguetes=foguetes.filter(f=>{f.t+=.016;const r=34*(1-Math.exp(-f.t*4)),al=1-f.t/1.3;if(al<=0)return false;m.fillStyle=f.c;for(let i=0;i<f.n;i++)for(const q of[1,.62]){if(q<1&&f.t>.8)continue;const a=i/f.n*V;m.globalAlpha=al;m.fillRect(Math.round(f.x+Math.cos(a)*r*q),Math.round(f.y+Math.sin(a)*r*q+f.t*f.t*14),2,2)}m.globalAlpha=1;return true})}
  const ly=Y(0)-250-cy+Math.round((cy-camMax())*.45);if(ly<VH)for(let x=-((((cx*.4)%512)+512)%512)-((512-VW%512)>>1);x<VW;x+=512)m.drawImage(cen.longe,Math.round(x),ly);
  m.drawImage(cen.lua,px(MOEDA.x)-38,py(MOEDA.y)-38);
  const bx=px(-cen.OX);cen.f.forEach((f,n)=>{const y=py(n*cen.FATIA);if(y>VH||y+f.height<0)return;m.drawImage(f,bx,y);if(VW>f.width){const[le,ld]=pontas(n);m.drawImage(le,bx-le.width,y);m.drawImage(ld,bx+f.width,y)}});const ch=py(ALT);if(ch<VH){m.fillStyle='#5b3a4a';m.fillRect(0,ch,VW,VH-ch)}
  /* relógio da torre: ponteiros quase na meia-noite; engrenagens */
  if(py(Y(87))>-60&&py(Y(100))<VH+90){const c=[px(7*L),py(Y(93.1))],p=(a,r,e,co)=>{m.fillStyle=co;for(let i=-8;i<=r;i+=1)m.fillRect(Math.round(c[0]+Math.sin(a)*i-e/2),Math.round(c[1]-Math.cos(a)*i-e/2),e,e)};const s=fim?0:-V/60*(1.2-.4*Math.sin(t*.2));p(s*.35,42,7,INK);p(s*.35,41,5,'#2b2f63');p(s,62,6,INK);p(s,61,4,'#2b2f63');p(Math.floor(t)/60*V,66,1,'#e11d3f');m.fillStyle=INK;m.fillRect(c[0]-5,c[1]-5,10,10);m.fillStyle='#ffcf4d';m.fillRect(c[0]-3,c[1]-3,6,6);
    for(const[x,al,n,v]of[[.8,90.6,0,.5],[13.2,90.6,0,-.5],[1.0,95.2,1,-.8],[13,95.2,1,.8]]){const im=cen.rodas[n];m.save();m.translate(px(x*L),py(Y(al)));m.rotate(Math.floor(t*v*14)/14);m.drawImage(im,-im.width/2,-im.height/2);m.restore()}}
  /* luzinhas do pinheiro */
  for(let i=0;i<46;i++){const a=11.6+((i*7.31)%10),w=(21.8-a)*.36,x=7+Math.sin(i*2.4)*w,y=py(Y(a));if(y<0||y>VH)continue;const on=Math.sin(t*2.6+i*1.7)>0;m.fillStyle=on?cen.LAMP[i%4]:'#0a3326';m.fillRect(px(x*L),y,2,3)}
  return{px,py}}
function coisas(t,px,py){
  armadilhas.fundo(t,px,py,amb);
  MOLAS.forEach((s,i)=>{if(s.o!=null&&!ativo(s.o))return;const u=t-molaT[i],n=u<.07?0:u<.5?(Math.sin(u*34)*Math.exp(-u*7)>.12?2:3):(s.o!=null?3:3);const im=cen.mola[s.o==null?n:Math.min(n,3)];m.drawImage(im,px(s.x)-22,py(s.y)-33)});
  for(const o of O){if(!CHUTAVEL[o.k]||o.k==='luva')continue;const q=obj[o.i],u=q?t-q[0]:99,at=u<DURA[o.k],x=px(o.x),y=py(o.y);if(!at&&(y<-120||y>VH+170))continue;
    if(o.k==='gelo'){if(!at)m.drawImage(cen.parede,x-2,y-Math.round(o.h)-2);else if(u>DURA.gelo-1){const h=Math.round((u-DURA.gelo+1)*(o.h+4));m.globalAlpha=.75;m.drawImage(cen.parede,0,cen.parede.height-h,cen.parede.width,h,x-2,y+2-h,cen.parede.width,h);m.globalAlpha=1}}
    else if(o.k==='presente'){const c=cen.caixas[o.i%2];const s=at&&u>DURA.presente-1?Math.round(Math.sin(u*50)):!at?Math.abs(Math.sin(t*1.1+o.i))>.985?1:0:0;if(at){m.drawImage(c[1],x-24+s,y-46);if(u<.7){m.save();m.translate(x+q[1]*u*110,y-34-u*260+u*u*420);m.rotate(q[1]*Math.floor(u*16)*.5);m.drawImage(c[0],0,0,48,23,-24,-12,48,23);m.restore()}}else m.drawImage(c[0],x-24+s,y-46)}
    else if(o.k==='enfeite'){const v=at&&voo(o,q[1],u),im=cen.enfeites[o.i%4];if(v){m.save();m.translate(px(v.x),py(v.y));m.rotate(Math.floor(v.g*3)/3);m.drawImage(im,-15,-19);m.restore();o.foi=1}else if(at){if(o.foi){o.foi=0;const w=voo(o,q[1],Math.max(0,u-.05));const e=w||ultimoVoo(o,q[1]);cacos(e.x,e.y,14,['#ffcf4d','#ffffff','#ff4b63']);barulho('caco',e.x,e.y,.7)}}
      if(!at){const ba=Math.round(Math.sin(t*1.4+o.i)*1.5),nv=u<DURA.enfeite+.4?1-(u-DURA.enfeite)/.4:0,dy=-Math.round(nv*60);m.fillStyle=INK;m.fillRect(x,y-62,1,46+dy);m.drawImage(im,x-15+ba,y-19+dy)}}
    else if(o.k==='neve'){const v=at&&voo(o,q[1],u);if(v){const im=cen.neve[v.r<12?0:v.r<14?1:v.r<16?2:3],r=im.width/2;m.save();m.translate(px(v.x),py(v.y));m.rotate(Math.floor(v.g*2.5)/2.5);m.drawImage(im,-r,-r);m.restore();if(Math.random()<.5)poeira(v.x,v.y+v.r,1);o.foi=v}else if(at){if(o.foi){cacos(o.foi.x,o.foi.y,16,['#ffffff','#cfe0ff']);barulho('neve',o.foi.x,o.foi.y,.7);o.foi=0}}else m.drawImage(cen.neve[0],x-13,y-24)}}
  /* moeda, com raios e brilhos */
  if(!fim||!fim.id||E.anulada||T()<fim.T+.02){const x=px(MOEDA.x),y=py(MOEDA.y+Math.sin(t*2.2)*3);if(y>-60&&y<VH+60){m.fillStyle='#fff3b0';for(let i=0;i<10;i++){const a=i/10*V+t*.5;m.globalAlpha=.16;m.beginPath();m.moveTo(x,y);m.lineTo(x+Math.cos(a-.12)*66,y+Math.sin(a-.12)*66);m.lineTo(x+Math.cos(a+.12)*66,y+Math.sin(a+.12)*66);m.fill()}m.globalAlpha=1;m.drawImage(cen.moeda[Math.floor(t*11)%12],x-24,y-24);
      for(let i=0;i<4;i++){const u=(t*.8+i*.25)%1,a=i*2.4+Math.floor(t*.8+i*.25)*1.9,r=24;if(u<.5){const s=Math.round(Math.sin(u*V)*4),bx=Math.round(x+Math.cos(a)*r),by=Math.round(y+Math.sin(a)*r);m.fillStyle='#fff';m.fillRect(bx-s,by,s*2+1,1);m.fillRect(bx,by-s,1,s*2+1)}}}}
}
/* quem está comemorando com a moeda (se o Roger anular, a moeda volta para o lugar) */
const venceu=i=>!!fim&&fim.id!=null&&fim.id===i&&!E.anulada;
/* quem estava colado no vencedor abre espaço e fica tonto ao lado dele */
const lado=(x,y)=>fim&&fim.id!=null&&venceu(fim.id)&&T()>fim.T+.3&&y<Y(OURO.a-1.7)&&Math.abs(x-MOEDA.x)<50?MOEDA.x+(x<MOEDA.x?-50:50):0;
function ultimoVoo(o,d){let r={x:o.x,y:o.y};for(let u=0;u<3;u+=.03){const v=voo(o,d,u);if(!v)break;r=v}return r}
function sombra(x,y,px,py){let me=null;for(const q of P){const[a,b]=onde(q,T());if(b>=y-3&&x>a-6&&x<a+q.w+6&&(me==null||b<me))me=b}if(me!=null&&me-y<110){const w=Math.round(20-(me-y)*.10);m.globalAlpha=.32;m.fillStyle=INK;m.fillRect(px(x)-(w>>1),py(me)-1,w,2);m.globalAlpha=1}}
function quadro(dt){
  const t=T();m.setTransform(1,0,0,1,0,0);
  const tr=treme>0&&!par()?treme:0;treme=Math.max(0,treme-dt*3.2);const oc=[cam.x,cam.y];if(tr){cam.x+=(Math.random()-.5)*9*tr;cam.y+=(Math.random()-.5)*9*tr}
  const{px,py}=cenario(t);
  /* fita do aquecimento */
  if(modo==='corrida'&&fase!=='vale'){const y=py(Y(8.05));for(let x=0;x<LARG;x+=12){m.fillStyle=(x/12)%2?'#ffffff':'#e11d3f';m.fillRect(px(x),y-4+Math.round(Math.sin(x*.05+t*4)*1.4),12,6)}}
  coisas(t,px,py);
  const lista=ordem.filter(o=>o.id!==eu&&o.vis||intro&&o.cai!=null);
  for(const o of lista){if(venceu(o.id))continue;const l=lado(o.x,o.y);if(l){o.x=l;o.y=OURO.y;o.q=Q.tonto;o.prot=false;o.d=l<MOEDA.x?1:-1}sombra(o.x,o.y,px,py);boneco(m,o.f,px(o.x),py(o.y),o.d,o.q,o.prot&&o.q<15&&Math.floor(t*14)%2?.45:1,Math.floor((o.giro||0)*9)%4);if(o.q===Q.tonto)estrelas(px(o.x),py(o.y)-50,t)}
  if(j&&!venceu(eu)){const u=resto*120,x=mix(j.ax??j.x,j.x,u),y=mix(j.ay??j.y,j.y,u),q=S.pose(j);const o=J[eu],l=lado(j.x,j.y);if(l){o.x=l;o.y=OURO.y;sombra(l,o.y,px,py);boneco(m,o.f,px(l),py(o.y),l<MOEDA.x?1:-1,Q.tonto);estrelas(px(l),py(o.y)-50,t)}else{o.x=j.x;o.y=j.y;sombra(x,y,px,py);const lad=q===0&&Math.floor(t*2.2)%2?1:0;boneco(m,o.f,px(x),py(y)+lad*0,j.d,q,j.prot>0&&Math.floor(t*14)%2?.45:1,Math.floor(j.gira*9)%4);if(q===Q.tonto)estrelas(px(x),py(y)-50,t)}}
  if(fim&&venceu(fim.id)&&J[fim.id]&&T()>fim.T){const o=J[fim.id],u=T()-fim.T,y=mix(fim.y,OURO.y,suave((u-.25)/.5))-Math.abs(Math.sin(Math.max(0,u-.9)*6))*12*(u>.9?1:0),x=mix(fim.x,MOEDA.x,suave(u/.6));boneco(m,o.f,px(x),py(y),1,Q.vence);m.drawImage(cen.moeda[Math.floor(t*16)%12],px(x)-24,py(y)-68-44+Math.round(Math.sin(t*5)*2));if(Math.random()<.35)solto(x+(Math.random()-.5)*60,y-90+(Math.random()-.5)*50,1,()=>({v:.6,s:2,c:'#fff3b0',vy:-20}))}
  if(modo==='corrida'||intro){armadilhas.frente(t,px,py,amb);
    /* "!" em cima da sua cabeça quando você acorda uma armadilha */
    if(j&&t>=alerta&&t-alerta<.55&&!fim){const u=t-alerta,s=u<.08?u/.08*1.5:u<.16?1.5-(u-.08)*6:1;const w=Math.round(18*s),h=Math.round(28*s);m.drawImage(cen.aviso,px(j.x)-(w>>1),py(j.y)-96-(h>>1),w,h)}}
  /* partículas */
  for(const p of part){p.t+=dt;p.vy+=(p.g||0)*dt;if(p.ar){p.vx*=1-p.ar*dt;p.vy*=1-p.ar*dt*.6}p.x+=p.vx*dt;p.y+=p.vy*dt;const u=p.t/p.v;if(u>=1)continue;const s=p.pp?p.s:Math.max(1,Math.round(p.s*(1-u*.6)));m.fillStyle=p.c;m.globalAlpha=u>.7?(1-u)/.3:1;m.fillRect(px(p.x),py(p.y),s,p.pp?Math.max(1,Math.round(Math.abs(Math.sin(p.t*11+p.x))*3)):s)}m.globalAlpha=1;part=part.filter(p=>p.t<p.v);
  for(const s of est){s.t+=dt;const u=s.t/.5;if(u>1)continue;const e=u<.2?.4+u*3.6:u<.35?1.12-(u-.2)*.8:1,im=cen.est[s.n],w=Math.round(im.width*e),h=Math.round(im.height*e);m.globalAlpha=u>.75?(1-u)*4:1;m.drawImage(im,px(s.x)-(w>>1),py(s.y)-(h>>1)-Math.round(u*8),w,h)}m.globalAlpha=1;est=est.filter(s=>s.t<.5);
  /* neve caindo */
  if(!par()){m.fillStyle='#ffffff';const n=Math.min(90,VW*VH/2600);for(let i=0;i<n;i++){const[a,b,z,f]=flocos[i],x=((a*VW+Math.sin(t*.8+f)*9-cam.x*z*.3)%VW+VW)%VW,y=((b*VH+t*(16+z*26)-cam.y*z*.9)%VH+VH)%VH;m.globalAlpha=.35+z*.5;m.fillRect(x|0,y|0,z>.8?2:1,z>.8?2:1)}m.globalAlpha=1}
  cam.x=oc[0];cam.y=oc[1];
  /* amplia sem borrar */
  g.imageSmoothingEnabled=false;g.drawImage(mu,0,0,VW*k,VH*k);
  plaquinhas(px,py);
  if(flash>0){g.fillStyle=`rgba(255,248,214,${flash})`;g.fillRect(0,0,cv.width,cv.height);flash=Math.max(0,flash-dt*2.2)}
}
const estrelas=(x,y,t)=>{for(let i=0;i<3;i++){const a=t*6+i*V/3,bx=Math.round(x+Math.cos(a)*15),by=Math.round(y+Math.sin(a)*4);m.fillStyle=INK;m.fillRect(bx-2,by-1,5,3);m.fillRect(bx-1,by-2,3,5);m.fillStyle='#ffcf4d';m.fillRect(bx-1,by,3,1);m.fillRect(bx,by-1,1,3)}};
/* placas com foto e nome: não ficam uma em cima da outra */
function plaquinhas(px,py){const pos=[];let seta=null;g.imageSmoothingEnabled=true;const l=ordem.filter(o=>o.p&&(o.id===eu&&!intro?j:o.vis||intro&&o.cai!=null&&o.y>=Y(0)-1)).sort((a,b)=>(b.id===eu)-(a.id===eu)||a.y-b.y);
  for(const o of l){if(venceu(o.id)&&T()>fim.T)continue;const w=o.p.width,h=o.p.height;let x=lim(px(o.x)*k-w/2,2,cv.width-w-2),y=(py(o.y)-((o.q===Q.tonto)?56:62))*k-h;if(y<-h||y>cv.height)continue;for(let n=0;n<7;n++){const c=pos.find(q=>x<q[0]+q[2]&&x+w>q[0]&&y<q[1]+q[3]&&y+h>q[1]);if(!c)break;y=c[1]-h-1}pos.push([x,y,w,h]);g.globalAlpha=o.id===eu||!eu?1:.93;g.drawImage(o.p,Math.round(x),Math.round(y));
    /* seta quicando: ajuda a achar o seu Pipoco no meio da turma */
    if(o.id===eu&&(intro||fase!=='vale'||T()<1.5))seta=[x+w/2,y]}
  if(seta){const s=8*D,ax=seta[0],ay=seta[1]-5*D-Math.abs(Math.sin(performance.now()/210))*7*D;g.globalAlpha=1;g.fillStyle=INK;g.beginPath();g.moveTo(ax-s-3*D,ay-s-3*D);g.lineTo(ax+s+3*D,ay-s-3*D);g.lineTo(ax,ay+3.5*D);g.fill();g.fillStyle='#ffcf4d';g.beginPath();g.moveTo(ax-s,ay-s-D);g.lineTo(ax+s,ay-s-D);g.lineTo(ax,ay);g.fill()}g.globalAlpha=1}

/* ---------- placar da corrida ---------- */
const metros=y=>Math.max(0,Math.round(A(y)));
function painelzinho(){
  const l=ordem.filter(o=>o.id===eu?j:o.vis).sort((a,b)=>a.y-b.y), alt=A(MOEDA.y);
  for(const o of ordem){let e=o.el;if(!e){e=o.el=document.createElement(eu?'span':'button');e.className='c-cara'+(o.id===eu?' eu':'');e.style.setProperty('--c',o.cor);e.innerHTML=`<img src="fotos/${o.id}.webp" alt="" onerror="this.remove()"><i>${X(o.nome[0])}</i>`;if(!eu){e.type='button';e.setAttribute('aria-label','Seguir '+o.nome);e.onclick=()=>{segue=segue===o.id?null:o.id;for(const z of ordem)z.el?.classList.toggle('seg',z.id===segue)}}hud.trilho.append(e)}
    const vis=l.includes(o);if(e._v!==vis){e._v=vis;e.classList.toggle('some',!vis)}if(vis){const u=lim(A(o.y)/alt,0,1);e.style.bottom=(u*100).toFixed(1)+'%';e.style.zIndex=o.id===eu?9:1+l.length-l.indexOf(o)}}
  if(eu&&j){const pt=(j.x-cam.x)*k/D>W-(W<=600?74:0);if(hud.trilho._p!==pt){hud.trilho._p=pt;hud.trilho.classList.toggle('perto',pt)}const n=l.findIndex(o=>o.id===eu)+1,tx=fase==='vale'&&n?`${n}º`:'';if(hud.pos._t!==tx){hud.pos._t=tx;hud.pos.textContent=tx}const me=metros(j.y)+' m';if(hud.met._t!==me){hud.met._t=me;hud.met.textContent=me}}
  else{const a=J[segue]?.vis?J[segue]:J[queda];const tx=a&&fase==='vale'?(segue&&J[segue]?.vis?'Seguindo ':'Líder: ')+a.nome:'';if(hud.met._t!==tx){hud.met._t=tx;hud.met.textContent=tx}}
  /* música acelera quando alguém está quase lá */
  if(l[0]&&fase==='vale'&&!fim)som.ritmo(l[0].y<Y(86.4)?1.12:1)}
function contagem(){const t=T(),lg=E.corrida.largada;let s='',c='';if(t<-lg){s=String(Math.ceil(-t-lg));c='aq'}else if(t<0){const n=Math.ceil(-t/(lg/3.6));s=n>3?'':String(n);c='n'+n}else if(t<1){s='JÁ!';c='ja'}const h=s+c;if(hud.num._t!==h){hud.num._t=h;hud.num.className='c-num '+c;hud.num.textContent=c==='aq'?'':s;void hud.num.offsetWidth;if(c!=='aq')hud.num.classList.add('bate');hud.aq.hidden=c!=='aq';if(c==='aq')hud.aq.querySelector('b').textContent=s}
  const f=eu&&!toque&&!document.hasFocus()&&!fim;if(f!==hud.foco._v){hud.foco._v=f;hud.foco.hidden=!f}}

/* ---------- laço ---------- */
function laco(){
  if(!ligado)return;vivo=requestAnimationFrame(laco);const n=performance.now();let dt=Math.min(.1,(n-ant)/1000);ant=n;if(!sec||!cen)return;
  peso=dt>.036?peso+1:Math.max(0,peso-3);if(peso>70&&k>1&&cv.style.visibility!=='hidden'){peso=0;teto=k>2?2:1;mede()}
  if(modo==='intro')return passeio(dt);
  if(fim){const u=T()-fim.T;if(u<1.1)dt*=.35}
  if(seco>0){seco-=dt;if(seco>0)dt*=.08}
  anda(dt);outros(dt);camera(dt);quadro(dt);if((pedra-=dt)<=0){pedra=.08;painelzinho()}if(modo==='corrida')contagem();
}
function acaba(id,t){if(fim)return;const o=J[id],w=id===eu&&j?j:o;fim={id,T:T(),x:w?w.x:MOEDA.x,y:w?w.y:OURO.y,cy:cam.y,cx:cam.x};som.ritmo(1);solta();if(!par())flash=.7;papel(MOEDA.x,MOEDA.y,90);faisca(MOEDA.x,MOEDA.y,26)}

/* ---------- telas ---------- */
const BOTAS='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 8h16l2 20c8 2 18 5 20 11v9H12c-3-12 4-26 6-40Z" fill="#fff" stroke="#070713" stroke-width="4" stroke-linejoin="round"/><path d="M12 48h44v6H12Z" fill="#ffcf4d" stroke="#070713" stroke-width="4" stroke-linejoin="round"/><path d="M34 22l-8 2M35 29l-8 2" stroke="#070713" stroke-width="3"/></svg>';
const SETA='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 8L33 28H7Z" fill="#fff" stroke="#070713" stroke-width="3" stroke-linejoin="round"/></svg>';
/* os comandos do computador: WAD ou setas e espaço, os dois valem */
const K=(t,c='')=>`<kbd${c&&` class="${c}"`}>${t}</kbd>`, TECLAS=[['Andar',K('A')+K('D')+'<em>ou</em>'+K('←')+K('→')],['Pular',K('W')+'<em>ou</em>'+K('espaço','esp')],['Chutar',K('enter','ent')]];
function abreTela(){
  if(!sec){sec=document.createElement('section');sec.id='corrida';sec.setAttribute('aria-label','Corrida da moeda');sec.innerHTML=`<canvas id="pista"></canvas>
<div class="c-hud"><div class="c-lugar"><b></b><span></span></div><div class="c-trilho"><i class="c-topo"></i></div><div class="c-fala" aria-live="off"></div><p class="c-aq" hidden>Aquecimento! Teste os comandos. <span>Começa em <b></b></span></p><div class="c-num" aria-live="assertive"></div><p class="c-foco" hidden>Clique aqui para controlar o seu Pipoco</p><p class="c-dica" hidden></p>
<ul class="c-teclas" aria-hidden="true">${TECLAS.map(([n,t])=>`<li><b>${n}</b><span>${t}</span></li>`).join('')}</ul></div>
<div class="c-dedos" aria-hidden="true"><div class="cruz"><i class="v-p">${SETA}</i><i class="v-e">${SETA}</i><i class="v-d">${SETA}</i></div><i class="pula">${SETA}<small>pular</small></i><i class="chuta">${BOTAS}<small>chutar</small></i></div>`;
    document.body.append(sec);cv=$('pista');mu=document.createElement('canvas');const s=q=>sec.querySelector(q);hud={pos:s('.c-lugar b'),met:s('.c-lugar span'),trilho:s('.c-trilho'),fala:s('.c-fala'),aq:s('.c-aq'),num:s('.c-num'),foco:s('.c-foco'),dica:s('.c-dica')};
    /* o trilho mostra os trechos da subida, cada um na sua cor */
    const cz=['#5a63b8','#17a65a','#43b9ff','#8a5fd0','#e0428f','#dfe6ff','#ffcf4d'],al=A(MOEDA.y);hud.trilho.style.background=`linear-gradient(to top,${S.ZONAS.map(([,a],i)=>`${cz[i]} ${(a/al*100).toFixed(1)}% ${((S.ZONAS[i+1]?.[1]??al)/al*100).toFixed(1)}%`).join(',')})`;ligaDedos(s('.c-dedos'))}
  sec.hidden=false;cv.style.visibility='';sec.classList.toggle('roger',!eu);if(eu&&matchMedia('(pointer:coarse)').matches){toque=true;sec.classList.add('dedos')}
  document.body.classList.add('correndo');document.activeElement?.blur?.();if(eu)try{window.focus()}catch(e){}
}
const aoMedir=()=>{if(ligado&&cen&&sec)mede()};addEventListener('resize',aoMedir);
function liga(){if(!ligado){ligado=true;ant=performance.now();cancelAnimationFrame(vivo);vivo=requestAnimationFrame(laco)}}
function limpaTudo(){for(const o of Object.values(J))o.el?.remove();J={};ordem=[];part=[];est=[];foguetes=[];fim=null;segue=null;queda=null;fase='';resto=0;ja2.clear();obj=O.map(()=>null);flash=treme=0;alerta=-1e9;neves=0;armadilhas.zera();if(hud.dica)hud.dica.hidden=true;solta();sec?.querySelectorAll('.c-fim,.c-intro').forEach(x=>x.remove());if(hud.fala)hud.fala.innerHTML=''}

/* aquecimento e corrida */
let vezA=0; /* número da corrida: muda quando o Roger recomeça */
function abre(e,id){const novo=modo!=='corrida'||e.corrida.vez!==vezA;vezA=e.corrida.vez;E=e;eu=id;const vez=++chama;
  prepara().then(()=>{if(vez!==chama)return;if(novo){limpaTudo();ja=null}intro=null;modo='corrida';abreTela();sinc(e.corrida.T+(performance.now()-e.chegou));elenco(e);
    obj=e.corrida.obj.map(q=>q&&[q[0]/1000,q[1],q[2]]);for(const i in e.corrida.p)if(J[i]&&i!==eu&&!J[i].b.length){const s=e.corrida.p[i];J[i].b.push({t:s[0]/1000,x:s[1],y:s[2],vx:0,vy:0,a:s[5]&63,d:s[6],c:s[7]});J[i].x=s[1];J[i].y=s[2]}
    if(novo&&eu)nasce(e);mede();if(novo){const y=j?j.y:Y(0);cam.y=lim(y-(VH-folga)*(eu?.6:.42),-40,camMax());cam.x=VW>=LARG+8?LARG/2-VW/2:lim((j?j.x:LARG/2)-VW/2,-14,LARG+14-VW)}sec.classList.add('vale');jogo.dorme(true);liga()})}
let chama=0;
function atualiza(e){E=e;if(ligado&&modo==='corrida'&&cen){elenco(e);if(eu&&!j&&e.corrida?.vagas[eu])nasce(e)}}

/* chegada: todo mundo olha para o topo da torre; depois saem os prêmios da zoeira */
function chega(e,id){E=e;eu=id;const vez=++chama;
  prepara().then(()=>{if(vez!==chama)return;const r=e.corrida.resumo||{},v=e.corrida.fim,ja0=(e.faz+performance.now()-e.chegou)/1000;
    if(modo!=='corrida'){limpaTudo();modo='corrida';abreTela();elenco(e);T0=performance.now()-e.corrida.T;mede();cam.y=topoFim();cam.x=LARG/2-VW/2;jogo.dorme(true);liga()}
    if(v&&!fim)acaba(v);if(!v&&!fim){fim={id:null,T:T(),x:0,y:0,cy:cam.y,cx:cam.x};solta()}
    sec.classList.remove('vale');sec.querySelectorAll('.c-fim').forEach(x=>x.remove());const g1=i=>e.jogadores.find(q=>q.id===i),top=(c,mi)=>{const l=Object.entries(r).filter(([i,q])=>g1(i)&&q[c]>=mi).sort((a,b)=>b[1][c]-a[1][c]||b[1].alto-a[1].alto);return l.length?[l.filter(q=>q[1][c]===l[0][1][c]).slice(0,2).map(q=>q[0]),l[0][1][c]]:null};
    const ch=top('chutes',1),qu=top('quedas',1),ar=top('armas',1),ima=ar&&(!qu||ar[1]>=qu[1]),qa=Object.entries(r).filter(([i])=>i!==v&&g1(i)).sort((a,b)=>b[1].alto-a[1].alto)[0];
    const pr=[ch&&['Pé mais nervoso',ch[0],`${ch[1]} chute${ch[1]>1?'s':''} certeiro${ch[1]>1?'s':''}${ch[0].length>1?' cada':''}`],ima?['Ímã de armadilha',ar[0],`${ar[0].length>1?'Caíram':'Caiu'} em ${ar[1]} armadilha${ar[1]>1?'s':''}${ar[0].length>1?' cada':''}`]:qu&&['Saco de pancadas',qu[0],`${qu[0].length>1?'Caíram':'Caiu'} ${qu[1]} vez${qu[1]>1?'es':''}${qu[0].length>1?' cada':''}`],qa&&['Quase lá',[qa[0]],`Chegou a ${Math.round(qa[1].alto)} metros`]].filter(Boolean);
    const d=document.createElement('div');d.className='c-fim';d.innerHTML=`<h2>${e.anulada?'Corrida anulada':v?`${v===eu?'Você pegou':X(g1(v).nome)+' pegou'} a moeda!`:'Ninguém pegou a moeda!'}</h2>${v&&!e.anulada?`<div class="c-ganhou">${rosto(v,g1(v).nome,corDe(e.temas[g1(v).tema].cor))}<strong>+5.000</strong></div>`:e.anulada?'<p>O Roger anulou esta rodada. Os pontos voltaram ao que eram.</p>':'<p>Os 5.000 pontos ficaram lá em cima.</p>'}${pr.length?`<ul>${pr.map(([t,i,s],n)=>`<li style="--n:${n}"><div class="duo">${i.map(z=>`<img src="fotos/${z}.webp" alt="" style="--c:${corDe(e.temas[g1(z).tema].cor)}" onerror="this.remove()">`).join('')}</div><div><h3>${t}</h3><p><b>${pecas.junta(i.map(z=>X(g1(z).nome)))}</b></p><p>${s}</p></div></li>`).join('')}</ul>`:''}`;
    d.style.setProperty('--ja',`${-ja0.toFixed(2)}s`);sec.append(d)})}

/* ms: espera a passagem de cena cobrir a tela antes de sair */
function fecha(ms=0){const vez=++chama;if(!ligado&&!sec)return;if(ms&&ligado&&!par()){setTimeout(()=>vez===chama&&fecha(),ms);return}ligado=false;cancelAnimationFrame(vivo);modo='';intro=null;limpaTudo();if(sec){sec.hidden=true;sec.classList.remove('vale')}j=null;document.body.classList.remove('correndo');jogo.dorme(false);som.ritmo(1)}

/* ---------- apresentação ----------
   0 título | 5 a moeda lá no alto | 9 a câmera desce | 14 os jogadores caem do céu | 17 comandos | 26 para que serve o chute | 38 armadilhas | 50 fim */
const M={B:.48,T0:2.92,FAIXA:3.88,SAI:5,ABRE:5.1,MOEDA:6,DESCE:9.6,DESCIDA:4.4,CAEM:13.9,COM:[17.4,19.6,21.8],COMF:25.8,TRU:[26.6,29,31.4,33.8],TRUF:37.8,ARM:[38.6,41,43.4,45.8],FIM:50};
function apresenta(e,id){E=e;eu=id;const vez=++chama,ini=performance.now()-(e.total-e.falta+performance.now()-e.chegou),ag=()=>(performance.now()-ini)/1000;
  prepara().then(()=>{if(vez!==chama)return;limpaTudo();modo='intro';abreTela();elenco(e);j=null;mede();T0=ini;ja=1;
    const vg=e.maluca.vagas,n=vg.length;vg.forEach((i,q)=>{const o=J[i];if(o){o.cai=M.CAEM+q*.24;o.x=LARG*(q+.5)/n;o.y=-3000;o.d=o.x<LARG/2?1:-1;o.q=Q.cai}});
    const d=document.createElement('div');d.className='c-intro';const tq=toque||matchMedia('(pointer:coarse)').matches,rg=!eu;
    const pc=TECLAS.map(([n,t])=>[t,n]),cl=[[`<i class="tq">${SETA.replace('<svg','<svg style="rotate:-90deg"')}</i><i class="tq">${SETA.replace('<svg','<svg style="rotate:90deg"')}</i>`,'Andar'],[`<i class="tq">${SETA}</i>`,'Pular'],[`<i class="tq">${BOTAS}</i>`,'Chutar']];
    const linha=i=>rg?`<span class="dois">${[[pc,'computador'],[cl,'celular']].map(([l,n])=>`<span><span class="tt">${l[i][0]}</span><small>${n}</small></span>`).join('')}</span>`:`<span>${(tq?cl:pc)[i][0]}</span>`;
    const tr=['Derrube os amigos','Solte os enfeites em quem está embaixo','Quebre o gelo e use a mola','Abra o presente: ele vira mola!'], ar=['Gelo e neve despencam','Chão rachado quebra: não pare!','Presente com olhos dá soco','Trenó, prensa e pêndulo derrubam'], cartoes=(l,k)=>`<ul>${l.map((q,i)=>`<li><canvas width="640" height="496" data-${k}="${i}"></canvas><p>${q}</p></li>`).join('')}</ul>`;
    d.innerHTML=`<h1 class="m-tit" aria-label="Rodada Maluca!"><span class="r" aria-hidden="true">RODADA</span><span class="m" aria-hidden="true">${[...'MALUCA!'].map((l,i)=>`<b><i style="color:${malucada.CORES[i]};animation-delay:${-i*.17}s">${l}</i></b>`).join('')}</span></h1><p class="d-faixa">Corrida da moeda</p>
<div class="i-alto"><h2>Uma corrida até a moeda dourada!</h2><p>Só o primeiro que pegar ganha: <b>5.000 pontos</b></p></div>
<img class="d-pip i-pip" src="personagem/explica.webp" alt=""><img class="d-pip i-pip2" src="personagem/festa.webp" alt=""><img class="d-pip i-pip3" src="personagem/tenso.webp" alt="">
<div class="i-com"><h2>${rg?'Os comandos':tq?'Seus comandos':'Seus comandos'}</h2><ul>${[0,1,2].map(i=>`<li><canvas width="448" height="336" data-c="${i}"></canvas><b>${pc[i][1]}</b>${linha(i)}</li>`).join('')}</ul></div>
<div class="i-tru i-uso"><h2>Para que serve o chute?</h2>${cartoes(tr,'t')}</div>
<div class="i-tru i-arm"><h2>Cuidado: armadilhas!</h2>${cartoes(ar,'a')}</div>`;
    sec.append(d);intro={d,ag,ini,f:J[eu]?.f||ordem[0].f,f2:(ordem.find(o=>o.id!==eu)||ordem[0]).f,cs:[...d.querySelectorAll('canvas')],q:-1};
    const q=s=>d.querySelector(s),mv=(el,de,dur,kf,o={})=>{/* com "reduzir movimento" no aparelho, cada parte entra na mesma hora, mas sem voar */
      const a=el.animate(kf,{duration:par()?1:dur*1000,delay:de*1000,fill:'both',easing:'linear',...o});a.currentTime=ag()*1000;return a};
    const tit=q('.m-tit');tit.style.textShadow=malucada.BORDA;const{B,T0:z}=M,tm=(el,de,f=1)=>par()||mv(el,de,.44,[[0,0],[15,-9],[-13,8],[9,-5],[-5,3],[0,0]].map(([x,y])=>({transform:`translate(${x*f}px,${y*f}px)`})),{fill:'none',composite:'add'});
    mv(q('.r'),z-4*B-.28,.4,[{transform:'translateX(-130vw) skewX(-34deg)'},{transform:'translateX(3vw) skewX(12deg)',offset:.7},{transform:'none'}],{easing:'cubic-bezier(.2,.8,.3,1)'});
    d.querySelectorAll('.m-tit b').forEach((b,i)=>{const f=i===6;mv(b,f?z-.19:z-3*B+i*B/2-.18,f?.45:.36,[{opacity:0,transform:`${f?'translateY(-90vh)':'translateY(-12vh)'} scale(${f?1.6:3.1}) rotate(${(i%2?1:-1)*(24+i*5)}deg)`},{opacity:1,transform:'scale(.86) rotate(0)',offset:f?.42:.5},{opacity:1,transform:`scale(1.12) rotate(${(i%2?-1:1)*6}deg)`,offset:.75},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.3,0,.4,1)'})});
    for(const t of[z-4*B,z,M.FAIXA])tm(tit,t,t===z?1.5:.8);
    mv(q('.d-faixa'),M.FAIXA-.2,.45,[{transform:'translateX(130vw) rotate(-3deg)'},{transform:'translateX(-2vw) rotate(-3deg)',offset:.45},{transform:'rotate(-3deg)'}],{easing:'cubic-bezier(.3,0,.3,1)'});
    for(const x of[tit,q('.d-faixa')])mv(x,M.SAI+.5,.45,[{translate:'0 0'},{translate:'0 3vh',offset:.25},{translate:'0 -125vh'}],{fill:'forwards',easing:'cubic-bezier(.6,0,.8,.4)'});
    const some=(el,de)=>mv(el,de,.35,[{opacity:1,scale:1},{opacity:0,scale:1.25}],{fill:'forwards',easing:'cubic-bezier(.6,0,1,.6)'}),pop=(el,de,r=-5)=>mv(el,de,.5,[{opacity:0,transform:`scale(.3) rotate(${r*3}deg)`},{opacity:1,transform:`scale(1.1) rotate(${-r*.4}deg)`,offset:.6},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.3,0,.3,1)'});
    pop(q('.i-alto h2'),M.MOEDA);pop(q('.i-alto p'),M.MOEDA+.7,4);some(q('.i-alto'),M.DESCE+.3);
    const pip=(el,a,b)=>{mv(el,a,.7,[{transform:'translateY(110%) rotate(-10deg)'},{transform:'translateY(-7%) rotate(3deg)',offset:.65},{transform:'none'}],{easing:'cubic-bezier(.2,.8,.3,1)'});mv(el,b,.4,[{translate:'0 0'},{translate:'0 115%'}],{fill:'forwards',easing:'cubic-bezier(.6,0,1,.6)'})};
    pip(q('.i-pip'),M.COM[0]-.5,M.COMF);pip(q('.i-pip2'),M.TRU[0]-.3,M.TRUF);pip(q('.i-pip3'),M.ARM[0]-.3,M.FIM-.6);
    pop(q('.i-com h2'),M.COM[0]-.3);d.querySelectorAll('.i-com li').forEach((l,i)=>mv(l,M.COM[i],.6,[{transform:'translateX(115vw) rotate(9deg)'},{transform:'translateX(-2vw) rotate(-2deg)',offset:.5},{transform:'none'}],{easing:'cubic-bezier(.3,0,.3,1)'}));some(q('.i-com'),M.COMF);
    for(const[c,h,z]of[['.i-uso',M.TRU,M.TRUF],['.i-arm',M.ARM,M.FIM-.6]]){pop(q(c+' h2'),h[0]-.3);d.querySelectorAll(c+' li').forEach((l,i)=>pop(l,h[i],i%2?6:-6));some(q(c),z)}
    cam.x=LARG/2-VW/2;liga()})}
/* passeio da câmera e demonstrações, quadro a quadro */
function passeio(dt){const I=intro,t=I.ag();if(t<M.ABRE&&!par()){cv.style.visibility='hidden';return}cv.style.visibility='';if(t>M.ABRE+1.2)jogo.dorme(true);
  const alto=MOEDA.y+13-VH*(H>W?.60:.62),baixo=Math.min(camMax(),Y(0)-(VH-folga)*(H>W?.52:.64)),u=(t-M.DESCE)/M.DESCIDA;cam.y=mix(alto-12*Math.sin(Math.min(1,t-M.ABRE)*0),baixo,u<=0?0:u>=1?1:u<.5?4*u**3:1-(-2*u+2)**3/2);cam.x=LARG/2-VW/2;
  for(const o of ordem){if(o.cai==null)continue;const v=t-o.cai;if(v<0){o.y=-3000;continue}const y0=Y(13),c=Math.sqrt(2*(Y(0)-y0)/1500);if(v<c){o.y=y0+750*v*v;o.q=Q.cai}else{if(!o.bt){o.bt=1;poeira(o.x,Y(0),8);if(v<c+.5)som.pista('pouso',.5)}o.y=Y(0);const w=v-c;o.q=w<.16?Q.pousa:(w+o.cai)%3.1<.4?Q.vence:Q.parado}}
  quadro(dt);
  /* o cenário aparece em blocos, como um videogame ligando */
  const a=(t-M.ABRE)/.95;if(a<1&&!par()){const b=Math.round(44*D),n=Math.ceil(cv.width/b),r=Math.ceil(cv.height/b);for(let y=0;y<r;y++)for(let x=0;x<n;x++){const h=((x*73+y*151)%17)/17*.45+(x/n+y/r)*.27;if(a<h)g.clearRect(x*b,y*b,b,b);else if(a<h+.09){g.fillStyle='#ffcf4d';g.fillRect(x*b,y*b,b,b)}}}
  if(t>M.COM[0]-.5)demos(t)}
/* mini-cenas dos cartões: desenhadas em pixels de verdade e ampliadas 4 vezes, para não borrar nem cortar */
function demos(t){for(const c of intro.cs){const b=c.arte||(c.arte=Object.assign(document.createElement('canvas'),{width:c.width/4,height:c.height/4})),x=b.getContext('2d'),w=b.width,h=b.height,f=intro.f,f2=intro.f2,ch=h-8;x.imageSmoothingEnabled=false;x.clearRect(0,0,w,h);
    const piso=(a,z,y)=>{x.fillStyle=INK;x.fillRect(a-1,y-1,z-a+2,8);x.fillStyle='#ffffff';x.fillRect(a,y,z-a,3);x.fillStyle='#9a5b2e';x.fillRect(a,y+3,z-a,3)}, corre=()=>1+Math.floor(t*11)%6,
      pe=u=>u<.09?11:u<.16?12:u<.38?13:u<.48?14:0, giro=v=>Math.floor(v*9)%4, riscos=(px,y)=>{x.fillStyle='#ffffff';for(const[a,z,l]of[[-11,8,18],[0,2,26],[10,10,16]])x.fillRect(px+a,y+z,2,l)};
    if(c.dataset.c!=null){const n=+c.dataset.c,u=Math.max(0,t-M.COM[n]-.5);let ap=[];piso(2,w-2,ch);
      if(n===0){const z=u%3.2,d=z<1.6?1:-1,p=lim((z%1.6)/1.4,0,1),an=z%1.6<1.4;boneco(x,f,d>0?20+p*(w-40):w-20-p*(w-40),ch,d,an?corre():0);if(an)ap=[d>0?1:0]}
      else if(n===1){const z=u%1.5,v=z-.35,y=v<0?0:Math.max(0,96*v-125*v*v);boneco(x,f,w/2,ch-y,1,v<0?(z>.27?7:0):y>0?(v<.4?Q.sobe:Q.cai):v<.86?Q.pousa:0);if(z>.27&&v<.36)ap=[0,1]}
      else{const z=u%1.5,v=z-.4;boneco(x,f,w/2-14,ch,1,v<0?0:pe(v));if(v>.14&&v<.4){x.fillStyle='#ffffff';x.fillRect(w/2+20,ch-36,9,2);x.fillRect(w/2+23,ch-27,12,2);x.fillRect(w/2+20,ch-18,9,2)}if(v>-.05&&v<.25)ap=[0,1]}
      for(const[i,q]of(c.tec||(c.tec=[...c.parentNode.querySelectorAll('kbd,.tq')])).entries()){const on=ap.includes(n===0?i%2:0);if(q._a!==on){q._a=on;q.classList.toggle('ap',on)}}}
    else if(c.dataset.a!=null){const n=+c.dataset.a,u=Math.max(0,t-M.ARM[n]-.45)%3.4, ai=(px,py)=>{if(Math.floor(u*9)%3)x.drawImage(cen.aviso,px-9,py)}, tonto=(px,y=ch)=>{boneco(x,f,px,y,1,17);estrelas2(x,px,y-50,t)};
      if(n===0){const h=u-1.5;x.fillStyle=INK;x.fillRect(0,0,w,9);x.fillStyle='#7fd0ff';x.fillRect(0,0,w,7);x.fillStyle='#ffffff';x.fillRect(0,0,w,2);piso(2,w-2,ch);const px=lim(18+u*66,18,86);
        for(const q of[30,140])x.drawImage(cen.estaca,q-15,3);if(u<1.22)x.drawImage(cen.estaca,71+(u>.75?Math.round(Math.sin(u*70)*1.6):0),3);else if(h<0)x.drawImage(cen.estaca,71,3+(u-1.22)**2*680);else if(h<.45)for(let i=0;i<14;i++){const a=i*1.7;x.fillStyle=['#9fe0ff','#ffffff','#4aa6ea'][i%3];x.fillRect(86+Math.cos(a)*h*(50+i*4),ch-46+Math.sin(a)*h*60+h*h*180,3,3)}
        if(h<0){boneco(x,f,px,ch,1,u<1.03?corre():0);if(u>.8)ai(px,ch-84)}else{const y=ch-110*h+250*h*h;if(y<ch||h<.2)boneco(x,f,86+h*70,y,-1,h<.14?15:16,1,giro(h));else tonto(116);if(h<.35)x.drawImage(cen.est[2],58,32)}}
      else if(n===1){const im=cen.mv.find(([q])=>q.fino&&q.t==='gelo')[1],h=u-1.35,ox=(w-im.width)>>1;piso(2,w-2,ch);const s=u>.62&&h<0?Math.round(Math.sin(u*70)*1.5):0;if(h<0)x.drawImage(im,ox+s,42);else if(h<.8)for(let i=0;i<5;i++){const q=im.width/5;x.save();x.globalAlpha=Math.max(0,1-h/.8);x.translate(ox+q*(i+.5)+(i-2)*h*22,62+h*h*(420+i%2*150));x.rotate((i-2)*h*2);x.drawImage(im,i*q,0,q,44,-q/2,-20,q,44);x.restore()}
        const px=lim(34+u*78,34,82);if(h<0){boneco(x,f,px,54,1,u<.62?corre():0);if(u>.7)ai(px,-2)}else{const y=54+h*h*450;if(y<ch)boneco(x,f,px,y,1,9);else tonto(px)}}
      else if(n===2){const h=u-1.3,e=h<0?0:h<.1?h/.1:h<.6?1:Math.max(0,1-(h-.6)*1.4),px=lim(12+u*56,12,60);piso(2,w-2,ch);if(e>.02)armadilhas.sanfona(x,122,122-e*48,ch-27,'#dfe5ff');x.drawImage(cen.olhos[h<0?(u>.5&&u<.6?1:0):2],98+(u>.9&&h<0?Math.round(Math.sin(u*80)*2):0),ch-46);if(e>.02)armadilhas.vira(x,cen.luva,122-e*52-17,ch-42,-1);
        if(h<.06){boneco(x,f,px,ch,1,u<.86?corre():0);if(u>.95)ai(px,ch-84)}else{const v=h-.06,y=ch-120*v+250*v*v;if(y<ch||v<.2)boneco(x,f,60-v*66,y,1,v<.14?15:16,1,giro(v));else tonto(30);if(v<.35)x.drawImage(cen.est[1],28,ch-66)}}
      else{const h=u-1.35,sx=-100+(u-.75)*220;piso(2,w-2,ch);x.fillStyle='#ffffff';for(let i=0;i<9;i++)x.fillRect((i*37+Math.floor(t*30))%w,(i*23+Math.floor(t*22))%(ch-6),2,2);if(u<.95)ai(12,ch-52);
        if(h<0)boneco(x,f,104,ch,-1,0);else{const y=ch-190*h+260*h*h;if(y<ch||h<.3)boneco(x,f,104+h*44,y,-1,h<.14?15:16,1,giro(h));else tonto(134)}if(u>.7&&sx<w+80)x.drawImage(cen.treno[Math.floor(t*9)%2],Math.round(sx)-68,ch-50);if(h>0&&h<.35)x.drawImage(cen.est[1],72,ch-74)}}
    else{const n=+c.dataset.t,u=Math.max(0,t-M.TRU[n]-.45)%3.3,v=u-.66;
      if(n===0){piso(2,104,62);piso(2,w-2,ch);boneco(x,f,lim(20+u*72,20,53),62,1,u<.46?corre():v<.35?pe(u-.5):v<.7?0:Q.vence);
        if(v<0)boneco(x,f2,85,62,-1,0);else{const y=62-130*v+225*v*v;if(y<ch||v<.3){boneco(x,f2,85+v*60,y,-1,v<.16?15:16,1,giro(v))}else{boneco(x,f2,136,ch,-1,17);estrelas2(x,136,ch-50,t)}if(v<.4)x.drawImage(cen.est[0],56,10)}}
      else if(n===1){piso(2,62,60);piso(2,w-2,ch);boneco(x,f,lim(18+u*60,18,42),60,1,u<.4?corre():v<.35?pe(u-.5):v<.9?0:Q.vence);const im=cen.enfeites[0],q=v-.42;
        if(v<0){x.fillStyle=INK;x.fillRect(81,0,1,20);x.drawImage(im,66,13)}else if(q<0){x.save();x.translate(81+v*66,32+v*24+v*v*150);x.rotate(Math.floor(v*20)/3);x.drawImage(im,-15,-19);x.restore()}
        if(q<0)boneco(x,f2,112,ch,-1,0);else{const y=ch-120*q+210*q*q;if(y<ch||q<.2)boneco(x,f2,112+q*40,y,-1,q<.14?15:16,1,giro(q));else{boneco(x,f2,135,ch,-1,17);estrelas2(x,135,ch-50,t)}if(q<.4)x.drawImage(cen.est[2],86,40)}}
      else if(n===2){piso(2,w-2,ch);const s=u-1.75;x.drawImage(cen.mola[s>0&&s<.09?0:3],102,ch-33);if(v<0)x.drawImage(cen.parede,60,ch-105);else if(v<.6)for(let i=0;i<22;i++){const a=i*1.9;x.fillStyle=['#9fe0ff','#ffffff','#4aa6ea'][i%3];x.fillRect(73+Math.cos(a)*v*(60+i*3),ch-50+Math.sin(a)*(v*70+20)+v*v*170,4,4)}
        const px=u<1.02?lim(16+u*60,16,34):lim(34+(u-1.02)*125,34,124);boneco(x,f,px,s<0?ch-(u>1.45?Math.sin((u-1.45)/.3*Math.PI)*24:0):ch-20-s*250,1,u<.32?corre():u<1.02?pe(u-.5):s<0?(u>1.45?Q.sobe:corre()):Q.sobe);if(s>0)riscos(124,ch-14-s*250)}
      else{piso(2,w-2,ch);const s=u-1.75,q=v>0;if(q)x.drawImage(cen.mola[s>0&&s<.09?0:3],72,ch-38);x.drawImage(cen.caixas[0][q?1:0],70,ch-46);if(q&&v<.8){x.save();x.translate(94+v*70,ch-40-v*170+v*v*200);x.rotate(Math.floor(v*20)/3);x.drawImage(cen.caixas[0][0],0,0,48,23,-24,-12,48,23);x.restore()}
        const k=lim((u-1.12)/.63,0,1);boneco(x,f,u<1.12?lim(16+u*76,16,46):46+k*48,s<0?ch-k*22-Math.sin(k*Math.PI)*44:ch-22-s*250,1,u<.4?corre():u<1.12?pe(u-.5):k<.55?Q.sobe:s<0?Q.cai:Q.sobe);if(s>0)riscos(94,ch-16-s*250)}}
    const y=c.getContext('2d');y.imageSmoothingEnabled=false;y.clearRect(0,0,c.width,c.height);y.drawImage(b,0,0,c.width,c.height)}}
const estrelas2=(x,px,py,t)=>{for(let i=0;i<3;i++){const a=t*6+i*V/3,bx=Math.round(px+Math.cos(a)*15),by=Math.round(py+Math.sin(a)*4);x.fillStyle=INK;x.fillRect(bx-2,by-2,5,5);x.fillStyle='#ffcf4d';x.fillRect(bx-1,by,3,1);x.fillRect(bx,by-1,1,3)}};
return{M,tinge,corDe,carrega,prepara,apresenta,abre,atualiza,chega,fecha,recebe,ativa:()=>ligado,_:()=>({T:T(),j,J,cam,k,VW,VH,fase,fim,obj,fps:0})};
})();
