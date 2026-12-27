/* Telas do Roger: sala de espera, controle das rodadas, placar e final. */
{
document.body.insertAdjacentHTML('beforeend','<section id="painel" class="tela" aria-label="Painel do Roger"><div class="topo" id="ptopo"></div><div id="pcorpo" style="flex:1 0 auto;display:flex;flex-direction:column;justify-content:center"></div><div class="acoes" id="pacoes"></div></section>');
const $=i=>document.getElementById(i), X=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const poe=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h;return true}};
const num=n=>n.toLocaleString('pt-BR').replace('-','−'), sinal=n=>(n>0?'+':'')+num(n), LET='ABCD';
const junta=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1);
let E=null, segredo=false, certeza=null, aberto=false, faseAntes='';

/* roleta: para no tema sorteado; "passou" evita girar de novo quando alguém reconecta */
window.roleta=function(temas,ids,alvo,passou){
  const k=360/ids.length, i=ids.indexOf(alvo), fim=pecas.giro(ids,alvo), r=165, cx=200, cy=215;
  const p=a=>{a=(a-90)*Math.PI/180;return (cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1)};
  const s='stroke="#000" stroke-width="7" stroke-linejoin="round"', claro={'#030b30':1,'#0b45e0':1,'#d30f34':1,'#9b5cf0':1};
  return `<svg viewBox="0 0 400 400" role="img" aria-label="Roleta de temas"><circle cx="${cx}" cy="${cy}" r="180" fill="#fff"/><g class="roda" style="transform:rotate(${fim}deg)" data-fim="${fim}">${ids.map((t,j)=>{
    const c=temas[t].cor,w=temas[t].nome.split(/ (?=e |Gerais)/);return `<path d="M${cx} ${cy}L${p(j*k)}A${r} ${r} 0 0 1 ${p((j+1)*k)}Z" fill="${c}" ${s}/><g transform="rotate(${(j+.5)*k} ${cx} ${cy}) translate(${cx} ${cy-91}) rotate(-90)"><text text-anchor="middle" style="font:italic 900 ${w.length>1?14:w[0].length>8?17:21}px Archivo,sans-serif" fill="${claro[c]?'#fff':'#030b30'}">${w.map((x,n)=>`<tspan x="0" y="${w.length>1?-3+n*16:8}">${X(x)}</tspan>`).join('')}</text></g>`}).join('')}<circle cx="${cx}" cy="${cy}" r="25" fill="#ffcf4d" ${s}/></g><path d="M172 6H228L200 66Z" fill="#d30f34" stroke="#fff" stroke-width="15" stroke-linejoin="round"/><path d="M172 6H228L200 66Z" fill="#d30f34" ${s}/></svg>`};
window.giraRoleta=(el,passou)=>{const g=el.querySelector('.roda');if(!g||jogo.parado)return;
  const a=g.animate([{transform:'rotate(0deg)'},{transform:`rotate(${g.dataset.fim}deg)`}],{duration:5200,easing:'cubic-bezier(.12,.62,.12,1)'});a.currentTime=Math.min(5200,passou)};

window.pecas={manchete:E=>{const n=id=>X(E.jogadores.find(j=>j.id===id).nome);return E.troca?(E.troca.de?`${n(E.troca.para)} derrubou ${n(E.troca.de)}!`:`${n(E.troca.para)} saiu na frente!`):''},
  X,num,sinal,LET,junta,giro:(ids,alvo)=>360*6-(ids.indexOf(alvo)+.5)*360/ids.length,
  niveis:E=>`<p>Nível ${E.nivel} de ${E.niveis}</p><div class="niveis" aria-hidden="true">${Array.from({length:E.niveis},(_,i)=>`<i class="${i+1<E.nivel?'foi':i+1===E.nivel?'vez':''}"></i>`).join('')}</div>`,
  quadro:(E,dono,tempo)=>`<div class="quadro"><p class="sobre" style="--c:${E.temas[E.tema].cor}">${X(E.temas[E.tema].nome)}, ${dono||'tema de '+X(E.jogadores.find(j=>j.tema===E.tema).nome)}${tempo?'<time data-tempo></time>':''}</p><h2>${X(E.pergunta.texto)}</h2></div>`,
  rank(E,meu){const fim=E.fase==='fim', J=E.jogadores.filter(j=>j.noJogo).sort((a,b)=>b.pontos-a.pontos||(b.id===E.lider)-(a.id===E.lider)||a.nome.localeCompare(b.nome)), max=Math.max(1,...J.map(j=>j.pontos));
    return `<ol class="rank">${J.map(j=>`<li data-id="${j.id}" class="${j.id===E.lider?'um':''} ${j.id===meu?'eu':''}" style="--c:${E.temas[j.tema].cor};--w:${(46+54*Math.max(0,j.pontos)/max).toFixed(1)}%"><span>${j.lugar}º</span><b>${X(j.nome)}</b>${j.id===E.lider?'<svg class="coroa" viewBox="0 0 60 46" aria-label="Líder"><path d="M6 40L2 10L17 22L30 3L43 22L58 10L54 40Z" fill="#ffcf4d" stroke="#000" stroke-width="5" stroke-linejoin="round"/></svg>':''}${fim?`<small>${j.acertos} acerto${j.acertos===1?'':'s'}</small>`:`<small class="${j.mudou>0?'sobe':j.mudou<0?'cai':''}">${j.mudou>0?'subiu '+j.mudou:j.mudou<0?'caiu '+-j.mudou:''}</small>`}<span class="pt">${num(j.pontos)}</span></li>`).join('')}</ol>`}};
const bt=(t,txt,c='')=>`<button type="button" class="bt ${c}${certeza===t?' certeza':''}" data-t="${t}">${txt}</button>`;
const cor=t=>E.temas[t].cor;
function sala(){
  const J=E.jogadores, on=J.filter(j=>j.online), ok=J.filter(j=>j.pronto), fora=J.filter(j=>!j.online), lendo=on.filter(j=>!j.pronto);
  poe($('ptopo'),'<p>Painel do Roger</p>'+bt('segredo',segredo?'Esconder códigos':'Mostrar códigos'));
  poe($('pcorpo'),`<h1 style="margin-bottom:.35em">${on.length===J.length?'Todo mundo chegou!':on.length?`${on.length} de ${J.length} na sala`:'Sala vazia, por enquanto'}</h1><ul class="gente">${J.map(j=>`<li class="${j.online?'on':''} ${j.pronto?'ok':''}" style="--c:${cor(j.tema)}"><em>${j.pronto?'Pronto':j.online?'Lendo':'Fora'}</em><b>${X(j.nome)}</b><span>${X(E.temas[j.tema].nome)}</span>${segredo?`<span>Código <code>${X(j.codigo)}</code></span>`:''}</li>`).join('')}</ul>`);
  const falta=[fora.length?`Falta${fora.length>1?'m':''} chegar: ${junta(fora.map(j=>j.nome))}.`:'',lendo.length?`Lendo as regras: ${junta(lendo.map(j=>j.nome))}.`:''].filter(Boolean).join(' ');
  poe($('pacoes'),`<p class="nota">${falta||'Todos prontos. É só começar!'}</p><button type="button" class="bt forte${certeza==='comecar'?' certeza':''}" data-t="comecar" ${on.length?'':'disabled'} ${ok.length<J.length?'data-conf="Começar mesmo assim?"':''}>${certeza==='comecar'?'Começar mesmo assim?':'Começar o jogo'}</button>`);
}
function topo(){
  const nomes={roleta:'Roleta',contagem:'Preparar',pergunta:'Valendo',resposta:'Resposta',placar:'Placar'};
  poe($('ptopo'),`${pecas.niveis(E)}<p>${E.pausado?'Pausado':nomes[E.fase]||''}</p>${['contagem','pergunta'].includes(E.fase)?bt('segredo',segredo?'Esconder gabarito':'Mostrar gabarito'):''}`);
}
function lista(){
  const J=E.jogadores.filter(j=>j.noJogo).sort((a,b)=>b.pontos-a.pontos||a.nome.localeCompare(b.nome)), rev=E.fase==='resposta';
  return `<ul class="lista">${J.map(j=>{let s=num(j.pontos);
    if(E.fase==='pergunta')s=j.resp?(segredo?`${LET[j.resp.op]}, ${j.resp.s}s`:'Respondeu'):j.online?'Pensando':'Sem conexão';
    if(rev)s=E.anulada?'Anulada':`<span class="${j.ganho>0?'mais':j.ganho<0?'menos':''}">${j.ganho?sinal(j.ganho):'0'}</span><br>${j.resp?LET[j.resp.op]+', '+j.resp.s+'s':'Sem resposta'}`;
    return `<li class="${(E.fase==='pergunta'&&j.resp)||rev?'resp':''} ${j.online?'':'fora'}" style="--c:${cor(j.tema)}"><b>${X(j.nome)}</b>${j.tema===E.tema?'<small>dono</small>':''}<span>${s}</span></li>`}).join('')}</ul>`;
}
function quadro(){
  const q=E.pergunta, rev=E.fase==='resposta', ve=rev||segredo;
  return `${pecas.quadro(E,null,!rev)}<ul class="ops">${q.ops.map((o,i)=>{const n=E.jogadores.filter(j=>j.resp&&j.resp.op===i).map(j=>X(j.nome));
    return `<li class="${ve&&i===q.certa?'certa':''}"><b>${LET[i]}</b>${X(o)}${rev&&n.length?`<small>${n.join(', ')}</small>`:''}</li>`}).join('')}</ul>`;
}
function rodada(){
  topo();const f=E.fase, pausa=bt('pausar',E.pausado?'Continuar':'Pausar');
  if(!$('pmesa')||f!==faseAntes&&['placar','fim'].includes(faseAntes)){$('pcorpo')._h=null;poe($('pcorpo'),'<div class="mesa" id="pmesa"><div class="palco" id="ppalco"></div><div id="plista"></div></div>')}
  if(f==='roleta'){const passou=E.total-E.falta;
    if(poe($('ppalco'),`<div class="centro gira" data-n="${E.nivel}">${roleta(E.temas,Object.keys(E.temas),E.tema)}<h2>${X(E.temas[E.tema].nome)}</h2></div>`))giraRoleta($('ppalco'),passou)}
  else if(f==='contagem')poe($('ppalco'),segredo?`<div style="margin-bottom:14px;font-weight:800;font-size:22px">Os jogadores ainda não veem esta pergunta.</div>${quadro()}`:`<div class="centro"><h2>${X(E.temas[E.tema].nome)}</h2><div class="n" data-tempo></div></div>`);
  else poe($('ppalco'),quadro());
  poe($('plista'),lista());
  const n=E.jogadores.filter(j=>j.noJogo&&j.respondeu).length, tot=E.jogadores.filter(j=>j.noJogo).length;
  poe($('pacoes'),f==='pergunta'?`<p class="nota">${n} de ${tot} responderam.</p>${bt('encerrar',certeza==='encerrar'?'Encerrar já?':'Encerrar pergunta')}${pausa}`
    :f==='resposta'?`<p class="nota">${E.anulada?'Pergunta anulada. Os pontos voltaram ao que eram.':''}</p>${E.anulada?'':bt('anular',certeza==='anular'?'Anular mesmo?':'Anular pergunta')}${bt('placar','Mostrar placar','forte')}`:`<p class="nota"></p>${pausa}`);
}
function placar(){
  const fim=E.fase==='fim', J=E.jogadores.filter(j=>j.noJogo).sort((a,b)=>b.pontos-a.pontos||a.nome.localeCompare(b.nome));
  if(fim)poe($('ptopo'),'<p>Fim de jogo</p>');else topo();
  const um=J.filter(j=>j.lugar===1).map(j=>j.nome);
  if(poe($('pcorpo'),`<h1 style="margin-bottom:.35em" data-depois="${pecas.manchete(E)}">${fim?`${X(junta(um))} ${um.length>1?'venceram':'venceu'}!`:`Placar do nível ${E.nivel}`}</h1>${fim?`<div class="podio"><img class="pip" src="personagem/campeao.webp" alt="">${pecas.rank(E)}</div>`:pecas.rank(E)}`)&&!fim)animaPlacar($('pcorpo'),E);
  poe($('pacoes'),fim?bt('zerar',certeza==='zerar'?'Apagar o placar?':'Voltar para a sala','forte'):bt('proximo',E.nivel<E.niveis?`Ir para o nível ${E.nivel+1}`:'Ver o campeão','forte'));
}
function pinta(){
  if(!E||!aberto)return;
  if(E.fase==='sala')sala();else if(E.fase==='placar'||E.fase==='fim')placar();else rodada();
  if(E.fase!==faseAntes){$('painel').scrollTop=0;if(E.fase==='fim')jogo.salva(9);jogo.relogio(E.fase==='fim'?5:E.nivel/E.niveis*4.9);faseAntes=E.fase}
}
const CONF={encerrar:1,anular:1,zerar:1};let volta;
$('painel').addEventListener('click',e=>{
  const b=e.target.closest('button[data-t]');if(!b)return;const t=b.dataset.t;clearTimeout(volta);
  if(t==='segredo'){segredo=!segredo;certeza=null;return pinta()}
  if((CONF[t]||b.dataset.conf)&&certeza!==t){certeza=t;volta=setTimeout(()=>{certeza=null;pinta()},3500);return pinta()}
  certeza=null;rede.manda({t});pinta();
});
rede.aoEstado(e=>{E=e;if(e.fase!==faseAntes)certeza=null;pinta()});
window.painel={abrir(){aberto=true;document.body.classList.add('admin');faseAntes='';pinta()}};
}
