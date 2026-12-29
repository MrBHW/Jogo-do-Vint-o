/* Rodada Maluca em duplas.
   sorteio(): título, o Pipoco explica a regra em três cartões e as duplas saem uma a uma.
   revela():  depois da pergunta, mostra dupla por dupla quem acertou; quem errou vai para o meio da tela e leva tomate.
   Tudo segue o relógio da fase, então quem reconecta entra no ponto certo. */
window.duplas=(()=>{
const B=.48,T0=2.92; /* os mesmos tempos estão em musica/duplas.py; a duração total (42 s) fica em motor.js */
const M={RODADA:T0-4*B,LETRAS:T0-3*B,BATE:T0,FAIXA:T0+2*B,SAI:T0+6*B,CARTOES:[8,17,26].map(b=>T0+b*B),FORA:T0+36.5*B,SORTEIO:T0+38*B,PASSO:8*B,PARA1:2.5*B,PARA2:4.5*B,BATEM:5*B,VOA:6*B,FIM:T0+71*B};
const X=s=>pecas.X(s), junta=a=>pecas.junta(a), lim=(x,a,b)=>Math.min(b,Math.max(a,x));
let caixa=null,t0=0,vivo=0,passo=null,classe='';
const agora=()=>(performance.now()-t0)/1000;
function move(el,de,dur,quadros,o={}){if(!el)return;const a=el.animate(quadros,{duration:dur*1000,delay:de*1000,fill:'both',easing:'linear',...o});if(jogo.parado){if(o.fill==='none'||o.iterations)a.cancel();else a.finish()}else a.currentTime=agora()*1000;return a}
const surge=(el,de,dur=.45,rot=-8)=>move(el,de,dur,[{opacity:0,transform:`scale(.2) rotate(${rot*2}deg)`},{opacity:1,transform:`scale(1.12) rotate(${-rot*.3}deg)`,offset:.6},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.3,0,.3,1)'});
const treme=(el,de,f=1)=>move(el,de,.44,[[0,0],[15,-9],[-13,8],[9,-5],[-5,3],[0,0]].map(([x,y])=>({transform:`translate(${x*f}px,${y*f}px)`})),{fill:'none',composite:'add'});
const meio=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]};
const CERTO='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#17a65a" stroke="#070713" stroke-width="8"/><path d="M27 52L44 69L75 33" fill="none" stroke="#fff" stroke-width="13"/></svg>';
const ERRADO='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#d30f34" stroke="#070713" stroke-width="8"/><path d="M32 32L68 68M68 32L32 68" stroke="#fff" stroke-width="13"/></svg>';
const TOMATE='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 22C76 12 94 32 91 56C88 82 68 93 50 91C30 93 11 80 9 56C7 32 26 12 50 22Z" fill="#e3242b" stroke="#070713" stroke-width="6"/><path d="M50 25L30 12L43 11L48 2L56 11L71 11Z" fill="#2fb56b" stroke="#070713" stroke-width="5" stroke-linejoin="round"/><path d="M24 44C26 35 32 31 38 31" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/></svg>';
/* mancha de tomate: bolha torta com escorridos e sementes */
const mancha=n=>{let s=n*7919+13;const d=()=>(s=s*16807%2147483647)/2147483647,p=Array.from({length:22},(_,i)=>{const a=i/22*Math.PI*2,r=(i%2?25:36+d()*13);return[50+Math.cos(a)*r,46+Math.sin(a)*r]});
  let c='';p.forEach((q,i)=>{const w=p[(i+1)%22],m=[(q[0]+w[0])/2,(q[1]+w[1])/2].map(v=>v.toFixed(1)).join(' ');c+=i?`Q${q.map(v=>v.toFixed(1)).join(' ')} ${m}`:`M${m}`});const z=p[0],w=p[1];c+=`Q${z.map(v=>v.toFixed(1)).join(' ')} ${((z[0]+w[0])/2).toFixed(1)} ${((z[1]+w[1])/2).toFixed(1)}Z`;
  return `<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M36 60V${92+d()*10}M58 60V${84+d()*18}" stroke="#a80f1c" stroke-width="9" stroke-linecap="round"/><path d="${c}" fill="#d81e2a" stroke="#7d0a14" stroke-width="3"/><path d="M34 38C38 32 44 30 50 31" stroke="#ff8d86" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#ffd98a">${Array.from({length:6},()=>`<ellipse cx="${(34+d()*32).toFixed(0)}" cy="${(38+d()*24).toFixed(0)}" rx="2.6" ry="1.7"/>`).join('')}</g></svg>`};
/* carinhas dos cartões da explicação */
const cara=(x,c,ok)=>`<g transform="translate(${x} 0)"><circle cx="50" cy="52" r="40" fill="${c}" stroke="#070713" stroke-width="7"/><path d="${ok?'M33 42v6M67 42v6M32 62Q50 82 68 62':'M31 38l10 9M41 38l-10 9M59 38l10 9M69 38l-10 9M34 72Q50 56 66 72'}" fill="none" stroke="#070713" stroke-width="7" stroke-linecap="round"/></g>`;
const arte=(a,b,m)=>`<svg viewBox="0 0 220 104" aria-hidden="true">${cara(0,'#ffcf4d',a)}${cara(120,'#43d9ff',b)}${m}</svg>`;
const ELO='<path d="M88 52H132" stroke="#070713" stroke-width="22" stroke-linecap="round"/><path d="M90 52H130" stroke="#fff" stroke-width="9" stroke-linecap="round"/>';
const seta=(x,c,s)=>`<path d="M${x} ${s>0?80:24}l17 ${s>0?-26:26}h-10v${s>0?-28:28}h-14v${s>0?28:-28}h-10Z" fill="${c}" stroke="#070713" stroke-width="5" stroke-linejoin="round"/>`;
const REGRA='Os dois precisam acertar. Se um errar, os dois perdem pontos.';

function monta(nome,cls){
  fecha(true);caixa=document.createElement('section');caixa.id='duplas';caixa.className=nome;classe=cls;document.body.classList.add(cls);document.body.append(caixa);return s=>caixa.querySelector(s);
}
const bloco=(d,e,id,dentro='')=>`<li class="${d.includes(id)?'minha':''}${d.length>2?' trio':''}"><div class="par">${d.map(i=>{const j=e.jogadores.find(x=>x.id===i);return `<div class="gente1" data-id="${i}">${rosto(i,j.nome,e.temas[j.tema].cor)}</div>`}).join('<b class="mais" aria-hidden="true">+</b>')}</div>${dentro}</li>`;

/* ---------- sorteio ---------- */
function sorteio(e,id){
  const q=monta('sorteio','semtela'), D=e.maluca.duplas, minha=D.find(d=>d.includes(id)), nome=i=>e.jogadores.find(j=>j.id===i).nome;
  t0=performance.now()-(e.total-e.falta+performance.now()-e.chegou);caixa.setAttribute('role','alert');caixa.dataset.n=D.length;
  caixa.innerHTML=`<h1 class="m-tit" aria-label="Rodada Maluca!"><span class="r" aria-hidden="true">RODADA</span><span class="m" aria-hidden="true">${[...'MALUCA!'].map((l,i)=>`<b><i style="color:${malucada.CORES[i]};animation-delay:${-i*.17}s">${l}</i></b>`).join('')}</span></h1><p class="d-faixa">Em duplas</p>
<img class="d-pip a" src="personagem/explica.webp" alt=""><img class="d-pip b" src="personagem/doer.webp" alt="">
<ul class="d-regras"><li>${arte(1,1,ELO)}<p>Nesta rodada, vocês jogam em dupla!</p></li><li>${arte(1,1,seta(110,'#2fd37a',-1))}<p>Os dois acertaram? <b>Os dois ganham!</b></p></li><li class="ruim">${arte(1,0,seta(110,'#ff3b4e',1))}<p>Um errou? <b>Os dois perdem pontos!</b></p></li></ul>
<div class="d-topo"><h2 class="t1">Quem joga com quem?</h2><h2 class="t2">${minha?`Você joga com ${X(junta(minha.filter(i=>i!==id).map(nome)))}!`:'Duplas formadas!'}</h2><p>${REGRA}</p></div>
<ol class="grade">${D.map(d=>bloco(d,e,id)).join('')}</ol><div class="d-raio" aria-hidden="true">${malucada.ESTRELA}</div>`;
  const tit=q('.m-tit'), pip=[...caixa.querySelectorAll('.d-pip')], regras=[...caixa.querySelectorAll('.d-regras li')];tit.style.textShadow=malucada.BORDA;
  /* medidas antes de qualquer animação */
  const W=innerWidth,H=innerHeight,cel=W<=820&&H>W,cy=H*(cel?.38:.42),grade=q('.grade'),rg=grade.getBoundingClientRect(),lis=[...grade.children].map(l=>({l,c:meio(l.querySelector('.par')),f:[...l.querySelectorAll('.gente1')].map(x=>({x,c:meio(x)}))}));
  /* título, como no outro aviso */
  move(q('.r'),M.RODADA-.28,.4,[{transform:'translateX(-130vw) skewX(-34deg)'},{transform:'translateX(3vw) skewX(12deg)',offset:.7},{transform:'none'}],{easing:'cubic-bezier(.2,.8,.3,1)'});
  [...caixa.querySelectorAll('.m-tit b')].forEach((b,i)=>{const fim=i===6;move(b,fim?T0-.19:M.LETRAS+i*B/2-.18,fim?.45:.36,[{opacity:0,transform:`${fim?'translateY(-90vh)':'translateY(-12vh)'} scale(${fim?1.6:3.1}) rotate(${(i%2?1:-1)*(24+i*5)}deg)`},{opacity:1,transform:'scale(.86) rotate(0)',offset:fim?.42:.5},{opacity:1,transform:`scale(1.12) rotate(${(i%2?-1:1)*6}deg)`,offset:.75},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.3,0,.4,1)'})});
  for(const t of[M.RODADA,T0,M.FAIXA])treme(tit,t,t===T0?1.5:.8);
  move(q('.d-faixa'),M.FAIXA-.2,.45,[{transform:'translateX(130vw) rotate(-3deg)'},{transform:'translateX(-2vw) rotate(-3deg)',offset:.45},{transform:'rotate(-3deg)'}],{easing:'cubic-bezier(.3,0,.3,1)'});
  if(jogo.parado)tit.style.display=q('.d-faixa').style.display='none';
  else for(const x of[tit,q('.d-faixa')])x.animate([{translate:'0 0'},{translate:'0 3vh',offset:.25},{translate:'0 -120vh'}],{duration:500,delay:(M.SAI-agora())*1000,fill:'forwards',easing:'cubic-bezier(.6,0,.8,.4)'}).currentTime=Math.max(0,0);
  /* o Pipoco explica; no "um errou" ele faz careta */
  const entra=(p,de,ate,saiBaixo)=>{move(p,de,ate-de,[{transform:'translateY(110%) rotate(-10deg)',offset:0,easing:'cubic-bezier(.2,1.4,.4,1)'},{transform:'none',offset:lim(.5/(ate-de),0,.4)},{transform:'none',offset:1-.35/(ate-de),easing:'cubic-bezier(.6,0,1,.6)'},{transform:saiBaixo?'translateY(110%) rotate(8deg)':'scale(.9,1.08)',offset:1}]);move(p,ate,.01,[{opacity:1},{opacity:0}],{fill:'forwards'})};
  entra(pip[0],M.SAI+.1,M.CARTOES[2],false);move(pip[1],M.CARTOES[2],.35,[{opacity:0,transform:'scale(1.12,.86)'},{opacity:1,transform:'scale(1.12,.86)',offset:.05},{opacity:1,transform:'translateY(-4%) scale(.96,1.05)',offset:.6},{opacity:1,transform:'none'}]);move(pip[1],M.FORA,.4,[{transform:'none'},{transform:'translateY(110%) rotate(8deg)'}],{fill:'forwards',easing:'cubic-bezier(.6,0,1,.6)'});
  regras.forEach((l,i)=>{const s=i%2?1:-1;move(l,M.CARTOES[i]-.3,.6,[{transform:`translateX(115vw) rotate(${s*12}deg)`},{transform:`translateX(-2vw) rotate(${-s*2}deg)`,offset:.5},{transform:'translateX(.6vw)',offset:.75},{transform:'none'}],{easing:'cubic-bezier(.3,0,.3,1)'});
    move(l,M.FORA+i*.08,.4,[{transform:'none'},{transform:`translateX(115vw) rotate(${s*10}deg)`}],{fill:'forwards',easing:'cubic-bezier(.6,0,1,.6)'})});
  if(jogo.parado){pip.forEach(p=>p.remove());q('.d-regras').remove()}
  /* duplas, uma a uma: os rostos passam rápido, param um de cada vez, se batem e a dupla vai para o lugar dela */
  surge(q('.t1'),M.SORTEIO-.4);move(q('.t1'),M.FIM-.25,.2,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.3)'}],{fill:'forwards'});surge(q('.t2'),M.FIM-.1,.5);surge(q('.d-topo p'),M.FIM+.7,.4,3);
  /* o destaque da própria dupla só aparece quando ela já saiu */
  if(!jogo.parado)caixa.querySelectorAll('li.minha').forEach(l=>{l.classList.remove('minha');l.classList.add('tua')});
  const raio=q('.d-raio'), K=Math.min(cel?W*.35:H*.29,W*.2+60)/lis[0].f[0].c[2];
  passo=[];
  lis.forEach(({l,c,f},p)=>{const s=M.SORTEIO+p*M.PASSO,dx=W/2-c[0],dy=cy-c[1],par=l.querySelector('.par');
    const onde=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${K.toFixed(3)})`;
    move(l,s-.02,.02,[{visibility:'hidden'},{visibility:'visible'}]);
    move(par,s,M.VOA-0+.45,[{opacity:0,transform:onde.replace(/scale.*/,'scale(.1)')},{opacity:1,transform:onde,offset:.3/(M.VOA+.45)},{opacity:1,transform:onde,offset:M.VOA/(M.VOA+.45),easing:'cubic-bezier(.5,-.4,.4,1)'},{opacity:1,transform:'none'}]);
    const n=f.length;f.forEach(({x},i)=>{const lado=n===2?(i?1:-1):i-1, para=s+M.PARA1+(M.PARA2-M.PARA1)*i/(n-1);
      /* espera afastado, toma distância e bate */
      move(x,s,M.BATEM+.35,[{transform:`translateX(${lado*22}%)`},{transform:`translateX(${lado*22}%)`,offset:(M.BATEM-.3)/(M.BATEM+.35)},{transform:`translateX(${lado*46}%) rotate(${lado*12}deg)`,offset:(M.BATEM-.13)/(M.BATEM+.35),easing:'cubic-bezier(.6,0,1,.6)'},{transform:`translateX(${-lado*9}%) scale(.9,1.08)`,offset:M.BATEM/(M.BATEM+.35)},{transform:'none'}]);
      move(x.firstElementChild,para,.35,[{transform:'none'},{transform:'scale(1.22) rotate(-5deg)',offset:.35},{transform:'none'}],{fill:'none'});
      passo.push({x,id:x.dataset.id,de:s,para,fila:D.slice(p).flat().filter(a=>!D[p].slice(0,i).includes(a)),minha:D[p].includes(id)&&i===n-1,seme:p*5+i*3,k:-1,ant:i?passo.at(-1):null})});
    l.querySelectorAll('.mais').forEach(m=>surge(m,s+M.BATEM-.05,.35,20));
    move(raio,s+M.BATEM-.04,.5,[{opacity:1,transform:'scale(.2) rotate(-30deg)'},{opacity:1,transform:'scale(1.5)',offset:.35},{opacity:0,transform:'scale(2.1) rotate(12deg)'}],{fill:'none'});treme(par,s+M.BATEM,.7);
    if(l.classList.contains('tua'))move(l,M.FIM,B*2,[{scale:1},{scale:1.07},{scale:1}],{iterations:8,fill:'none',easing:'ease-in-out'})});
  raio.style.top=cy+'px';
  /* no fim, as quatro ficam no meio da tela */
  const cab=q('.d-topo').getBoundingClientRect().bottom, sobra=H-cab, larga=lis.length>1&&!cel?lis.at(-1).c[0]-lis[0].c[0]+lis[0].c[2]:rg.width, z=Math.min(cel?1.02:1.4,(sobra-16)/rg.height,W*.91/larga);
  move(grade,M.FIM-.3,.6,[{transform:'none'},{transform:`translateY(${((cab+sobra/2)-(rg.top+rg.height/2)).toFixed(1)}px) scale(${z.toFixed(3)})`}],{easing:'cubic-bezier(.6,0,.2,1.15)'});
  let fogo=agora()>M.BATE?1:0, fogoFim=agora()>M.FIM?1:0, bat=passo.filter((p,i)=>agora()>p.para).length;
  const cores=Object.fromEntries(e.jogadores.map(j=>[j.id,e.temas[j.tema].cor]));
  const laco=()=>{if(!caixa)return;const t=agora();
    if(!fogo&&t>=M.BATE){fogo=1;jogo.salva(4)}if(!fogoFim&&t>=M.FIM){fogoFim=1;jogo.salva(8)}
    for(const p of passo){if(p.fim)continue;let k,i;if(t>=p.para||jogo.parado){i=p.id;p.fim=1}else if(t<p.de)i=p.fila[p.seme%p.fila.length];
      else{const r=p.para-t,T=p.para-p.de;/* freia no final */k=Math.floor((T-r+ -Math.max(0,.6-r)*.55)*13);if(k===p.k)continue;p.k=k;i=p.fila[(k+p.seme)%p.fila.length];if(p.fila.length>2&&r<.25&&i===p.id)i=p.fila[(k+p.seme+1)%p.fila.length];if(p.ant&&i===p.ant.v)i=p.fila.find(a=>a!==i)||i}
      if(p.v===i&&!p.fim)continue;p.v=i;if(p.fim&&p.minha)p.x.closest('li').classList.add('minha');const g=p.x.querySelector('img');if(g)g.src=`fotos/${i}.webp`;p.x.querySelector('figcaption').textContent=p.fim?nome(i):'?';p.x.querySelector('figure').style.setProperty('--c',cores[i]);p.x.querySelector('figure i').textContent=nome(i)[0]}
    vivo=requestAnimationFrame(laco)};
  laco();
}

/* ---------- revelação ---------- */
/* roteiro: duplas que ganharam primeiro; as que perderam ficam para o fim, com o culpado no centro */
function roteiro(e){
  const J=i=>e.jogadores.find(j=>j.id===i), bom=j=>!!j.resp&&j.resp.op===e.pergunta.certa;let t=1.7;
  const R=e.maluca.duplas.map(d=>{const g=d.map(J);return{d,g,ruins:g.filter(j=>!bom(j)),bons:g.filter(bom)}}).sort((a,b)=>(a.ruins.length?1+b.g.length-a.ruins.length:0)-(b.ruins.length?1+a.g.length-b.ruins.length:0));
  for(const p of R){p.de=t;p.ordem=[...p.bons,...p.ruins];p.carimbos=p.ordem.map((j,i)=>[j,t+.75+i*.8]);const u=p.carimbos.at(-1)[1];
    if(p.ruins.length){p.foco=u+.6;p.tomates=[.95,1.3,1.6].map(x=>p.foco+x);p.volta=p.foco+2.9;p.vered=p.volta+.35;t=p.vered+1.2}else{p.vered=u+.55;t=p.vered+1.2}}
  return{R,fim:t+.1,bom,culpados:R.flatMap(p=>p.ruins)};
}
function revela(e,id){
  const {R,fim,bom,culpados}=roteiro(e), q=monta('revela','vexame'), c=e.pergunta.certa, n=culpados.map(j=>j.nome);t0=performance.now()-e.faz-(performance.now()-e.chegou);passo=null;
  if(id==null)caixa.classList.add('roger');
  const dos=a=>junta(a.map(x=>'do '+X(x))), foi=p=>p.ruins.length===1?(p.ruins[0].resp?`Foi o ${X(p.ruins[0].nome)}!`:`O ${X(p.ruins[0].nome)} dormiu no ponto!`):`Foram ${junta(p.ruins.map(j=>'o '+X(j.nome)))}!`;
  const final=!n.length?'Ninguém errou!':n.length>3?'Que vergonha, hein?':`A culpa é ${dos(n)}!`;
  caixa.innerHTML=`<div class="v-topo"><p class="certa2">Resposta certa: <b>${pecas.LET[c]}, ${X(e.pergunta.ops[c])}</b></p><h2 class="t1">Quem segurou a dupla?</h2><h2 class="t2">${final}</h2></div>
<ol class="grade">${R.map(p=>bloco(p.d,e,id,`<div class="v-fim ${p.ruins.length?'ruim':'bom'}"><b>${p.ruins.length?p.ruins.length===p.g.length?(p.g.length>2?'Todos erraram':'Os dois erraram'):'Perderam juntos':'Ganharam juntos'}</b><span>${p.g.map(j=>`<i>${X(j.nome)} <strong>${pecas.sinal(j.ganho)}</strong></i>`).join('')}</span></div>`)).join('')}</ol>
${R.map((p,i)=>p.ruins.length?`<p class="v-foi" data-p="${i}">${foi(p)}</p>`:'').join('')}<img class="d-pip rindo" src="personagem/${n.length?'festa':'orgulhoso'}.webp" alt="">`;
  const W=innerWidth,H=innerHeight,cel=W<=820&&H>W,lis=[...q('.grade').children],med=new Map([...caixa.querySelectorAll('.gente1')].map(x=>[x.dataset.id,meio(x.querySelector('.rosto span'))])), camadas=[{nome:'suspense',em:0,vol:.7,musica:1,ate:fim}];
  surge(q('.certa2'),.1);surge(q('.t1'),.5);move(q('.t1'),fim-.25,.2,[{opacity:1},{opacity:0,transform:'scale(1.3)'}],{fill:'forwards'});surge(q('.t2'),fim-.05,.55);treme(q('.grade'),fim,.8);
  lis.forEach((l,i)=>move(l,.5+i*.12,.45,[{opacity:0,transform:`translateX(${i%2?60:-60}vw) rotate(${i%2?9:-9}deg)`},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.2,.9,.3,1.1)'}));
  const roger=id==null, cy=H*(cel?.42:roger?.43:.47);
  R.forEach((p,i)=>{const l=lis[i];l.dataset.p=i;
    move(l,p.de,.3,[{scale:1},{scale:1.05}],{fill:'none'});
    for(const [j,t] of p.carimbos){const x=l.querySelector(`[data-id="${j.id}"]`),em=document.createElement('em');em.innerHTML=bom(j)?CERTO:ERRADO;x.querySelector('.rosto span').append(em);
      move(em,t-.185,.42,[{opacity:0,transform:'scale(4.2) rotate(-60deg)'},{opacity:1,transform:'scale(.82)',offset:.44},{opacity:1,transform:'scale(1.15) rotate(-6deg)',offset:.72},{opacity:1,transform:'none'}],{easing:'cubic-bezier(.5,0,.4,1)'});
      treme(x,t,bom(j)?.35:.8);camadas.push({som:'golpe',em:t},{nome:bom(j)?'certo':'erro',em:t+.02,vol:.8})}
    surge(l.querySelector('.v-fim'),p.vered,.4,4);
    if(!p.ruins.length)return;
    /* o culpado cresce até o meio da tela e leva tomate; o resto apaga */
    const m=p.ruins.length, alvo=Math.min(H*(cel?.30:roger?.38:.44),W*.80/m*(cel?.82:.62)), dur=p.volta+.5-p.foco, o=x=>x/dur;
    [...lis,q('.v-topo')].forEach(y=>{if(y!==l)move(y,p.foco,dur,[{opacity:1},{opacity:.12,offset:o(.35)},{opacity:.12,offset:o(dur-.4)},{opacity:1}],{fill:'none'})});
    move(l,p.foco,dur,[{zIndex:5},{zIndex:5}],{fill:'none'});
    [...l.querySelectorAll('.gente1,.mais')].forEach(y=>{if(!p.ruins.some(j=>j.id===y.dataset.id))move(y,p.foco,dur,[{opacity:1},{opacity:.12,offset:o(.35)},{opacity:.12,offset:o(dur-.4)},{opacity:1}],{fill:'none'})});
    p.ruins.forEach((j,a)=>{const x=l.querySelector(`[data-id="${j.id}"]`),[mx,my,mw]=med.get(j.id),k=alvo/mw,cx=W*(a+.5)/m*(m>1?.8:1)+(m>1?W*.1:0),vai=`translate(${(cx-mx).toFixed(1)}px,${(cy-my).toFixed(1)}px) scale(${k.toFixed(3)})`;
      const zoom=x.querySelector('.rosto');zoom.style.transformOrigin='50% '+(mw/2+(zoom.querySelector('span').offsetTop))+'px';
      move(zoom,p.foco,dur,[{transform:'none',easing:'cubic-bezier(.3,0,.2,1.2)'},{transform:vai,offset:o(.5)},{transform:vai+' rotate(-2deg)',offset:o(dur-.5),easing:'cubic-bezier(.5,0,.3,1)'},{transform:'none'}],{fill:'none'});
      p.tomates.forEach((t,b)=>{const tt=t+a*.12,[px,py]=[[.20,.22],[.84,.50],[.30,.88]][b],s=document.createElement('u');s.style.cssText=`left:${px*100}%;top:${py*100}%`;s.innerHTML=mancha(b+a*3+i*5+1);zoom.querySelector('span').insertBefore(s,zoom.querySelector('em'));
        move(s,tt,.22,[{opacity:0,transform:'translate(-50%,-50%) scale(.3)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.25,.9)',offset:.5},{opacity:1,transform:'translate(-50%,-50%)'}]);
        if(!jogo.parado){const f=document.createElement('u');f.className='voa';f.innerHTML=TOMATE;caixa.append(f);const fx=cx+(px-.5)*alvo,fy=cy+(py-.5)*alvo,ox=b%2?W*1.08:-W*.08;
          move(f,tt-.5,.5,[{opacity:1,transform:`translate(${ox}px,${H*1.05}px) translate(-50%,-50%) scale(1.5) rotate(0)`,easing:'cubic-bezier(.2,.6,.6,1)'},{transform:`translate(${(ox+fx)/2}px,${fy-H*.18}px) translate(-50%,-50%) scale(1.15) rotate(${b%2?-260:260}deg)`,offset:.6,easing:'cubic-bezier(.4,0,.9,.6)'},{opacity:1,transform:`translate(${fx}px,${fy}px) translate(-50%,-50%) scale(.75) rotate(${b%2?-430:430}deg)`}],{fill:'none'})}
        treme(x,tt,.9);camadas.push({nome:'tomate',em:tt-.03,vol:1})})});
    const f=q(`.v-foi[data-p="${i}"]`);move(f,p.foco+.35,p.volta-p.foco-.35,[{opacity:0,transform:'scale(2.6) rotate(8deg)'},{opacity:1,transform:'scale(.94) rotate(-4deg)',offset:.10},{opacity:1,transform:'rotate(-3deg)',offset:.16},{opacity:1,transform:'rotate(-3deg)',offset:.92},{opacity:0,transform:'scale(.6) rotate(-3deg)',offset:1}]);
  });
  const rindo=q('.rindo');move(rindo,fim,.7,[{transform:'translateY(115%) rotate(-20deg)'},{transform:'translateY(-8%) rotate(6deg)',offset:.6},{transform:'none'}],{easing:'cubic-bezier(.2,.8,.3,1)'});move(rindo,fim+.8,.7,[{transform:'none'},{transform:'translateY(-5%) rotate(4deg)'},{transform:'none'},{transform:'translateY(-5%) rotate(-4deg)'},{transform:'none'}],{iterations:40,fill:'none',composite:'add'});
  camadas.push({som:'golpe',em:fim});
  let ok=agora()>fim;const laco=()=>{if(!caixa)return;if(!ok&&agora()>=fim){ok=1;caixa.classList.add('acabou');if(!n.length)jogo.salva(12)}vivo=requestAnimationFrame(laco)};laco();
  return camadas;
}
function fecha(ja){
  cancelAnimationFrame(vivo);if(!caixa)return;document.body.classList.remove(classe);const c=caixa;caixa=null;
  if(ja||jogo.parado)c.remove();else{c.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.2)'}],{duration:320,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'});setTimeout(()=>c.remove(),320)}
}
return{M,roteiro,sorteio,revela,fecha};
})();
