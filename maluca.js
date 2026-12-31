/* Rodada Maluca: o aviso. A roleta começa igual a todas as outras e trava; o Pipoco dá três chutes e a tela se quebra.
   Atrás dela está o redemoinho, com o nome da rodada e quem está valendo 3X.
   Tudo segue o relógio da fase (M, em segundos), então quem reconecta entra no ponto certo e o som bate com a imagem. */
window.malucada=(()=>{
const T0=10.92,B=.48,VAO=2*B; /* T0 = batida em que cai o "!" ; B = um tempo da música ; VAO = espera entre uma carta e outra. Mudou aqui, mude em musica/maluca.py e em motor.js (tempo total) */
const M={TRAVA:2.5,ESPIA:3.3,FALA:3.65,SOME:5.15,CHUTES:[5.8,6.8],FOTO:7.3,QUEBRA:8.2,RODADA:T0-4*B,LETRAS:T0-3*B,BATE:T0,SOBE:T0+4*B,CARTAS:T0+5*B,CARIMBO:T0+9*B,FRASE:T0+13*B};
const V=Math.PI*2, lim=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,u)=>a+(b-a)*u, X=s=>pecas.X(s), dado=s=>()=>(s=s*16807%2147483647)/2147483647;
const CORES=['#ffcf4d','#ffffff','#43d9ff','#ffcf4d','#ffffff','#5dea9a','#ffcf4d'];
/* contorno grosso de canetinha, em volta das letras e da sombra delas */
const aro=(e,c,dy=0,n=18)=>Array.from({length:n},(_,i)=>`${(Math.cos(i*V/n)*e).toFixed(4)}em ${(Math.sin(i*V/n)*e+dy).toFixed(4)}em 0 ${c}`).join();
const BORDA=[aro(.036,'#070713'),...[.03,.06,.09].map(y=>`0 ${y}em 0 #ff2e88`),aro(.036,'#070713',.045),aro(.036,'#070713',.10)].join();
const ESTRELA=`<svg viewBox="-100 -100 200 200" aria-hidden="true">${[[98,'#070713'],[88,'#ffffff'],[76,'#d30f34']].map(([r,c])=>`<path fill="${c}" d="M${Array.from({length:28},(_,i)=>{const a=i*V/28,q=i%2?r*.80:r;return (Math.cos(a)*q).toFixed(1)+' '+(Math.sin(a)*q).toFixed(1)}).join('L')}Z"/>`).join('')}</svg>`;
let caixa=null,g,W,H,E,t0=0,vivo=0,teia=null,cacos=null,roda=null,botao=[],feito={},aoQuebrar=null;
const $=i=>document.getElementById(i), agora=()=>(performance.now()-t0)/1000;

/* animação presa ao relógio da fase */
function move(el,de,dur,quadros,o={}){if(!el)return;const a=el.animate(quadros,{duration:dur*1000,delay:de*1000,fill:'both',easing:'linear',...o});a.currentTime=agora()*1000;return a}
const treme=(el,de,f=1)=>move(el,de,.44,[[0,0],[15,-9],[-13,8],[9,-5],[-5,3],[0,0]].map(([x,y])=>({transform:`translate(${x*f}px,${y*f}px)`})),{fill:'none',composite:'add'});

function abre(e,id,quebrou){
  fecha(true);
  t0=performance.now()-(e.total-e.falta+performance.now()-e.chegou);
  const J=e.maluca.ids.map(i=>e.jogadores.find(j=>j.id===i)).filter(Boolean).sort((a,b)=>a.lugar-b.lugar||a.nome.localeCompare(b.nome)), n=J.length, eu=J.some(j=>j.id===id), todos=n>1&&n===e.jogadores.filter(j=>j.noJogo).length;
  caixa=document.createElement('section');caixa.id='maluca';caixa.setAttribute('role','alert');if(n>4)caixa.className='cheia';caixa.style.setProperty('--n',Math.max(2,n));
  caixa.innerHTML=`<h1 class="m-tit" aria-label="Rodada Maluca!"><span class="r" aria-hidden="true">RODADA</span><span class="m" aria-hidden="true">${[...'MALUCA!'].map((l,i)=>`<b><i style="color:${CORES[i]};animation-delay:${-i*.17}s">${l}</i></b>`).join('')}</span></h1>
<div class="m-quem"><p class="m-pre">${todos?'Todo mundo empatado':n>1?`Os ${n} últimos do placar`:'O último do placar'}</p><ul>${J.map(j=>`<li class="${j.id===id?'eu':''}" style="--c:${e.temas[j.tema].cor}"><span>${j.lugar}º</span><b>${j.id===id?'Você':X(j.nome)}</b><em>${ESTRELA}<i>3X</i></em></li>`).join('')}</ul><p class="m-frase">${eu?'Acertou, ganhou 3X!':n>1?'Se acertarem, ganham 3X!':'Se acertar, ganha 3X!'}</p></div>
<canvas aria-hidden="true"></canvas><img class="m-espia" src="personagem/tenso.webp" alt=""><img class="m-chuta" src="personagem/chuta.webp" alt=""><p class="m-fala">Ué… travou?</p><img class="m-festa" src="personagem/festa.webp" alt="">`;
  document.body.append(caixa);caixa.querySelector('.m-tit').style.textShadow=BORDA;
  const q=s=>caixa.querySelector(s), tit=q('.m-tit'), pre=q('.m-pre'), li=[...caixa.querySelectorAll('li')], festa=q('.m-festa');
  if(jogo.parado){caixa.classList.add('parada');document.body.classList.add('quebrou');return}
  const c=q('canvas');g=c.getContext('2d');W=innerWidth;H=innerHeight;E=Math.min(devicePixelRatio||1,1.25);c.width=Math.round(W*E);c.height=Math.round(H*E);
  teia=cacos=roda=null;feito={};aoQuebrar=quebrou;

  /* título: RODADA entra de lado, cada letra de MALUCA! cai numa batida */
  move(q('.r'),M.RODADA-.28,.40,[{transform:'translateX(-130vw) skewX(-34deg)'},{transform:'translateX(3vw) skewX(12deg)',offset:.7},{transform:'none'}],{easing:'cubic-bezier(.2,.8,.3,1)'});
  [...caixa.querySelectorAll('.m-tit b')].forEach((b,i)=>{const fim=i===6;move(b,fim?T0-.19:M.LETRAS+i*B/2-.18,fim?.45:.36,[{opacity:0,transform:`${fim?'translateY(-90vh)':`translateY(-12vh)`} scale(${fim?1.6:3.1}) rotate(${(i%2?1:-1)*(24+i*5)}deg)`},{opacity:1,transform:'scale(.86) rotate(0)',offset:fim?.42:.5},{opacity:1,transform:`scale(1.12) rotate(${(i%2?-1:1)*6}deg)`,offset:.75},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.3,0,.4,1)'})});
  move(tit,M.SOBE,.7,[{transform:'translateY(-50%)'},{transform:'translateY(calc(-50% + 2vh)) scale(1.05)',offset:.25},{transform:'translateY(calc(-50% - var(--alto))) scale(var(--menor))'}],{easing:'cubic-bezier(.6,0,.2,1.15)'});
  /* cartas de quem está valendo 3X, e o carimbo em cada uma */
  move(pre,M.SOBE+.4,.45,[{opacity:0,transform:'translateY(50px) scale(.7)'},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.2,1.5,.4,1)'});
  const vao=n>1?VAO/(n-1):0;
  li.forEach((l,i)=>{const s=i%2?1:-1;
    move(l,M.CARTAS+i*vao-.35,.70,[{transform:`translateX(${s*115}vw) rotate(${s*16}deg)`},{transform:`translateX(${-s*2.4}vw) rotate(${-s*2.5}deg)`,offset:.5},{transform:`translateX(${s*.7}vw) rotate(${s*1}deg)`,offset:.75},{transform:'none'}],{easing:'cubic-bezier(.3,0,.3,1)'});
    const k=M.CARIMBO+i*vao;move(l.querySelector('em'),k-.185,.42,[{opacity:0,transform:'scale(4.4) rotate(-70deg)'},{opacity:1,transform:'scale(.82) rotate(-6deg)',offset:.44},{opacity:1,transform:'scale(1.12) rotate(-15deg)',offset:.72},{opacity:1,transform:'scale(1) rotate(-11deg)'}],{easing:'cubic-bezier(.5,0,.4,1)'});
    treme(caixa.querySelector('.m-quem'),k,.8)});
  move(q('.m-frase'),M.FRASE,.5,[{opacity:0,transform:'scale(.2,1.4) rotate(5deg)'},{opacity:1,transform:'scale(1.08,.94) rotate(-2.5deg)',offset:.6},{opacity:1,transform:'rotate(-1.5deg)'}],{easing:'cubic-bezier(.2,.9,.3,1)'});
  /* o Pipoco comemora no canto */
  move(festa,M.SOBE+.2,.9,[{transform:'translateY(115%) rotate(-30deg)'},{transform:'translateY(-9%) rotate(7deg)',offset:.6},{transform:'translateY(3%) rotate(-3deg)',offset:.82},{transform:'none'}],{easing:'cubic-bezier(.2,.8,.3,1)'});
  move(festa,M.SOBE+1.1,B*2,[{transform:'none'},{transform:'translateY(-5%) rotate(5deg)'},{transform:'none'},{transform:'translateY(-5%) rotate(-5deg)'},{transform:'none'}],{iterations:12,fill:'none',composite:'add'});
  for(const t of[M.RODADA,T0])treme(tit,t,t===T0?1.5:.8);
  vivo=requestAnimationFrame(laco);
}

/* a roda para de repente: mede onde ela está e prepara os chutes em volta */
function trava(){
  const svg=document.querySelector('.tela .gira svg'), sala=svg?.closest('.tela');roda=svg?.querySelector('.roda');if(!roda){teia=tece(W/2,H*.45);return}
  const giro=roda.getAnimations()[0];if(giro){giro.currentTime=M.TRAVA*1000;giro.pause()}
  const m=new DOMMatrix(getComputedStyle(roda).transform), a=Math.atan2(m.b,m.a)*180/Math.PI;giro?.cancel();roda.style.transform=`rotate(${a}deg)`;
  svg.getAnimations().forEach(x=>x.finish());
  svg.parentNode.querySelectorAll('h2,p:not(.selo)').forEach(x=>x.style.visibility='hidden'); /* o tema de mentira nunca aparece */
  const r=svg.getBoundingClientRect();roda={a,x:r.left+r.width*.5,y:r.top+r.height*.5375,r:r.width*.4125,svg,sala,ids:null};
  const roda_=svg.querySelector('.roda'), seta=svg.querySelector('.seta'), cel=W<=600;
  move(roda_,M.TRAVA,.9,[a,a+7,a-5,a+3,a-1.5,a].map(x=>({transform:`rotate(${x}deg)`})),{fill:'none'});
  move(seta,M.TRAVA,1.1,[0,-34,22,-14,8,-3,0].map(x=>({transform:`rotate(${x}deg)`})),{fill:'none'});
  for(const[i,t]of M.CHUTES.entries()){const f=i?1.35:1;treme(sala,t,f);move(svg,t,.42,[{transform:'none'},{transform:`translate(${14*f}px,${-9*f}px) rotate(${4.5*f}deg)`},{transform:`translate(${-6*f}px,3px) rotate(${-2*f}deg)`},{transform:'none'}],{fill:'none'})}
  /* espiadinha */
  const s=Math.min(H*.56,W*.66), esp=caixa.querySelector('.m-espia'), fala=caixa.querySelector('.m-fala'), chu=caixa.querySelector('.m-chuta');
  for(const i of[esp,chu])i.style.width=i.style.height=s+'px';
  const ex=cel?-s*.10:Math.max(-s*.12,Math.min(W*.05,roda.x-roda.r-s*.92)), ey=H-s*(cel?.80:.86);esp.style.left=ex+'px';esp.style.top=ey+'px';
  fala.style.left=ex+s*(cel?.80:.84)+'px';fala.style.top=ey+s*(cel?.30:.34)+'px';
  move(esp,M.ESPIA,M.SOME+.35-M.ESPIA,[{transform:'translateY(105%) rotate(-8deg)',offset:0,easing:'cubic-bezier(.2,1.4,.4,1)'},{transform:'none',offset:.24},{transform:'translateX(3px) rotate(.8deg)',offset:.5},{transform:'none',offset:.84,easing:'cubic-bezier(.6,0,1,.6)'},{transform:'translateY(110%) rotate(6deg)',offset:1}]);
  move(fala,M.FALA,M.SOME-M.FALA,[{opacity:0,transform:'scale(.2) rotate(-12deg)',offset:0},{opacity:1,transform:'scale(1.12) rotate(-5deg)',offset:.14},{opacity:1,transform:'rotate(-3deg)',offset:.24},{opacity:1,transform:'rotate(-3deg)',offset:.9},{opacity:0,transform:'scale(.5) rotate(-3deg)',offset:1}]);
  /* três chutes: pá, pá… corre de longe e PÁ. O pé encosta na roda em (px,py) */
  const px=Math.min(roda.x+roda.r*.2,Math.max(roda.x-roda.r*.6,s*.8+6)), py=roda.y+roda.r*(cel?.62:.12);roda.px=px;roda.py=py;chu.style.left=px-s*.80+'px';chu.style.top=py-s*.40+'px';
  const ini=M.CHUTES[0]-.45,fim=M.QUEBRA+.95,f=t=>(t-ini)/(fim-ini), [c1,c2]=M.CHUTES;
  move(chu,ini,fim-ini,[{transform:`translate(${-(px+s*.6)}px,4%) rotate(-12deg)`,offset:0,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'translate(0,0) rotate(4deg)',offset:f(c1)},{transform:'translate(-13%,1%) rotate(-10deg)',offset:f(c1+.22)},{transform:'translate(-24%,2%) rotate(-18deg)',offset:f(c2-.28),easing:'cubic-bezier(.6,0,1,.6)'},{transform:'translate(3%,-1%) rotate(7deg)',offset:f(c2)},{transform:'translate(-16%,1%) rotate(-10deg)',offset:f(c2+.26)},
    {transform:'translate(-62%,3%) rotate(-24deg) scale(.95)',offset:f(M.QUEBRA-.62)},{transform:'translate(-66%,3%) rotate(-27deg) scale(.94)',offset:f(M.QUEBRA-.26),easing:'cubic-bezier(.7,0,1,.5)'},{transform:'translate(9%,-3%) rotate(14deg) scale(1.1)',offset:f(M.QUEBRA),easing:'cubic-bezier(.1,.6,.5,1)'},{transform:`translate(${-(px+s*.6)}px,-95%) rotate(-620deg) scale(.55)`,offset:1}]);
  /* o botão da música fica pendurado, cai junto com a tela e volta do teto quando o título sobe */
  window.som.painel(false);const som=$('som');som.style.transformOrigin='4% 10%';
  botao=[move(som,M.CHUTES[1],M.QUEBRA-M.CHUTES[1],[0,26,13,22,16].map(x=>({transform:`rotate(${x}deg)`}))),move(som,M.QUEBRA,1,[{transform:'rotate(16deg)'},{transform:`translate(-60px,${H*1.1}px) rotate(170deg)`}],{easing:'cubic-bezier(.5,0,1,.8)'}),
    move(som,M.SOBE+.4,.6,[{transform:'translateY(-90px) rotate(-8deg)'},{transform:'translateY(9px) rotate(5deg)',offset:.55},{transform:'translateY(-3px) rotate(-2deg)',offset:.8},{transform:'none'}],{fill:'forwards',easing:'cubic-bezier(.4,0,.5,1)'})];
  teia=tece(px,py);
}

/* teia de rachaduras em volta do pé: anéis tortos ligados em triângulos. Cada triângulo vira um caco */
function tece(cx,cy){
  const d=dado(4177), n=W<=600?10:12, R=Math.max(...[[0,0],[W,0],[0,H],[W,H]].map(([a,b])=>Math.hypot(a-cx,b-cy)))*1.14, anel=[], tri=[], lin=[], k=Math.min(W,H);
  [.05,.135,.28,.52,1].forEach((q,i)=>{const l=[];for(let j=0;j<n;j++){const a=(j+(i%2)*.5+(d()-.5)*.56)/n*V+.2, r=R*q*(i===4?1:1+(d()-.5)*.38);l.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}anel.push(l)});
  const C=[cx,cy], L=(a,b,v)=>lin.push({a,b,v,s:d(),q:Math.min(Math.hypot(a[0]-cx,a[1]-cy),Math.hypot(b[0]-cx,b[1]-cy))/R});
  for(let j=0;j<n;j++){const a=anel[0][j],b=anel[0][(j+1)%n];tri.push([C,a,b]);L(C,a,1);L(a,b,1)}
  for(let i=0;i<4;i++)for(let j=0;j<n;j++){
    const a=anel[i][j],b=anel[i][(j+1)%n],o=i%2?1:0,c=anel[i+1][(j+o)%n],e=i%2?anel[i+1][j]:anel[i+1][(j+1)%n];
    tri.push([a,b,c],i%2?[a,e,c]:[b,c,e]);const v=i<1?1:i<3?2:3;L(a,c,v);if(i%2)L(a,e,v);else L(b,c,v);L(c,anel[i+1][(j+o+1)%n],v)}
  return{cx,cy,R,k,tri,lin,impacto:Array.from({length:34},()=>[d()*V,.35+d(),d(),d()])};
}
/* a foto da tela (fundo + roleta) recortada em cacos, cada um já com a borda de vidro */
function corta(){
  const f=document.createElement('canvas');f.width=Math.round(W*E);f.height=Math.round(H*E);const x=f.getContext('2d');x.scale(E,E);x.drawImage(jogo.foto(),0,0,W,H);x.fillStyle='rgba(0,0,6,.52)';x.fillRect(0,0,W,H);
  if(roda)pintaRoda(x,roda);
  const d=dado(991), {cx,cy,k}=teia;
  cacos=teia.tri.map(p=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.floor(Math.max(-3,Math.min(...xs)-3)),y0=Math.floor(Math.max(-3,Math.min(...ys)-3)),w=Math.ceil(Math.min(W+3,Math.max(...xs)+3))-x0,h=Math.ceil(Math.min(H+3,Math.max(...ys)+3))-y0;if(w<4||h<4)return;
    const c=document.createElement('canvas');c.width=Math.ceil(w*E);c.height=Math.ceil(h*E);const y=c.getContext('2d');y.scale(E,E);y.translate(-x0,-y0);y.lineJoin='round';const cam=()=>{y.beginPath();p.forEach((q,i)=>i?y.lineTo(q[0],q[1]):y.moveTo(q[0],q[1]));y.closePath()};
    y.save();cam();y.clip();y.drawImage(f,0,0,W,H);const b=d();y.fillStyle=b<.4?`rgba(255,255,255,${.05+b*.22})`:'rgba(0,0,10,.10)';y.fillRect(x0,y0,w,h);y.restore();cam();y.strokeStyle='#070713';y.lineWidth=4;y.stroke();y.strokeStyle='rgba(255,255,255,.92)';y.lineWidth=1.7;y.stroke();
    const mx=(p[0][0]+p[1][0]+p[2][0])/3,my=(p[0][1]+p[1][1]+p[2][1])/3,D=Math.hypot(mx-cx,my-cy)||1,z=d();
    return{c,x:x0-mx,y:y0-my,w,h,mx,my,ux:(mx-cx)/D,uy:(my-cy)/D,v:k*(.75+d()*1.35),z,r:(d()-.5)*9,f:2+d()*7}}).filter(Boolean).sort((a,b)=>a.z-b.z);
}
/* a mesma roleta da tela, desenhada no quadro da foto */
function pintaRoda(x,o){
  const T=JOGO_TEMAS, ids=Object.keys(T), k=V/ids.length, r=o.r, e=r/165, claro={'#030b30':1,'#0b45e0':1,'#d30f34':1,'#9b5cf0':1};
  const disco=(q,c)=>{x.beginPath();x.arc(o.x,o.y,q,0,V);x.fillStyle=c;x.fill()};disco(180*e,'#fff');x.lineJoin='round';x.strokeStyle='#000';x.lineWidth=7*e;
  ids.forEach((t,j)=>{const a=j*k-V/4+o.a*Math.PI/180;x.beginPath();x.moveTo(o.x,o.y);x.arc(o.x,o.y,r,a,a+k);x.closePath();x.fillStyle=T[t].cor;x.fill();x.stroke();
    const w=T[t].nome.split(/ (?=e |Gerais)/), q=(w.length>1?14:w[0].length>8?17:21)*e;x.save();x.translate(o.x,o.y);x.rotate(a+k/2+V/4);x.translate(0,-91*e);x.rotate(-V/4);x.font=`italic 900 ${q}px Archivo,sans-serif`;x.textAlign='center';x.fillStyle=claro[T[t].cor]?'#fff':'#030b30';w.forEach((l,n)=>x.fillText(l,0,(w.length>1?-3+n*16:8)*e));x.restore()});
  disco(25*e,'#ffcf4d');x.stroke();const s=()=>{x.beginPath();x.moveTo(o.x-28*e,o.y-209*e);x.lineTo(o.x+28*e,o.y-209*e);x.lineTo(o.x,o.y-149*e);x.closePath()};s();x.strokeStyle='#fff';x.lineWidth=15*e;x.stroke();x.fillStyle='#d30f34';x.fill();x.strokeStyle='#000';x.lineWidth=7*e;x.stroke();
}
let JOGO_TEMAS={};

/* ---------- desenho por cima da tela, quadro a quadro ---------- */
const reta=(a,b,c,d,cor,l)=>{g.strokeStyle=cor;g.lineWidth=l;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
function pancada(x,y,r,u,txt){ /* estouro de gibi */
  if(u<0||u>1)return;const s=u<.18?mix(.3,1.12,u/.18):u<.3?mix(1.12,1,(u-.18)/.12):1, al=u>.72?1-(u-.72)/.28:1;g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(-.16);g.scale(s,s);
  for(const[q,c]of[[1,'#070713'],[.89,'#fff'],[.72,'#ffcf4d']]){g.beginPath();for(let i=0;i<26;i++){const a=i*V/26,l=r*q*(i%2?.60:(i%4?1:.84));g.lineTo(Math.cos(a)*l*1.15,Math.sin(a)*l)}g.closePath();g.fillStyle=c;g.fill()}
  g.font=`italic 900 ${r*.60}px Archivo,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='#070713';g.lineWidth=r*.13;g.strokeText(txt,0,r*.03);g.fillStyle='#d30f34';g.fillText(txt,0,r*.03);g.restore()}
function rachado(t){
  const[s1,s2]=M.CHUTES, k=teia.k;g.lineCap=g.lineJoin='round';
  const L=[];for(const l of teia.lin){if(l.v>2)continue;if(l.v===2&&l.s<.18)continue;const de=(l.v===1?s1:s2)+l.q*.32, u=lim((t-de)/.09,0,1);if(u>0)L.push([l.a[0],l.a[1],mix(l.a[0],l.b[0],u),mix(l.a[1],l.b[1],u)])}
  /* a luz do outro lado vaza pelas rachaduras até a tela ceder */
  const v=lim((t-s2)/(M.QUEBRA-s2),0,1);if(v>0){g.globalAlpha=(.25+.55*v)*(.8+.2*Math.sin(t*47));for(const l of L)reta(...l,'#ff4f9e',k*(.008+.022*v*v))}g.globalAlpha=1;
  for(const l of L)reta(l[0]+1.5,l[1]+2.5,l[2]+1.5,l[3]+2.5,'rgba(4,4,18,.85)',k*.0085);for(const l of L)reta(...l,'#ffffff',k*.0042);
}
function desenha(t){
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W*E,H*E);if(t<M.TRAVA||!teia&&t<M.QUEBRA)return;g.setTransform(E,0,0,E,0,0);const k=Math.min(W,H);
  if(t<M.QUEBRA){
    /* falta de luz: pisca e fica escuro em volta da roleta */
    const d=t-M.TRAVA, a=d<.05?.15:d<.10?.82:d<.17?.2:d<.25?.85:.66+.03*Math.sin(t*37);
    if(roda){const q=g.createRadialGradient(roda.x,roda.y,roda.r*.9,roda.x,roda.y,roda.r*2.3);q.addColorStop(0,`rgba(2,3,20,${a*.30})`);q.addColorStop(1,`rgba(2,3,20,${a})`);g.fillStyle=q}else g.fillStyle=`rgba(2,3,20,${a*.7})`;g.fillRect(-20,-20,W+40,H+40);
    /* faíscas e fumaça saem da seta */
    if(roda){const x0=roda.x,y0=roda.y-roda.r*.98;
      if(d<.85)for(const[an,v,p,q]of teia.impacto){const u=d/(.35+p*.45);if(u>1)continue;const vx=Math.cos(an)*v*k*.9,vy=-Math.abs(Math.sin(an))*v*k*1.0,s=d,x=x0+vx*s,y=y0+vy*s+k*1.9*s*s,b=.035;g.lineCap='round';reta(x,y,x-vx*b,y-(vy+k*3.8*s)*b,'#070713',k*.016*(1-u*.6));reta(x,y,x-vx*b,y-(vy+k*3.8*s)*b,q<.5?'#ffcf4d':'#ffffff',k*.0085*(1-u*.6))}
      for(let i=0;i<4;i++){const u=(d-.05-i*.16)/1.8;if(u>0&&u<1){g.globalAlpha=(1-u)*.5;g.fillStyle='#cfd8ff';g.beginPath();g.arc(x0+Math.sin(i*2+u*4)*k*.03,y0-u*k*.16,k*(.018+.045*u),0,V);g.fill();g.globalAlpha=1}}}
    if(t>=M.CHUTES[0])rachado(t);
    const[c1,c2]=M.CHUTES;pancada(teia.cx+k*.05,teia.cy-k*.10,k*.15,(t-c1)/.72,'PÁ!');pancada(teia.cx-k*.02,teia.cy+k*.10,k*.19,(t-c2)/.80,'PÁ!');
    return}
  const d=t-M.QUEBRA;
  if(cacos&&d<1.75){
    /* um respiro parado no ar e o vidro voa na direção de quem olha */
    const u=Math.max(0,d-.14)/1.7, pre=1+Math.min(d,.14)*.3; /* 1.7 = câmera lenta */
    for(const c of cacos){const perto=c.z>.70, s=pre*(1+u*u*(perto?17:1+c.z*1.6)), al=perto?lim((4.6-s)/2,0,1):lim((1.75-d)/.4,0,1);if(!al)continue;const x=c.mx+c.ux*c.v*(u*1.35+(d>0?.012:0)), y=c.my+c.uy*c.v*u*1.35+k*1.15*u*u, f=Math.cos(c.f*u);
      if(x<-W*.7||x>W*1.7||y>H*1.6)continue;g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(c.r*u);g.scale(s*Math.sign(f||1)*Math.max(.06,Math.abs(f)),s);g.drawImage(c.c,c.x,c.y,c.w,c.h);g.restore()}
    const o=lim(d/.85,0,1);if(o<1){g.lineCap='butt';for(const[c,l]of[['#070713',.075],['#ffffff',.045]]){g.strokeStyle=c;g.globalAlpha=1-o;g.lineWidth=k*l*(1-o);g.beginPath();g.arc(teia.cx,teia.cy,(1-(1-o)**3)*teia.R*.95,0,V);g.stroke()}g.globalAlpha=1}
    if(d<.5){g.fillStyle=`rgba(255,255,255,${(1-d/.5)**1.6})`;g.fillRect(0,0,W,H)}
  }
  /* chuva de papel nas batidas: no "!" e em cada carimbo */
  const z=dado(63);for(const[de,n,x0,y0,dir]of[[T0,46,0,H,1],[T0,46,W,H,-1],[M.CARIMBO,34,W*.5,H*.55,0],[M.CARIMBO+VAO,34,W*.5,H*.62,0]]){const s=t-de;for(let i=0;i<n;i++){const a=z(),b=z(),c=z(),e=z();if(s<0||s>3)continue;
      const an=dir?-V/4+dir*(.12+a*.75):a*V,v=k*(dir?1.5+b*1.6:.7+b*1.2),q=1-Math.exp(-s*2.2),x=x0+Math.cos(an)*v*q*.55,y=y0+Math.sin(an)*v*q*.62+k*.42*s*s*(.5+c),l=k*(.010+c*.012);g.save();g.translate(x,y);g.rotate(e*V+s*(b*10-5));g.scale(1,Math.cos(s*9+e*9));g.fillStyle=CORES[i%7]==='#ffffff'&&i%3?'#d30f34':CORES[i%7];g.fillRect(-l,-l*.6,l*2,l*1.2);g.restore()}}
}
function laco(){
  if(!caixa)return;const t=agora();
  if(t>=2.8&&!feito.cena){feito.cena=1;jogo.prepara('maluca')}
  if(t>=M.TRAVA&&!feito.trava){feito.trava=1;t<M.QUEBRA?trava():0}
  if(t>=M.FOTO&&t<M.QUEBRA&&teia&&!feito.foto){feito.foto=1;corta()}
  if(t>=M.QUEBRA&&!feito.quebra){feito.quebra=1;document.body.classList.add('quebrou');aoQuebrar?.()}
  desenha(t);vivo=requestAnimationFrame(laco);
}
/* sai de cena: a roleta de verdade toma o lugar */
function fecha(ja){
  cancelAnimationFrame(vivo);document.body.classList.remove('quebrou');if(!caixa)return;const c=caixa;caixa=null;
  if(ja||jogo.parado)c.remove();else{c.animate([{transform:'none',opacity:1},{transform:'scale(1.35)',opacity:0}],{duration:380,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'});setTimeout(()=>c.remove(),380)}
  if(botao.length){botao.forEach(a=>a?.cancel());botao=[];$('som').style.transformOrigin=''}
  teia=cacos=roda=null;
}
return{M,ESTRELA,BORDA,CORES,fecha,abre(e,id,quebrou){JOGO_TEMAS=e.temas;abre(e,id,quebrou)},aberta:()=>!!caixa};
})();
