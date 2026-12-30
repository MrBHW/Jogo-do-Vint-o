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
  for(let a=k;a<fim;a+=k){let lo=0,hi=1;for(let i=0;i<30;i++){const m=(lo+hi)/2;bz(m,.62,1)<a/fim?lo=m:hi=m}out.push({som:'clique',em:bz(lo,.12,.12)*5.2,vol:.35+.65*a/fim})}
  return out;
}
/* da contagem à resposta, o fundo é o do tema sorteado */
const CENA={contagem:'tema',pergunta:'tema',resposta:'tema',placar:'taca'};
/* segundos que a fase já tem */
const passou=e=>(e.total-e.falta+performance.now()-e.chegou)/1000;
/* Rodada Maluca: o aviso começa com o fundo de sempre; quando a tela quebra aparece o redemoinho, que fica até a roleta parar */
/* impostores: começa como festa e, quando a luz volta, é uma cidade à noite */
const noCaso=e=>e.maluca?.tipo==='impostor'&&['maluca','carta','voto','veredito'].includes(e.fase);
/* pódio e ranking completo: quem cuida de tudo (fundo, som e tela) é podio.js */
const noPodio=e=>e.fase==='podio'||e.fase==='fim';
const naFinal=e=>e.maluca?.tipo==='final'&&['maluca','contagem','pergunta','resposta'].includes(e.fase);
const doida=e=>e.maluca&&(e.maluca.duplas?'duplas':'maluca'), naPista=e=>e.maluca?.tipo==='corrida'&&['maluca','corrida','chegada'].includes(e.fase);
const cenaDe=e=>naFinal(e)?['tema','final']:noCaso(e)?['tema',e.fase==='maluca'&&passou(e)<impostor.M.ALARME?'uniao':'noir']:naPista(e)?['tema','maluca']:e.fase==='maluca'&&e.maluca.duplas?['tema','duplas']:e.fase==='maluca'?(passou(e)<malucada.M.QUEBRA&&!jogo.parado?['mar']:['tema','maluca']):e.fase==='roleta'&&e.maluca?['tema',doida(e)]:[CENA[e.fase]||'mar',e.tema,CENA[e.fase]==='tema'&&doida(e)];
/* tique-taque dos 10 segundos finais: um por segundo, e dois por segundo nos 5 últimos */
const TIQUES=[50,51,52,53,54,55,55.5,56,56.5,57,57.5,58,58.5,59,59.5].map(s=>({nome:'tique',em:s,vol:s<55?.5:.75}));
let chave='', cenaAtual='mar', anulou=false, semHora=false;
const LACO=[.5,38.9], LACO_CASO=[.5,43.7];
function troca(c,tema,mal){
  const q=c+(c==='tema'?tema:'');if(q===cenaAtual)return;cenaAtual=q;
  if(jogo.parado)return jogo.cena(c,tema,mal);
  const k=$('corte');jogo.cortes(c,tema).forEach((x,i)=>k.children[i].style.background=x);k.className='';void k.offsetWidth;k.className='vai';
  setTimeout(()=>cenaAtual===q&&jogo.cena(c,tema,mal),330);setTimeout(()=>k.className='',900);
}
/* pergunta final: música de espera, em laço, até alguém arriscar; depois, a dos 60 segundos */
const LACO_ESPERA=[.5,64.5];
function musicaFinal(e){semHora=e.livre;if(e.livre)som.toca([{nome:'final-espera',em:0,vol:.75,musica:1,laco:LACO_ESPERA},{nome:'largada',em:0,vol:1.1}],(e.faz+performance.now()-e.chegou)/1000);
  else som.toca([{nome:'final-musica',em:0,vol:.8,musica:1},...TIQUES],passou(e))}
window.dirige=function(e,id){
  const f=e.fase, k=f+e.nivel+e.pausado+(f==='corrida'?e.corrida.vez:f==='carta'?e.maluca.vez:f==='podio'?`-${e.podio.passo}.${e.podio.vez}`:'');
  podio.prepara(e.nivel);if(f==='sala')podio.descansa();
  if(noPodio(e)){if(k===chave)return;chave=k;som.fundo(false);malucada.fecha();duplas.fecha();impostor.fecha();corrida.fecha(430);
    /* a tela anterior só some quando a última luz se apaga */
    podio.mostra(e,id,()=>{decisao.fecha(true);cenaAtual='temapodio';jogo.cena('tema','podio')});return}
  podio.fecha();
  if(f==='maluca'&&k===chave)return; /* no meio do aviso, só ele mexe no fundo */
  if(k===chave&&f==='corrida')corrida.atualiza(e);
  if(k===chave&&f==='chegada'&&e.anulada!==anulou){anulou=e.anulada;corrida.chega(e,id)}
  if(k===chave&&(f==='carta'||f==='voto'))impostor.atualiza(e);
  if(k===chave&&f==='veredito'&&e.anulada!==anulou){anulou=e.anulada;impostor.revela(e,id)}
  if(k===chave&&naFinal(e)){decisao.atualiza(e);if(f==='pergunta'&&semHora&&!e.livre&&!e.pausado)musicaFinal(e);if(f==='resposta'&&e.anulada!==anulou){anulou=e.anulada;decisao.revela(e,id)}}
  if(f==='resposta'&&k===chave&&e.anulada)duplas.fecha(true); /* anulou no meio da revelação das duplas */
  troca(...cenaDe(e));if(k===chave)return;chave=k;
  const ja=passou(e);
  /* o cenário em pixels da corrida é montado com calma, num placar perto dela */
  if(f==='placar'&&e.nivel>19&&e.nivel<25)setTimeout(()=>corrida.prepara().catch(()=>0),3200);
  som.fundo(f==='sala');if(f!=='maluca')malucada.fecha();duplas.fecha();if(!noCaso(e))impostor.fecha();if(!naFinal(e)||e.pausado&&id)decisao.fecha();if(!naPista(e))corrida.fecha(430);
  if(f==='placar'&&e.nivel>23&&e.nivel<27)impostor.prepara().catch(()=>0);
  if(e.pausado||f==='sala'){som.cala(.12);if(naFinal(e)&&!id)decisao[f==='pergunta'?'pergunta':'conta'](e,id)}
  /* grande final: explicação, contagem, pergunta (sem relógio até alguém arriscar; aí, 60 segundos) e a revelação */
  else if(naFinal(e)){
    if(f==='maluca'){som.toca([{nome:'final-abre',em:0},{nome:'final-abre-musica',em:0,vol:.6,musica:1}],ja);decisao.explica(e,id)}
    else if(f==='contagem'){som.toca([{nome:'contagem',em:0}],ja);decisao.conta(e,id)}
    else if(f==='pergunta'){musicaFinal(e);decisao.pergunta(e,id)}
    else{anulou=e.anulada;som.toca(decisao.revela(e,id),e.faz/1000)}}
  /* corrida da moeda: apresentação; aquecimento e corrida (música em laço até alguém chegar); chegada */
  else if(f==='maluca'&&e.maluca.tipo==='corrida'){som.toca([{nome:'corrida-abre',em:0},{nome:'corrida-abre-musica',em:0,vol:.42,musica:1}],ja);corrida.apresenta(e,id)}
  else if(f==='corrida'){const c=e.corrida,z=c.aquece+c.largada;som.toca([{nome:'corrida-aquece',em:0,vol:.5,musica:1,ate:z-.02},{nome:'corrida-largada',em:c.aquece},{nome:'corrida-musica',em:z,vol:.44,musica:1,laco:LACO}],c.T/1000+z+(performance.now()-e.chegou)/1000);corrida.abre(e,id)}
  else if(f==='chegada'){anulou=e.anulada;som.toca([{nome:'corrida-chegada',em:0}],e.faz/1000);corrida.chega(e,id)}
  /* impostores: explicação; cartas e votação com a mesma música em laço, até o grupo decidir; revelação */
  else if(f==='maluca'&&e.maluca.tipo==='impostor'){som.toca([{nome:'impostor-abre',em:0},{nome:'impostor-abre-musica',em:0,vol:.6,musica:1}],ja);impostor.explica(e,id,()=>{cenaAtual='temanoir';jogo.cena('tema','noir')})}
  else if(f==='carta'||f==='voto'){som.toca([{nome:'impostor-musica',em:0,vol:f==='carta'?.45:.32,musica:1,laco:LACO_CASO}],e.faz/1000);impostor[f==='carta'?'carta':'vota'](e,id)}
  else if(f==='veredito'){anulou=e.anulada;som.toca(impostor.revela(e,id),e.faz/1000)}
  /* placar não tem música: toca só o som de quem está em primeiro, em toda rodada, mesmo quando ele apenas continua lá */
  else if(f==='placar'){if(e.lider)som.toca([{nome:'lider-'+e.lider,em:0},...(e.troca?.de?[{som:'golpe',em:-.13}]:[])],e.faz/1000-tempoLider(e));else som.cala(.12)}
  else if(f==='maluca'&&e.maluca.duplas){som.toca([{nome:'duplas-efeitos',em:0},{nome:'duplas-musica',em:0,vol:.62,musica:1}],ja);duplas.sorteio(e,id)}
  else if(f==='maluca'){const ids=Object.keys(e.temas),M=malucada.M;
    som.toca([{nome:'roleta-tensao',em:0,vol:.72,musica:1,ate:M.TRAVA},...cliques(pecas.giro(ids,pecas.falso(e)),ids.length).filter(c=>c.em<M.TRAVA),{nome:'maluca-efeitos',em:M.TRAVA},{nome:'maluca-musica',em:M.QUEBRA,vol:.62,musica:1}],ja);
    malucada.abre(e,id,()=>{if(cenaAtual==='temamaluca')return;cenaAtual='temamaluca';jogo.cena('tema','maluca');jogo.salva(5)})}
  /* com a música desligada, continuam os cliques e a queda da roleta */
  else if(f==='roleta'){const ids=Object.keys(e.temas);som.toca([{nome:'roleta-tensao',em:0,vol:.72,musica:1},{nome:'roleta-queda',em:5.2,vol:1.2},...cliques(pecas.giro(ids,e.tema),ids.length)],ja);
    setTimeout(()=>jogo.prepara(e.tema),Math.max(0,6300-ja*1000))}
  else if(f==='contagem')som.toca([{nome:'contagem',em:0}],ja);
  else if(f==='pergunta')som.toca([{nome:'pergunta-musica',em:0,vol:.87,musica:1},{nome:'largada',em:0,vol:1.1},...TIQUES],ja);
  /* em duplas, o resultado de todo mundo é revelado um a um */
  else if(f==='resposta'&&e.maluca?.duplas&&!e.anulada)som.toca(duplas.revela(e,id),e.faz/1000);
  else if(f==='resposta'){const m=e.jogadores.find(j=>j.id===id);const ok=!m||m.resp&&m.resp.op===e.pergunta.certa;som.toca([{nome:ok?'certo':'erro',em:0},...(ok&&m&&e.maluca?.ids.includes(id)?[{som:'golpe',em:.55}]:[])],e.faz/1000)}
};

/* ---------- telas do jogador ---------- */
const boneco=p=>`<img class="pip" src="personagem/${p}.webp" alt="">`;
function pinta(){
  const m=E.jogadores.find(j=>j.id===eu.id), f=E.fase, seu=m.tema===E.tema, dono=E.jogadores.find(j=>j.tema===E.tema), C=$('jcorpo');
  /* Rodada Maluca: eu3 = este jogador está valendo 3X; os outros veem quem está */
  const mal=E.maluca, eu3=!!mal&&mal.ids.includes(m.id), tres=mal?E.jogadores.filter(j=>j.id!==m.id&&mal.ids.includes(j.id)).sort((a,b)=>a.lugar-b.lugar||a.nome.localeCompare(b.nome)).map(j=>X(j.nome)):[],
    quem3=tres.length?`${pecas.junta(tres)} ${tres.length>1?'estão':'está'} valendo 3X.`:'', 
    /* em duplas: com quem este jogador está */
    par=mal?.duplas?.find(d=>d.includes(m.id))?.filter(i=>i!==m.id).map(i=>E.jogadores.find(j=>j.id===i)), com=par&&X(pecas.junta(par.map(j=>j.nome))),
    selo=mal?`<p class="selo${eu3||par?' meu':''}">${eu3?'Valendo 3X para você!':par?`<span class="fotos">${par.map(j=>`<img src="fotos/${j.id}.webp" alt="" onerror="this.remove()">`).join('')}</span>Em dupla com ${com}`:'Rodada Maluca'}</p>`:'';
  if(f+E.nivel!==faseAntes){faseAntes=f+E.nivel;escolha=null;$('partida').scrollTop=0;C._h=null}
  if(noPodio(E))return poe($('jtopo'),''),poe(C,'');
  poe($('jtopo'),`${niveis(E)}<p>${num(m.pontos)} pontos</p>`);
  if(E.pausado)return poe(C,boneco('dormiu').replace('pip','pip soneca')+'<div class="centro"><h2>Pausa</h2><p>O Roger já volta com o jogo.</p></div>');
  if(naFinal(E)||naPista(E)||noCaso(E)||f==='maluca'&&mal.duplas)poe(C,'');
  else if(f==='roleta'||f==='maluca'){const t=f==='roleta'?E.tema:pecas.falso(E), d=E.jogadores.find(j=>j.tema===t);
    if(poe(C,`<div class="centro gira">${f==='roleta'?selo:''}${roleta(E.temas,Object.keys(E.temas),t)}<h2>${X(E.temas[t].nome)}</h2><p>${d.id===m.id?'É o seu tema!':'Tema de '+X(d.nome)}</p></div>`))giraRoleta(C,E.total-E.falta+performance.now()-E.chegou)
  }else if(f==='contagem')poe(C,`<div class="centro">${selo}<h2>${X(E.temas[E.tema].nome)}</h2><div class="n" data-tempo></div><p>${par?'Os dois precisam acertar!':eu3?(seu?'É o seu tema, e acertar vale 3X! Mas errar custa caro.':`Tema de ${X(dono.nome)}. Se você acertar, vale 3X!`):seu?'É o seu tema! Acertar vale mais, mas errar custa caro.':'Tema de '+X(dono.nome)+'. Aqui você só tem a ganhar!'}</p>${quem3&&!eu3?`<p>${quem3}</p>`:''}</div>`);
  else if(f==='pergunta'){
    const r=m.resp?m.resp.op:escolha, n=E.jogadores.filter(j=>j.noJogo&&j.respondeu).length, t=E.jogadores.filter(j=>j.noJogo).length;
    if(poe(C,`<div class="palco">${selo}${quadro(E,seu?'o seu tema':null,1)}<div class="ops${r==null?'':' foi'}">${E.pergunta.ops.map((o,i)=>`<button type="button" data-op="${i}" class="${r===i?'minha':''}" ${r==null?'':'disabled'}><b>${LET[i]}</b><span>${X(o)}</span></button>`).join('')}</div><div class="espera">${r==null?'':boneco('tenso')}<p role="status">${r==null?(par?'Se um dos dois errar, os dois perdem pontos.':eu3?'Capricha: acertar esta vale 3X!':quem3||'Escolha uma resposta. Não dá para trocar depois.'):`Resposta enviada! ${n} de ${t} já responderam.`}</p></div></div>`))tique();
    /* avisa que o parceiro já respondeu, sem redesenhar os botões */
    if(par&&r==null){const ja=par.filter(j=>j.respondeu);if(ja.length===par.length)C.querySelector('.espera p').textContent=`${pecas.junta(ja.map(j=>j.nome))} já respondeu. Agora é com você!`}
  }else if(f==='resposta'){
    const ok=m.resp&&m.resp.op===E.pergunta.certa, g=m.ganho;
    const tit=E.anulada?'Pergunta anulada':ok?'Acertou!':m.resp?'Errou!':'O tempo acabou!';
    const sub=E.anulada?'O Roger anulou esta pergunta. Ninguém ganha nem perde pontos.':ok?(eu3?'Seus pontos valeram 3X!':seu?'No seu tema, vale mais!':'E nem era o seu tema!'):eu3?(seu?'Logo no seu tema, e valendo 3X…':'A chance do 3X passou.'):seu?'Logo no seu tema…':'Seus pontos continuam iguais.';
    if(poe(C,`<div class="veredito ${ok||E.anulada?'bom':'ruim2'}">${boneco(E.anulada?'explica':ok?(seu?'orgulhoso':'festa'):!m.resp?'dormiu':seu?'triste':'semgraca')}<div><h1>${tit}</h1>${E.anulada?'':`<strong>${g?sinal(g):'0'}${ok&&eu3?`<span class="tri3">${malucada.ESTRELA}<i>3X</i></span>`:''}</strong>`}<p>${sub}</p><p class="certa2">Resposta certa: <b>${LET[E.pergunta.certa]}, ${X(E.pergunta.ops[E.pergunta.certa])}</b></p></div></div>`)&&ok&&!E.anulada)jogo.salva(eu3?12:seu?8:4);
  }else if(f==='placar'){if(poe(C,`<div class="palco"><h1 data-depois="${pecas.manchete(E,eu.id)}">Você está em ${m.lugar}º</h1>${rank(E,eu.id)}</div>`))animaPlacar(C,E)}
  tique();
}
function responde(op){if(!E||E.fase!=='pergunta'||E.pausado||escolha!=null||E.jogadores.find(j=>j.id===eu.id).resp||!E.pergunta?.ops[op])return;
  escolha=op;rede.manda({t:'responde',op,nivel:E.nivel});pinta()}
$('jcorpo').addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(b)responde(+b.dataset.op)});
addEventListener('keydown',e=>{if(!document.body.classList.contains('jogando')||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const i='1234'.indexOf(e.key), j='abcd'.indexOf(e.key.toLowerCase());if(i>=0||j>=0)naFinal(E)?decisao.toca(Math.max(i,j)):responde(Math.max(i,j))});

function tique(){if(!E)return;const s=Math.max(0,Math.ceil((E.pausado?E.falta:E.falta-(performance.now()-E.chegou))/1000));
  document.querySelectorAll('.tela [data-tempo]').forEach(t=>{if(t.textContent!==''+s)t.textContent=s;t.classList.toggle('fim',E.fase==='pergunta'&&s<=10)});
  jogo.pressa(E.fase==='pergunta'&&!E.pausado&&!E.livre&&s<=10)}
setInterval(tique,120);

rede.aoEstado(e=>{E=e;if(!eu)return;
  if(eu.id==='admin')return dirige(e,null);
  const m=e.jogadores.find(j=>j.id===eu.id), dentro=e.fase!=='sala'&&(m.noJogo||noPodio(e)); /* quem não jogou também pode assistir ao pódio */
  document.body.classList.toggle('jogando',dentro);
  if(dentro){guia.jogou();dirige(e,eu.id);jogo.relogio(e.nivel/e.niveis*4.9);pinta()}else{malucada.fecha(true);decisao.fecha(true);corrida.fecha();if(e.fase==='sala')podio.descansa();podio.fecha();chave||(chave='-');if(e.fase==='sala'){som.fundo(true);som.cala();troca('mar');chave='-'}}
});
rede.aoCorrida(m=>corrida.recebe(m));rede.aoFogo(m=>podio.recebe(m));
window.partida={entra(quem){eu=quem;for(const p of['festa','campeao','chuta','tenso','orgulhoso','dormiu','semgraca','triste'])new Image().src=`personagem/${p}.webp`;if(E)rede.repete()}};
}
