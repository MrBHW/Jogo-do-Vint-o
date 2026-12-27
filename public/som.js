/* Todo o som do jogo: música de fundo, sons da partida e cliques da roleta. */
{
const DUR=83.478254, BORDA=.5, CORTE=[1500,2300,3600,5800,9500,19000], VOL=.55;
const NOMES=['entrada','roleta','contagem','pergunta','certo','erro',...['rode','bruno','hora','anthony','gabriel','sifao','gigante','andre'].map(x=>'lider-'+x)];
const $=i=>document.getElementById(i);
let ctx,mestre,filtro,fundo,ligado=false,quer=true,letras=0,comFundo=true,ev=null,fonte=null,clique,golpe;
const buf={}, arq={};
try{quer=localStorage.getItem('musica')!=='nao'}catch(e){}
for(const n of NOMES){arq[n]=fetch(`som/${n}.mp3`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()});arq[n].catch(()=>{})}
const mostra=()=>{document.body.classList.toggle('tocando',ligado);$('somtxt').textContent=ligado?'Desligar som':'Ligar som'};
const desliza=(p,v,s)=>{p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(v,ctx.currentTime,s)};

function monta(){
  ctx=new(window.AudioContext||webkitAudioContext)();
  mestre=ctx.createGain();mestre.gain.value=0;mestre.connect(ctx.destination);
  filtro=ctx.createBiquadFilter();filtro.type='lowpass';filtro.Q.value=.8;filtro.frequency.value=CORTE[letras];
  fundo=ctx.createGain();fundo.gain.value=comFundo?1:0;filtro.connect(fundo).connect(mestre);
  /* clique de madeira da roleta */
  const n=Math.round(ctx.sampleRate*.05);clique=ctx.createBuffer(1,n,ctx.sampleRate);const d=clique.getChannelData(0);
  for(let i=0;i<n;i++){const t=i/ctx.sampleRate;d[i]=(Math.sin(6.283*1750*t)*.6+Math.sin(6.283*2610*t)*.35+(Math.random()*2-1)*.5*Math.exp(-t*400))*Math.exp(-t*110)}
  /* pancada do chute */
  const k=Math.round(ctx.sampleRate*.35);golpe=ctx.createBuffer(1,k,ctx.sampleRate);const w=golpe.getChannelData(0);
  for(let i=0;i<k;i++){const t=i/ctx.sampleRate;w[i]=Math.tanh(2.2*(Math.sin(6.283*(52*t+3.4*(1-Math.exp(-30*t))))*Math.exp(-t*12)+(Math.random()*2-1)*.8*Math.exp(-t*55)))*.95}
  for(const n of NOMES)arq[n].then(a=>ctx.decodeAudioData(a)).then(b=>{buf[n]=b;
    if(n==='entrada'){const f=ctx.createBufferSource();f.buffer=b;f.loop=true;f.loopStart=BORDA;f.loopEnd=BORDA+DUR;f.connect(filtro);f.start(0,BORDA)}
    if(ev&&ev.nome===n&&!fonte)comeca()}).catch(()=>{});
}
function comeca(){
  if(!ev||!ctx||!buf[ev.nome])return;
  const b=buf[ev.nome], ja=(performance.now()-ev.t0)/1000;if(ja>=b.duration)return;
  const g=ctx.createGain();g.connect(mestre);const f=ctx.createBufferSource();f.buffer=b;f.connect(g);
  const quando=ctx.currentTime+Math.max(0,-ja);f.start(quando,Math.max(0,ja));fonte={f,g,cliques:[]};
  for(const[t,v,tipo]of ev.cliques||[]){if(t<ja)continue;const c=ctx.createBufferSource(),q=ctx.createGain();q.gain.value=v;c.buffer=tipo==='golpe'?golpe:clique;c.connect(q).connect(g);c.start(ctx.currentTime+t-ja);fonte.cliques.push(c)}
}
function cala(s=.05){ev=null;if(!fonte)return;const x=fonte;fonte=null;desliza(x.g.gain,0,s);setTimeout(()=>{for(const c of[x.f,...x.cliques])try{c.stop()}catch(e){}x.g.disconnect()},s*6000)}
function liga(v){
  quer=v;try{localStorage.setItem('musica',v?'sim':'nao')}catch(e){}
  if(!ctx){if(!v)return;try{monta()}catch(e){$('somtxt').textContent='Som indisponível';return}}
  ligado=v;if(v)ctx.resume();desliza(mestre.gain,v?VOL:0,v?.12:.06);mostra();
}
$('som').addEventListener('click',()=>liga(!ligado));
/* navegadores só liberam som depois de um toque ou tecla */
const primeiro=e=>{if(e.target.closest?.('#som'))return;removeEventListener('click',primeiro);removeEventListener('keydown',primeiro);if(quer&&!ligado)liga(true)};
addEventListener('click',primeiro);addEventListener('keydown',primeiro);
window.som={
  abafa(n){letras=n;if(ctx)filtro.frequency.setTargetAtTime(CORTE[n],ctx.currentTime,.18)},
  fundo(v){if(v===comFundo)return;comFundo=v;if(ctx)desliza(fundo.gain,v?1:0,v?.7:.09)},
  /* "ja" = segundos que o som já deveria ter tocado: mantém todos juntos, mesmo quem reconecta */
  toca(nome,ja=0,cliques){cala();ev={nome,t0:performance.now()-ja*1000,cliques};comeca()},
  cala, estado(){return{ligado,comFundo,ev:ev&&ev.nome,tocando:!!fonte,ctx:ctx&&ctx.state,prontos:Object.keys(buf).length}}
};
mostra();
}
