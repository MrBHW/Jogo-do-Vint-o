/* Corrida da moeda: o mapa, as armadilhas e a física. É o mesmo arquivo no servidor, no navegador e nos robôs da prévia.
   Medidas do mapa em blocos de 26 pixels; "a" é a altura a partir do chão. */
(function(f){typeof module==='object'?module.exports=f():window.PISTA=f()})(function(){
const L=26, COL=14, TOPO=110, LARG=COL*L, ALT=(TOPO+4)*L, Y=a=>(TOPO-a)*L, A=y=>TOPO-y/L, PI=Math.PI;
const lim=(v,a,b)=>v<a?a:v>b?b:v;
const ZONAS=[['vila',0],['pinheiro',10.8],['gelo',21.6],['fabrica',43.2],['presentes',54],['ceu',64.8],['torre',75.6]];

/* ---------- plataformas: dá para pular por baixo e ficar em cima ----------
   seg = piso de segurança, segura quem levou chute | fino = racha e some pouco depois que alguém pisa
   v = esteira que anda (pixels por segundo) | mv = [eixo, quanto anda em blocos, segundos do vaivém, começo] */
const P=[];
const p=(t,a,...xs)=>xs.forEach(([x0,x1,o={}])=>P.push({t,a,x:x0*L,w:(x1-x0)*L,y:Y(a),mv:o.mv||null,v:o.v||0,fino:!!o.fino,seg:t==='chao'||t.startsWith('piso')})), F1={fino:1};
p('chao',0,[0,14]);
/* 1. vila: aprende a pular, e já cai uma nevezinha do telhado */
p('madeira',2.7,[.5,3.7],[5.4,8.6],[10.3,13.5]);
p('madeira',5.4,[2.8,6.1],[7.9,11.2]);
p('madeira',8.1,[.3,3.4],[5.4,8.6],[10.6,13.7]);
p('piso1',10.8,[0,14]);
/* 2. pinheiro: galho fino, montes de neve e enfeites pendurados */
p('galho',13.5,[0,4.5],[9.5,14]);
p('galho',16.2,[3.2,6.4],[7.8,10.8,F1]);
p('galho',18.9,[.6,4.2],[9.6,13.2]);
p('piso2',21.6,[0,14]);
/* 3. gelo: escorrega; a cabana tem uma mola, mas é preciso quebrar a parede no chute. Em cima dela, o salão das estalactites */
p('gelo',24.3,[0,3.4],[10.6,14]);
p('gelo',25.6,[4.1,5.9],[8.1,9.9]);
p('gelo',27,[1.6,4.9],[9.1,12.4]);
p('gelo',29.7,[0,2.9],[5.3,8.7],[11.1,14]);
p('piso2',32.4,[0,14]);
p('gelo',35.1,[1,4.2],[9.8,13]);
p('gelo',37.8,[0,2.5],[5,9,F1],[11.5,14]);
p('gelo',40.5,[2.7,5.8],[8.2,11.3]);
p('piso5',43.2,[0,14]);
/* 4. fábrica de brinquedos: esteiras e prensas */
p('esteira',45.9,[.6,5.4,{v:90}],[8.6,13.4,{v:-90}]);
p('esteira',48.6,[4.4,9.6,{v:-80}]);
p('metal',51.3,[.6,4.2],[9.6,13.6]);
p('piso3',54,[0,14]);
/* 5. presentes: os dois das pontas viram mola quando levam um chute; os de olhos dão soco */
p('caixa',56.7,[4.5,9.5]);
p('caixa',59.4,[1.5,4.7],[9.3,12.5]);
p('caixa',62.1,[0,2.9],[5.4,8.6],[11.1,14]);
p('pison',64.8,[0,14]);
/* 6. céu: nuvens que se desfazem, rajadas de vento e o trenó */
p('nuvem',67.5,[.8,4.2],[5.9,8.1,F1],[9.8,13.2]);
p('nuvem',70.2,[3.4,6.4,F1],[8,11]);
p('nuvem',72.9,[2,4.8,{mv:['x',1.6,5,0]}],[9.6,12.8]);
p('piso4',75.6,[0,14]);
/* 7. torre do relógio: pêndulo, plataformas que andam e o cuco guardando a moeda */
p('tijolo',78.3,[.4,3.6],[10.4,13.6]);
p('ferro',81,[5.5,8.5,{mv:['x',1.5,4.4,0]}]);
p('tijolo',83.7,[.6,3.8],[10.2,13.4]);
p('piso4',86.4,[0,14]);
p('ferro',89.1,[2.3,5.2,{mv:['x',1.8,4.2,0]}],[8.8,11.7,{mv:['x',1.8,4.2,PI]}]);
p('tijolo',91.8,[.3,3.2],[5.5,8.5],[10.8,13.7]);
p('ferro',94.4,[2.8,5.5,{mv:['y',.7,3.4,0]}],[8.5,11.2,{mv:['y',.7,3.4,PI]}]);
p('tijolo',97.2,[.8,3.7],[5.8,8.2,F1],[10.3,13.2]);
p('ouro',99.9,[4.2,9.8]);
P.forEach((q,i)=>q.i=i);
const onde=(q,T)=>{if(!q.mv)return[q.x,q.y];const[e,am,per,fa]=q.mv,s=Math.sin(T/per*PI*2+fa)*am*L;return e==='x'?[q.x+s,q.y]:[q.x,q.y+s]};
const OURO=P[P.length-1], MOEDA={x:7*L,y:Y(102.7),r:17};

/* ---------- coisas do mapa ----------
   reagem ao chute: gelo (parede que quebra), presente (abre e vira mola), enfeite (cai em quem está embaixo), neve (bola que rola)
   disparam quando alguém chega perto: monte (neve que cobre), estaca (estalactite), luva (presente que dá soco), cuco, fino (plataforma que racha).
   Depois de disparar ficam um tempo gastas: por isso pegam mais quem vai na frente
   andam sozinhas, no relógio da corrida: prensa, pendulo, treno */
const O=[
  {k:'neve',x:7,a:10.8},{k:'neve',x:7,a:32.4},{k:'neve',x:7,a:54},
  {k:'enfeite',x:4.45,a:9.35},{k:'enfeite',x:9.55,a:9.35},{k:'enfeite',x:5.3,a:20.1},{k:'enfeite',x:8.7,a:20.1},
  {k:'enfeite',x:4.35,a:93.1},{k:'enfeite',x:9.65,a:93.1},{k:'enfeite',x:4.75,a:98.4},{k:'enfeite',x:9.25,a:98.4},
  {k:'gelo',x:4.1,a:21.6,w:.9,h:3.95},{k:'gelo',x:9,a:21.6,w:.9,h:3.95},
  {k:'presente',x:1.5,a:54},{k:'presente',x:12.5,a:54},
  {k:'monte',x:7,a:9.9},{k:'monte',x:2.3,a:20.7},{k:'monte',x:11.7,a:15.8},
  {k:'estaca',x:7,a:31.6},{k:'estaca',x:4.2,a:42.4},{k:'estaca',x:9.8,a:42.4},{k:'estaca',x:1.7,a:96.5},{k:'estaca',x:12.3,a:96.5},
  {k:'luva',x:13,a:51.3},{k:'luva',x:2.1,a:59.4},{k:'luva',x:13.3,a:62.1},
  {k:'cuco',x:7,a:100.8},
  {k:'prensa',x:7,a:48.6,per:3,fa:.4,alt:2.75},{k:'prensa',x:2.4,a:45.9,per:3.4,fa:0,alt:2.6},{k:'prensa',x:11.4,a:45.9,per:3.4,fa:1.7,alt:2.6},
  {k:'treno',x:7,a:71.4,per:9,fa:0,d:1},{k:'treno',x:7,a:74.1,per:9,fa:4.5,d:-1},
  {k:'pendulo',x:7,a:85.8,l:5.6,am:1,per:3.6,fa:0},
  ...P.filter(q=>q.fino).map(q=>({k:'fino',x:(q.x+q.w/2)/L,a:q.a,p:q.i}))
].map((o,i)=>({...o,i,x:o.x*L,y:Y(o.a),w:(o.w||0)*L,h:(o.h||0)*L}));
O.forEach(o=>{if(o.k==='fino')P[o.p].fi=o.i;
  /* onde a neve e a estalactite batem: a primeira plataforma parada embaixo */
  if(o.k==='monte'||o.k==='estaca')o.fim=P.filter(q=>!q.mv&&!q.fino&&q.y>o.y+20&&o.x>q.x-4&&o.x<q.x+q.w+4).reduce((m,q)=>Math.min(m,q.y),1e9)});
const DURA={gelo:6,presente:5,enfeite:6,neve:6,monte:7,estaca:7,luva:6.5,cuco:9,fino:4.4};  /* segundos até a coisa voltar a ser como era */
const AVISO={monte:.5,estaca:.55,luva:.36,cuco:.8,fino:.62};                               /* segundos de tremedeira antes de disparar */
const CHUTAVEL={gelo:1,presente:1,enfeite:1,neve:1,luva:1};
/* molas: a da cabana está sempre armada; as dos presentes, só com a caixa aberta */
const MOLAS=[{x:7*L,y:Y(21.6),w:1.5*L,h:12,v:0},...O.filter(o=>o.k==='presente').map(o=>({x:o.x,y:o.y,w:1.7*L,h:18,o:o.i}))];

/* ---------- números da física (pixels e segundos) ---------- */
const F={corre:187,acel:1500,freia:2000,ar:1080,gelo:.17,sobe:1294,desce:1560,pulo:485,cai:580,coiote:.1,adianta:.2,mola:776,
  larg:20,alt:46,chuteDe:.07,chuteAte:.22,chuteFim:.34,chuteVolta:.46,alcance:44,tonto:.55,protege:1.7,gelado:1.7};
/* tombos: velocidade para o lado e para cima, quanto cai antes de poder parar em qualquer plataforma, e quanto cai antes de um piso de segurança segurar */
const TOMBO={chute:[255,-310,5,0],obj:[150,-190,4,0],estaca:[120,-90,8,4.5],prensa:[70,120,8,4.5],luva:[430,-250,8,4.5],treno:[370,-330,8,4.5],pendulo:[380,-300,8,4.5],cuco:[340,-270,14,11]};
const novo=(x,y,d=1)=>({x,y,vx:0,vy:0,d,chao:0,co:0,bu:0,bk:0,ch:-1,rec:0,modo:0,tm:0,y0:0,qd:0,qs:0,prot:0,rodou:0,pouso:9,anda:0,gira:0});
/* m.ha(i) = há quantos segundos a coisa i disparou (um número grande quando está quieta) */
const ativo=(m,i)=>{const u=m.ha(i);return u>=-.3&&u<DURA[O[i].k]};
const quebrou=(q,m)=>{if(q.fi==null)return false;const u=m.ha(q.fi);return u>AVISO.fino&&u<DURA.fino};

/* posição de um enfeite ou bola de neve em movimento, t segundos depois do chute; null quando já acabou */
function voo(o,d,t){
  if(t<0)return null;
  if(o.k==='neve'){const v=9.2*L,x=o.x+d*v*t,r=Math.min(17,11+t*7);return x<r||x>LARG-r?null:{x,y:o.y-r,r,g:d*v*t/r}}
  const piso=P.filter(q=>q.seg&&q.y>o.y).reduce((m,q)=>Math.min(m,q.y),1e9), y=o.y-70*t+.5*900*t*t;if(y>piso-10)return null;
  let x=o.x+d*150*t;const a=12,b=LARG-12;x=a+Math.abs(((x-a)%(2*(b-a))+2*(b-a))%(2*(b-a)));if(x>b)x=2*b-x;return{x,y,r:12,g:d*t*9};
}
/* o corpo encosta no círculo? e no retângulo? */
const toca=(j,x,y,r)=>{const cx=lim(x,j.x-F.larg/2,j.x+F.larg/2),cy=lim(y,j.y-F.alt,j.y);return(cx-x)**2+(cy-y)**2<r*r};
const encosta=(j,x0,y0,x1,y1)=>j.x+8>x0&&j.x-8<x1&&j.y>y0&&j.y-F.alt+6<y1;
/* área do pé durante o chute */
const pe=j=>({x0:j.d>0?j.x+2:j.x-F.alcance,x1:j.d>0?j.x+F.alcance:j.x-2,y0:j.y-F.alt-6,y1:j.y+2});
const chutando=j=>j.ch>=F.chuteDe&&j.ch<=F.chuteAte;

/* ---------- movimento das armadilhas: a mesma conta para desenhar e para bater ---------- */
/* estalactite e monte de neve: tremem, despencam e se espatifam. Devolve a altura da ponta, ou null */
const queda=(o,u)=>{const t=u-AVISO[o.k];if(t<0)return o.y;const y=o.y+.5*1750*t*t;return y>o.fim-6?null:y};
/* luva: 0 = dentro da caixa, 1 = esticada */
const luva=u=>{const t=u-AVISO.luva;return t<0||u>3?0:t<.11?t/.11:t<.5?1-.1*Math.abs(Math.sin((t-.11)*26))*Math.exp(-(t-.11)*6):t<1.5?1-(t-.5):0};
const LUVA=2.7*L;
/* cuco: 0 = na casinha, 1 = atravessou a plataforma dourada. Acorda quando alguém chega ao último degrau: quem sobe correndo leva, quem olha antes espera ele voltar */
const cuco=u=>{const t=u-AVISO.cuco;return t<0?0:t<.26?t/.26:t<1?1:t<1.8?1-(t-1)/.8:0};
const CUCO=8.6*L;
/* prensa: 0 = no alto, 1 = no chão; bate = está descendo */
const prensa=(o,T)=>{const u=((T+o.fa)%o.per+o.per)%o.per,s=o.per-1.25;return u<s?{h:0,aviso:0,bate:false}:u<s+.42?{h:-.04*Math.sin((u-s)*40),aviso:(u-s)/.42,bate:false}:u<s+.52?{h:(u-s-.42)/.1,aviso:0,bate:true}:u<s+.86?{h:1,aviso:0,bate:u<s+.62}:{h:1-(u-s-.86)/.39,aviso:0,bate:false}};
const pendulo=(o,T)=>{const f=T/o.per*PI*2+o.fa,g=Math.sin(f)*o.am,l=o.l*L;return{x:o.x+Math.sin(g)*l,y:o.y+Math.cos(g)*l,g,v:Math.cos(f),r:21}};
/* trenó: cruza o céu a cada volta; vem = segundos até entrar na tela (para o aviso) */
const treno=(o,T)=>{const u=((T+o.fa)%o.per+o.per)%o.per,v=430,x=o.x+o.d*(u*v-24*L);return{x,y:o.y+Math.sin(u*5)*4,d:o.d,vem:u>o.per-1.4?o.per-u:0,longe:u*v>48*L}};
/* vento do céu: calmaria, aviso e rajada, cada vez para um lado. f = força de 0 a 1 */
const VENTO={a0:65.4,a1:75.2,per:8,v:135};
const vento=T=>{const n=Math.floor(T/VENTO.per),u=T-n*VENTO.per,d=n%2?-1:1;return u<4.2?{d,f:0,aviso:0}:u<5.3?{d,f:0,aviso:(u-4.2)/1.1}:{d,f:Math.min(1,(u-5.3)/.25,(8-u)/.35),aviso:0}};
const sopro=(T,y)=>{const a=A(y);if(T<0||a<VENTO.a0||a>VENTO.a1)return 0;const w=vento(T);return w.d*w.f*VENTO.v};

/* quais armadilhas o corpo acabou de acordar: devolve [índice, lado] */
function gatilho(j,m){
  const r=[];if(j.modo===1||j.modo===2)return r;
  if(j.chao>=0&&P[j.chao].fi!=null&&!ativo(m,P[j.chao].fi))r.push([P[j.chao].fi,1]);
  for(const o of O){const dx=j.x-o.x,dy=j.y-o.y;let on=false;
    if(o.k==='estaca')on=Math.abs(dx)<1.15*L&&dy>10&&j.y<=o.fim+4;
    else if(o.k==='monte')on=Math.abs(dx)<1.3*L&&dy>10&&j.y<=o.fim+4;
    else if(o.k==='luva')on=Math.abs(dx)<1.9*L&&dy>-1.2*L&&dy<6;
    else if(o.k==='cuco')on=j.y<=Y(97.2)+3&&j.y>OURO.y-3.4*L;
    if(on&&!ativo(m,o.i))r.push([o.i,dx<0?-1:1])}
  return r;
}
/* o que está batendo no corpo agora: {i, k, d} ou null. lado(i) = para que lado a armadilha disparou */
function perigo(j,m,lado){
  if(j.modo||j.prot>0)return null;
  for(const o of O){
    if(o.k==='estaca'||o.k==='monte'){const u=m.ha(o.i);if(u<AVISO[o.k]||u>2)continue;const y=queda(o,u);if(y==null)continue;const r=o.k==='monte'?19:9;if(encosta(j,o.x-r,y-6,o.x+r,y+(o.k==='monte'?16:32)))return{i:o.i,k:o.k,d:j.x<o.x?-1:1}}
    else if(o.k==='luva'){const u=m.ha(o.i);if(u<AVISO.luva||u>AVISO.luva+.42)continue;const e=luva(u)*LUVA,d=lado(o.i);if(encosta(j,d>0?o.x:o.x-e-12,o.y-40,d>0?o.x+e+12:o.x,o.y-12))return{i:o.i,k:o.k,d}}
    else if(o.k==='cuco'){const u=m.ha(o.i);if(u<AVISO.cuco||u>AVISO.cuco+1)continue;const e=cuco(u)*CUCO,d=lado(o.i),x=o.x+d*5.6*L;if(encosta(j,d>0?x-e-16:x,o.y-15,d>0?x:x+e+16,o.y+9))return{i:o.i,k:o.k,d:-d}}
    else if(o.k==='prensa'){if(Math.abs(j.x-o.x)>3*L||Math.abs(j.y-o.y)>4*L)continue;const q=prensa(o,m.T);if(!q.bate)continue;const y=o.y-(1-q.h)*o.alt*L;if(encosta(j,o.x-24,y-26,o.x+24,y))return{i:o.i,k:o.k,d:j.x<o.x?-1:1}}
    else if(o.k==='pendulo'){if(Math.abs(j.y-o.y)>8*L)continue;const q=pendulo(o,m.T);if(toca(j,q.x,q.y,q.r-3))return{i:o.i,k:o.k,d:q.v<0?-1:1}}
    else if(o.k==='treno'){if(Math.abs(j.y-o.y)>3*L)continue;const q=treno(o,m.T);if(encosta(j,q.x-58,q.y-15,q.x+58,q.y+16))return{i:o.i,k:o.k,d:q.d}}}
  return null;
}
/* leva um chute, uma enfeitada ou uma armadilha: voa para o lado d e despenca */
function apanha(j,d,tipo){const[vx,vy,q,s]=TOMBO[tipo===true?'obj':tipo||'chute'];j.modo=1;j.tm=0;j.vx=d*vx;j.vy=vy;j.y0=j.y;j.qd=q*L;j.qs=s*L;j.chao=-1;j.ch=-1;j.d=-d;j.gira=0}
/* vira boneco de neve: fica preso, mas apertar o pulo várias vezes solta antes */
function congela(j){j.modo=3;j.tm=0;j.vx=0;j.ch=-1;if(j.vy<0)j.vy=0}

/* um passo da física. c = comandos {e,d,p: pulo apertado, pp: acabou de apertar pulo, k: acabou de apertar chute}
   m = {T: segundos no relógio da corrida, ha(i): há quanto tempo a coisa i disparou, teto: altura máxima no aquecimento, fala(nome): avisa os efeitos} */
function passo(j,c,dt,m){
  const f=m.fala||(()=>{}), livre=j.modo===0&&!m.preso, eixo=livre?(c.d?1:0)-(c.e?1:0):0, noChao=j.chao>=0, solo=noChao?P[j.chao]:null, ar=j.modo===0?sopro(m.T,j.y):0;
  j.pouso+=dt;j.rec=Math.max(0,j.rec-dt);if(j.modo===0)j.prot=Math.max(0,j.prot-dt);j.tm+=dt;
  if(j.modo===2&&j.tm>F.tonto){j.modo=0;j.prot=F.protege}
  if(j.modo===3){if(c.pp){j.tm+=.2;f('sacode')}if(j.tm>F.gelado){j.modo=0;j.prot=.8;j.bu=0;c={...c,pp:0};f('solta')}}
  /* chute: dá um passo à frente no chão e vira voadora no ar */
  if(j.ch>=0){j.ch+=dt;if(j.ch>F.chuteFim)j.ch=-1}
  /* o chute apertado um instante antes da hora também fica guardado */
  j.bk=c.k&&!m.preso?F.adianta:Math.max(0,j.bk-dt);
  if(livre&&j.bk>0&&j.rec<=0){j.bk=0;j.ch=0;j.rec=F.chuteVolta;if(eixo)j.d=eixo;f('chute');if(noChao)j.vx=j.d*Math.max(120,Math.abs(j.vx));else{j.vx=j.d*Math.max(225,Math.abs(j.vx));j.vy=Math.min(j.vy,70)}}
  /* andar; o vento empurra pouco no chão e muito no ar */
  if(livre){
    if(eixo&&j.ch<0)j.d=eixo;const esc=solo&&(solo.t==='gelo'||solo.t==='piso2')?F.gelo:1, alvo=eixo*F.corre+ar*(noChao?.35:1);
    if(noChao){const vira=eixo&&Math.sign(j.vx)!==eixo?1.5:1,k=(eixo?F.acel*vira:F.freia*(j.ch>=0?.4:1))*(esc<1?(eixo?.42:esc):1);j.vx+=lim(alvo-j.vx,-k*dt,k*dt)}
    else{const rapido=Math.abs(j.vx)>F.corre&&Math.sign(j.vx)===eixo,k=(eixo?F.ar:F.ar*.75)*(j.ch>=0?.25:rapido?.3:1);j.vx+=lim(alvo-j.vx,-k*dt,k*dt)}
  }else if(j.modo>=2||m.preso)j.vx*=Math.pow(.0008,dt);
  /* pular: vale até um instante depois de sair da beirada e um instante antes de tocar o chão */
  j.co=noChao?F.coiote:Math.max(0,j.co-dt);j.bu=c.pp&&!m.preso?F.adianta:Math.max(0,j.bu-dt);
  /* o pulo é sempre inteiro: um toque rápido no celular vale o mesmo que segurar */
  if(livre&&j.bu>0&&j.co>0){j.vy=-F.pulo;j.bu=j.co=0;if(solo&&solo.v)j.vx+=solo.v*.6;j.chao=-1;f('pulo')}
  /* anda junto com a plataforma; a esteira arrasta; a rachada some debaixo do pé */
  if(j.chao>=0){const q=P[j.chao];if(q.mv){const[ax,ay]=onde(q,m.T-dt),[bx,by]=onde(q,m.T);j.x+=bx-ax;j.y=by}if(q.v)j.x+=q.v*dt;if(quebrou(q,m)){j.chao=-1;f('afunda')}}
  const y0=j.y;
  if(j.chao<0){const topo=Math.abs(j.vy)<55&&j.modo===0&&c.p?.62:1;j.vy=Math.min(F.cai,j.vy+(j.vy<0?F.sobe:F.desce)*topo*dt)}else j.vy=0;
  j.x+=j.vx*dt;j.y+=j.vy*dt;j.anda+=Math.abs(j.vx)*dt;
  /* paredes dos lados: quem está voando quica */
  const a=F.larg/2,b=LARG-F.larg/2;if(j.x<a||j.x>b){j.x=lim(j.x,a,b);if(j.modo===1&&Math.abs(j.vx)>60){j.vx*=-.62;f('quica')}else j.vx=0}
  /* parede de gelo inteira */
  for(const o of O)if(o.k==='gelo'&&!ativo(m,o.i)){const x0=o.x-a,x1=o.x+o.w+a,yt=o.y-o.h;if(j.x>x0&&j.x<x1&&j.y>yt+4&&j.y-F.alt<o.y){const es=j.x-x0<x1-j.x;j.x=es?x0:x1;if(j.modo===1)j.vx*=-.6;else if(es?j.vx>0:j.vx<0)j.vx=0}}
  if(m.teto!=null&&j.y-F.alt<m.teto&&j.vy<0){j.vy=0;j.y=m.teto+F.alt}
  /* chão */
  if(j.chao>=0){const[px]=onde(P[j.chao],m.T);if(j.x<px-7||j.x>px+P[j.chao].w+7)j.chao=-1}
  if(j.chao<0&&j.vy>=0){
    const caindo=j.modo===1&&j.y<j.y0+j.qd;
    /* molas */
    for(const s of MOLAS)if((s.o==null||ativo(m,s.o))&&Math.abs(j.x-s.x)<s.w/2+7&&y0<=s.y-s.h+7&&j.y>=s.y-s.h&&j.modo!==1){j.y=s.y-s.h;j.vy=-F.mola;j.co=0;f('mola');return}
    let melhor=null;for(const q of P){if(q.y<y0-40||q.y>j.y+60)continue;if(caindo&&(!q.seg||q.i&&q.y-j.y0<j.qs)||quebrou(q,m))continue;const[qx,qy]=onde(q,m.T),ant=q.mv?onde(q,m.T-dt)[1]:qy;if(y0<=ant+1.5&&j.y>=qy&&j.x>qx-7&&j.x<qx+q.w+7&&(!melhor||qy<melhor[1]))melhor=[q,qy]}
    if(melhor){const v=j.vy;j.y=melhor[1];j.vy=0;j.chao=melhor[0].i;if(j.modo===1){j.modo=2;j.tm=0;j.vx*=.35;f('tomba')}else{if(v>150)j.pouso=0;f('pouso',v)}}
  }else if(j.chao>=0){for(const s of MOLAS)if((s.o==null||ativo(m,s.o))&&j.modo===0&&Math.abs(j.x-s.x)<s.w/2&&Math.abs(j.y-s.y)<3){j.y=s.y-s.h;j.vy=-F.mola;j.chao=-1;j.co=0;f('mola');return}}
  if(j.modo===1)j.gira+=dt;
}
/* desenho que combina com o momento: número do quadro na folha de sprites (19 = boneco de neve) */
const Q={parado:0,corre:1,agacha:7,sobe:8,cai:9,pousa:10,chuta:11,apanha:15,gira:16,tonto:17,vence:18,neve:19};
function pose(j){
  if(j.modo===1)return j.gira<.16?Q.apanha:Q.gira;if(j.modo===2)return Q.tonto;if(j.modo===3)return Q.neve;
  if(j.ch>=0)return Q.chuta+(j.ch<.06?0:j.ch<.1?1:j.ch<.25?2:3);
  if(j.chao<0)return j.vy<30?Q.sobe:Q.cai;
  if(Math.abs(j.vx)>22)return Q.corre+Math.floor(j.anda/19)%6;
  return j.pouso<.09?Q.pousa:Q.parado;
}
/* protegido: não pode levar outro chute agora */
const salvo=j=>j.prot>0||j.modo===1||j.modo===2;
return{L,COL,TOPO,LARG,ALT,Y,A,ZONAS,P,O,MOLAS,MOEDA,OURO,DURA,AVISO,CHUTAVEL,VENTO,LUVA,CUCO,TOMBO,F,Q,novo,passo,pose,salvo,onde,voo,toca,encosta,pe,chutando,apanha,congela,lim,ativo,quebrou,gatilho,perigo,queda,luva,cuco,prensa,pendulo,treno,vento,sopro};
});
