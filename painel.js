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
    const c=temas[t].cor,w=temas[t].nome.split(/ (?=e |Gerais)/);return `<path d="M${cx} ${cy}L${p(j*k)}A${r} ${r} 0 0 1 ${p((j+1)*k)}Z" fill="${c}" ${s}/><g transform="rotate(${(j+.5)*k} ${cx} ${cy}) translate(${cx} ${cy-91}) rotate(-90)"><text text-anchor="middle" style="font:italic 900 ${w.length>1?14:w[0].length>8?17:21}px Archivo,sans-serif" fill="${claro[c]?'#fff':'#030b30'}">${w.map((x,n)=>`<tspan x="0" y="${w.length>1?-3+n*16:8}">${X(x)}</tspan>`).join('')}</text></g>`}).join('')}<circle cx="${cx}" cy="${cy}" r="25" fill="#ffcf4d" ${s}/></g><g class="seta"><path d="M172 6H228L200 66Z" fill="#d30f34" stroke="#fff" stroke-width="15" stroke-linejoin="round"/><path d="M172 6H228L200 66Z" fill="#d30f34" ${s}/></g></svg>`};
window.giraRoleta=(el,passou)=>{const g=el.querySelector('.roda');if(!g||jogo.parado)return;el.querySelector('.gira').style.setProperty('--ja',(passou/1000).toFixed(2)+'s');
  const a=g.animate([{transform:'rotate(0deg)'},{transform:`rotate(${g.dataset.fim}deg)`}],{duration:5200,easing:'cubic-bezier(.12,.62,.12,1)'});a.currentTime=Math.min(5200,passou)};

/* título que aparece quando a coroa cai. Para o jogador (eu), fala direto com ele; se nada mudou, ele continua vendo o próprio lugar */
window.pecas={manchete:(E,eu)=>{const n=id=>id===eu?'você':X(E.jogadores.find(j=>j.id===id).nome), t=!E.lider?'':E.troca?(E.troca.de?`${n(E.troca.para)} derrubou ${n(E.troca.de)}!`:`${n(E.lider)} saiu na frente!`):eu&&E.lider!==eu?'':`${n(E.lider)} continua na frente!`;return t.replace(/^você/,'Você')},
  /* tema de mentira para a roleta que vai travar na Rodada Maluca */
  falso:e=>{const t=Object.keys(e.temas);return t[(e.nivel*3+1)%t.length]},
  X,num,sinal,LET,junta,giro:(ids,alvo)=>360*6-(ids.indexOf(alvo)+.5)*360/ids.length,
  niveis:E=>`<p>Nível ${E.nivel} de ${E.niveis}</p><div class="niveis" aria-hidden="true">${Array.from({length:E.niveis},(_,i)=>`<i class="${i+1<E.nivel?'foi':i+1===E.nivel?'vez':''}"></i>`).join('')}</div>`,
  quadro:(E,dono,tempo)=>`<div class="quadro"><p class="sobre" style="--c:${E.temas[E.tema].cor}">${X(E.temas[E.tema].nome)}, ${dono||'tema de '+X(E.jogadores.find(j=>j.tema===E.tema).nome)}${tempo?'<time data-tempo></time>':''}</p><h2>${X(E.pergunta.texto)}</h2></div>`,
  rank(E,meu){const J=E.jogadores.filter(j=>j.noJogo).sort((a,b)=>b.pontos-a.pontos||(b.id===E.lider)-(a.id===E.lider)||a.nome.localeCompare(b.nome)), max=Math.max(1,...J.map(j=>j.pontos));
    return `<ol class="rank">${J.map(j=>`<li data-id="${j.id}" class="${j.id===E.lider?'um':''} ${j.id===meu?'eu':''}" style="--c:${E.temas[j.tema].cor};--w:${(46+54*Math.max(0,j.pontos)/max).toFixed(1)}%"><span>${j.lugar}º</span><b>${X(j.nome)}</b>${E.maluca&&j.ganho>0&&E.maluca.ids.includes(j.id)?'<i class="tri">3X</i>':''}${E.maluca?.tipo==='corrida'&&j.ganho>0?'<i class="tri moeda">Moeda</i>':''}${E.maluca?.tipo==='impostor'&&j.ganho>0?`<i class="tri caso ${E.maluca.venceu==='impostor'?'imp':''}">${E.maluca.venceu==='impostor'?'Impostor':'Detetive'}</i>`:''}${j.id===E.lider?'<svg class="coroa" viewBox="0 0 60 46" aria-label="Líder"><path d="M6 40L2 10L17 22L30 3L43 22L58 10L54 40Z" fill="#ffcf4d" stroke="#000" stroke-width="5" stroke-linejoin="round"/></svg>':''}<small class="${j.mudou>0?'sobe':j.mudou<0?'cai':''}">${j.mudou>0?'subiu '+j.mudou:j.mudou<0?'caiu '+-j.mudou:''}</small><span class="pt">${num(j.pontos)}</span></li>`).join('')}</ol>`}};
const bt=(t,txt,c='')=>`<button type="button" class="bt ${c}${certeza===t?' certeza':''}" data-t="${t}">${txt}</button>`;
const cor=t=>E.temas[t].cor;
function sala(){
  const J=E.jogadores, on=J.filter(j=>j.online), ok=J.filter(j=>j.pronto), fora=J.filter(j=>!j.online), lendo=on.filter(j=>!j.pronto&&!j.leu), nao=on.filter(j=>!j.pronto&&j.leu);
  poe($('ptopo'),'<p>Painel do Roger</p>'+bt('segredo',segredo?'Esconder códigos':'Mostrar códigos'));
  poe($('pcorpo'),`<h1 style="margin-bottom:.35em">${on.length===J.length?'Todo mundo chegou!':on.length?`${on.length} de ${J.length} na sala`:'Sala vazia, por enquanto'}</h1><ul class="gente">${J.map(j=>`<li class="${j.online?'on':''} ${j.pronto?'ok':''}" style="--c:${cor(j.tema)}"><em>${j.pronto?'Pronto':!j.online?'Fora':j.leu?'Não pronto':'Lendo'}</em><b>${X(j.nome)}</b><span>${X(E.temas[j.tema].nome)}</span>${segredo?`<span>Código <code>${X(j.codigo)}</code></span>`:''}</li>`).join('')}</ul>`);
  const falta=[fora.length?`Falta${fora.length>1?'m':''} chegar: ${junta(fora.map(j=>j.nome))}.`:'',lendo.length?`Lendo as regras: ${junta(lendo.map(j=>j.nome))}.`:'',nao.length?`Não pronto${nao.length>1?'s':''}: ${junta(nao.map(j=>j.nome))}.`:''].filter(Boolean).join(' ');
  poe($('pacoes'),`<p class="nota">${falta||'Todos prontos. É só começar!'}</p><button type="button" class="bt forte${certeza==='comecar'?' certeza':''}" data-t="comecar" ${on.length?'':'disabled'} ${ok.length<J.length?'data-conf="Começar mesmo assim?"':''}>${certeza==='comecar'?'Começar mesmo assim?':'Começar o jogo'}</button>`);
}
const finalissima=()=>E.maluca?.tipo==='final'&&['maluca','contagem','pergunta','resposta'].includes(E.fase);
const caso=()=>E.maluca?.tipo==='impostor'&&['maluca','carta','voto','veredito'].includes(E.fase);
function topo(){
  document.body.classList.toggle('segredo',segredo&&(caso()||finalissima()));
  const nomes={corrida:'Corrida da moeda',chegada:'Chegada',carta:'Cartas secretas',voto:'Votação',veredito:'Resultado',maluca:E.maluca?.duplas?'Sorteio das duplas':E.maluca?.tipo==='corrida'?'Corrida da moeda':E.maluca?.tipo==='impostor'?'Os impostores':E.maluca?.tipo==='final'?'A grande final':'Roleta',roleta:'Roleta',contagem:'Preparar',pergunta:'Valendo',resposta:'Resposta',placar:'Placar'};
  poe($('ptopo'),`${pecas.niveis(E)}<p>${E.pausado?'Pausado':nomes[E.fase]||''}</p>${['contagem','pergunta'].includes(E.fase)&&!finalissima()?bt('segredo',segredo?'Esconder gabarito':'Mostrar gabarito'):''}`);
}
function lista(){
  const J=E.jogadores.filter(j=>j.noJogo).sort((a,b)=>b.pontos-a.pontos||a.nome.localeCompare(b.nome)), rev=E.fase==='resposta';
  /* rodada em duplas: a lista mostra cada dupla junta */
  const D=E.fase!=='maluca'&&E.maluca?.duplas||[], par=j=>{const i=D.findIndex(d=>d.includes(j.id));return i<0?99:i};if(D.length)J.sort((a,b)=>par(a)-par(b));
  return `<ul class="lista">${J.map(j=>{let s=num(j.pontos);
    if(E.fase==='pergunta')s=j.resp?(segredo?`${LET[j.resp.op]}, ${j.resp.s}s`:'Respondeu'):j.online?'Pensando':'Sem conexão';
    if(rev)s=E.anulada?'Anulada':`<span class="${j.ganho>0?'mais':j.ganho<0?'menos':''}">${j.ganho?sinal(j.ganho):'0'}</span><br>${j.resp?LET[j.resp.op]+', '+j.resp.s+'s':'Sem resposta'}`;
    return `<li class="${D.some(d=>d.includes(j.id))&&J.filter(x=>par(x)===par(j)).at(-1)===j?'solta ':''}${(E.fase==='pergunta'&&j.resp)||rev?'resp':''} ${j.online?'':'fora'}" style="--c:${cor(j.tema)}"><b>${X(j.nome)}</b>${E.maluca&&E.fase!=='maluca'&&E.maluca.ids.includes(j.id)?'<i class="tri">3X</i>':j.tema===E.tema&&E.fase!=='roleta'?'<small>dono</small>':''}<span>${s}</span></li>`}).join('')}</ul>`;
}
const selo=()=>E.maluca?`<p class="selo">Rodada Maluca${E.maluca.duplas?' em duplas':''}</p>`:'';
function quadro(){
  const q=E.pergunta, rev=E.fase==='resposta', ve=rev||segredo;
  return `${selo()}${pecas.quadro(E,null,!rev)}<ul class="ops">${q.ops.map((o,i)=>{const n=E.jogadores.filter(j=>j.resp&&j.resp.op===i).map(j=>X(j.nome));
    return `<li class="${ve&&i===q.certa?'certa':''}"><b>${LET[i]}</b>${X(o)}${rev&&n.length?`<small>${n.join(', ')}</small>`:''}</li>`}).join('')}</ul>`;
}
function rodada(){
  topo();const f=E.fase, pausa=bt('pausar',E.pausado?'Continuar':'Pausar');
  if(!$('pmesa')||f!==faseAntes&&['placar','fim'].includes(faseAntes)){$('pcorpo')._h=null;poe($('pcorpo'),'<div class="mesa" id="pmesa"><div class="palco" id="ppalco"></div><div id="plista"></div></div>')}
  if(finalissima()||caso()||f==='corrida'||f==='chegada'||f==='maluca'&&(E.maluca.duplas||E.maluca.tipo==='corrida'))poe($('ppalco'),'');
  else if(f==='roleta'||f==='maluca'){const passou=E.total-E.falta+performance.now()-E.chegou, t=f==='roleta'?E.tema:pecas.falso(E);
    if(poe($('ppalco'),`<div class="centro gira" data-n="${f+E.nivel}">${f==='roleta'?selo():''}${roleta(E.temas,Object.keys(E.temas),t)}<h2>${X(E.temas[t].nome)}</h2></div>`))giraRoleta($('ppalco'),passou)}
  else if(f==='contagem')poe($('ppalco'),segredo?`<div style="margin-bottom:14px;font-weight:800;font-size:22px">Os jogadores ainda não veem esta pergunta.</div>${quadro()}`:`<div class="centro">${selo()}<h2>${X(E.temas[E.tema].nome)}</h2><div class="n" data-tempo></div></div>`);
  else poe($('ppalco'),quadro());
  poe($('plista'),finalissima()||caso()||E.maluca?.tipo==='corrida'?'':lista());
  const n=E.jogadores.filter(j=>j.noJogo&&j.respondeu).length, tot=E.jogadores.filter(j=>j.noJogo).length;
  /* grande final */
  if(finalissima()){const g=E.pergunta,ver=bt('segredo',segredo?'Esconder gabarito':'Mostrar gabarito'),txt=segredo&&g&&f!=='resposta'?(f==='pergunta'?`Certa: ${LET[g.certa]}, ${X(g.ops[g.certa])}`:`${X(g.texto)} Certa: ${X(g.ops[g.certa])}`):'';
    if(f==='maluca')return poe($('pacoes'),`<p class="nota">${txt}</p>${ver}${segredo?bt('trocar','Trocar pergunta'):''}${bt('pular',certeza==='pular'?'Pular mesmo?':'Pular explicação')}`);
    if(f==='resposta')return poe($('pacoes'),`<p class="nota"></p>${E.anulada?'':bt('anular',certeza==='anular'?'Anular mesmo?':'Anular pergunta')}${bt('recomecar',certeza==='recomecar'?'Os pontos voltam. Certeza?':'Fazer outra pergunta')}${bt('placar','Abrir o pódio','forte')}`);
    return poe($('pacoes'),`<p class="nota">${txt||(f==='pergunta'?(E.livre?'Sem relógio até alguém arriscar.':`${n} de ${tot} responderam.`):'')}</p>${ver}${f==='pergunta'?bt('encerrar',certeza==='encerrar'?(E.livre?'Encerrar sem ninguém?':'Encerrar já?'):'Encerrar pergunta'):''}${pausa}`)}
  /* impostores: o que o Roger pode fazer em cada parte */
  if(caso()){const c=E.maluca,on=E.jogadores.filter(j=>j.noJogo&&j.online),falta=l=>on.filter(j=>!l.includes(j.id)).map(j=>X(j.nome)),de=bt('recomecar',certeza==='recomecar'?'Sortear tudo de novo?':'Sortear de novo'),ver=bt('segredo',segredo?'Esconder segredos':'Mostrar segredos');
    if(f==='maluca')return poe($('pacoes'),`<p class="nota"></p>${bt('pular',certeza==='pular'?'Pular mesmo?':'Pular explicação')}`);
    if(f==='carta'){const x=falta(c.viu);return poe($('pacoes'),`<p class="nota">${segredo?'':'Os segredos mostram quem é quem e a pergunta.'}</p>${ver}${segredo?bt('trocar','Trocar pergunta'):''}${de}${bt('votar',x.length&&certeza==='votar'?'Abrir sem esperar?':'Abrir votação','forte')}`)}
    if(f==='voto'){const l=c.lideres,x=falta(c.firme),emp=l.length>1;return poe($('pacoes'),`<p class="nota">${!l.length?'':x.length?(x.length>4?`Faltam ${x.length} confirmarem.`:`Falta confirmar: ${junta(x)}.`):emp?'Empate: alguém precisa mudar de voto.':'Todos confirmaram.'}</p>${ver}${de}<button type="button" class="bt${certeza==='encerrar'?' certeza':''}" data-t="encerrar" ${l.length?'':'disabled'}>${certeza==='encerrar'?(emp?'Empate: decidir na sorte?':'Encerrar já?'):'Encerrar votação'}</button>`)}
    return poe($('pacoes'),`<p class="nota"></p>${E.anulada?'':bt('anular',certeza==='anular'?'Anular mesmo?':'Anular rodada')}${de}${bt('placar','Mostrar placar','forte')}`)}
  poe($('pacoes'),f==='pergunta'?`<p class="nota">${n} de ${tot} responderam.</p>${bt('encerrar',certeza==='encerrar'?'Encerrar já?':'Encerrar pergunta')}${pausa}`
    :f==='corrida'?`${bt('encerrar',certeza==='encerrar'?'Encerrar sem vencedor?':'Encerrar corrida')}${bt('recomecar',certeza==='recomecar'?'Recomeçar mesmo?':'Recomeçar')}`
    :f==='chegada'?`${E.anulada||!E.corrida?.fim?'':bt('anular',certeza==='anular'?'Anular mesmo?':'Anular corrida')}${bt('recomecar',certeza==='recomecar'?'Correr de novo mesmo?':'Correr de novo')}${bt('placar','Mostrar placar','forte')}`
    :f==='resposta'?`<p class="nota">${E.anulada?'Pergunta anulada. Os pontos voltaram ao que eram.':''}</p>${E.anulada?'':bt('anular',certeza==='anular'?'Anular mesmo?':'Anular pergunta')}${bt('placar','Mostrar placar','forte')}`:`<p class="nota"></p>${f==='maluca'?(E.maluca.tipo==='corrida'?bt('pular',certeza==='pular'?'Pular mesmo?':'Pular explicação'):''):pausa}`);
}
function placar(){
  topo();
  if(poe($('pcorpo'),`<h1 style="margin-bottom:.35em" data-depois="${pecas.manchete(E)}">Placar do nível ${E.nivel}</h1>${pecas.rank(E)}`))animaPlacar($('pcorpo'),E);
  poe($('pacoes'),(E.vemMaluca?`<p class="nota">${E.vemMaluca==='final'?'A próxima é a grande final!':'A próxima é a Rodada Maluca!'} Só você vê este aviso.</p>`:'')+bt('proximo',`Ir para o nível ${E.nivel+1}`,'forte'));
}
/* pódio: um botão por lugar, que só aparece quando a revelação anterior terminou */
let libera=0;
function cerimonia(){
  poe($('ptopo'),'');poe($('pcorpo'),'');clearTimeout(libera);
  if(E.fase==='fim')return poe($('pacoes'),`<p class="nota"></p>${bt('zerar',certeza==='zerar'?'Apagar o placar?':'Voltar para a sala','forte')}`);
  const p=E.podio,falta=podio.falta(E),prox=p.passo?p.passo-1:Math.min(3,p.n);if(falta>0)libera=setTimeout(pinta,falta*1000+40);
  if(falta>0)return poe($('pacoes'),p.passo?'':`<p class="nota"></p><button type="button" class="bt${certeza==='proximo'?' certeza':''}" data-t="proximo" data-conf="1">${certeza==='proximo'?'Pular mesmo?':'Pular abertura'}</button>`);
  poe($('pacoes'),`<p class="nota"></p>${prox?bt('proximo',prox===1?'Revelar o campeão':`Revelar o ${prox}º lugar`,'forte'):bt('repetir',certeza==='repetir'?'Repetir mesmo?':'Ver de novo')+bt('proximo','Ver ranking completo','forte')}`);
}
function pinta(){
  if(!E||!aberto)return;if(!caso()&&!finalissima())document.body.classList.remove('segredo');
  if(E.fase==='sala')sala();else if(E.fase==='placar')placar();else if(E.fase==='podio'||E.fase==='fim')cerimonia();else rodada();
  if(E.fase!==faseAntes){$('painel').scrollTop=0;jogo.relogio(E.nivel/E.niveis*4.9);faseAntes=E.fase}
}
const CONF={encerrar:1,anular:1,zerar:1,recomecar:1,pular:1,repetir:1}, precisa=t=>t==='votar'&&E.fase==='carta'&&E.jogadores.some(j=>j.noJogo&&j.online&&!E.maluca.viu.includes(j.id));let volta;
$('painel').addEventListener('click',e=>{
  const b=e.target.closest('button[data-t]');if(!b)return;const t=b.dataset.t;clearTimeout(volta);
  if(t==='segredo'){segredo=!segredo;certeza=null;return pinta()}
  if((CONF[t]||b.dataset.conf||precisa(t))&&certeza!==t){certeza=t;volta=setTimeout(()=>{certeza=null;pinta()},3500);return pinta()}
  certeza=null;rede.manda(E.fase==='podio'&&t==='proximo'?{t,passo:E.podio.passo}:{t});pinta();
});
let passoAntes='';
rede.aoEstado(e=>{E=e;const p=e.podio?e.podio.passo+'.'+e.podio.vez:'';if(e.fase!==faseAntes||p!==passoAntes)certeza=null;passoAntes=p;pinta()});
window.painel={abrir(){aberto=true;document.body.classList.add('admin');faseAntes='';pinta()}};
}
