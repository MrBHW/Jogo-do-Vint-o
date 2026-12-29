/* Rodada Maluca dos impostores (nível 27): o grupo vota em uma resposta só, sem limite de tempo, e alguns querem que ele erre.
   explica(): título, a rodada "cooperativa", a luz apaga e aparecem os impostores.
   carta():   cada um vira a própria carta secreta (detetive ou impostor).
   vota():    votação ao vivo, com a foto de cada um na opção escolhida e o mural das desconfianças.
   revela():  a escolha do grupo, a resposta certa e a fila de suspeitos, com o holofote parando em cada impostor.
   O servidor só manda para cada tela o que aquela pessoa pode saber. */
window.impostor=(()=>{
const B=.48,T0=2.92,z=b=>T0+b*B; /* os mesmos tempos estão em musica/impostor.py; a duração total (71 s) fica em motor.js */
const M={RODADA:z(-4),LETRAS:z(-3),BATE:T0,FAIXA:z(2),SAI:z(6),RODA:z(7),C1:z(9),C2:z(24),FALA:z(38),APAGA:z(45),OLHOS:z(47),MAS:z(51),ALARME:z(55),TRES:z(57),R1:z(70),R2:z(88),R3:z(106),FINAL:z(125),FIM:z(141)};
/* revelação: a luz passeia pelas opções, para, suspense, carimbo, explicação e fila de suspeitos */
const V={GIRA:.7,PARA:3.7,SELO:6.1,CERTA:7.4,SOME:13.2,FILA:13.5,PASSEIA:15,PASSO:4.4,ACHA:3.1};
const X=s=>pecas.X(s), junta=a=>pecas.junta(a), lim=(x,a,b)=>Math.min(b,Math.max(a,x)), INK='#070713', V2=Math.PI*2, $=i=>document.getElementById(i), LET='ABCD';
let caixa=null,t0=0,vivo=0,prazos=[],E=null,eu=null,tela='',folha=null;
const agora=()=>(performance.now()-t0)/1000, q=s=>caixa.querySelector(s), qq=s=>[...caixa.querySelectorAll(s)];
function move(el,de,dur,quadros,o={}){if(!el)return;const a=el.animate(quadros,{duration:Math.round(dur*1000),delay:Math.round(de*1000),fill:'both',easing:'linear',...o});if(jogo.parado){if(o.fill==='none'||o.iterations)a.cancel();else a.finish()}else a.currentTime=agora()*1000;return a}
const surge=(el,de,dur=.45,rot=-8)=>move(el,de,dur,[{opacity:0,transform:`scale(.2) rotate(${rot*2}deg)`},{opacity:1,transform:`scale(1.12) rotate(${-rot*.3}deg)`,offset:.6},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.3,0,.3,1)'});
const carimba=(el,t,rot=-7)=>move(el,t-.16,.42,[{opacity:0,transform:`scale(3.6) rotate(${rot*5}deg)`},{opacity:1,transform:`scale(.84) rotate(${rot}deg)`,offset:.42},{opacity:1,transform:`scale(1.1) rotate(${rot*1.5}deg)`,offset:.72},{opacity:1,transform:`rotate(${rot}deg)`}],{easing:'cubic-bezier(.5,0,.4,1)'});
const treme=(el,de,f=1)=>move(el,de,.44,[[0,0],[15,-9],[-13,8],[9,-5],[-5,3],[0,0]].map(([x,y])=>({transform:`translate(${x*f}px,${y*f}px)`})),{fill:'none',composite:'add'});
/* algo que entra em "de" e sai em "ate". Com as animações desligadas no aparelho, só aparece e some */
function vive(el,de,ate,entra,sai){if(!el)return;prazos.push([el,de,ate]);if(jogo.parado)return;move(el,de-.02,.02,[{visibility:'hidden'},{visibility:'visible'}]);if(ate<900)move(el,ate,.02,[{visibility:'hidden'},{visibility:'hidden'}],{fill:'forwards'});
  move(el,de,.55,entra||[{opacity:0,transform:'translateY(70px) scale(.7) rotate(5deg)'},{opacity:1,transform:'translateY(-9px) scale(1.04) rotate(-1.5deg)',offset:.6},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.3,0,.3,1)'});
  if(ate<900)move(el,ate-.3,.3,sai||[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.18)'}],{fill:'forwards',easing:'cubic-bezier(.6,0,1,.6)'})}
const relogio=t=>{if(jogo.parado)for(const[el,de,ate]of prazos)el.style.visibility=t>=de&&t<ate?'visible':'hidden'};
const meio=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]};
const som1=(n,v=1,t=1)=>window.som?.caso?.(n,v,t);

/* ---------- desenhos ---------- */
const FORMA='M-54 -14C-40 -27 -16 -23 0 -12C16 -23 40 -27 54 -14C57 10 42 27 23 27C10 27 5 17 0 13C-5 17 -10 27 -23 27C-42 27 -57 10 -54 -14ZM-38 1a13 9 0 1 0 26 0a13 9 0 1 0 -26 0ZM12 1a13 9 0 1 0 26 0a13 9 0 1 0 -26 0Z';
const MASCARA=`<svg class="i-masc" viewBox="-62 -34 124 68" aria-hidden="true"><path d="${FORMA}" fill="currentColor" fill-rule="evenodd"/></svg>`;
const MASCARONA=`<svg viewBox="-66 -38 132 76" aria-hidden="true"><path d="${FORMA}" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round"/><path d="${FORMA}" fill="${INK}" fill-rule="evenodd"/><path d="M-42 -13C-32 -18 -20 -17 -12 -13M14 -13C22 -17 32 -18 42 -14" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;
const LUPA='<svg class="i-lupa" viewBox="0 0 64 64" aria-hidden="true"><path d="M39 39L56 56" stroke="currentColor" stroke-width="11" stroke-linecap="round"/><circle cx="26" cy="26" r="18" fill="none" stroke="currentColor" stroke-width="8"/></svg>';
const OK='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#17a65a" stroke="#070713" stroke-width="2"/><path d="M6.5 12.5L10.500 16.500L17.500 8" fill="none" stroke="#fff" stroke-width="3.2"/></svg>';
const S=`stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
const cabeca=(x,y,r,c,masc)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c}" ${S}/>${masc?`<path d="${FORMA}" transform="scale(${r/62})" fill="${INK}" fill-rule="evenodd"/><path d="M${-r*.35} ${r*.52}Q0 ${r*.86} ${r*.42} ${r*.42}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`:`<path d="M${-r*.32} ${-r*.22}v${r*.16}M${r*.32} ${-r*.22}v${r*.16}M${-r*.36} ${r*.26}Q0 ${r*.68} ${r*.36} ${r*.26}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`}</g>`;
const letra=(x,y,l,c='#fff',t=INK)=>`<g transform="translate(${x} ${y})"><path d="M-27 -21L31 -23L27 21L-31 23Z" fill="${c}" ${S}/><text y="12" text-anchor="middle" style="font:italic 900 35px Archivo,sans-serif;fill:${t}">${l}</text></g>`;
const CORES=['#ffcf4d','#43d9ff','#ff7a1a','#2fd37a','#ff5d7a','#b58cff','#ffffff','#ff8fd0'];
const ARTE={
  /* todo mundo indo para a mesma resposta */
  uma:`<svg viewBox="0 0 280 170" aria-hidden="true">${letra(62,50,'A')}${letra(218,50,'B')}${letra(62,124,'C')}${letra(218,124,'D')}<g class="a-pulsa">${letra(218,50,'B','#ffcf4d','#d30f34')}</g>${CORES.map((c,i)=>{const a=i*V2/8+.3,x=140+Math.cos(a)*44,y=88+Math.sin(a)*42;return `<g class="a-vai" style="--x:${(218-x+Math.cos(a)*22).toFixed(0)}px;--y:${(50-y+Math.sin(a)*16).toFixed(0)}px;animation-delay:${(i*.05).toFixed(2)}s">${cabeca(x.toFixed(0),y.toFixed(0),14,c)}</g>`}).join('')}</svg>`,
  /* relógio aposentado */
  tempo:`<svg viewBox="0 0 280 170" aria-hidden="true"><g class="a-relogio"><path d="M128 14h24v16h-24ZM184 36l14 -12M96 36l-14 -12" fill="#ffcf4d" ${S}/><circle cx="140" cy="94" r="62" fill="#fff" ${S}/>${Array.from({length:12},(_,i)=>`<path d="M140 42v9" transform="rotate(${i*30} 140 94)" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join('')}<path class="a-ponteiro" d="M140 94V56" stroke="#0b45e0" stroke-width="9" stroke-linecap="round"/><circle cx="140" cy="94" r="7" fill="${INK}"/></g><path class="a-risco" d="M66 156L214 26" stroke="#d30f34" stroke-width="19" stroke-linecap="round"/></svg>`,
  /* o impostor pensa na certa */
  sabe:`<svg viewBox="0 0 280 170" aria-hidden="true">${cabeca(72,112,42,'#ffcf4d',1)}${cabeca(232,128,30,'#ff8fd0',1)}<g class="a-balao"><circle cx="118" cy="66" r="8" fill="#fff" ${S}/><path d="M138 52C130 24 160 8 182 20C202 4 246 12 244 42C262 56 246 84 222 78C204 92 164 90 158 74C144 74 136 64 138 52Z" fill="#fff" ${S}/></g><g class="a-pulsa" style="transform-origin:194px 48px"><path d="M170 48l16 17l33 -36" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/><path d="M170 48l16 17l33 -36" fill="none" stroke="#17a65a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  /* o impostor empurra o grupo para a errada */
  engana:`<svg viewBox="0 0 280 170" aria-hidden="true"><g class="a-placa"><path d="M196 34L262 26L268 88L202 94Z" fill="#fff" ${S}/><path d="M214 44L250 78M250 42L214 80" stroke="#d30f34" stroke-width="13" stroke-linecap="round"/><path d="M234 96V156" ${S} stroke-width="11"/></g><path class="a-seta" d="M104 40H160V22L190 50L160 78V60H104Z" fill="#ffcf4d" ${S}/><g class="a-bando">${cabeca(122,126,22,'#43d9ff')}${cabeca(160,136,20,'#2fd37a')}${cabeca(90,138,18,'#ffffff')}</g>${cabeca(44,72,34,'#ff8fd0',1)}</svg>`};
const VERSO=`<span class="x-verso"><svg viewBox="0 0 200 280" aria-hidden="true"><rect width="200" height="280" rx="16" fill="#1a1550"/><g stroke="#2b2478" stroke-width="13">${Array.from({length:13},(_,i)=>`<path d="M${-120+i*34} 290L${20+i*34} -10"/>`).join('')}</g><rect x="11" y="11" width="178" height="258" rx="10" fill="none" stroke="#ffcf4d" stroke-width="4"/><g transform="translate(100 140)"><circle r="64" fill="#0b45e0" ${S}/><path d="M45 -45A64 64 0 0 1 -45 45Z" fill="#d30f34" ${S}/><g transform="translate(-22 -22) scale(.62)" color="#fff"><path d="M12 12L30 30" stroke="#fff" stroke-width="12" stroke-linecap="round"/><circle cx="-4" cy="-4" r="20" fill="none" stroke="#fff" stroke-width="9"/></g><path d="${FORMA}" transform="translate(25 25) rotate(-10) scale(.52)" fill="#fff" fill-rule="evenodd"/></g><g style="font:italic 900 40px Archivo,sans-serif" fill="#ffcf4d"><text x="24" y="54">?</text><text x="24" y="54" transform="rotate(180 100 140)">?</text></g></svg></span>`;
const COSTAS=`<span class="x-costas"><i>?</i><svg viewBox="-72 -72 144 144" aria-hidden="true"><circle r="64" fill="#0b45e0" ${S}/><path d="M45 -45A64 64 0 0 1 -45 45Z" fill="#d30f34" ${S}/><g transform="translate(-22 -22) scale(.62)"><path d="M12 12L30 30" stroke="#fff" stroke-width="12" stroke-linecap="round"/><circle cx="-4" cy="-4" r="20" fill="none" stroke="#fff" stroke-width="9"/></g><path d="${FORMA}" transform="translate(25 25) rotate(-10) scale(.52)" fill="#fff" fill-rule="evenodd"/></svg><i>?</i></span>`;
const foto=(i,e,cls='')=>{const j=e.jogadores.find(x=>x.id===i);return `<span class="x-foto ${cls}" style="--c:${e.temas[j.tema].cor}"><i>${X(j.nome[0])}</i><img src="fotos/${i}.webp" alt="" onerror="this.remove()"></span>`};
const nomeDe=i=>{const j=E.jogadores.find(x=>x.id===i);return j?j.nome:''}, voce=i=>i===eu?'Você':X(nomeDe(i));
const plural=(n,a,b)=>n===1?a:b;

function monta(nome,e,id){
  if(caixa)fecha(true);E=e;eu=id;tela=nome;prazos=[];
  caixa=document.createElement('section');caixa.id='impostor';caixa.className='x-'+nome+(id==null?' roger':'');document.body.classList.add('caso','caso-'+nome);document.body.append(caixa);return caixa}
function fecha(ja){
  cancelAnimationFrame(vivo);if(!caixa)return;document.body.classList.remove('caso','caso-'+tela);const c=caixa;caixa=null;votoAntes=null;
  if(ja||jogo.parado)c.remove();else{c.style.pointerEvents='none';c.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.15)'}],{duration:300,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'});setTimeout(()=>c.remove(),300)}}

/* ==================== EXPLICAÇÃO ==================== */
function explica(e,id,vira){
  monta('explica',e,id);t0=performance.now()-(e.total-e.falta+performance.now()-e.chegou);caixa.setAttribute('role','alert');
  const n=e.maluca.n, no=e.jogadores.filter(j=>j.noJogo), L=no.filter(j=>j.online).length?no.filter(j=>j.online):no;
  const olho=(x,y,r,i)=>`<svg class="x-olho" data-i="${i}" style="left:${x}%;top:${y}%;--r:${r};animation-delay:${-i*.83}s" viewBox="-60 -34 120 68" aria-hidden="true"><g class="abre"><ellipse cx="-27" cy="0" rx="23" ry="29" fill="#fff"/><ellipse cx="27" cy="0" rx="23" ry="29" fill="#fff"/><g class="iris"><circle cx="-27" cy="3" r="10" fill="${INK}"/><circle cx="27" cy="3" r="10" fill="${INK}"/></g><path class="mau" d="M-60 -40L60 -40L60 -26L4 -2L-4 -2L-60 -26Z" fill="#05030c"/></g></svg>`;
  caixa.innerHTML=`<h1 class="m-tit" aria-label="Rodada Maluca!"><span class="r" aria-hidden="true">RODADA</span><span class="m" aria-hidden="true">${[...'MALUCA!'].map((l,i)=>`<b><i style="color:${malucada.CORES[i]};animation-delay:${-i*.17}s">${l}</i></b>`).join('')}</span></h1><p class="d-faixa">Todos juntos!</p>
<ol class="x-roda" style="--n:${L.length};--m:${Math.ceil(L.length/2)}">${L.map((j,i)=>`<li data-id="${j.id}" style="animation-delay:${-i*.24}s">${rosto(j.id,j.id===id?'Você':j.nome,e.temas[j.tema].cor)}</li>`).join('')}</ol>
<img class="x-pip p1" src="personagem/explica.webp" alt=""><img class="x-pip p2" src="personagem/festa.webp" alt=""><img class="x-pip p3" src="personagem/impostor.webp" alt=""><img class="x-pip p4" src="personagem/disfarce.webp" alt=""><img class="x-pip p5" src="personagem/detetive.webp" alt="">
<div class="x-cartao c1">${ARTE.uma}<p>Esta rodada é cooperativa: o grupo todo escolhe <b>uma resposta só!</b></p></div>
<div class="x-cartao c2">${ARTE.tempo}<p>Conversem à vontade e votem. <b>Não tem limite de tempo!</b></p></div>
<p class="x-fala">Que lindo, todo mundo unido…</p>
<div class="x-breu">${[[13,20,1,0],[84,16,.8,1],[25,79,.75,2],[73,82,1.1,3],[7,53,.65,4],[92,54,.9,5],[43,12,.6,6],[53,88,.7,7]].map(a=>olho(...a)).join('')}</div><h2 class="x-mas">Só que…</h2><div class="x-sirene"></div>
<h2 class="x-tres"><b>${n}</b><span>de vocês ${plural(n,'é','são')}<em>${plural(n,'impostor!','impostores!')}</em></span></h2><div class="x-pula">${MASCARONA}</div>
<div class="x-cartao noite c3">${ARTE.sabe}<p>${n>1?'Os impostores se conhecem e':'O impostor'} <b>já ${n>1?'sabem':'sabe'} a resposta certa.</b></p></div>
<div class="x-cartao noite c4">${ARTE.engana}<p>Só que eles precisam que <b>o grupo escolha a errada.</b> Desconfie de todo mundo!</p></div>
<div class="x-cartao noite c5"><div class="x-lados"><div class="det">${LUPA}<span>O grupo acertou?</span><b>Detetives</b><strong>+3.000</strong></div><div class="imp">${MASCARA}<span>O grupo errou?</span><b>Impostores</b><strong>+3.000</strong></div></div><p>Só um lado ganha. <b>O outro fica sem nada!</b></p></div>
<div class="x-final"><div class="x-leque">${L.map((_,i)=>`<i style="--i:${i-(L.length-1)/2}">${VERSO}</i>`).join('')}</div><h2>Detetive ou impostor?</h2><p>Olhe a sua carta. Não mostre a tela para ninguém!</p></div>`;
  const tit=q('.m-tit'), faixa=q('.d-faixa'), W=innerWidth;tit.style.textShadow=malucada.BORDA;
  const casas=qq('.x-roda li').map(l=>({l,c:meio(l.querySelector('.rosto span'))})); /* medidas antes de qualquer animação */
  /* título, como nos outros avisos */
  move(q('.r'),M.RODADA-.28,.4,[{transform:'translateX(-130vw) skewX(-34deg)'},{transform:'translateX(3vw) skewX(12deg)',offset:.7},{transform:'none'}],{easing:'cubic-bezier(.2,.8,.3,1)'});
  qq('.m-tit b').forEach((b,i)=>{const fim=i===6;move(b,fim?T0-.19:M.LETRAS+i*B/2-.18,fim?.45:.36,[{opacity:0,transform:`${fim?'translateY(-90vh)':'translateY(-12vh)'} scale(${fim?1.6:3.1}) rotate(${(i%2?1:-1)*(24+i*5)}deg)`},{opacity:1,transform:'scale(.86) rotate(0)',offset:fim?.42:.5},{opacity:1,transform:`scale(1.12) rotate(${(i%2?-1:1)*6}deg)`,offset:.75},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.3,0,.4,1)'})});
  for(const t of[M.RODADA,T0,M.FAIXA])treme(tit,t,t===T0?1.5:.8);
  move(faixa,M.FAIXA-.2,.45,[{transform:'translateX(130vw) rotate(-3deg)'},{transform:'translateX(-2vw) rotate(-3deg)',offset:.45},{transform:'rotate(-3deg)'}],{easing:'cubic-bezier(.3,0,.3,1)'});
  prazos.push([tit,0,M.SAI+.4],[faixa,M.FAIXA,M.SAI+.4]);
  if(!jogo.parado)for(const x of[tit,faixa])x.animate([{translate:'0 0'},{translate:'0 3vh',offset:.25},{translate:'0 -120vh'}],{duration:500,delay:(M.SAI-agora())*1000,fill:'forwards',easing:'cubic-bezier(.6,0,.8,.4)'});
  /* parte fofa: todo mundo de mãos dadas */
  const roda=q('.x-roda');casas.forEach(({l},i)=>move(l.firstElementChild,M.RODA+i*.07,.6,[{opacity:0,transform:'translateY(40vh) rotate(-30deg)'},{opacity:1,transform:'translateY(-14px) rotate(6deg)',offset:.6},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.3,0,.3,1)'}));
  prazos.push([roda,M.RODA,M.R1-.3]);if(!jogo.parado)move(roda,M.R1-.7,.4,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(30vh)'}],{fill:'forwards',easing:'cubic-bezier(.6,0,1,.6)'});
  const sobe=[{transform:'translateY(112%) rotate(-10deg)'},{transform:'translateY(-4%) rotate(3deg)',offset:.65},{transform:'none'}], desce=[{transform:'none'},{transform:'translateY(112%) rotate(8deg)'}], tira=[{transform:'translateX(115vw) rotate(11deg)'},{transform:'translateX(-2vw) rotate(-2deg)',offset:.6},{transform:'none'}], larga=[{transform:'none'},{transform:'translateX(115vw) rotate(9deg)'}];
  vive(q('.p1'),M.RODA+.3,M.FALA,sobe,[{transform:'none'},{transform:'scale(.92,1.06)'}]);vive(q('.p2'),M.FALA,M.APAGA+.25,[{transform:'scale(1.1,.88)'},{transform:'translateY(-5%) scale(.96,1.05)',offset:.6},{transform:'none'}],[{opacity:1},{opacity:0}]);
  vive(q('.c1'),M.C1-.3,M.C2-.2,tira,larga);vive(q('.c2'),M.C2-.1,M.FALA-.1,tira,larga);vive(q('.x-fala'),M.FALA+.3,M.APAGA+.1);
  /* apagaram a luz! */
  const breu=q('.x-breu');prazos.push([breu,M.APAGA,M.ALARME]);
  if(!jogo.parado){move(breu,M.APAGA,.34,[{opacity:0},{opacity:1,offset:.08},{opacity:.15,offset:.30},{opacity:1,offset:.42},{opacity:.4,offset:.6},{opacity:1}]);move(breu,M.ALARME,.12,[{opacity:1},{opacity:0}],{fill:'forwards'})}
  qq('.x-olho').forEach((o,i)=>move(o,M.OLHOS+i*.17,.22,[{opacity:0},{opacity:1}]));
  vive(q('.x-mas'),M.MAS,M.ALARME,[{opacity:0,letterSpacing:'.2em'},{opacity:1,letterSpacing:'-.02em'}],[{opacity:1},{opacity:0}]);
  /* alarme: a máscara pula de foto em foto e não para em ninguém */
  const sir=q('.x-sirene');prazos.push([sir,M.ALARME,M.R1-.2]);if(!jogo.parado)move(sir,M.ALARME-.02,.02,[{visibility:'hidden'},{visibility:'visible'}]);if(!jogo.parado){move(sir,M.R1-.6,.5,[{opacity:1},{opacity:0}],{fill:'forwards'});move(sir,M.R1-.1,.02,[{visibility:'hidden'},{visibility:'hidden'}],{fill:'forwards'})}
  const tres=q('.x-tres');vive(tres,M.TRES-.2,M.R1-.35,[{opacity:0,transform:'scale(2.4) rotate(9deg)'},{opacity:1,transform:'scale(.92) rotate(-3deg)',offset:.5},{opacity:1,transform:'none'}]);treme(tres,M.TRES+.1,1.2);
  const pula=q('.x-pula'), P0=M.ALARME+.5,P1=M.R1-1, VEZ=.3;prazos.push([pula,1e4,1e5]);let ult=-1,vaiEm=0,veio=0;const dado=k=>(k*5+((k*k)%3)+1)%casas.length;
  /* regras de verdade, na cidade à noite */
  vive(q('.p3'),M.R1-.1,M.R2-.1,[{transform:'translateX(-120%) rotate(-14deg)'},{transform:'translateX(4%) rotate(5deg)',offset:.65},{transform:'none'}],[{transform:'none'},{transform:'translateX(-120%) rotate(-12deg)'}]);vive(q('.p4'),M.R2,M.R3-.1,sobe,desce);vive(q('.p5'),M.R3,M.FINAL-.1,sobe,desce);
  vive(q('.c3'),M.R1,M.R2-.15,tira,larga);vive(q('.c4'),M.R2,M.R3-.15,tira,larga);vive(q('.c5'),M.R3,M.FINAL-.15,tira,larga);
  carimba(q('.det strong'),M.R3+2.4);carimba(q('.imp strong'),M.R3+4.4);
  /* as cartas são distribuídas */
  vive(q('.x-final h2'),M.FINAL+.2,1e3);vive(q('.x-final p'),M.FINAL+2,1e3);prazos.push([q('.x-leque'),M.FINAL,1e5]);
  qq('.x-leque i').forEach((c,i)=>{const a=(i-(L.length-1)/2);move(c,M.FINAL-.1+i*.06,.5,[{opacity:0,transform:'translateY(70vh) rotate(60deg)'},{opacity:1,transform:`translateX(calc(${a}*var(--p))) rotate(${a*7}deg)`}],{easing:'cubic-bezier(.2,.9,.3,1.15)'});
    if(!jogo.parado)move(c,M.FIM-1.15+i*.09,.6,[{transform:`translateX(calc(${a}*var(--p))) rotate(${a*7}deg)`},{transform:`translate(calc(${a}*22vw),${i%2?-105:105}vh) rotate(${a*90+200}deg)`}],{fill:'forwards',easing:'cubic-bezier(.5,0,.9,.6)'})});
  let virou=agora()>=M.ALARME, fogo=agora()>M.BATE, parte='';
  const laco=()=>{if(!caixa||tela!=='explica')return;const t=agora();relogio(t);
    if(!fogo&&t>=M.BATE){fogo=true;jogo.salva(4)}if(!virou&&t>=M.ALARME){virou=true;vira?.()}
    const p=t<M.APAGA?'fofa':t<M.ALARME?'breu':'noite';if(p!==parte)caixa.dataset.parte=parte=p;
    caixa.classList.toggle('maus',t>M.MAS+1.05);
    if(!jogo.parado&&casas.length>1&&t>P0-.3&&t<P1+.8){const k=Math.max(0,Math.floor((t-P0)/VEZ)),u=lim((t-P0)/VEZ-k,0,1),s=u*u*(3-2*u);
      if(k!==ult&&t<P1){ult=k;veio=k?vaiEm:dado(casas.length*3);vaiEm=dado(k+1);if(vaiEm===veio)vaiEm=(vaiEm+1)%casas.length;casas.forEach((c,i)=>c.l.classList.toggle('alvo',i===vaiEm))}
      const a=casas[veio].c,b=casas[vaiEm].c,g=t<P0?lim((t-P0+.3)/.3,0,1):1,f=t<P1?0:lim((t-P1)/.7,0,1),x=a[0]+(b[0]-a[0])*s,y=a[1]+(b[1]-a[1])*s-Math.sin(s*Math.PI)*a[2]*.8;
      if(f)casas.forEach(c=>c.l.classList.remove('alvo'));pula.style.visibility='visible';pula.style.width=a[2]*1.05+'px';pula.style.transform=`translate(${(x+(W/2-x)*f*.6).toFixed(1)}px,${(y-f*f*innerHeight*1.1-(1-g)*innerHeight*.5).toFixed(1)}px) translate(-50%,-50%) rotate(${(Math.sin(s*Math.PI)*24*(k%2?1:-1)+f*300).toFixed(1)}deg) scale(${(1+Math.sin(s*Math.PI)*.35).toFixed(3)})`}
    else pula.style.visibility='hidden';
    vivo=requestAnimationFrame(laco)};
  laco();
}

/* ==================== CARTA SECRETA ==================== */
const frente=(e,papel)=>{const c=e.maluca, par=(c.impostores||[]).filter(i=>i!==eu);
  return papel==='impostor'?`<span class="x-frente imp"><b class="tt">Impostor</b><img src="personagem/disfarce.webp" alt=""><span class="tx">${par.length?`<span class="x-par"><small>${plural(par.length,'Seu parceiro','Seus parceiros')}</small>${par.map(i=>`<span>${foto(i,e)}<u>${X(nomeDe(i))}</u></span>`).join('')}</span>`:'<span>Você está sozinho nessa.</span>'}<span>A certa vai aparecer <b>só para ${par.length?'vocês':'você'}.</b> Convença o grupo a escolher outra!</span><strong>Se o grupo errar: +3.000</strong></span></span>`
  :`<span class="x-frente det"><b class="tt">Detetive</b><img src="personagem/detetive.webp" alt=""><span class="tx"><span>Tem ${c.n} ${plural(c.n,'impostor','impostores')} no grupo. <b>Descubra quem está mentindo</b> e ache a resposta certa!</span><strong>Se o grupo acertar: +3.000</strong></span></span>`};
function carta(e,id){
  monta('carta',e,id);t0=performance.now()-e.faz-(performance.now()-e.chegou);const c=e.maluca,rg=id==null;
  if(rg)caixa.innerHTML=`<h2 class="x-tit">Cartas secretas</h2><p class="x-sub"></p><ol class="x-cartas" style="--n:${c.roda.length};--m:${Math.ceil(c.roda.length/2)}">${c.roda.map(i=>`<li data-id="${i}"><span class="x-mini">${VERSO}<em class="x-so ${c.impostores.includes(i)?'imp':'det'}">${c.impostores.includes(i)?MASCARA+'<u>Impostor</u>':LUPA+'<u>Detetive</u>'}</em></span>${rosto(i,nomeDe(i),e.temas[e.jogadores.find(j=>j.id===i).tema].cor)}</li>`).join('')}</ol><p class="x-perg0 x-so"></p>`;
  else{caixa.innerHTML=`<button type="button" class="x-carta0" aria-label="Virar a sua carta"><span class="x-gira">${COSTAS}${frente(e,c.eu)}</span></button><div class="x-ao"><h2 class="x-tit">Sua carta secreta</h2><p class="x-sub" role="status"></p><div class="x-vez"><button type="button" class="bt forte x-ok">Entendi, esconder</button><ul class="x-vistos">${c.roda.map(i=>`<li data-id="${i}">${foto(i,e)}</li>`).join('')}</ul></div></div>`;
    const b=q('.x-carta0'),ok=q('.x-ok'), vira=v=>{b.classList.toggle('aberta',v);caixa.classList.toggle('virada',v);som1(v?'vira':'guarda',.9);legenda()};
    b.addEventListener('click',()=>vira(!b.classList.contains('aberta')));
    ok.addEventListener('click',()=>{vira(false);if(!E.maluca.viu.includes(eu))rede.manda({t:'viu'})});
    if(!jogo.parado&&e.faz<1200){b.animate([{transform:'translateY(-90vh) rotate(-200deg) scale(.5)'},{transform:'translateY(16px) rotate(5deg)',offset:.6},{transform:'translateY(-8px) rotate(-3deg)',offset:.8},{transform:'none'}],{duration:850,easing:'cubic-bezier(.3,0,.4,1)',fill:'backwards'});som1('carta',.9)}}
  legenda();
}
function legenda(){
  const c=E.maluca,p=q('.x-sub'),falta=c.roda.filter(i=>!c.viu.includes(i)&&E.jogadores.find(j=>j.id===i).online);if(!p)return;
  qq('[data-id]').forEach(l=>{l.classList.toggle('viu',c.viu.includes(l.dataset.id));l.classList.toggle('fora',!E.jogadores.find(j=>j.id===l.dataset.id)?.online)});
  if(eu==null){p.innerHTML=falta.length?`Cada um está olhando a própria carta. ${plural(falta.length,'Falta','Faltam')}: <b>${X(junta(falta.map(nomeDe)))}</b>.`:'Todo mundo já viu. A votação vai abrir!';const g=E.pergunta;q('.x-perg0').innerHTML=g?`<span>${X(g.texto)}</span><b>Certa: ${X(g.ops[g.certa])}</b>`:'';return}
  const aberta=q('.x-carta0').classList.contains('aberta'),vi=c.viu.includes(eu), outros=falta.filter(i=>i!==eu);
  p.innerHTML=aberta?(vi?'Toque para guardar de novo.':'Decore bem. Depois guarde a carta!'):!vi?'<b>Toque na carta para virar.</b> Cuidado com quem está olhando a sua tela!':outros.length?`Carta guardada! Esperando ${outros.length>3?`mais ${outros.length} pessoas`:X(junta(outros.map(nomeDe)))}.`:'Todo mundo pronto. Vai começar a votação!';
  caixa.classList.toggle('vi',vi)}

/* ==================== VOTAÇÃO ==================== */
let votoAntes=null,fichas=new Map(),contou=0,escondido=false;
function vota(e,id){
  monta('voto',e,id);const c=e.maluca,rg=id==null,imp=c.eu==='impostor',sabe=rg||imp,certa=rg?e.pergunta.certa:c.certa;t0=performance.now()-e.faz-(performance.now()-e.chegou);fichas=new Map();votoAntes=null;contou=0;escondido=false;
  caixa.innerHTML=`<div class="x-cab">${rg?'':`<p class="selo">Escolham juntos!</p><button type="button" class="x-papel ${c.eu}" aria-pressed="false"><span class="ve">${imp?MASCARA:LUPA}<span>Você é ${imp?'impostor':'detetive'}</span></span><span class="es">${LUPA}<span>Ver meu papel</span></span></button>`}</div>
<div class="quadro x-perg"><h2>${X(e.pergunta.texto)}</h2></div>
<ul class="x-ops">${e.pergunta.ops.map((o,i)=>`<li data-n="${i}"><button type="button" data-voto="${i}" ${rg?'tabindex="-1"':''}><b>${LET[i]}</b><span>${X(o)}</span></button><div class="x-quem"></div>${sabe&&i===certa?`<em class="x-so">${imp?MASCARA:''}certa</em>`:''}</li>`).join('')}</ul>
<div class="x-pe"><p class="x-fase" role="status"></p>${rg?'':'<button type="button" class="bt forte x-firma"></button>'}</div>
<div class="x-mural"><p><b>Quem está mentindo?</b> ${rg?'As fotinhos são de quem desconfia.':'Toque no suspeito.'}</p><ol style="--n:${c.roda.length};--m:${Math.ceil(c.roda.length/2)}">${c.roda.map(i=>`<li data-id="${i}"><button type="button" data-suspeita="${i}" ${rg||i===id?'disabled':''} aria-label="Desconfiar de ${X(nomeDe(i))}">${foto(i,e)}<i class="ok">${OK}</i>${sabe&&c.impostores.includes(i)&&i!==id?`<i class="mk x-so">${MASCARA}</i>`:''}</button><b>${voce(i)}</b><span class="x-dedo"></span></li>`).join('')}</ol><svg class="x-fios" aria-hidden="true"></svg></div>`;
  caixa.querySelector('.x-papel')?.addEventListener('click',ev=>{escondido=!escondido;caixa.classList.toggle('escondido',escondido);ev.currentTarget.setAttribute('aria-pressed',escondido)});
  if(!rg)caixa.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const v=E.maluca.vez;if(b.dataset.voto!=null)escolhe(+b.dataset.voto);else if(b.dataset.suspeita)rede.manda({t:'suspeita',quem:b.dataset.suspeita});else if(b.classList.contains('x-firma'))rede.manda({t:'firma',v:!E.maluca.firme.includes(eu),vez:v})});
  for(const i of c.roda){const f=document.createElement('span');f.className='x-ficha'+(i===id?' eu':'');f.innerHTML=foto(i,e)+OK+`<u>${voce(i)}</u>`;fichas.set(i,f)}
  if(!jogo.parado&&e.faz<900){qq('.x-perg,.x-ops li,.x-pe,.x-mural').forEach((l,i)=>l.animate([{opacity:0,transform:`translateX(${i%2?60:-60}px) rotate(${i%2?2:-2}deg)`},{opacity:1,transform:'none'}],{duration:420,delay:i*70,fill:'backwards',easing:'cubic-bezier(.2,.9,.3,1.1)'}));som1('gongo',.8)}
  mostraVotos(e,false);
}
function escolhe(op){if(!E||eu==null||tela!=='voto'||!E.pergunta?.ops[op]||E.maluca.voto[eu]===op)return;const b=q(`[data-voto="${op}"]`);b?.animate([{transform:'scale(.95)'},{transform:'none'}],{duration:180});rede.manda({t:'voto',op,vez:E.maluca.vez})}
addEventListener('keydown',e=>{if(!caixa||tela!=='voto'||eu==null||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const i='1234'.indexOf(e.key),j='abcd'.indexOf(e.key.toLowerCase());if(e.key.length===1&&(i>=0||j>=0))escolhe(Math.max(i,j))});
function mostraVotos(e,anima=true){
  const c=e.maluca,rg=eu==null,A=votoAntes,anim=anima&&!jogo.parado;
  /* as fotos voam da opção antiga para a nova; as vizinhas se ajeitam */
  const antes=new Map([...fichas].map(([i,f])=>[i,f.isConnected?f.getBoundingClientRect():null]));let mexeu=false;
  for(const[i,f]of fichas){const v=c.voto[i],alvo=v==null?null:q(`[data-n="${v}"] .x-quem`);if(f.parentNode!==alvo){mexeu=true;if(alvo)alvo.append(f);else f.remove()}f.classList.toggle('firme',c.firme.includes(i))}
  if(anim&&mexeu)for(const[i,f]of fichas){if(!f.isConnected)continue;const a=f.getBoundingClientRect(),novo=A?.voto[i]!==c.voto[i];let d=antes.get(i);if(!d&&novo)d=q(`.x-mural [data-id="${i}"] .x-foto`)?.getBoundingClientRect();if(!d)continue;const dx=d.left-a.left,dy=d.top-a.top,s=d.width/a.width;if(Math.abs(dx)+Math.abs(dy)<2)continue;
    if(novo){f.style.zIndex=9;f.classList.add('x-novo');f.animate([{transform:`translate(${dx}px,${dy}px) scale(${s})`},{transform:`translate(${dx*.4}px,${dy*.4-54}px) scale(1.7) rotate(${dx<0?14:-14}deg)`,offset:.5},{transform:'scale(.8)',offset:.84},{transform:'scale(1.12)',offset:.92},{transform:'none'}],{duration:640,easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>f.style.zIndex='';clearTimeout(f._t);f._t=setTimeout(()=>f.classList.remove('x-novo'),2300);setTimeout(()=>{if(!caixa)return;som1(d===antes.get(i)?'muda':'voto',i===eu?.9:.55,[1,1.12,1.26,1.41][c.voto[i]]||1);f.closest('li')?.animate([{transform:'none'},{transform:'translateY(4px) scale(1.015)'},{transform:'none'}],{duration:200})},500)}
    else f.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:260,easing:'ease-out'})}
  /* qual está na frente */
  qq('.x-ops li').forEach((l,i)=>{l.classList.toggle('lider',c.lideres.length===1&&c.lideres[0]===i);l.classList.toggle('empate',c.lideres.length>1&&c.lideres.includes(i));l.classList.toggle('minha',eu!=null&&c.voto[eu]===i)});
  /* mural: quem confirmou, quem caiu e quem desconfia de quem */
  for(const l of qq('.x-mural li')){const i=l.dataset.id,j=e.jogadores.find(x=>x.id===i),d=c.roda.filter(k=>c.suspeita[k]===i);l.classList.toggle('firme',c.firme.includes(i));l.classList.toggle('votou',c.voto[i]!=null);l.classList.toggle('fora',!j.online);l.classList.toggle('mira',eu!=null&&c.suspeita[eu]===i);l.style.setProperty('--h',Math.min(1,d.length/4));
    const cabe=innerWidth>=900?8:innerHeight<innerWidth?4:innerWidth>600?6:3,h=(d.length>cabe?d.slice(0,cabe-1).map(k=>foto(k,e)).join('')+`<small>+${d.length-cabe+1}</small>`:d.map(k=>foto(k,e)).join(''))||(j.online?'':'<small>caiu</small>'),p=l.querySelector('.x-dedo');if(p._h!==h){p._h=h;p.innerHTML=h}}
  if(A&&anima)for(const i of c.roda){
    if(c.suspeita[i]&&c.suspeita[i]!==A.suspeita[i]){fio(i,c.suspeita[i]);som1('suspeita',i===eu||c.suspeita[i]===eu?.9:.5);avisa(`<b>${voce(i)}</b> ${i===eu?'desconfia':'desconfia'} de <b>${c.suspeita[i]===eu?'você':X(nomeDe(c.suspeita[i]))}</b>!`)}
    if(c.voto[i]!==A.voto[i]&&A.voto[i]!=null)avisa(`<b>${voce(i)}</b> mudou de <b>${LET[A.voto[i]]}</b> para <b>${LET[c.voto[i]]}</b>!`);
    if(c.firme.includes(i)&&!A.firme.includes(i))som1('firma',i===eu?.9:.45)}
  if(A&&anima&&c.lideres.length>1&&A.lideres.length===1&&Object.keys(c.voto).length>=c.roda.length)som1('empate',.7);
  if(A&&A.fecha&&!c.fecha&&anima)som1('para',.8);
  votoAntes=JSON.parse(JSON.stringify(c));recado(e)}
function recado(e){
  const c=e.maluca,on=c.roda.filter(i=>e.jogadores.find(j=>j.id===i).online),falta=on.filter(i=>!c.firme.includes(i)),votos=Object.keys(c.voto).length,l=c.lideres.map(i=>LET[i]),p=q('.x-fase'),b=q('.x-firma');let h;
  caixa.classList.toggle('fechando',c.fecha);
  if(c.fecha)h=`<b class="x-cont">${Math.max(1,Math.ceil((e.falta-(performance.now()-e.chegou))/1000))}</b><span><b>O grupo vai de ${l[0]}!</b> Última chance de mudar.</span>`;
  else if(!votos)h=`<span>${b?'Conversem e votem. Dá para mudar quando quiser.':'Esperando os primeiros votos.'}</span>`;
  else if(l.length>1)h=`<span><b>Empate entre ${junta(l)}!</b> ${falta.length?'Alguém precisa ceder.':'Alguém precisa mudar para fechar.'}</span>`;
  else h=`<span><b>O grupo vai de ${l[0]}.</b> ${on.length-falta.length?`${plural(on.length-falta.length,'Confirmou','Confirmaram')} ${on.length-falta.length} de ${on.length}.`:b?'Tem certeza? Confirme o voto.':'Ninguém confirmou ainda.'}</span>`;
  if(p._h!==h){p._h=h;p.innerHTML=h}
  if(b){const tem=c.voto[eu]!=null,f=c.firme.includes(eu),t=!tem?'Vote em uma opção':f?(c.fecha?'Mudei de ideia!':'Voltar atrás'):'Confirmar voto';if(b.textContent!==t)b.textContent=t;b.disabled=!tem;b.classList.toggle('foi',f)}
  clearInterval(recado.r);if(c.fecha)recado.r=setInterval(()=>{const m=q('.x-cont');if(!m||!E.maluca.fecha)return clearInterval(recado.r);const s=Math.max(0,Math.ceil((E.falta-(performance.now()-E.chegou))/1000));if(''+Math.max(1,s)!==m.textContent)m.textContent=Math.max(1,s);if(s!==contou){contou=s;if(s>0)som1('tique',.9,s<3?1.25:1);m.animate([{transform:'scale(1.7)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,1.5,.4,1)'})}},60);else contou=0}
/* barbante vermelho entre quem desconfia e o suspeito, como em mural de detetive */
function fio(a,b){if(jogo.parado)return;const s=q('.x-fios'),r=s.getBoundingClientRect(),P=[a,b].map(i=>meio(q(`.x-mural [data-id="${i}"] .x-foto`))).map(m=>[m[0]-r.left,m[1]-r.top,m[2]]),[A,C]=P,al=Math.min(70,20+Math.abs(A[0]-C[0])*.16),mx=(A[0]+C[0])/2,my=Math.min(A[1],C[1])-al-A[2]*.3;
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=`<path d="M${A[0]} ${A[1]}Q${mx} ${my} ${C[0]} ${C[1]}" pathLength="1" class="so"/><path d="M${A[0]} ${A[1]}Q${mx} ${my} ${C[0]} ${C[1]}" pathLength="1"/><circle cx="${A[0]}" cy="${A[1]}" r="6"/><circle cx="${C[0]}" cy="${C[1]}" r="6"/>`;s.append(g);setTimeout(()=>g.classList.add('sai'),2300);setTimeout(()=>g.remove(),2800);
  q(`.x-mural [data-id="${b}"] button`).animate([0,-9,8,-6,4,0].map(x=>({transform:`rotate(${x}deg)`})),{duration:420,delay:260})}
/* última novidade, em telas largas */
function avisa(h){const m=q('.x-mural>p');if(!m||innerWidth<900)return;let a=q('.x-feed');if(!a){a=document.createElement('span');a.className='x-feed';m.append(a)}a.innerHTML=h;a.animate([{transform:'translateX(50px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,1.4,.4,1)'});clearTimeout(a._t);a._t=setTimeout(()=>a.remove(),3200)}

/* qualquer novidade do servidor durante a carta e a votação */
function atualiza(e){if(!caixa)return;const mudou=E?.maluca?.roda?.join()!==e.maluca.roda?.join()||E?.maluca?.eu!==e.maluca.eu;E=e;if(mudou)return tela==='voto'?vota(e,eu):tela==='carta'?carta(e,eu):0;if(tela==='voto')mostraVotos(e);else if(tela==='carta')legenda()}

/* ==================== RESULTADO E FILA DE SUSPEITOS ==================== */
/* máscara em pixels para os três quadros usados na fila: K = preto, B = branco */
const PIX={0:[30,26,['..KKKKKKKKKKKKKK.','.KKKKKKKKKKKKKKKK','KKKKKKKBBBKKKKBBK','KKKKKKKBBKKKKKBKK','.KKKKKKBBKKKKKBKK','..KKKKKKKKKKKKKK.','...KKKKK...KKKK..']],
  15:[30,24,['.KKKKKKKKKKKKKK.','KKBBBBBKKKKKBBBK','KKBBKKBKKKKKBKBK','KKBBKKBKKKKKBKBK','KKBBBBBKKKKKBBBK','.KKKKKKKKKKKKKK.']],
  18:[31,24,['..KKKKKKKKKKKKKKK..','.KKKKKKKKKKKKKKKKK.','KKKKKBBBKKKKKBBKKKK','KKKKBKKKBKKKBKKBKKK','.KKKKKKKKKKKKKKKKK.','..KKKKK.....KKKK...']]};
let trajes={};
async function prepara(){for(const p of['impostor','disfarce','detetive'])new Image().src=`personagem/${p}.webp`;if(!folha)folha=await corrida.carrega('corrida/pipoco.png');return folha}
function traje(i,e){if(trajes[i])return trajes[i];const c=corrida.tinge(folha,corrida.corDe(e.temas[e.jogadores.find(j=>j.id===i).tema].cor),i===eu?'#ffcf4d':'#ffffff'),m=document.createElement('canvas');m.width=c.width;m.height=c.height;const x=m.getContext('2d');x.drawImage(c,0,0);
  for(const k in PIX){const[px,py,l]=PIX[k],f=+k,ox=f%7*72,oy=(f/7|0)*72;l.forEach((s,b)=>[...s].forEach((v,a)=>{if(v==='.')return;x.fillStyle=v==='B'?'#ffffff':'#0a0612';x.fillRect(ox+px+a,oy+py+b,1,1);x.fillRect(504+ox+71-px-a,oy+py+b,1,1)}))}
  return trajes[i]=[c,m]}
function revela(e,id){
  monta('veredito',e,id);t0=performance.now()-e.faz-(performance.now()-e.chegou);trajes={};
  const c=e.maluca,rg=id==null,certo=c.venceu==='detetive',C=e.pergunta.certa,imp=c.impostores,R=c.roda,desc=i=>R.filter(k=>c.suspeita[k]===i),FIMF=V.PASSEIA+V.PASSO*imp.length+.8, acha=imp.map((_,k)=>V.PASSEIA+V.PASSO*k+V.ACHA), ganhou=i=>(imp.includes(i)?'impostor':'detetive')===c.venceu;
  const meu=rg?null:c.eu?(ganhou(id)?'ganhou':'perdeu'):null;
  const faro=R.filter(i=>!imp.includes(i)&&imp.includes(c.suspeita[i])), menos=Math.min(...imp.map(i=>desc(i).length)), pau=imp.filter(i=>desc(i).length===menos), porcos=[
    faro.length?['Faro fino',faro,` ${plural(faro.length,'desconfiou','desconfiaram')} de um impostor de verdade.`]:['Faro fino',[],'Nenhum detetive desconfiou da pessoa certa.'],
    ['Cara de pau',pau,menos?`: só ${menos} ${plural(menos,'pessoa desconfiou','pessoas desconfiaram')}.`:': ninguém desconfiou!']];
  caixa.innerHTML=`<div class="x-ver"><h2 class="t1">${c.empate?'Empate! A sorte escolheu…':'O grupo escolheu…'}</h2><ul class="x-ops">${e.pergunta.ops.map((o,i)=>`<li data-n="${i}" class="${i===c.escolha?'escolha':''}${i===C?' certa':''}"><button type="button" tabindex="-1"><b>${LET[i]}</b><span>${X(o)}</span></button><div class="x-quem">${R.filter(k=>c.voto[k]===i).map(k=>`<span class="x-ficha">${foto(k,e)}</span>`).join('')}</div></li>`).join('')}</ul><p class="x-selo${certo?'':' nao'}">${certo?'Certa!':'Errada!'}</p><p class="x-porque">${certo?'':`<b>A certa era ${LET[C]}: ${X(e.pergunta.ops[C])}.</b> `}${X(c.porque||'')}</p></div>
<div class="x-fila"><h2 class="t1"><span>${plural(imp.length,'Quem era o impostor?','Quem eram os impostores?')}</span></h2><h2 class="t2">${e.anulada?'Rodada anulada':certo?'Os detetives venceram!':plural(imp.length,'O impostor venceu!','Os impostores venceram!')}</h2><p class="x-voce">${e.anulada?'O Roger anulou esta rodada. Ninguém ganha pontos.':meu==='ganhou'?`Você ganhou <b>+3.000</b> pontos!`:meu==='perdeu'?(imp.includes(id)?'Seu disfarce não colou desta vez.':'Você caiu na conversa deles…'):`+3.000 para cada ${certo?'detetive':'impostor'}`}</p>
<div class="x-palco"><canvas aria-hidden="true"></canvas><ol style="--n:${R.length};--m:${Math.ceil(R.length/2)}">${R.map(i=>`<li data-id="${i}" class="${imp.includes(i)?'imp':''}">${foto(i,e)}<b>${voce(i)}${ganhou(i)&&!e.anulada?'<strong>+3.000</strong>':''}</b></li>`).join('')}</ol></div>
${imp.map((i,k)=>`<div class="x-grito" data-k="${k}"><b>${i===id?'Você':X(nomeDe(i))}!</b><small>${(d=>d?`${d} ${plural(d,'pessoa desconfiava','pessoas desconfiavam')}`:'Ninguém desconfiava!')(desc(i).length)}</small></div>`).join('')}
<ul class="x-premios">${porcos.map(([t,g,f])=>`<li><span class="duo">${g.slice(0,4).map(i=>foto(i,e)).join('')}</span><div><h3>${t}</h3><p>${g.length?`<b>${X(junta(g.map(i=>i===id?'Você':nomeDe(i))))}</b>`:''}${f}</p></div></li>`).join('')}</ul></div>`;
  /* 1: a luz corre pelas opções e para na escolhida */
  const lis=qq('.x-ver li'), camadas=[{nome:'veredito-tensao',em:0},{nome:'suspense',em:V.CERTA+1.7,ate:V.SOME-.1,vol:.55},{nome:'veredito-fila',em:V.SOME-.05}];surge(q('.x-ver .t1'),.1);lis.forEach((l,i)=>move(l,.25+i*.09,.4,[{opacity:0,transform:`translateX(${i%2?50:-50}vw)`},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.2,.9,.3,1.1)'}));
  const pulos=[];{let t=V.GIRA,d=.11,k=0;while(t<V.PARA-.12){pulos.push([t,k++%4]);t+=d;d*=1.13}pulos.push([V.PARA,c.escolha])}
  const alvo=lis[c.escolha];
  const Z=innerHeight>innerWidth&&innerWidth<=820?1.015:1.05;move(alvo,V.PARA,.5,[{scale:1},{scale:Z+.05,offset:.4},{scale:Z}],{easing:'ease-out'});move(alvo,V.PARA+.8,.5,[0,-1,1,-1,1,0].map(x=>({rotate:x*.7+'deg'})),{iterations:3,fill:'none'});
  /* 2: certa ou errada */
  const selo=q('.x-selo'),tit=q('.x-ver .t1');carimba(selo,V.SELO,-8);{const s=Math.min(1,tit.offsetHeight*1.5/selo.offsetHeight),y=tit.offsetTop+tit.offsetHeight/2-q('.x-ver').clientHeight/2;move(selo,V.CERTA-.3,.42,[{transform:'rotate(-8deg)'},{transform:`translateY(${y.toFixed(1)}px) rotate(-3deg) scale(${s.toFixed(3)})`}],{fill:'forwards',easing:'cubic-bezier(.5,0,.2,1.2)'});if(!jogo.parado)move(tit,V.CERTA-.35,.2,[{opacity:1},{opacity:0}],{fill:'forwards'})}treme(q('.x-ver .x-ops'),V.SELO,certo?.6:1.2);camadas.push({som:'golpe',em:V.SELO-.02},{nome:certo?'certo':'erro',em:V.SELO+.02,vol:1});
  if(!certo)move(lis[C],V.CERTA,.5,[{scale:1},{scale:Z+.03,offset:.5},{scale:Z-.01}],{fill:'forwards'});surge(q('.x-porque'),V.CERTA+(certo?0:.5),.45,3);prazos.push([tit,0,V.SELO],[selo,V.SELO,V.SOME],[q('.x-porque'),V.CERTA,V.SOME]);
  /* 3: fila de suspeitos */
  const ver=q('.x-ver'),fila=q('.x-fila');prazos.push([ver,0,V.SOME],[fila,V.FILA,1e6]);if(!jogo.parado){move(ver,V.SOME,.35,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-40vh) rotate(-3deg)'}],{fill:'forwards',easing:'cubic-bezier(.6,0,1,.6)'});move(fila,V.FILA-.02,.02,[{visibility:'hidden'},{visibility:'visible'}])}
  move(q('.x-palco'),V.FILA,.5,[{opacity:0,transform:'translateY(50vh)'},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.2,.9,.3,1)'});vive(q('.x-fila .t1'),V.FILA+.2,FIMF-.05);prazos.push([q('.x-fila .t2'),FIMF,1e6],[q('.x-voce'),FIMF,1e6]);
  surge(q('.x-fila .t2'),FIMF,.6);surge(q('.x-voce'),FIMF+.6,.4,3);
  imp.forEach((i,k)=>{const g=q(`.x-grito[data-k="${k}"]`);vive(g,acha[k]+.05,Math.min(acha[k]+2.3,FIMF-.02),[{opacity:0,transform:'scale(3) rotate(10deg)'},{opacity:1,transform:'scale(.9) rotate(-5deg)',offset:.45},{opacity:1,transform:'rotate(-3deg)'}],[{opacity:1,transform:'rotate(-3deg)'},{opacity:0,transform:'scale(.6) rotate(-3deg)'}]);camadas.push({nome:'veredito-holofote',em:V.PASSEIA+V.PASSO*k,vol:1})});
  const paga=qq('.x-palco strong').map((s,i)=>{const t=FIMF+.9+i*.12;move(s.parentNode,t-.05,.5,[{transform:'none'},{transform:'translateY(-7px) scale(1.24)',offset:.5},{transform:'none'}],{fill:'none',easing:'ease-out'});return[s,t]});
  qq('.x-premios li').forEach((l,i)=>{prazos.push([l,FIMF+2.4,1e6]);move(l,FIMF+2.4+i*.8,.5,[{transform:'translateY(60vh) rotate(6deg)'},{transform:'translateY(-8px) rotate(-1deg)',offset:.7},{transform:'none'}],{easing:'cubic-bezier(.3,0,.3,1)'})});
  camadas.push({nome:certo?'veredito-detetives':'veredito-impostores',em:FIMF-.02});
  const palco=palquinho(e,R,imp,acha,FIMF,ganhou);let ult=-1,fogos=agora()>FIMF;
  const laco=()=>{if(!caixa||tela!=='veredito')return;const t=agora();relogio(t);
    if(t<V.PARA+.2||ult<pulos.length-1){let k=-1;for(let i=0;i<pulos.length;i++)if(t>=pulos[i][0])k=i;if(k!==ult){ult=k;lis.forEach((l,i)=>l.classList.toggle('luz',k>=0&&pulos[k][1]===i))}}
    caixa.classList.toggle('parou',t>=V.PARA+.1);caixa.classList.toggle('grita',acha.some(a=>t>=a&&t<a+2.35));caixa.classList.toggle('saiu',t>=V.SELO);caixa.classList.toggle('acabou',t>=FIMF);for(const[s,a]of paga)s.classList.toggle('ja',t>=a);if(!certo)lis[C].classList.toggle('mostra',t>=V.CERTA);
    if(t>=V.FILA-.1)palco(t);if(!fogos&&t>=FIMF){fogos=true;if(!e.anulada)jogo.salva(10)}
    vivo=requestAnimationFrame(laco)};
  const dona=caixa;prepara().catch(()=>0).then(()=>{if(caixa!==dona)return;palco.pronto=true;if(folha)R.forEach((i,k)=>setTimeout(()=>{if(caixa===dona)traje(i,e)},Math.max(0,8.4-agora())*1000+k*110))}); /* pinta as roupas aos poucos, enquanto todos leem a resposta */laco();return camadas;
}
/* parede com linhas de altura, um boneco para cada jogador e o holofote procurando. Tudo em pixels grandes */
function palquinho(e,R,imp,acha,FIMF,ganhou){
  const cv=q('.x-palco canvas'),g=cv.getContext('2d'),mu=document.createElement('canvas'),m=mu.getContext('2d'),br=document.createElement('canvas'),b=br.getContext('2d'),nomes=qq('.x-palco li'),n=R.length;let W=0,H=0,k=1,VW,VH,cols,lins,pos,medida='';
  const quadro=(c,f,x,y,d)=>m.drawImage(c,(d<0?504:0)+f%7*72,(f/7|0)*72,72,72,Math.round(x)-36,Math.round(y)-68,72,72);
  function mede(){const r=cv.getBoundingClientRect(),w=cv.offsetWidth,h=cv.offsetHeight,D=Math.min(devicePixelRatio||1,3);medida=w+'x'+h+'x'+D;const cel=innerHeight>innerWidth&&innerWidth<=820&&n>4;cols=cel?Math.ceil(n/2):n;lins=cel?2:1;W=Math.round(w*D);H=Math.round(h*D);k=Math.max(1,Math.floor(Math.min(W/(cols*42+10),H/(lins*82))));VW=Math.ceil(W/k);VH=Math.ceil(H/k);cv.width=W;cv.height=H;mu.width=br.width=VW;mu.height=br.height=VH;m.imageSmoothingEnabled=false;
    const passo=Math.min(VW/(cols+.15),76);pos=R.map((_,i)=>{const l=cel?Math.floor(i/cols):0,q=l===lins-1?n-cols*l:cols;return[VW/2+((i-cols*l)-(q-1)/2)*passo,VH-9-(lins-1-l)*Math.floor(VH/lins)]});
    nomes.forEach((l,i)=>{l.style.left=(pos[i][0]*k/W*100)+'%';l.style.top=((pos[i][1]+3)*k/H*100)+'%';l.style.width=(passo*k/W*100)+'%'})}
  /* caminho da luz: passa por vários e para no culpado */
  const rota=(j,t)=>{const de=V.PASSEIA+V.PASSO*j,u=(t-de)/V.ACHA,alvo=R.indexOf(imp[j]),p=[];let s=(j*3+alvo+2)%n;for(let i=0;i<6;i++){p.push(s);s=(s+2+(i*(j+2))%3)%n;if(s===p.at(-1))s=(s+1)%n}p.push(alvo);if(p.at(-2)===alvo)p[p.length-2]=(alvo+1)%n;const f=lim(u,0,1)**.8*(p.length-1),i=Math.min(p.length-2,Math.floor(f)),w=f-i,q=w<.5?2*w*w:1-(2-2*w)**2/2,A=pos[p[i]],C=pos[p[i+1]];return[A[0]+(C[0]-A[0])*q,A[1]+(C[1]-A[1])*q]};
  const papel=Array.from({length:70},(_,i)=>[Math.random(),Math.random(),Math.random()*6,.3+Math.random()*.5,['#ffcf4d','#ff4b63','#43d9ff','#5dea9a','#ffffff'][i%5]]);
  let marca='';
  const f=t=>{if(!f.pronto||!folha)return;if(medida!==cv.offsetWidth+'x'+cv.offsetHeight+'x'+Math.min(devicePixelRatio||1,3))mede();const fim=t>=FIMF,pegos=imp.filter((_,j)=>t>=acha[j]);let vez=imp.findIndex((_,j)=>t<acha[j]+1.1);const p2=jogo.parado;
    /* parede e linhas de altura */
    m.fillStyle='#34205e';m.fillRect(0,0,VW,VH);for(let y=VH-9,i=0;y>-12;y-=12,i++){m.fillStyle=i%2?'#3d286c':'#34205e';m.fillRect(0,y-12,VW,12);m.fillStyle='#56409090';m.fillRect(0,y-12,VW,1)}for(let l=1;l<=lins;l++){const y=Math.floor(VH/lins)*l-9+(VH-Math.floor(VH/lins)*lins);m.fillStyle='#160b2e';m.fillRect(0,y,VW,9);m.fillStyle='#ffcf4d';m.fillRect(0,y,VW,1)}
    let luz=null;if(!fim&&vez>=0&&t>=V.PASSEIA-1.4)luz=t<V.PASSEIA?[VW/2+Math.sin(t*2)*VW*.3,pos[0][1]]:t>=acha[vez]?pos[R.indexOf(imp[vez])]:rota(vez,t);
    R.forEach((i,a)=>{const[x,y]=pos[a],[lisa,masc]=traje(i,e),ehImp=imp.includes(i),pego=ehImp&&pegos.includes(i),perto=luz&&Math.hypot(luz[0]-x,(luz[1]-y)*.6)<15,d=x<VW/2?1:-1;let q=0,dy=0,c=lisa;
      if(fim){if(e.anulada)c=ehImp?masc:lisa;else if(ganhou(i)){q=18;dy=p2?0:-Math.abs(Math.sin((t-FIMF)*7+a*.9))*9;c=ehImp?masc:lisa}else q=17}
      else if(pego){const j=imp.indexOf(i),u=t-acha[j];c=masc;q=u<2.4&&!p2?18:0;dy=u<2.4&&!p2?-Math.abs(Math.sin(u*15))*4:0}
      else if(perto){q=15;dy=p2?0:-2}else dy=p2?0:Math.round(Math.sin(t*2.2+a*1.7)*.6);
      m.fillStyle='rgba(8,3,20,.45)';m.beginPath();m.ellipse(Math.round(x),y+1,13,3,0,0,V2);m.fill();quadro(c,q,x,y+dy+1,d)});
    /* escuro em volta das luzes */
    b.globalCompositeOperation='source-over';b.clearRect(0,0,VW,VH);b.fillStyle=`rgba(7,3,20,${fim?.10:.80})`;b.fillRect(0,0,VW,VH);b.globalCompositeOperation='destination-out';
    const foco=(x,y,r,al)=>{b.globalAlpha=al;b.beginPath();b.moveTo(x-5,-4);b.lineTo(x+5,-4);b.lineTo(x+r,y-6);b.lineTo(x-r,y-6);b.fill();b.beginPath();b.ellipse(x,y-6,r,7,0,0,V2);b.fill();b.globalAlpha=1};
    if(!fim){for(const i of pegos){const[x,y]=pos[R.indexOf(i)];foco(x,y,20,.62)}if(luz){foco(luz[0],luz[1],25,.35);foco(luz[0],luz[1],20,.9)}}m.drawImage(br,0,0);
    if(!fim){m.globalCompositeOperation='multiply';for(const i of pegos){if(t<acha[imp.indexOf(i)]+1.1)continue;const[x,y]=pos[R.indexOf(i)];m.fillStyle='#ff6a7c';m.beginPath();m.moveTo(x-5,-4);m.lineTo(x+5,-4);m.lineTo(x+20,y);m.lineTo(x-20,y);m.fill()}m.globalCompositeOperation='source-over'}
    /* clarão da foto na hora do flagra */
    for(const j in acha){const u=t-acha[j];if(u>=0&&u<.28&&!p2){m.fillStyle=`rgba(255,255,255,${(1-u/.28)*.95})`;m.fillRect(0,0,VW,VH)}}
    if(fim&&!e.anulada&&!p2)for(const[a,c,o,v,cor]of papel){const u=(t-FIMF)*v*.5+c-1;if(u<0)continue;m.fillStyle=cor;m.fillRect(Math.round((a+Math.sin(t*2+o)*.02)*VW),Math.round((u%1.05)*VH),2,Math.sin(t*9+o)>0?3:2)}
    g.imageSmoothingEnabled=false;g.drawImage(mu,0,0,VW,VH,0,0,VW*k,VH*k);
    const s=pegos.join()+fim;if(s!==marca){marca=s;nomes.forEach((l,i)=>{l.classList.toggle('pego',pegos.includes(R[i])||fim&&imp.includes(R[i]));l.classList.toggle('venceu',fim&&ganhou(R[i])&&!e.anulada)})}};
  return f;
}
return{M,V,explica,carta,vota,atualiza,revela,fecha,prepara,aberta:()=>tela&&!!caixa,_:()=>({t:agora(),tela})};
})();
