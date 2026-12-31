/* O PÓDIO. Depois do nível 30 não existe placar: as luzes se apagam e o Roger revela um lugar por vez, com um botão para cada um.
   abertura = 30 níveis, 8 jogadores, 3 lugares, 1 campeão; o palco se acende
   terceiro = a luz pula de foto em foto, para em alguém… e tomba para quem está do lado
   segundo  = uma foto toda embaralhada vai ficando nítida, enquanto os outros se apagam
   campeao  = tudo escuro. Começa a música do campeão (e só ela), o relógio conta os segundos até a meia-noite e ele aparece no ponto certo da música
   fim      = o ranking completo
   Tudo segue o relógio do passo, então quem recarrega a página entra no ponto certo. Os mesmos tempos estão em musica/podio.py. */
window.podio=(()=>{
/* ===== SEGUNDO DA MÚSICA EM QUE CADA CAMPEÃO APARECE =====
   A música é som/vitoria-<nome>.mp3. Para trocar a de alguém, troque o arquivo e, se for o caso, o segundo aqui.
   Anthony, Gigante e Gabriel estão um décimo depois do segundo cheio porque é exatamente ali que a batida volta. */
const REVELA={bruno:7,hora:6,anthony:9.1,sifao:8,gigante:9.12,andre:7.02,rode:4,gabriel:10.1};

const APAGA=[.3,.9,1.5],FRASE=[2.7,5.1,7.5,9.9],TIT=12.9,SOBE=13.7,FIM0=17.7,LACO=[.5,19.7];
const T3={TIT:.5,FILA:1.3,GIRA:2.6,PARA:9.3,VIRA:11.2,POSA:17.4,BATE:18.5,FIM:19.8},PULOS=27,FREIO=1.075;
const T2={TIT:.5,QUADRO:1.4,PISTAS:[3.2,4.8,6.4,8,9.6],ESCURO:11.3,VIRA:12.1,POSA:18.3,BATE:19.4,FIM:20.7},NITIDEZ=[3,5,7,9,12,17];
const SOM=3.6,HEROI=10,FIM1=12.2; /* a música do campeão entra em SOM; ele fica HEROI segundos em destaque antes de ir para o pódio */
const saltos=Array.from({length:PULOS},(_,k)=>T3.GIRA+(T3.PARA-T3.GIRA)*(FREIO**k-1)/(FREIO**(PULOS-1)-1));
const METAL={1:{pip:'ouro',luz:'#ffffff',papel:['#ffcf4d','#fff0b8','#d30f34','#ffffff','#43d9ff','#2fd37a']},2:{pip:'prata',luz:'#eef4ff',papel:['#d3dceb','#ffffff','#8fb4ff','#74839f'],fogo:[['#ffffff','#9fc0ff'],['#d3dceb','#ffffff']]},3:{pip:'bronze',luz:'#ffd3a6',papel:['#ef9a4f','#ffd3a6','#97481a','#ffffff'],fogo:[['#ef9a4f','#ffd3a6'],['#ffd3a6','#ffffff']]}};
const {X,num}=pecas,V2=Math.PI*2,lim=(x,a,b)=>Math.min(b,Math.max(a,x)),mod=(x,n)=>((x%n)+n)%n;
const N=CENAS.podio.e,alvo={luz:1,lua:1,raios:0,show:1},RAPIDO={luz:6,lua:5,raios:4,show:3};

let caixa=null,cena=null,E=null,eu=null,t0=0,volta=0,eventos=[],contas=[],cada=null,U=7,V=12,W=0,H=0,emPe=false,onde='palco',festa=false,chuva=0,papeis=[],sobra=0,limpo=true,pc=null,coresCampeao=null,feitas='',preso=null;
const q=s=>caixa.querySelector(s),qq=s=>[...caixa.querySelectorAll(s)],agora=()=>(performance.now()-t0)/1000,J=i=>E.jogadores.find(j=>j.id===i),na=()=>E.jogadores.filter(j=>j.noJogo);
const corDe=i=>i==='admin'?'#ffcf4d':E.temas[J(i).tema].cor,foto=(i,c='')=>`<span class="x-foto ${c}" style="--c:${corDe(i)}"><i>${X(J(i).nome[0])}</i><img src="fotos/${i}.webp" alt="" onerror="this.remove()"></span>`;
const letras=(s,de=0)=>[...s].map((l,i)=>`<i style="--i:${i+de}">${X(l)}</i>`).join(''),acertos=n=>`${n} acerto${n===1?'':'s'}`;
const em=(t,f)=>eventos.push([t,f]);
/* animação solta: não roda para quem chegou depois da hora, nem em aparelho com animações desligadas */
const mx=(el,k,o={},ja)=>!el||ja||jogo.parado?null:el.animate(k,{fill:'backwards',easing:'cubic-bezier(.2,.9,.3,1)',...o});

/* ---------- desenhos ---------- */
const TINTA='stroke="#070713" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';
const COROA=`<svg class="p-coroa" viewBox="-6 -10 132 108" aria-hidden="true"><path d="M12 84L2 24L34 48L60 6L86 48L118 24L108 84Z" fill="#ffcf4d" ${TINTA}/><path d="M12 84H108L105 66H15Z" fill="#ffb52e" ${TINTA}/><g ${TINTA.replace('7','5')}><circle cx="2" cy="22" r="8" fill="#fff0b8"/><circle cx="60" cy="4" r="9" fill="#fff0b8"/><circle cx="118" cy="22" r="8" fill="#fff0b8"/><ellipse cx="60" cy="75" rx="8" ry="6" fill="#d30f34"/><ellipse cx="33" cy="75" rx="6" ry="5" fill="#0b45e0"/><ellipse cx="87" cy="75" rx="6" ry="5" fill="#0b45e0"/></g></svg>`;
const medalha=k=>`<svg class="p-disco m${k}" viewBox="0 0 130 168" aria-hidden="true"><path d="M30 6H56L72 66H50Z" fill="#d30f34" ${TINTA}/><path d="M100 6H74L58 66H80Z" fill="#0b45e0" ${TINTA}/><circle cx="65" cy="108" r="52" fill="var(--m)" ${TINTA}/><circle cx="65" cy="108" r="38" fill="none" stroke="var(--me)" stroke-width="5"/><text x="63" y="130" text-anchor="middle" style="font:italic 900 62px Archivo,sans-serif;fill:#070713">${k}</text></svg>`;
const ESTRELA=`<svg class="p-estrela" viewBox="-100 -100 200 200" aria-hidden="true">${[[99,'#070713'],[93,'#ffffff'],[82,'var(--me)'],[66,'var(--m)']].map(([r,c])=>`<path fill="${c}" d="M${Array.from({length:36},(_,i)=>{const a=i*V2/36,z=i%2?r*.80:r;return(Math.cos(a)*z).toFixed(1)+' '+(Math.sin(a)*z).toFixed(1)}).join('L')}Z"/>`).join('')}</svg>`;

/* ---------- montagem ---------- */
function monta(){
  caixa=document.createElement('section');caixa.id='podio';if(eu==null)caixa.className='roger';
  caixa.innerHTML=`<svg class="p-varal" aria-hidden="true"></svg><div class="p-holofote"></div>
<div class="p-palco" data-n="${Math.min(3,E.podio.n)}"><div class="p-fileira">${[2,1,3].map(k=>`<div class="p-lugar l${k} m${k}"><img class="p-pip" src="personagem/${METAL[k].pip}.webp" alt=""><div class="p-bloco"><b class="p-int">?</b><div class="p-dono"></div></div></div>`).join('')}</div><div class="p-chao">${[2,1,3].map(k=>`<b class="l${k} m${k}">${k}º</b>`).join('')}</div></div>
<div class="p-breu"></div><p class="p-pede" role="status"></p><p class="p-dica"></p><div class="p-cena"></div><ol class="p-resto"></ol><div class="p-clarao"></div><canvas class="p-papel" aria-hidden="true"></canvas><div class="p-nomes" aria-hidden="true"></div>`;
  document.body.classList.add('pod');document.body.append(caixa);cena=q('.p-cena');pc=q('.p-papel').getContext('2d');papeis=[];limpo=true;feitas='';mede();
}
/* U = 1% da altura livre (sem a barra de botões do Roger); V = 1% da largura */
function mede(){
  if(!caixa)return;W=innerWidth;H=innerHeight;emPe=W/H<1;const pe=eu!=null?0:emPe?78:H<480?54:90;U=(H-pe)/100;V=W/100;
  caixa.style.cssText=`--u:${U.toFixed(3)}px;--v:${V.toFixed(3)}px;--pe:${pe}px`;caixa.classList.toggle('em-pe',emPe);caixa.classList.toggle('baixa',H<480&&!emPe);
  const c=q('.p-papel');c.width=W;c.height=H;varal();relogio(onde);
}
/* onde fica o relógio: atrás do pódio, no centro do anel de fotos, ou em volta da foto do campeão */
function lugar(o){
  if(o==='heroi'){const f=raioHeroi();return emPe?[50*V,32.5*U,f*1.36]:[30.5*V,40.5*U,f*1.36]}
  if(o==='anel')return[50*V,(emPe?47:49)*U,emPe?Math.min(17*U,30*V):27*U];
  if(o==='ranking')return emPe?[50*V,27*U,Math.min(19*U,38*V)]:[31*V,40*U,33*U];
  return emPe?[50*V,42*U,Math.min(24*U,43*V)]:[50*V,46*U,31.5*U];
}
const raioHeroi=()=>emPe?Math.min(16.5*U,31*V):Math.min(22.5*U,16*V);
function relogio(o,suave){
  onde=o;const[x,y,r]=lugar(o),de=[N.x,N.y,N.r];caixa.style.setProperty('--hf',(raioHeroi()*2).toFixed(1)+'px');
  if(!suave||jogo.parado||!N.r){N.x=x;N.y=y;N.r=r;return jogo.redesenha()}
  const i=performance.now(),minha=o+Math.random();relogio.vez=minha;const f=()=>{if(relogio.vez!==minha||!caixa)return;const u=Math.min(1,(performance.now()-i)/suave),k=u<.5?4*u*u*u:1-(-2*u+2)**3/2;[N.x,N.y,N.r]=[x,y,r].map((v,j)=>de[j]+(v-de[j])*k);if(u<1)requestAnimationFrame(f)};f();
}
/* pisca-pisca no alto: vai acendendo conforme os lugares são revelados */
function varal(){
  const n=emPe?14:26,p=W/n,C=['#ffcf4d','#ff3b5c','#2fd37a','#43d9ff'];let d='M0 0',b='';
  for(let i=0;i<n;i++){const x=p*i,f=i%2?24:32;d+=`Q${x+p/2} ${f*2} ${x+p} 0`;b+=`<g transform="translate(${x+p/2} ${f}) rotate(${i*37%22-11})"><rect x="-4" y="-3" width="8" height="8" fill="#030b30"/><path d="M-7 5H7L4 20 0 26-4 20Z" fill="${C[i%4]}"/></g>`}
  q('.p-varal').innerHTML=`<path d="${d}" fill="none" stroke="#030b30" stroke-width="3"/>${b}`;acende(acende.v||0);
}
function acende(v){acende.v=v;const g=qq('.p-varal g');g.forEach((x,i)=>x.classList.toggle('on',(i*7%g.length)/g.length<v))}

/* ---------- luz, tremor e clarão ---------- */
function ceu(o,ja){Object.assign(alvo,o);if(ja||jogo.parado){for(const k in alvo)N[k]=alvo[k];jogo.redesenha()}}
const breu=(v,rapido)=>{const b=q('.p-breu');b.style.transitionDuration=(rapido??.22)+'s';b.style.opacity=v};
const clarao=(cor,dur,ja)=>{const c=q('.p-clarao');c.style.background=cor;mx(c,[{opacity:.96},{opacity:.9,offset:.1},{opacity:0}],{duration:dur,easing:'ease-out',fill:'none'},ja)};
/* o cenário cresce um pouco enquanto treme, para não aparecer a beirada */
const treme=(f,ja)=>{for(const[el,z]of[[q('.p-cena'),1],[document.getElementById('agua'),1+.05*Math.min(1,f)]])mx(el,[[0,0],[15,-10],[-13,8],[10,6],[-6,-4],[3,2],[0,0]].map(([x,y],i)=>({transform:`translate(${x*f}px,${y*f}px) scale(${i&&i<6?z:1})`})),{duration:460,fill:'none',easing:'linear'},ja)};
/* papel picado: "lados" = dois canhões nos cantos; "centro" = estouro no meio; "cima" = chuva */
function papel(n,cores,de,x=50,y=45){
  if(jogo.parado||!caixa)return;if(emPe||H<480)n*=.6;
  for(let i=0;i<n;i++){const s=Math.min(W,H)*(.008+Math.random()*.010),c=cores[Math.floor(Math.random()*cores.length)],r=Math.random;let p;
    if(de==='lados'){const e=i%2,a=(e?-1:1)*(.16+r()*.62)*(emPe?.55:1),f=H*(1.25+r()*1.15);p={x:e?W+6:-6,y:H*(.86+r()*.1),vx:Math.sin(a)*f*1.05,vy:-Math.cos(a)*f}}
    else if(de==='centro'){const a=r()*V2,f=Math.min(W,H)*(.5+r()*1.7);p={x:x*V,y:y*U,vx:Math.cos(a)*f,vy:Math.sin(a)*f*.9-H*.35}}
    else p={x:r()*W,y:-20,vx:(r()-.5)*W*.06,vy:H*(.10+r()*.12)};
    papeis.push({...p,s,c,g:r()*V2,vg:(r()-.5)*9,f:r()*V2,vf:5+r()*8,o:r()*V2})}
  if(papeis.length>420)papeis.splice(0,papeis.length-420);
}
function sopraPapel(dt){
  if(chuva&&coresCampeao){sobra+=chuva*dt*(emPe?.6:1);const n=Math.floor(sobra);if(n){sobra-=n;papel(emPe||H<480?n/.6:n,coresCampeao,'cima')}}
  if(!papeis.length){if(!limpo){pc.clearRect(0,0,W,H);limpo=true}return}
  limpo=false;pc.clearRect(0,0,W,H);const ar=Math.exp(-dt*1.9),cai=H*.62;
  for(const p of papeis){p.vx*=ar;p.vy=p.vy*ar+cai*dt;p.o+=dt*2.2;p.x+=(p.vx+Math.sin(p.o)*W*.03)*dt;p.y+=p.vy*dt;p.g+=p.vg*dt*.6;p.f+=p.vf*dt;pc.save();pc.translate(p.x,p.y);pc.rotate(p.g);pc.scale(1,Math.cos(p.f));pc.fillStyle=p.c;pc.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2);pc.restore()}
  papeis=papeis.filter(p=>p.y<H+24);
}

/* ---------- relógio do passo ---------- */
function roda(){
  eventos.sort((a,b)=>a[0]-b[0]);const dona=++volta;let ant=performance.now();
  const f=()=>{if(dona!==volta||!caixa)return;const n=performance.now(),dt=Math.min(.1,(n-ant)/1000),t=agora();ant=n;
    while(eventos.length&&eventos[0][0]<=t){const[quando,g]=eventos.shift();g(t-quando>.45)}
    contas=contas.filter(c=>{if(!c.el.isConnected)return false;const u=lim((t-c.de)/c.dura,0,1),s=num(Math.round(c.ate*(1-(1-u)**3)));if(c.el.textContent!==s)c.el.textContent=s;return u<1});
    for(const k in alvo){const d=alvo[k]-N[k];N[k]+=Math.abs(d)<.004?d:d*Math.min(1,dt*RAPIDO[k])}
    /* o tempo parou: o ponteiro tenta andar e volta, até o próximo lugar ser revelado */
    if(preso!==null&&!jogo.parado){const k=mod(t,1.2);N.seg=preso+(k<.07?k/.07:k<.30?1-(k-.07)/.23:0)*.9}
    cada?.(t,dt);sopraPapel(dt);requestAnimationFrame(f)};f();
}
const pede=(txt,ja,classe='')=>{const p=q('.p-pede');if(p._t===txt)return;p._t=txt;p.className='p-pede '+classe;p.textContent=txt;if(txt)mx(p,[{transform:'translateY(-22vh) rotate(-4deg)'},{transform:'translateY(1vh) rotate(1deg)',offset:.7},{transform:'none'}],{duration:480},ja)};
/* o próximo lugar: a luz fica em cima dele, esperando o Roger */
function espera(k,ja){
  const l=q('.p-lugar.l'+k),h=q('.p-holofote'),a=l.getBoundingClientRect(),b=caixa.getBoundingClientRect();h.style.left=(a.left+a.width/2-b.left)+'px';h.className='p-holofote on m'+k;
  pede(k===1?'E quem é o campeão?':`Quem ficou em ${k}º lugar?`,ja);
}
/* cada lugar revelado empurra o relógio 10 segundos para perto da meia-noite */
function avanca(s,ja){const de=N.seg,i=performance.now(),dona=volta;preso=null;if(ja||jogo.parado){N.seg=preso=s;return jogo.redesenha()}const f=()=>{if(volta!==dona||!caixa)return;const u=Math.min(1,(performance.now()-i)/1000);N.seg=de+(s-de)*(1-(1-u)**3);if(u<1)requestAnimationFrame(f);else preso=s};f()}
const treme2=p=>{try{navigator.vibrate?.(p)}catch(e){}};
const apagaHolofote=()=>q('.p-holofote').classList.remove('on');

/* ---------- o palco ---------- */
function enche(k){
  const l=E.podio.lugares[k],p=q('.p-lugar.l'+k);if(!l)return;
  p.querySelector('.p-dono').innerHTML=`${foto(l.id)}<strong>${X(J(l.id).nome)}</strong><span>${num(l.pontos)}</span>`;p.classList.add('cheio');p.classList.toggle('eu',l.id===eu);
}
/* a foto e o Pipoco voam da revelação para o lugar deles, enquanto o degrau sobe do chão */
function assenta(k,ja,dura){
  const l=q('.p-lugar.l'+k),bloco=l.querySelector('.p-bloco'),baixo=getComputedStyle(bloco).transform,show=q('.p-show');enche(k);
  if(ja||jogo.parado||!show){cena.innerHTML='';return}
  const dono=l.querySelector('.p-dono'),pip=l.querySelector('.p-pip'),fa=dono.querySelector('.x-foto').getBoundingClientRect(),pa=pip.getBoundingClientRect();
  bloco.animate([{transform:baixo},{transform:'translateY(-3%)',offset:.84},{transform:'none'}],{duration:dura*1000,easing:'cubic-bezier(.45,0,.35,1)'});dono.style.opacity=pip.style.opacity=0;
  const voa=(el,b)=>{if(!el)return;const a=el.getBoundingClientRect(),dx=b.left-a.left,dy=b.top-a.top,s=b.width/a.width;el.style.transformOrigin='0 0';el.animate([{transform:'none'},{transform:`translate(${dx*.45}px,${dy*.45-H*.10}px) scale(${1+(s-1)*.45})`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(${s})`}],{duration:dura*1000,easing:'cubic-bezier(.5,0,.4,1)',fill:'forwards'})};
  show.classList.add('sai');voa(show.querySelector('.p-ret .x-foto'),fa);voa(show.querySelector('.p-fig'),pa);
}
function pousou(k,ja){
  const l=q('.p-lugar.l'+k);l.querySelector('.p-dono').style.opacity=l.querySelector('.p-pip').style.opacity='';cena.innerHTML='';treme(.55,ja);acende({3:.4,2:.7,1:1}[k]);
  mx(l.querySelector('.p-pip'),[{transform:'translateX(-50%) scale(1.12,.84)'},{transform:'translateX(-50%) translateY(-7%) scale(.95,1.06)',offset:.45},{transform:'translateX(-50%)'}],{duration:460},ja);
  for(const s of l.querySelectorAll('.p-dono strong,.p-dono span'))mx(s,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.12)',offset:.7},{opacity:1,transform:'none'}],{duration:320},ja);
}

/* ==================== ABERTURA ==================== */
function abertura(aoApagar){
  const n=E.podio.n,pod=Math.min(3,n),frase=(i,a,txt,extra)=>`<div class="p-frase" data-i="${i}"><p><b>${a}</b><span>${txt}</span></p>${extra}</div>`;
  cena.innerHTML=frase(0,E.niveis,'níveis',`<div class="p-barras">${Array.from({length:E.niveis},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>`)
    +frase(1,n,n===1?'jogador':'jogadores',`<ol class="p-fotos">${na().map((j,i)=>`<li style="--i:${i}">${foto(j.id)}</li>`).join('')}</ol>`)
    +frase(2,pod,pod===1?'lugar no pódio':'lugares no pódio',`<div class="p-medalhas">${[3,2,1].filter(k=>k<=pod).map((k,i)=>`<span style="--i:${i}">${medalha(k)}</span>`).join('')}</div>`)
    +frase(3,1,'campeão',COROA)+`<h2 class="p-grande" aria-label="O grande pódio!"><span aria-hidden="true">O GRANDE</span><b aria-hidden="true">${letras('PÓDIO!')}</b></h2>`;
  q('.p-palco').classList.add('fundo');acende(0);N.seg=preso=30;
  APAGA.forEach((t,i)=>em(t,ja=>{breu([.55,.84,1][i],.05);if(i===2)em2(aoApagar)}));
  const em2=f=>{f();ceu({luz:0,lua:0,raios:0,show:0},true);relogio('palco');q('.p-varal').classList.add('sim')};
  em(2.1,ja=>{breu(0,.01);ceu({lua:.30},ja);caixa.classList.add('noite')});
  const vez=i=>qq('.p-frase').forEach((f,k)=>{const era=f.classList.contains('vez');f.classList.toggle('vez',k===i);if(era&&k!==i&&!jogo.parado){f.classList.add('foi');setTimeout(()=>f.classList.remove('foi'),320)}});
  FRASE.forEach((t,i)=>em(t,ja=>{vez(i);if(ja)qq('.p-frase')[i].classList.add('ja');treme(.45+i*.12,ja)}));
  em(TIT,ja=>{vez(-1);caixa.classList.remove('noite');q('.p-grande').classList.add('vez');if(ja)q('.p-grande').classList.add('ja');clarao('#fff6cf',620,ja);treme(1.1,ja);ceu({luz:1,lua:1,show:1},ja);if(!ja){papel(120,METAL[1].papel,'lados');jogo.salva(9)}acende(.15)});
  em(SOBE,ja=>{const p=q('.p-palco');p.classList.remove('fundo');mx(p.querySelector('.p-chao'),[{transform:'translateY(130%)'},{transform:'none'}],{duration:900},ja);[2,3,1].forEach((k,i)=>mx(q('.p-lugar.l'+k),[{transform:'translateY(45%)'},{transform:'translateY(-3%)',offset:.8},{transform:'none'}],{duration:1000,delay:i*180,easing:'cubic-bezier(.4,0,.3,1)'},ja))});
  em(FIM0-1.5,ja=>{const g=q('.p-grande');if(!g)return;if(ja||jogo.parado)g.remove();else{g.classList.add('sai');setTimeout(()=>g.remove(),420)}});
  em(FIM0-1,ja=>espera(pod,ja));
}

/* ==================== 3º e 2º LUGAR ==================== */
const titulo=k=>`<h2 class="p-tit m${k}">${medalha(k)}<span>${k}º lugar</span></h2>`;
/* a ordem da fila é sempre a mesma da sala, então não entrega nada */
const naoSaiu=k=>na().filter(j=>![1,2,3].some(i=>i>k&&E.podio.lugares[i]?.id===j.id));
const fila=(L,c)=>`<ol class="p-fila ${c}" style="--n:${L.length};--m:${Math.ceil(L.length/2)}">${L.map((j,i)=>`<li data-id="${j.id}" style="--i:${i}">${foto(j.id)}<b>${X(j.nome)}</b></li>`).join('')}</ol>`;
function escurece(k,T,ja){apagaHolofote();pede('',ja);caixa.classList.add('foco');ceu({luz:.05,lua:.10,show:0,raios:0},ja);cena.innerHTML=titulo(k);if(ja)cena.classList.add('ja');else cena.classList.remove('ja')}

function terceiro(k){
  const T=T3,L=naoSaiu(k),n=L.length,certo=L.findIndex(j=>j.id===E.podio.lugares[k].id);let li=[],h0=-1;N.seg=preso=30;
  em(0,ja=>escurece(k,T,ja));
  em(T.FILA,ja=>{cena.insertAdjacentHTML('beforeend',`<div class="p-facho"></div>${fila(L,'grande')}`);li=qq('.p-fila li');if(ja)q('.p-fila').classList.add('ja')});
  const ilumina=(i,falta=0)=>{const f=q('.p-facho');if(!f||!li[i])return;li.forEach((l,j)=>l.classList.toggle('luz',j===i));const a=li[i].querySelector('.x-foto').getBoundingClientRect(),b=caixa.getBoundingClientRect();f.style.setProperty('--l',(a.width*1.75)+'px');f.style.height=(a.bottom-b.top+a.height*.10)+'px';f.style.transform=`translateX(${a.left+a.width/2-b.left}px)`;f.classList.add('on')};
  cada=t=>{if(!li.length||t>=T.VIRA)return;let h=h0;while(h+1<PULOS&&saltos[h+1]<=t)h++;if(h!==h0){const breve=h+1<PULOS&&saltos[h+1]-saltos[h]<.3;h0=h;if(!jogo.parado||!breve)ilumina(mod(certo-1-(PULOS-1)+h,n))}};
  /* parou na pessoa errada: a luz treme, range e tomba para o lado */
  em(T.PARA+.5,ja=>{if(ja||jogo.parado)return;const f=q('.p-facho'),l=li[mod(certo-1,n)];if(!f||!l)return;l.classList.add('susto');const x=f.style.transform;
    f.animate([{transform:x},{transform:x+' rotate(1.4deg)'},{transform:x+' rotate(-1.6deg)'},{transform:x+' rotate(1deg)'},{transform:x}],{duration:900});
    setTimeout(()=>f.isConnected&&f.animate([{transform:x},{transform:x+' rotate(-5deg)',offset:.45},{transform:x+' rotate(3deg)',offset:.7},{transform:x+' rotate(-9deg)'}],{duration:460,easing:'ease-in'}),900)});
  revelado(k,T);
}

/* pista: a foto desenhada com poucos quadradões; "ruido" troca todos de lugar por um instante */
function mosaico(img,n,ruido){
  const c=q('.p-mosaico canvas');if(!c)return;const g=c.getContext('2d'),L=c.width,o=mosaico.o||(mosaico.o=document.createElement('canvas'));o.width=o.height=n;const x=o.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  if(img?.naturalWidth){/* reduz em etapas, para cada quadrado ter a cor média do pedaço */let a=img,s=img.naturalWidth;const m=mosaico.m||(mosaico.m=[0,1].map(()=>document.createElement('canvas')));let i=0;while(s/2>n){const d=m[i++%2],y=(s=Math.max(n,Math.floor(s/2)),d.width=d.height=s,d.getContext('2d'));y.imageSmoothingQuality='high';y.drawImage(a,0,0,s,s);a=d}x.drawImage(a,0,0,n,n)}
  else{x.fillStyle=corDe(E.podio.lugares[2].id);x.fillRect(0,0,n,n)}
  if(ruido){const d=x.getImageData(0,0,n,n),p=d.data;for(let i=0;i<n*n;i++){const j=Math.floor(Math.random()*n*n);for(let k=0;k<3;k++){const v=p[i*4+k];p[i*4+k]=p[j*4+k];p[j*4+k]=v}}x.putImageData(d,0,0)}
  g.imageSmoothingEnabled=false;g.clearRect(0,0,L,L);g.drawImage(o,0,0,L,L);
}
function segundo(k){
  const T=T2,L=naoSaiu(k),l=E.podio.lugares[k],img=new Image();img.src=`fotos/${l.id}.webp`;let li=[],nivel=0,ruim=0;N.seg=preso=40;
  /* quem se apaga em cada pista: a mesma ordem em todas as telas. No fim sobram dois acesos */
  let s=[...L.map(j=>j.id).join('')].reduce((a,c)=>(a*31+c.charCodeAt(0))%2147483647,E.podio.lugares[k].pontos+7);const dado=()=>(s=s*16807%2147483647)/2147483647;s=Math.abs(s)||1;dado();
  const fora=L.filter(j=>j.id!==l.id).map(j=>[dado(),j.id]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,Math.max(0,L.length-2)),quando=i=>Math.floor((i+.5)*T.PISTAS.length/Math.max(1,fora.length));
  em(0,ja=>escurece(k,T,ja));
  em(T.QUADRO,ja=>{cena.insertAdjacentHTML('beforeend',`<div class="p-mosaico m2 ${ja?'ja':''}"><canvas width="340" height="340"></canvas></div>${fila(L,'baixa')}`);li=qq('.p-fila li');li.forEach(x=>x.classList.add('luz'));if(ja)q('.p-fila').classList.add('ja');mosaico(img,NITIDEZ[0]);img.onload=()=>mosaico(img,NITIDEZ[nivel])});
  T.PISTAS.forEach((t,i)=>{em(t,ja=>{nivel=i+1;mosaico(img,NITIDEZ[nivel]);mx(q('.p-mosaico'),[{transform:'scale(1.13) rotate(-3deg)'},{transform:'scale(.97) rotate(1deg)',offset:.6},{transform:'none'}],{duration:380},ja);treme(.22+.05*i,ja)});
    em(t+.55,ja=>fora.forEach((id,j)=>{if(quando(j)!==i)return;const x=li.find(e=>e.dataset.id===id);x?.classList.remove('luz');x?.classList.add('fora');mx(x,[{transform:'none'},{transform:'translateY(9%) scale(.9)',offset:.4},{transform:'none'}],{duration:340},ja)}))});
  cada=t=>{const i=T.PISTAS.findIndex(p=>t>=p-.36&&t<p);if(i<0||jogo.parado){return}if(t-ruim>.055||t<ruim){ruim=t;mosaico(img,NITIDEZ[i+(t>T.PISTAS[i]-.18?1:0)],true)}};
  /* tudo se apaga, menos a foto embaralhada: última chance de adivinhar */
  em(T.ESCURO,ja=>{breu(1,.04);cena.classList.add('so');treme(.3,ja)});
  revelado(k,T);
}

/* aparece quem ficou no lugar k: vale para o 3º e para o 2º */
function revelado(k,T){
  const l=E.podio.lugares[k],M=METAL[k],nome=J(l.id).nome;
  em(T.VIRA,ja=>{
    cena.classList.remove('so');cena.classList.toggle('ja',!!ja);cena.innerHTML=`<div class="p-show m${k} ${k===2?'vira':''} ${ja?'ja':''}"><p class="p-selo">${k}º lugar</p><div class="p-ret">${ESTRELA}${foto(l.id)}</div><div class="p-fita"><strong style="--l:${nome.length}">${letras(nome)}</strong></div><p class="p-total"><b>0</b> pontos<small>${acertos(l.acertos)}</small></p><img class="p-fig" src="personagem/${M.pip}.webp" alt="">${l.id===eu?'<p class="p-voce">É você!</p>':''}</div>`;
    breu(0,.05);ceu({luz:.62,lua:0,show:1},ja);clarao(M.luz,520,ja);treme(k===2?1.25:1,ja);if(!ja){treme2(l.id===eu?[90,50,220]:50);papel(k===2?120:90,M.papel,'centro',emPe?50:k===2?69:31,emPe?30:42);jogo.salva(k===2?7:4,M.fogo)}});
  em(T.VIRA+2.6,()=>{const b=q('.p-total b');if(b)contas.push({el:b,de:T.VIRA+2.6,dura:1.7,ate:l.pontos})});
  em(T.POSA,ja=>{caixa.classList.remove('foco');ceu({luz:1,lua:1,show:1},ja);assenta(k,ja,T.BATE-T.POSA);avanca(k===3?40:50,ja)});
  em(T.BATE,ja=>pousou(k,ja));
  em(T.FIM-.6,ja=>espera(k-1,ja));
}

/* ==================== CAMPEÃO ==================== */
/* daqui até o fim da música dele não toca nenhum outro som */
const tempoCampeao=l=>SOM+(REVELA[l.id]??8);
function campeao(){
  const l=E.podio.lugares[1],R=REVELA[l.id]??8,tarde=lim(som.atraso?.()||0,0,.3),S=SOM+tarde,V1=S+R,L=naoSaiu(1),nome=J(l.id).nome,cor=corDe(l.id);let li=[],num0='',nivel=0,media=.4,ultimo=0;
  const outros=L.filter(j=>![2,3].some(i=>E.podio.lugares[i]?.id===j.id)),itens=outros.length>1?outros.map(j=>foto(j.id)):Array.from({length:6},()=>'<span class="x-foto p-quem" style="--c:#ffcf4d"><i>?</i></span>');
  /* deixa o desenho e a foto já abertos, para nada engasgar na hora exata */
  for(const s of['personagem/ouro.webp',`fotos/${l.id}.webp`]){const i=new Image();i.src=s;i.decode?.().catch(()=>0);(campeao.guarda=campeao.guarda||[]).push(i)}
  em(0,ja=>{apagaHolofote();pede('',ja);breu(1,.03);treme(.5,ja);ceu({luz:0,lua:0,show:0,raios:0},true);preso=null;N.seg=60-Math.round(R)});
  em(.35,()=>{caixa.classList.add('noite');cena.classList.remove('ja');cena.innerHTML='';breu(0,.01);relogio('anel')});
  em(.6,ja=>{cena.innerHTML=`<p class="p-eo ${ja?'ja':''}">E o campeão do Vintão é…</p>`});
  em(S-.40,()=>q('.p-eo')?.classList.add('sai'));
  em(S,ja=>{cena.innerHTML=`<div class="p-anel ${ja?'ja':''}"><ol>${itens.map(f=>`<li>${f}</li>`).join('')}</ol><b class="p-seg"></b></div>`;li=qq('.p-anel li');num0='';ceu({lua:.85},ja)});
  cada=(t,dt)=>{
    /* a força dos graves, de 0 a 1, em relação ao que a música vinha tocando; sem som, uma batida de mentira */
    const bruto=t>S?som.nivel?.()||0:0,vivo=bruto>.02;media+=(bruto-media)*Math.min(1,dt*.7);const forte=vivo?lim((bruto-media*.86)/Math.max(.10,1-media)*1.5,0,1):t>S&&!som.nivel?.()?Math.max(0,1-mod(t*2,1)*2.6)*.6:0;nivel+=(forte-nivel)*Math.min(1,dt*(forte>nivel?30:9));N.pulso=jogo.parado?0:nivel;
    if(t<S)return;
    if(t<V1){
      const falta=V1-t,u=1-falta/R,[cx,cy,r]=lugar('anel');
      const s=''+Math.max(1,Math.min(Math.round(R),Math.ceil(falta)));if(s!==num0){num0=s;const b=q('.p-seg');if(b){b.textContent=s;mx(b,[{transform:'scale(1.7)',opacity:.1},{transform:'scale(.92)',opacity:1,offset:.5},{transform:'none',opacity:1}],{duration:300})}N.seg=60-s;jogo.redesenha()}
      /* as fotos giram em volta do relógio, cada vez mais rápido, e no último instante são puxadas para o meio */
      const giro=jogo.parado?0:V2*(R*.16*u+R*.26*u**3),entra=jogo.parado?1:Math.min(1,(t-S)/.55),puxa=jogo.parado?0:lim(1-falta/.36,0,1)**2,k=(1-(1-entra)**3)*(1-puxa),rx=(emPe?37*V:Math.min(36*V,66*U))*k,ry=(emPe?21*U:20*U)*k;
      N.x=cx;N.y=cy;N.r=r*(.9+.24*u*u+(puxa?puxa*.5:0));N.luz=alvo.luz=.05+.16*nivel*u;
      li.forEach((x,i)=>{const a=giro+i*V2/li.length-V2/4,z=Math.sin(a),e=(.64+.40*(z+1)/2)*(1+nivel*.12)*(1-puxa*.7);x.style.transform=`translate(${cx+Math.cos(a)*rx}px,${cy+z*ry}px) translate(-50%,-50%) scale(${e.toFixed(3)})`;x.style.zIndex=z>0?3:1;x.style.filter=`brightness(${(.34+.66*((z+1)/2)**1.6).toFixed(2)})`});
      return;
    }
    /* depois da revelação: tudo pulsa com a música, e cada batida forte solta um fogo */
    const f=q('.p-rei .x-foto'),h=q('.p-rei strong');if(f&&!f._voa&&!jogo.parado){if(Math.abs(nivel-(f._n??-1))>.03){f._n=nivel;f.style.scale=(1+nivel*.05).toFixed(3);h.style.scale=(1+nivel*.035).toFixed(3)}}
    const folga=emPe||H<480?.5:.26;if(!jogo.parado&&(nivel>.62&&t-ultimo>folga||t-ultimo>1.5)){ultimo=t;jogo.fogo((.06+Math.random()*.88)*W,(.07+Math.random()*(emPe?.30:.40))*H,fogosCampeao[Math.floor(Math.random()*fogosCampeao.length)],.15+Math.random()*.15,Math.random()<.3)}
  };
  const fogosCampeao=[[cor==='#030b30'?'#43d9ff':cor,'#ffffff'],['#ffcf4d','#ffffff'],['#ffffff','#ffcf4d'],['#ff3b5c','#ffcf4d'],['#43d9ff','#ffffff'],['#2fd37a','#ffcf4d']];
  em(V1,ja=>{
    coresCampeao=[cor,cor,...METAL[1].papel];caixa.classList.remove('noite');caixa.classList.add('foco');
    cena.innerHTML=`<div class="p-show p-rei m1 ${ja?'ja':''}"><div class="p-ret">${foto(l.id)}${COROA}</div><div class="p-fita"><p class="p-rotulo">${l.id===eu?'Você é o campeão do Vintão!':'Campeão do Vintão!'}</p><strong style="--l:${nome.length}">${letras(nome)}</strong></div><p class="p-total"><b>0</b> pontos<small>${acertos(l.acertos)}</small></p><img class="p-fig" src="personagem/ouro.webp" alt=""></div>`;
    N.seg=60;N.cor=cor==='#ffffff'?'#43a7ff':cor==='#ffcf4d'?'#ff8a1f':cor;N.funda={'#030b30':'#030b30','#ffffff':'#0b45e0','#ffcf4d':'#b3261e'}[cor]||'#1a0616';relogio('heroi');ceu({luz:1,lua:1,raios:1,show:1},true);
    clarao('#ffffff',900,ja);treme(1.7,ja);acende(1);festa=true;chuva=26;jogo.moldura(['#a8101f','#ffcf4d']);jogo.toque([cor==='#030b30'?'#43d9ff':cor,'#ffffff']);
    if(!ja){treme2(l.id===eu?[140,60,140,60,500]:90);papel(200,coresCampeao,'lados');jogo.salva(emPe||H<480?8:14,fogosCampeao)}});
  em(V1+1.2,ja=>{if(!ja)papel(90,coresCampeao,'lados')});
  em(V1+2.7,()=>{const b=q('.p-total b');if(b)contas.push({el:b,de:V1+2.7,dura:2,ate:l.pontos})});
  em(V1+5.2,ja=>{if(!ja){papel(110,coresCampeao,'lados');jogo.salva(8,fogosCampeao)}});
  em(V1+HEROI,ja=>{caixa.classList.remove('foco');const f=q('.p-rei .x-foto');if(f){f._voa=true;f.style.scale=''}relogio('palco',ja?0:1100);ceu({raios:.8},ja);assenta(1,ja,1.1);chuva=11});
  em(V1+HEROI+1.1,ja=>{pousou(1,ja);pede(l.id===eu?'Você é o campeão!':`${nome} é o campeão!`,ja,'m1');if(!ja){papel(120,coresCampeao,'lados');jogo.salva(8,fogosCampeao)}});
  em(V1+FIM1-.2,ja=>dica(ja));
  em(V1+60,()=>{chuva=6});
}
const dica=ja=>{const d=q('.p-dica');d.textContent=matchMedia('(hover:hover)').matches?'Clique na tela para soltar fogos!':'Toque na tela para soltar fogos!';d.classList.add('on')};

/* ==================== RANKING COMPLETO ==================== */
function fim(ja){
  const c=E.podio.lugares[1],nome=J(c.id).nome,cor=corDe(c.id),L=E.podio.ordem.slice(3);
  cena.innerHTML='';breu(0,.01);caixa.classList.remove('noite','foco');apagaHolofote();[1,2,3].forEach(k=>{const p=q('.p-lugar.l'+k);p.querySelector('.p-dono').style.opacity=p.querySelector('.p-pip').style.opacity='';enche(k)});q('.p-palco').classList.remove('fundo');q('.p-varal').classList.add('sim');acende(1);
  coresCampeao=[cor,cor,...METAL[1].papel];festa=true;if(!chuva)chuva=12;preso=null;N.seg=60;N.cor=cor==='#ffffff'?'#43a7ff':cor==='#ffcf4d'?'#ff8a1f':cor;N.funda={'#030b30':'#030b30','#ffffff':'#0b45e0','#ffcf4d':'#b3261e'}[cor]||'#1a0616';
  ceu({luz:1,lua:1,raios:.8,show:1},ja);pede(c.id===eu?'Você é o campeão!':`${nome} é o campeão!`,ja,'m1');dica(ja);jogo.toque([cor==='#030b30'?'#43d9ff':cor,'#ffffff']);
  if(L.length){caixa.classList.add('ranking');relogio('ranking',ja?0:900);
    q('.p-resto').innerHTML=L.map((id,i)=>{const j=J(id);return`<li class="${id===eu?'eu':''} ${ja?'ja':''}" style="--c:${corDe(id)};--i:${L.length-1-i}"><b>${i+4}º</b>${foto(id)}<div><strong>${X(j.nome)}</strong><small>${acertos(j.acertos)}</small></div><span>${num(j.pontos)}</span></li>`}).join('')}else relogio('palco',ja?0:900);
  let nivel=0,media=.4,ultimo=0;const cores=[[cor==='#030b30'?'#43d9ff':cor,'#ffffff'],['#ffcf4d','#ffffff'],['#ff3b5c','#ffcf4d'],['#43d9ff','#ffffff']];
  cada=(t,dt)=>{const b=som.nivel?.()||0;media+=(b-media)*Math.min(1,dt*.7);const f=b>.02?lim((b-media*.86)/Math.max(.10,1-media)*1.5,0,1):0;nivel+=(f-nivel)*Math.min(1,dt*(f>nivel?30:9));N.pulso=jogo.parado?0:nivel;
    if(!jogo.parado&&(nivel>.62&&t-ultimo>(emPe||H<480?.6:.34)||t-ultimo>1.7)){ultimo=t;jogo.fogo((.04+Math.random()*.92)*W,(.06+Math.random()*.36)*H,cores[Math.floor(Math.random()*cores.length)],.13+Math.random()*.13,false)}};
}

/* ==================== FOGOS DE TODO MUNDO ==================== */
addEventListener('pointerdown',e=>{if(caixa&&festa&&!e.target.closest('button,#mesa'))rede.manda({t:'fogo',x:lim(e.clientX/innerWidth,0,1),y:lim(e.clientY/innerHeight,0,1)})});
function recebe(m){
  if(!caixa||!festa||m.id===(eu??'admin'))return;const x=m.x*W,y=m.y*H,c=corDe(m.id);jogo.fogo(x,y,[c==='#030b30'?'#43d9ff':c,'#ffffff'],.2);
  const n=document.createElement('b');n.textContent=m.id==='admin'?'Roger':J(m.id).nome;n.style.cssText=`left:${x}px;top:${y}px;--c:${c}`;const p=q('.p-nomes');if(p.children.length>10)p.firstChild.remove();p.append(n);setTimeout(()=>n.remove(),1300);
}

/* ---------- entrada e saída ---------- */
const SONS={0:[{nome:'podio-abre',em:0},{nome:'podio-abre-musica',em:0,vol:.55,musica:1},{nome:'podio-espera',em:FIM0,vol:.62,musica:1,laco:LACO}],3:[{nome:'podio-3',em:0,vol:1.1},{nome:'podio-espera',em:T3.FIM,vol:.62,musica:1,laco:LACO}],2:[{nome:'podio-2',em:0,vol:1.1},{nome:'podio-espera',em:T2.FIM,vol:.62,musica:1,laco:LACO}]};
function mostra(e,id,aoApagar){
  const p=e.podio,acaba=e.fase==='fim',nova=!caixa,antes=feitas;E=e;eu=id;t0=performance.now()-e.faz-(performance.now()-e.chegou);
  if(nova)monta();eventos=[];contas=[];cada=null;const parte=e.fase+p.passo+'.'+p.vez;if(parte===antes)return;feitas=parte;
  const ja=agora()>1.2,seguiu=acaba&&/^podio1/.test(antes);prepara(29);
  if(acaba){if(nova)aoApagar();if(!seguiu)som.cala(.2);fim(nova||ja);return roda()}
  const l=p.lugares[1];som.toca(p.passo===1?[{nome:'podio-1',em:0},{nome:'vitoria-'+l.id,em:SOM}]:SONS[p.passo],agora());
  /* o que já tinha sido revelado aparece pronto */
  caixa.classList.remove('ranking','noite','foco');q('.p-resto').innerHTML='';q('.p-dica').classList.remove('on');festa=false;chuva=0;N.raios=alvo.raios=0;
  for(const k of[1,2,3])if(k>p.passo&&p.passo&&p.lugares[k]){enche(k);const o=q('.p-lugar.l'+k);o.querySelector('.p-dono').style.opacity=o.querySelector('.p-pip').style.opacity=''}else if(p.passo&&k<=p.passo)q('.p-lugar.l'+k).classList.remove('cheio');
  if(p.passo&&(nova||onde!=='palco')){if(nova)aoApagar();relogio('palco');ceu({luz:1,lua:1,show:1,raios:0},true)}
  if(p.passo){q('.p-varal').classList.add('sim');acende(p.passo===3?.15:p.passo===2?.4:.7);q('.p-palco').classList.remove('fundo')}
  if(!p.passo)abertura(aoApagar);else if(p.passo===3)terceiro(3);else if(p.passo===2)segundo(2);else campeao();
  roda();
}
function fecha(){
  if(!caixa)return;volta++;const c=caixa;caixa=null;festa=false;chuva=0;papeis=[];eventos=[];feitas='';preso=null;acende.v=0;document.body.classList.remove('pod');jogo.toque(null);N.r=0;N.raios=alvo.raios=0;N.pulso=0;
  if(jogo.parado)c.remove();else{c.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});setTimeout(()=>c.remove(),300)}
}
/* perto do fim da partida: baixa as músicas e as imagens, e solta da memória os sons das rodadas que já passaram */
let pronto=0;
function prepara(nivel){
  if(nivel<27||pronto>=(nivel<29?1:2))return;
  if(!pronto){pronto=1;for(const k of[1,2,3])new Image().src=`personagem/${METAL[k].pip}.webp`;som.prepara?.(['podio-abre','podio-abre-musica','podio-espera','podio-3','podio-2','podio-1',...Object.keys(REVELA).map(i=>'vitoria-'+i)])}
  if(nivel>=29){pronto=2;som.larga?.(/^(corrida|impostor|veredito|duplas|maluca)-|^(tomate|suspense)$/);som.prepara?.(['podio-abre','podio-abre-musica','podio-espera','podio-3','podio-2','podio-1'],true)}
}
/* de volta à sala: os sons das rodadas voltam para a memória */
function descansa(){if(pronto===2)som.volta?.();pronto=0}
/* quantos segundos faltam para o Roger poder seguir */
function falta(e){const p=e.podio;if(!p||e.fase!=='podio')return 0;return Math.max(0,(p.passo===0?FIM0:p.passo===3?T3.FIM:p.passo===2?T2.FIM:tempoCampeao(p.lugares[1])+FIM1)-(e.faz+performance.now()-e.chegou)/1000)}
addEventListener('resize',()=>{if(!caixa)return;mede();const h=q('.p-holofote.on');if(h){const k=h.className.match(/m(\d)/)[1],a=q('.p-lugar.l'+k).getBoundingClientRect();h.style.left=(a.left+a.width/2)+'px'}});
return{mostra,fecha,prepara,descansa,falta,recebe,REVELA,tempoCampeao,FIM1,_:()=>({t:agora(),passo:E?.podio?.passo,onde,papeis:papeis.length,pulso:N.pulso,seg:N.seg})};
})();
