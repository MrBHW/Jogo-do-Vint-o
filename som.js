/* Todo o som do jogo, em dois canais separados:
   MÚSICA  - tema de entrada, tensão da roleta, Rodada Maluca e música da pergunta.
   EFEITOS - cliques e queda da roleta, contagem, largada, tique-taque final, acerto, erro,
             chute, som do primeiro lugar e pancadas da Rodada Maluca, e a música do campeão.
   Cada canal tem o seu volume e o seu mudo, no painel que o botão Som abre. */
{
const DUR=83.478254, BORDA=.5, CORTE=[1500,2300,3600,5800,9500,19000], MAX=.85, PADRAO=75; /* 75 é a altura para a qual os sons foram mixados */
const NOMES=['abertura','entrada','roleta-tensao','roleta-queda','contagem','largada','tique','pergunta-musica','certo','erro',
  'maluca-efeitos','maluca-musica','duplas-efeitos','duplas-musica','tomate','suspense','corrida-abre','corrida-abre-musica','corrida-aquece','corrida-largada','corrida-musica','corrida-sons','corrida-chegada','impostor-abre','impostor-abre-musica','impostor-musica','impostor-sons','veredito-tensao','veredito-fila','veredito-holofote','final-abre','final-abre-musica','final-espera','final-musica','final-arrisca','final-tensao','final-dobra','final-zera','veredito-detetives','veredito-impostores',...['rode','bruno','hora','anthony','gabriel','sifao','gigante','andre'].map(x=>'lider-'+x)];
const $=i=>document.getElementById(i);
let ctx,canalMusica,canalEfeitos,saidaEfeitos,filtro,fundo,letras=0,comFundo=true,evento=null,clique,golpe,dormiu=false;
const buf={}, arq={}, abrindo={};let ritmo=1, mede=null, faixa=null;
/* efeitos curtos da corrida: cada um mora em um pedaço de 1 segundo do mesmo arquivo */
const PISTA_SONS=['pulo','chute','pancada','mola','gelo','presente','enfeite','caco','neve','tomba','pouso','racha','soco','prensa','sinos','cuco','vento','balanca'];
/* e os da votação dos impostores, do mesmo jeito */
const CASO_SONS=['vira','guarda','carta','gongo','voto','muda','firma','suspeita','empate','tique','para'];
const vols={musica:{v:PADRAO,mudo:false},efeitos:{v:PADRAO,mudo:false}};
try{const g=JSON.parse(localStorage.getItem('volumes')||'null');
  if(g)for(const k in vols){const v=Number(g[k]?.v);if(v>=0&&v<=100)vols[k]={v,mudo:!!g[k].mudo}}
  else vols.musica.mudo=localStorage.getItem('musica')==='nao'}catch(e){}
/* no-cache: usa a cópia guardada só se o servidor confirmar que o som não mudou */
const baixa=n=>{if(!arq[n]){arq[n]=fetch(`som/${n}.mp3`,{cache:'no-cache'}).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()});arq[n].catch(()=>{delete arq[n]})}return arq[n]};
/* abre um som para tocar. O arquivo baixado é usado uma vez só: se o som for fechado para liberar memória, da próxima vez vem da cópia que o navegador guarda */
function abreSom(n){
  if(buf[n]||abrindo[n]||!ctx)return;abrindo[n]=true;
  baixa(n).then(a=>{delete arq[n];return ctx.decodeAudioData(a)}).then(b=>{buf[n]=b;delete abrindo[n];
    if(n==='entrada'&&!temFundo){temFundo=true;const f=ctx.createBufferSource();f.buffer=b;f.loop=true;f.loopStart=BORDA;f.loopEnd=BORDA+DUR;f.connect(filtro);f.start(0,BORDA)}
    evento?.camadas.forEach(c=>c.nome===n&&entra(c))}).catch(()=>setTimeout(()=>{delete abrindo[n]},1500));
}
let temFundo=false;
for(const n of NOMES)baixa(n);
const desliza=(p,v,s)=>{p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(v,ctx.currentTime,s)};
function mostra(){
  document.body.classList.toggle('tocando',!!ctx&&forca('musica')+forca('efeitos')>0);$('somtxt').textContent=forca('musica')+forca('efeitos')>0?'Som':'Mudo';
  for(const l of document.querySelectorAll('#mesa [data-canal]')){const o=vols[l.dataset.canal],v=o.mudo?0:o.v,b=l.querySelector('button'),r=l.querySelector('input');
    if(+r.value!==v)r.value=v;r.style.setProperty('--p',v+'%');l.querySelector('output').textContent=v?v+'%':'Mudo';l.classList.toggle('mudo',!v);b.setAttribute('aria-pressed',!v)}
}

/* sons curtos feitos na hora: clique de madeira da roleta e pancada do chute */
function sintetiza(seg,f){const n=Math.round(ctx.sampleRate*seg),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=f(i/ctx.sampleRate);return b}
function acorda(){
  if(ctx)return true;
  try{ctx=new(window.AudioContext||webkitAudioContext)()}catch(e){$('somtxt').textContent='Som indisponível';return false}
  const ruido=()=>Math.random()*2-1, seno=Math.sin, cai=Math.exp, V=6.2832;
  canalMusica=ctx.createGain();canalMusica.gain.value=forca('musica');canalMusica.connect(ctx.destination);
  canalEfeitos=ctx.createGain();saidaEfeitos=ctx.createGain();saidaEfeitos.gain.value=forca('efeitos');canalEfeitos.connect(saidaEfeitos).connect(ctx.destination);
  /* medidor da batida, para os desenhos dançarem com a música do campeão */
  mede=ctx.createAnalyser();mede.fftSize=1024;mede.smoothingTimeConstant=.55;faixa=new Uint8Array(mede.frequencyBinCount);canalEfeitos.connect(mede);
  filtro=ctx.createBiquadFilter();filtro.type='lowpass';filtro.Q.value=.8;filtro.frequency.value=CORTE[letras];
  fundo=ctx.createGain();fundo.gain.value=comFundo?1:0;filtro.connect(fundo).connect(canalMusica);
  clique=sintetiza(.05,t=>(seno(V*1750*t)*.6+seno(V*2610*t)*.35+ruido()*.5*cai(-t*400))*cai(-t*110));
  golpe=sintetiza(.35,t=>Math.tanh(2.2*(seno(V*(52*t+3.4*(1-cai(-30*t))))*cai(-t*12)+ruido()*.8*cai(-t*55)))*.95);
  for(const n of NOMES)if(!fechados.has(n))abreSom(n);
  /* celular que bloqueou a tela: na volta, o som reencontra o relógio do jogo */
  ctx.onstatechange=()=>{if(ctx.state!=='running'){dormiu=true;return}
    if(dormiu){dormiu=false;if(evento){const e=evento;solta(.01);evento={...e,camadas:e.camadas.map(c=>({...c,no:null}))}}}comeca()};
  ctx.resume();return true;
}
/* uma camada: em = segundo em que entra; ate = segundo em que é cortada; laco = [início, fim] do trecho que se repete para sempre; musica = vai para o canal da música.
   Cada som só é marcado quando falta pouco: em aparelho lento o relógio do áudio atrasa, e um tique marcado 50 s antes sairia tarde */
const PERTO=3;
function entra(c){
  const b=c.som==='clique'?clique:c.som==='golpe'?golpe:buf[c.nome];if(!b||c.no||ctx.state!=='running')return;
  const ja=(performance.now()-evento.t0)/1000-c.em;const dura=c.ate?c.ate-c.em-Math.max(0,ja):undefined;if(ja<-PERTO||!c.laco&&ja>=b.duration||c.som&&ja>.03||dura<=.02)return;
  const g=ctx.createGain(),f=ctx.createBufferSource();g.gain.value=c.vol??1;g.connect(c.musica?canalMusica:canalEfeitos);
  f.buffer=b;f.connect(g);const q=ctx.currentTime+Math.max(0,-ja);
  if(c.laco){const[a,z]=c.laco;f.loop=true;f.loopStart=a;f.loopEnd=z;f.playbackRate.value=ritmo;f.start(q,a+Math.max(0,ja)%(z-a));c.no={f,g,r:1};return}
  f.start(q,Math.max(0,ja),dura);if(dura){g.gain.setValueAtTime(c.vol??1,q+dura-.015);g.gain.linearRampToValueAtTime(0,q+dura)}c.no={f,g};
}
const comeca=()=>{if(ctx&&evento)evento.camadas.forEach(c=>{if(c.nome&&!buf[c.nome])abreSom(c.nome);entra(c)})};
setInterval(comeca,500);
function solta(s){if(!evento)return;const nos=evento.camadas.map(c=>c.no).filter(Boolean);evento=null;if(!nos.length)return;
  nos.forEach(n=>desliza(n.g.gain,0,s));setTimeout(()=>nos.forEach(n=>{try{n.f.stop()}catch(e){}n.g.disconnect()}),s*6000)}

/* os dois volumes. Cada um vai de 0 a 100 e pode ser mudo sem perder a altura escolhida; ficam guardados no aparelho */
const forca=k=>vols[k].mudo?0:MAX*(vols[k].v/100)**1.513;
function ajusta(k,s=.03){if(ctx)desliza((k==='musica'?canalMusica:saidaEfeitos).gain,forca(k),s);
  try{localStorage.setItem('volumes',JSON.stringify(vols))}catch(e){}mostra()}
function muda(k,v){vols[k].v=v;vols[k].mudo=v===0;ajusta(k)}
function mudo(k){const o=vols[k];if(o.mudo||!o.v){o.mudo=false;if(!o.v)o.v=PADRAO}else o.mudo=true;ajusta(k,.05)}
let limpa=0;
function painel(v){
  if($('mesa').hidden===!v)return;$('mesa').hidden=!v;$('som').setAttribute('aria-expanded',v);
  /* depois que ele some, o fundo animado é redesenhado inteiro, para não sobrar pedaço do painel na tela */
  clearTimeout(limpa);const a=$('agua');a.style.opacity='';if(!v)limpa=setTimeout(()=>{a.style.opacity='.99';limpa=setTimeout(()=>{a.style.opacity=''},60)},190);
}
const prova=()=>{if(!ctx||ctx.state!=='running')return;const f=ctx.createBufferSource();f.buffer=golpe;f.connect(canalEfeitos);f.start()};
$('som').addEventListener('click',e=>{painel($('mesa').hidden);if(e.detail)$('som').blur()});
for(const l of document.querySelectorAll('#mesa [data-canal]')){
  const k=l.dataset.canal,r=l.querySelector('input'),b=l.querySelector('button');
  r.addEventListener('input',()=>muda(k,+r.value));
  r.addEventListener('change',()=>{if(k==='efeitos')prova()});
  b.addEventListener('click',e=>{mudo(k);if(k==='efeitos'&&!vols[k].mudo)prova();if(e.detail)b.blur()});
  r.addEventListener('pointerup',()=>setTimeout(()=>r.blur(),0));
}
/* as setas e o espaço mexem no volume sem virar pulo na corrida, e um toque fora fecha */
$('mesa').addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();acordaTudo()});
addEventListener('keydown',e=>{if(e.key==='Escape')painel(false)});
addEventListener('pointerdown',e=>{if(!$('mesa').hidden&&!e.target.closest?.('#mesa,#som'))painel(false)},true);
/* navegadores só liberam som depois de um toque ou tecla; tudo acorda, e os volumes decidem o que se ouve */
function acordaTudo(){if(!ctx){if(acorda())mostra()}else if(ctx.state!=='running')ctx.resume()}
const toque=acordaTudo;
addEventListener('click',toque);addEventListener('keydown',toque);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ctx&&ctx.state!=='running')ctx.resume()});
function curto(arquivo,i,vol,taxa){const b=buf[arquivo];if(!b||i<0||vol<.02||!ctx||ctx.state!=='running')return;const g=ctx.createGain(),f=ctx.createBufferSource();g.gain.value=vol;f.buffer=b;f.playbackRate.value=taxa;f.connect(g).connect(canalEfeitos);f.start(0,i+.004,.98)}
/* perto do fim da partida, os sons das rodadas que já passaram saem da memória (um celular simples agradece) e voltam quando o jogo volta para a sala */
const fechados=new Set();
window.som={
  /* baixa sons que não estão na lista do começo; com abrir, já deixa prontos para tocar */
  async prepara(l,abrir){for(const n of l){try{await baixa(n)}catch(e){}if(abrir)abreSom(n)}},
  larga(padrao){for(const n of NOMES)if(padrao.test(n)){fechados.add(n);delete buf[n];delete arq[n]}},
  volta(){for(const n in buf)if(/^(podio|vitoria)-/.test(n))delete buf[n];for(const n of fechados){fechados.delete(n);ctx?abreSom(n):baixa(n)}},
  /* força dos graves agora, de 0 a 1 */
  nivel(){if(!mede||ctx.state!=='running')return 0;mede.getByteFrequencyData(faixa);let s=0;for(let i=1;i<5;i++)s+=faixa[i];return Math.min(1,s/4/255)},
  /* quanto o som demora para sair do aparelho (fone sem fio atrasa bastante): a imagem espera por ele */
  atraso(){return ctx&&ctx.state==='running'?ctx.outputLatency||ctx.baseLatency||0:0},
  /* abre ou fecha o painel dos volumes */
  painel,
  abafa(n){letras=n;if(ctx)filtro.frequency.setTargetAtTime(CORTE[n],ctx.currentTime,.18)},
  fundo(v){if(v===comFundo)return;comFundo=v;if(ctx)desliza(fundo.gain,v?1:0,v?.7:.09)},
  /* "ja" = segundos que o som já deveria ter tocado: mantém todos juntos, mesmo quem reconecta */
  toca(camadas,ja=0){solta(.05);evento={t0:performance.now()-ja*1000,camadas};comeca()},
  cala(s=.05){solta(s)},
  /* toca já um som inteiro, por cima do que estiver tocando */
  ja(n,vol=1){const b=buf[n];if(!b||!ctx||ctx.state!=='running')return;const g=ctx.createGain(),f=ctx.createBufferSource();g.gain.value=vol;f.buffer=b;f.connect(g).connect(canalEfeitos);f.start()},
  /* toca já um efeito curto: da corrida ou da votação dos impostores */
  pista(n,vol=1,taxa=1){curto('corrida-sons',PISTA_SONS.indexOf(n),vol,taxa*(.96+Math.random()*.08))},
  caso(n,vol=1,taxa=1){curto('impostor-sons',CASO_SONS.indexOf(n),vol,taxa)},
  /* a música da corrida acelera quando alguém está quase na moeda */
  ritmo(v){if(v===ritmo)return;ritmo=v;if(ctx&&evento)evento.camadas.forEach(c=>c.no?.r&&c.no.f.playbackRate.setTargetAtTime(v,ctx.currentTime,.25))},
  estado(){return{volumes:JSON.parse(JSON.stringify(vols)),volMusica:canalMusica&&+canalMusica.gain.value.toFixed(3),volEfeitos:saidaEfeitos&&+saidaEfeitos.gain.value.toFixed(3),fundo:comFundo,
    camadas:evento?[...new Set(evento.camadas.filter(c=>c.no).map(c=>(c.musica?'M:':'E:')+(c.nome||c.som)))]:[],ctx:ctx&&ctx.state,prontos:Object.keys(buf).length}}
};
mostra();
}
