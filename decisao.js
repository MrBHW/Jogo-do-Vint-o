/* A grande final (nível 30): uma pergunta só, sem relógio. O primeiro que responder arrisca tudo: dobra os pontos ou zera; aí os outros têm 60 segundos.
   explica(): título e as regras, uma por vez.   conta(): 5, 4, 3…   pergunta(): a disputa de coragem.   revela(): dobrou ou zerou?, e depois o resultado de todos.
   Cada peça com data-de/data-ate aparece e some sozinha conforme o relógio da fase, então quem recarrega entra no ponto certo. */
window.decisao=(()=>{
const B=.48,T0=2.92,z=b=>T0+b*B; /* os mesmos tempos estão em musica/decisao.py; a duração total (57 s) fica em motor.js */
const M={RODADA:z(-4),LETRAS:z(-3),BATE:T0,FAIXA:z(2),SAI:z(8),C1:z(9),C2:z(24),C3:z(41),X2:z(46),ZERO:z(52),C4:z(63),C5:z(81),FINAL:z(99),FIM:z(112)};
const V={DECIDE:6,CONTA:7.2,DURA:2.4,GERAL:13,SOZINHA:4};
const {X,num,sinal,LET,junta}=pecas, plural=(n,a,b)=>n===1?a:b;
let caixa=null,tela='',E=null,eu=null,t0=0,vivo=0,mira=null,mandou=false,quemAntes=null,feitos=new Set(),som0=0;
const agora=()=>(performance.now()-t0)/1000, q=s=>caixa.querySelector(s), qq=s=>[...caixa.querySelectorAll(s)], J=i=>E.jogadores.find(j=>j.id===i), nome=i=>i===eu?'Você':X(J(i).nome);
const foto=(i,c='')=>`<span class="x-foto ${c}" style="--c:${E.temas[J(i).tema].cor}"><i>${X(J(i).nome[0])}</i><img src="fotos/${i}.webp" alt="" onerror="this.remove()"></span>`, retrato=i=>rosto(i,i===eu?'Você':J(i).nome,E.temas[J(i).tema].cor);
const na=()=>E.jogadores.filter(j=>j.noJogo), em=(de,ate=1e6)=>`data-de="${de.toFixed(2)}" data-ate="${ate.toFixed(2)}"`;
const resta=()=>Math.max(0,E.pausado?E.falta:E.falta-(performance.now()-E.chegou));

function monta(nomeTela,e,id){
  fecha(true);E=e;eu=id;tela=nomeTela;feitos=new Set();
  caixa=document.createElement('section');caixa.id='decisao';caixa.className='f-'+tela+(id==null?' roger':'');document.body.classList.add('fin','fin-'+tela);document.body.append(caixa)}
function fecha(ja){
  cancelAnimationFrame(vivo);if(!caixa)return;document.body.classList.remove('fin','fin-'+tela);const c=caixa;caixa=null;tela='';
  if(ja||jogo.parado)c.remove();else{c.style.pointerEvents='none';c.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});setTimeout(()=>c.remove(),260)}}
/* liga e desliga as peças conforme o relógio */
function passo(cada){
  const pecasT=qq('[data-de]').map(el=>({el,de:+el.dataset.de,ate:+el.dataset.ate,on:null})), dona=caixa;
  const f=()=>{if(caixa!==dona)return;const t=agora();for(const p of pecasT){const on=t>=p.de&&t<p.ate;if(on!==p.on){p.el.classList.toggle('vez',on);p.el.classList.toggle('foi',!on&&p.on===true);p.on=on}}cada?.(t);vivo=requestAnimationFrame(f)};f()}
const umaVez=(k,t,quando,f)=>{if(t>=quando&&!feitos.has(k)){feitos.add(k);if(t<quando+.6)f()}};

/* ---------- desenhos dos cartões ---------- */
const S='stroke="#070713" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';
const relogio=(txt,risco='')=>`<svg viewBox="0 0 200 170" aria-hidden="true"><path d="M88 8h24v18h-24ZM146 34l14-12M54 34L40 22" fill="#ffcf4d" ${S}/><circle cx="100" cy="94" r="64" fill="#fff" ${S}/><text x="100" y="112" text-anchor="middle" style="font:italic 900 54px Archivo,sans-serif;fill:#070713">${txt}</text>${risco}</svg>`;
const SEMRELOGIO=relogio('',`<path d="M100 94V54M100 94l26 14" fill="none" ${S}/><g class="f-xis"><path d="M46 40L154 148M154 40L46 148" stroke="#070713" stroke-width="30" stroke-linecap="round"/><path d="M46 40L154 148M154 40L46 148" stroke="#d30f34" stroke-width="17" stroke-linecap="round"/></g>`);
const cara=(x,y,r,c,boca)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c}" ${S}/><path d="M${-r*.34} ${-r*.2}v${r*.14}M${r*.34} ${-r*.2}v${r*.14}${boca}" fill="none" ${S}/></g>`;
const PRIMEIRO=`<svg viewBox="0 0 280 170" aria-hidden="true"><path d="M30 164H250" ${S}/><g class="f-pula">${cara(140,58,38,'#ffcf4d','M-14 12Q0 28 14 12')}<text x="140" y="146" text-anchor="middle" style="font:italic 900 54px Archivo,sans-serif;fill:#d30f34;stroke:#070713;stroke-width:9;paint-order:stroke">1º</text></g>${cara(48,122,26,'#43d9ff','M-8 11h16')}${cara(232,122,26,'#2fd37a','M-8 11h16')}</svg>`;
const NINGUEM=`<svg viewBox="0 0 280 150" aria-hidden="true">${cara(80,76,46,'#43d9ff','M-14 20Q0 8 14 20')}${cara(200,76,46,'#ff8fd0','M-14 20Q0 8 14 20')}<path d="M140 30v50M140 108v2" stroke="#070713" stroke-width="26" stroke-linecap="round"/><path d="M140 30v50M140 108v2" stroke="#ffcf4d" stroke-width="13" stroke-linecap="round"/></svg>`;

/* ==================== EXPLICAÇÃO ==================== */
function explica(e,id){
  monta('explica',e,id);t0=performance.now()-(e.total-e.falta+performance.now()-e.chegou);const L=(l=>l.length?l:na())(na().filter(j=>j.online));
  const pip=(p,de,ate)=>`<img class="f-pip" src="personagem/${p}.webp" alt="" ${em(de,ate)}>`, cartao=(svg,txt,de,ate)=>`<div class="f-cartao" ${em(de,ate)}>${svg}<p>${txt}</p></div>`;
  caixa.innerHTML=`<div class="f-abre" ${em(0,M.SAI)}><h1 class="m-tit" aria-label="A grande final!"><span class="r" aria-hidden="true">A GRANDE</span><span class="m" aria-hidden="true">${[...'FINAL!'].map((l,i)=>`<b><i style="animation-delay:${-i*.17}s">${l}</i></b>`).join('')}</span></h1><p class="f-faixa" ${em(M.FAIXA,M.SAI)}>Uma pergunta decide tudo</p></div>
${pip('explica',M.SAI+.2,M.C2)}${pip('tenso',M.C2,M.C3)}${pip('explica',M.C3,M.C4)}${pip('festa',M.C4,M.C5)}${pip('semgraca',M.C5,M.FINAL)}
${cartao(SEMRELOGIO,'É a última pergunta do jogo, e ela é difícil. <b>Ela começa sem relógio!</b>',M.C1,M.C2-.2)}
${cartao(PRIMEIRO,'O <b>primeiro</b> que responder <b>arrisca todos os pontos!</b>',M.C2,M.C3-.2)}
<div class="f-cartao" ${em(M.C3,M.C4-.2)}><div class="f-lados"><div class="bom"><span>O primeiro acertou?</span><b>Dobra tudo!</b><strong ${em(M.X2,M.C4-.2)}>x2</strong></div><div class="mal"><span>O primeiro errou?</span><b>Perde tudo!</b><strong ${em(M.ZERO,M.C4-.2)}>0</strong></div></div><p>Vale o <b>total de pontos</b> dele, não só o desta pergunta.</p></div>
${cartao(relogio('60'),'Aí o relógio liga: os outros têm <b>60 segundos</b> para responder <b>sem risco</b>, valendo pontos normais.',M.C4,M.C5-.2)}
${cartao(NINGUEM,'Só que alguém precisa ser o primeiro. <b>Enquanto ninguém arriscar, o jogo não anda!</b>',M.C5,M.FINAL-.2)}
<div class="f-quem" ${em(M.FINAL)}><h2>Quem tem coragem?</h2><ol style="--n:${L.length};--m:${Math.ceil(L.length/2)}">${L.map(j=>`<li>${retrato(j.id)}</li>`).join('')}</ol></div>`;
  const tit=q('.m-tit');tit.style.textShadow=malucada.BORDA;
  if(!jogo.parado){const mv=(el,de,dur,k,o={})=>{const a=el.animate(k,{duration:Math.round(dur*1000),delay:Math.round(de*1000),fill:'both',...o});a.currentTime=agora()*1000};
    mv(q('.r'),M.RODADA-.28,.4,[{transform:'translateX(-130vw) skewX(-34deg)'},{transform:'translateX(3vw) skewX(12deg)',offset:.7},{transform:'none'}],{easing:'cubic-bezier(.2,.8,.3,1)'});
    qq('.m-tit b').forEach((b,i)=>{const fim=i===5;mv(b,fim?T0-.19:M.LETRAS+i*B/2-.18,fim?.45:.36,[{opacity:0,transform:`${fim?'translateY(-90vh)':'translateY(-12vh)'} scale(${fim?1.6:3.1}) rotate(${(i%2?1:-1)*(24+i*5)}deg)`},{opacity:1,transform:'scale(.86)',offset:.5},{opacity:1,transform:'scale(1.12)',offset:.75},{opacity:1,transform:'none'}])})}
  const li=qq('.f-quem li');let k0=-1;
  passo(t=>{umaVez('fogo',t,M.BATE,()=>jogo.salva(5));const k=t<M.FINAL+.8?-1:Math.floor((t-M.FINAL-.8)/.36);if(k!==k0){k0=k;li.forEach((l,i)=>l.classList.toggle('luz',k>=0&&i===(k*5+(k*k%3))%li.length))}});
}
/* ==================== 5, 4, 3… ==================== */
function conta(e,id){monta('conta',e,id);t0=performance.now();caixa.innerHTML='<h2>Quem vai ser o primeiro?</h2><b class="f-num"></b>';const n=q('.f-num');passo(()=>{const s=''+Math.max(1,Math.ceil(resta()/1000));if(n.textContent!==s){n.textContent=s;if(!jogo.parado)n.animate([{transform:'scale(1.6)',opacity:.2},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,1.4,.4,1)'})}})}

/* ==================== A PERGUNTA ==================== */
function pergunta(e,id){
  monta('pergunta',e,id);t0=performance.now();mira=null;mandou=false;quemAntes=e.maluca.quem;const rg=id==null;
  caixa.innerHTML=`<div class="f-perg quadro"><div><p>A pergunta final</p><h2>${X(e.pergunta?.texto||'')}</h2></div><time></time></div>
<ul class="f-ops">${(e.pergunta?.ops||[]).map((o,i)=>`<li><button type="button" data-n="${i}" ${rg?'disabled':''} class="${rg&&i===e.pergunta.certa?'gaba':''}"><b>${LET[i]}</b><span>${X(o)}</span></button></li>`).join('')}</ul>
<div class="f-risco" role="status"></div><ol class="f-gente">${na().map(j=>`<li data-id="${j.id}">${foto(j.id)}<b>${nome(j.id)}</b></li>`).join('')}</ol>`;
  caixa.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.n!=null)toca(+b.dataset.n);else if(b.dataset.f==='vai')envia();else if(b.dataset.f==='nao'){mira=null;pinta()}});
  const t=q('time');passo(()=>{/* sem relógio até alguém arriscar; o lugar dele fica guardado, para as opções não saírem do lugar quando ele aparecer */
    const s=E.livre?60:Math.ceil(resta()/1000);if(t.textContent!==''+s)t.textContent=s;t.classList.toggle('sem',!!E.livre);t.classList.toggle('fim',!E.livre&&s<=10)});pinta()}
const minha=()=>eu==null?null:J(eu).resp;
/* primeiro toque escolhe; enquanto ninguém arriscou, é preciso confirmar. Depois que alguém arriscou, um toque já responde */
function toca(op){if(!caixa||tela!=='pergunta'||eu==null||mandou||minha()||E.pausado||!E.pergunta?.ops[op])return;
  if(E.maluca.quem||mira===op){mira=op;return envia()}mira=op;pinta()}
function envia(){if(mira==null||mandou||minha()||E.fase!=='pergunta')return;mandou=true;rede.manda({t:'responde',op:mira,nivel:E.nivel});pinta()}
function pinta(){
  const quem=E.maluca.quem,r=minha(),escolha=r?r.op:mandou?mira:null,p=eu==null?0:J(eu).pontos,n=na().filter(j=>j.respondeu).length,tot=na().length,d=quem&&J(quem);let h,c='';
  qq('[data-n]').forEach((b,i)=>{b.classList.toggle('mira',escolha==null&&mira===i);b.classList.toggle('minha',escolha===i);if(eu!=null)b.disabled=escolha!=null;b.parentNode.classList.toggle('apaga',escolha!=null&&escolha!==i)});
  qq('.f-gente li').forEach(l=>{const j=J(l.dataset.id);l.classList.toggle('foi',j.respondeu);l.classList.toggle('ousado',j.id===quem);l.classList.toggle('fora',!j.online)});
  if(escolha!=null&&(quem===eu||!quem)){c='meu';h=`<p><b>Você arriscou tudo!</b> Agora é torcer. ${n} de ${tot} já responderam.</p>`}
  else if(escolha!=null)h=`<p><b>Resposta enviada, sem risco.</b> ${n} de ${tot} já responderam.</p>`;
  else if(quem){c='livre';h=`${foto(quem)}<p><b>${X(d.nome)} arriscou ${d.pontos>0?num(d.pontos)+' pontos':'tudo'}!</b> ${eu==null?`${n} de ${tot} já responderam.`:'Agora é sem risco: responda valendo até 1.000.'}</p>`}
  else if(mira!=null){c='arma';h=`<p><b>Arriscar ${p>0?`seus ${num(p)} pontos`:'tudo'} na ${LET[mira]}?</b> Não dá para voltar atrás.</p><span class="f-bts"><button type="button" class="bt" data-f="nao">Pensar melhor</button><button type="button" class="bt forte" data-f="vai">Arriscar tudo!</button></span>`}
  else h=`<p><b>Ninguém arriscou ainda.</b> ${eu==null?'O primeiro que responder dobra ou perde tudo.':'O primeiro que responder:'}</p>${eu==null?'':`<span class="f-chips"><i class="bom">acertou <b>${p>=500?num(p*2):'até 1.000'}</b></i><i class="mal">errou <b>${num(Math.min(0,p))}</b></i></span>`}`;
  const el=q('.f-risco');if(el._h!==h+c){el._h=h+c;el.className='f-risco '+c;el.innerHTML=h}}
/* alguém arriscou: faixa atravessa a tela */
function raio(id){const f=document.createElement('div');f.className='f-raio';f.innerHTML=`${foto(id)}<p>${nome(id)} arriscou tudo!<small>${eu===id?'Os outros têm':eu==null?'Agora são':'Você tem'} 60 segundos${eu===id||eu==null?'':' para responder'}</small></p>`;caixa.append(f);window.som?.ja?.('final-arrisca');setTimeout(()=>f.classList.add('sai'),2300);setTimeout(()=>f.remove(),2700);if(!jogo.parado)qq('.f-perg,.f-ops,.f-risco').forEach(x=>x.animate([0,-9,8,-5,3,0].map(v=>({transform:`translateX(${v}px)`})),{duration:380}))}
function atualiza(e){if(!caixa)return;E=e;if(tela!=='pergunta')return;const novo=e.maluca.quem&&!quemAntes;quemAntes=e.maluca.quem;if(e.maluca.quem&&e.maluca.quem!==eu&&!mandou)mira=null;pinta();if(novo)raio(e.maluca.quem)}

/* ==================== RESULTADO ==================== */
function revela(e,id){
  monta('resposta',e,id);t0=performance.now()-e.faz-(performance.now()-e.chegou);
  const g=e.pergunta,quem=e.maluca.quem,anul=e.anulada,ok=i=>J(i).resp?.op===g.certa,certo=quem&&ok(quem),d=quem&&J(quem),fim=anul?0:quem?V.GERAL:V.SOZINHA,meu=id==null?null:J(id);
  const tit=anul?'Pergunta anulada':id!=null&&id===quem?(certo?'Você dobrou tudo!':'Você perdeu tudo…'):meu?(ok(id)?'Você acertou!':meu.resp?'Errou, mas sem risco':'Você não respondeu'):quem?`${X(d.nome)} ${certo?'dobrou os pontos!':'perdeu tudo!'}`:'Ninguém arriscou';
  const outros=na().filter(j=>j.id!==quem);
  caixa.innerHTML=`${anul?'':quem?`<div class="f-duelo" ${em(0,fim)}><h2 class="f-t1" ${em(0,V.DECIDE)}>${nome(quem)} arriscou tudo…</h2><div class="f-pes">${retrato(quem)}<div><p class="f-op">e escolheu <b>${LET[d.resp.op]}: ${X(g.ops[d.resp.op])}</b></p><strong class="f-pts" ${em(V.DECIDE+.35,fim)}>${certo?'Dobrou!':'Zerou!'}</strong><p class="f-segredo" ${em(V.CONTA,fim)}>${certo?'Com quantos pontos ficou?':'E em que lugar ficou?'} <b></b></p></div></div><p class="f-selo ${certo?'bom':'mal'}" ${em(V.DECIDE,fim)}>${certo?'Acertou!':'Errou!'}</p><img class="f-pipr" src="personagem/${certo?'festa':'doer'}.webp" alt="" ${em(V.DECIDE,fim)}></div>`
    :`<div class="f-duelo f-nada" ${em(0,fim)}><img src="personagem/dormiu.webp" alt=""><h2>Ninguém teve coragem!</h2></div>`}
<div class="f-geral" ${em(fim)}><h2>${tit}</h2><p class="f-certa">${anul?'O Roger anulou esta pergunta. Os pontos voltaram ao que eram.':`<b>${LET[g.certa]}: ${X(g.ops[g.certa])}.</b> ${X(g.porque||'')}`}</p>${anul?'':`<ol style="--n:${na().length};--m:${Math.ceil(na().length/2)}">${(quem?[d]:[]).concat(outros).map(j=>`<li class="${j.id===quem?'ousado ':''}${ok(j.id)?'bom':j.resp?'mal':'nada'}">${foto(j.id)}<b>${nome(j.id)}</b><span>${j.id===quem?(certo?'dobrou':'zerou'):j.resp?LET[j.resp.op]:'nada'}</span><strong>${ok(j.id)?'Acertou':j.resp?'Errou':'–'}</strong></li>`).join('')}</ol><p class="f-aviso">Os pontos e as posições? Só no pódio!</p>`}</div>`;
  const roda=q('.f-segredo b');let trocou=0;
  passo(t=>{caixa.classList.toggle('certo',!!quem&&!anul&&t>=V.DECIDE&&certo);caixa.classList.toggle('errado',!!quem&&!anul&&t>=V.DECIDE&&!certo);caixa.classList.toggle('treme',!!quem&&!anul&&t<V.DECIDE&&t>1.2);
    /* os algarismos giram… e param em interrogações: o total só aparece no pódio */
    if(roda&&t>=V.CONTA&&t-trocou>.05){trocou=t;const u=(t-V.CONTA)/V.DURA,s=[0,1,2,3,4].map(i=>u>=(i+1)/5||jogo.parado?'?':Math.floor(Math.random()*10));const x=certo?s[0]+''+s[1]+'.'+s.slice(2).join(''):(s[4]==='?'?'?':1+s[4]%na().length)+'º';if(roda.textContent!==x)roda.textContent=x}
    if(quem&&!anul&&certo){umaVez('a',t,V.DECIDE,()=>jogo.salva(8));umaVez('b',t,V.CONTA+V.DURA,()=>jogo.salva(12))}});
  return anul?[]:!quem?[{nome:'erro',em:0}]:[{nome:'final-tensao',em:0},{som:'golpe',em:V.DECIDE-.02},{nome:certo?'final-dobra':'final-zera',em:V.DECIDE}];
}
return{M,V,explica,conta,pergunta,atualiza,revela,fecha,toca,_:()=>({t:agora(),tela,mira,mandou})};
})();
