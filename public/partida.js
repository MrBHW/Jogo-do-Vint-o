/* Telas do jogador durante a partida e a direção de cena (fundo e som), que também vale para o painel do Roger. */
{
const {X,num,sinal,LET,rank,quadro,niveis}=pecas, $=i=>document.getElementById(i);
const poe=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h;return true}};
document.body.insertAdjacentHTML('beforeend','<section id="partida" class="tela" aria-label="Partida"><div class="topo" id="jtopo"></div><div class="miolo" id="jcorpo"></div></section><div id="corte" aria-hidden="true"><i></i><i></i></div>');
let E=null, eu=null, escolha=null, faseAntes='';

/* ---------- direção de cena ---------- */
/* momentos em que a roda cruza cada divisória, na mesma curva da animação */
function cliques(fim,fatias){
  const bz=(s,a,b)=>3*(1-s)**2*s*a+3*(1-s)*s*s*b+s**3, k=360/fatias, out=[];
  for(let a=k;a<fim;a+=k){let lo=0,hi=1;for(let i=0;i<30;i++){const m=(lo+hi)/2;bz(m,.62,1)<a/fim?lo=m:hi=m}out.push([bz(lo,.12,.12)*5.2,.35+.65*a/fim])}
  return out;
}
const CENA={contagem:'relogio',pergunta:'relogio',resposta:'relogio',placar:'taca',fim:'taca'};
let chave='', cenaAtual='mar';
function troca(c){
  if(c===cenaAtual)return;cenaAtual=c;
  if(jogo.parado)return jogo.cena(c);
  const k=$('corte');k.className='vai '+c;
  setTimeout(()=>jogo.cena(c),330);setTimeout(()=>k.className='',900);
}
window.dirige=function(e,id){
  const f=e.fase;troca(CENA[f]||'mar');
  const k=f+e.nivel+e.pausado;if(k===chave)return;chave=k;
  const ja=(e.total-e.falta+performance.now()-e.chegou)/1000;
  som.fundo(f==='sala');
  if(e.pausado||f==='sala')som.cala(.12);
  /* placar é mudo; só a troca de líder tem som, o do novo primeiro lugar */
  else if(f==='placar'){const q=tempoLider(e);if(e.troca)som.toca('lider-'+e.lider,e.faz/1000-q,e.troca.de?[[-.13,1,'golpe']]:[]);else som.cala(.12)}
  else if(f==='fim'){if(e.lider)som.toca('lider-'+e.lider,e.faz/1000-.5);else som.cala(.12)}
  else if(f==='roleta'){const ids=Object.keys(e.temas);som.toca('roleta',ja,cliques(pecas.giro(ids,e.tema),ids.length))}
  else if(f==='contagem'||f==='pergunta')som.toca(f,ja);
  else if(f==='resposta'){const m=e.jogadores.find(j=>j.id===id);som.toca(!m||m.resp&&m.resp.op===e.pergunta.certa?'certo':'erro')}
};

/* ---------- telas do jogador ---------- */
const boneco=p=>`<img class="pip" src="personagem/${p}.webp" alt="">`;
function pinta(){
  const m=E.jogadores.find(j=>j.id===eu.id), f=E.fase, seu=m.tema===E.tema, dono=E.jogadores.find(j=>j.tema===E.tema), C=$('jcorpo');
  if(f+E.nivel!==faseAntes){faseAntes=f+E.nivel;escolha=null;$('partida').scrollTop=0;C._h=null}
  poe($('jtopo'),f==='fim'?'<p>Fim de jogo</p>':`${niveis(E)}<p>${num(m.pontos)} pontos</p>`);
  if(E.pausado)return poe(C,boneco('dormiu').replace('pip','pip soneca')+'<div class="centro"><h2>Pausa</h2><p>O Roger já volta com o jogo.</p></div>');
  if(f==='roleta'){
    if(poe(C,`<div class="centro gira">${roleta(E.temas,Object.keys(E.temas),E.tema)}<h2>${X(E.temas[E.tema].nome)}</h2><p>${seu?'É o seu tema!':'Tema de '+X(dono.nome)}</p></div>`))giraRoleta(C,E.total-E.falta+performance.now()-E.chegou)
  }else if(f==='contagem')poe(C,`<div class="centro"><h2>${X(E.temas[E.tema].nome)}</h2><div class="n" data-tempo></div><p>${seu?'É o seu tema. Não vai errar, hein?':'Tema de '+X(dono.nome)+'. Acertar vale mais!'}</p></div>`);
  else if(f==='pergunta'){
    const r=m.resp?m.resp.op:escolha, n=E.jogadores.filter(j=>j.noJogo&&j.respondeu).length, t=E.jogadores.filter(j=>j.noJogo).length;
    if(poe(C,`<div class="palco">${quadro(E,seu?'o seu tema':null,1)}<div class="ops${r==null?'':' foi'}">${E.pergunta.ops.map((o,i)=>`<button type="button" data-op="${i}" class="${r===i?'minha':''}" ${r==null?'':'disabled'}><b>${LET[i]}</b><span>${X(o)}</span></button>`).join('')}</div><div class="espera">${r==null?'':boneco('tenso')}<p role="status">${r==null?'Escolha uma resposta. Não dá para trocar depois.':`Resposta enviada! ${n} de ${t} já responderam.`}</p></div></div>`))tique();
  }else if(f==='resposta'){
    const ok=m.resp&&m.resp.op===E.pergunta.certa, g=m.ganho;
    const tit=E.anulada?'Pergunta anulada':ok?'Acertou!':m.resp?'Errou!':'O tempo acabou!';
    const sub=E.anulada?'O Roger anulou esta pergunta. Ninguém ganha nem perde pontos.':ok?(seu?'Você honrou o seu tema.':'E nem era o seu tema!'):seu?'Logo no seu tema…':'Seus pontos continuam iguais.';
    if(poe(C,`<div class="veredito ${ok||E.anulada?'bom':'ruim2'}">${boneco(E.anulada?'explica':ok?(seu?'orgulhoso':'festa'):!m.resp?'dormiu':seu?'triste':'semgraca')}<div><h1>${tit}</h1>${E.anulada?'':`<strong>${g?sinal(g):'0'}</strong>`}<p>${sub}</p><p class="certa2">Resposta certa: <b>${LET[E.pergunta.certa]}, ${X(E.pergunta.ops[E.pergunta.certa])}</b></p></div></div>`)&&ok&&!E.anulada)jogo.salva(4);
  }else if(f==='placar'){if(poe(C,`<div class="palco"><h1 data-depois="${pecas.manchete(E)}">Você está em ${m.lugar}º</h1>${rank(E,eu.id)}</div>`))animaPlacar(C,E)}
  else if(f==='fim')poe(C,`<div class="palco fim"><h1>${m.lugar===1?'Você venceu!':X(pecas.junta(E.jogadores.filter(j=>j.noJogo&&j.lugar===1).map(j=>j.nome)))+' venceu!'}</h1><div class="podio">${boneco(E.jogadores.filter(j=>j.noJogo).length>2&&m.lugar===Math.max(...E.jogadores.filter(j=>j.noJogo).map(j=>j.lugar))?'triste':'campeao')}${rank(E,eu.id)}</div></div>`)&&jogo.salva(9);
  tique();
}
function responde(op){if(!E||E.fase!=='pergunta'||E.pausado||escolha!=null||E.jogadores.find(j=>j.id===eu.id).resp||!E.pergunta?.ops[op])return;
  escolha=op;rede.manda({t:'responde',op,nivel:E.nivel});pinta()}
$('jcorpo').addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(b)responde(+b.dataset.op)});
addEventListener('keydown',e=>{if(!document.body.classList.contains('jogando')||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const i='1234'.indexOf(e.key), j='abcd'.indexOf(e.key.toLowerCase());if(i>=0||j>=0)responde(Math.max(i,j))});

function tique(){if(!E)return;const s=Math.max(0,Math.ceil((E.pausado?E.falta:E.falta-(performance.now()-E.chegou))/1000));
  document.querySelectorAll('.tela [data-tempo]').forEach(t=>{if(t.textContent!==''+s)t.textContent=s;t.classList.toggle('fim',E.fase==='pergunta'&&s<=10)});
  jogo.pressa(E.fase==='pergunta'&&!E.pausado&&s<=10)}
setInterval(tique,120);

rede.aoEstado(e=>{E=e;if(!eu)return;
  if(eu.id==='admin')return dirige(e,null);
  const m=e.jogadores.find(j=>j.id===eu.id), dentro=e.fase!=='sala'&&m.noJogo;
  document.body.classList.toggle('jogando',dentro);
  if(dentro){dirige(e,eu.id);jogo.relogio(e.fase==='fim'?5:e.nivel/e.niveis*4.9);pinta()}else{chave||(chave='-');if(e.fase==='sala'){som.fundo(true);som.cala();troca('mar');chave='-'}}
});
window.partida={entra(quem){eu=quem;for(const p of['campeao','chuta','tenso','orgulhoso','dormiu','semgraca','triste'])new Image().src=`personagem/${p}.webp`;if(E)rede.repete()}};
}
