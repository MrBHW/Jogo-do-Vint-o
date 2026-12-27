/* Apresentação do jogo: o guia recebe o jogador, abre o livro e passa as regras. */
{
const NOME='Pipoco';
const DONOS=[['Gabriel','Séries e Animações','#d30f34'],['Rode','Futebol','#2fb56b'],['Hora','Jogos','#6ec1ff'],['Sifão','Filmes','#ffcf4d'],['André','Mitologia','#0b45e0'],['Anthony','Matemática','#9b5cf0'],['Gigante','Mundo','#ffffff'],['Bruno','Conhecimentos Gerais','#030b30']];
const L='stroke="#000" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const svg=(c,v='0 0 300 260')=>`<svg viewBox="${v}" aria-hidden="true">${c}</svg>`;
const estrela=(x,y,r,f)=>`<path d="M${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;return (x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}).join('L')}Z" fill="${f}" ${L}/>`;
const barra=(x,w,h,f)=>`<path d="M${x} 210L${x+5} ${210-h}L${x+w+3} ${207-h}L${x+w} 210Z" fill="${f}" ${L}/>`;

const ARTES={
  niveis:svg(Array.from({length:10},(_,i)=>barra(8+i*28,21,18+i*16.5,['#e4f8ff','#c3eaff','#9ad8ff','#6ec1ff','#3f8cf5','#0b45e0','#ffcf4d','#ff9d3c','#f0484b','#d30f34'][i])).join('')+estrela(274,14,22,'#ffcf4d')+'<text x="10" y="244">1</text><text x="258" y="244">10</text>'),
  roleta:svg(`<g class="gira">${DONOS.map((d,i)=>{const p=a=>`${(150+108*Math.cos(a)).toFixed(1)} ${(136+108*Math.sin(a)).toFixed(1)}`,k=2*Math.PI/DONOS.length;return `<path d="M150 136L${p(i*k)}A108 108 0 0 1 ${p((i+1)*k)}Z" fill="${d[2]}" ${L}/>`}).join('')}<circle cx="150" cy="136" r="20" fill="#fff" ${L}/></g><path d="M131 4H169L150 44Z" fill="#d30f34" ${L}/>`),
  relogio:svg(`<path d="M133 8H167V34H133Z" fill="#ffcf4d" ${L}/><path d="M226 50l20 20" ${L} stroke-width="14"/><circle cx="150" cy="142" r="106" fill="#fff" ${L}/><path d="M150 142V52A90 90 0 1 1 64.400 114.200Z" fill="#ffcf4d" ${L}/><path d="M150 142L64.400 114.200" ${L} stroke="#d30f34" stroke-width="9"/><circle cx="150" cy="142" r="11" fill="#030b30"/><text x="150" y="206" text-anchor="middle" style="font-size:54px">60</text>`),
  acerto:svg(barra(34,92,74,'#6ec1ff')+estrela(82,92,30,'#ffcf4d')+barra(172,92,142,'#d30f34')+estrela(220,30,38,'#ffcf4d')+'<text x="80" y="244" text-anchor="middle">Seu</text><text x="220" y="244" text-anchor="middle">Dos outros</text>'),
  erro:svg(`<path d="M34 104L128 100L130 122L34 126Z" fill="#c3eaff" ${L}/><path d="M36 60H126" ${L} stroke-dasharray="1 18" /><path d="M196 24L246 22L248 116L276 116L222 200L166 118L194 117Z" fill="#d30f34" ${L}/><path d="M160 40l-14-14M284 38l14-14M286 84h16M154 84h-14" ${L}/><text x="82" y="244" text-anchor="middle">Dos outros</text><text x="222" y="244" text-anchor="middle">Seu</text>`),
  placar:svg([['#ffcf4d',250,1],['#6ec1ff',208,-1],['#fff',170,1],['#d30f34',128,-1]].map(([f,w,s],i)=>{const y=14+i*56;return `<path d="M20 ${y}L${w} ${y-3}L${w-8} ${y+40}L12 ${y+42}Z" fill="${f}" ${L}/><path d="M${w+16} ${y+(s>0?30:10)}l14 ${s>0?-22:22}l14 ${s>0?22:-22}Z" fill="${s>0?'#2fb56b':'#030b30'}" ${L} stroke-width="5"/><text x="34" y="${y+30}" ${i===3?'style="fill:#fff"':''}>${i+1}º</text>`}).join(''))
};

/* pose, fala e página de cada passo; sem "titulo" o livro fica fechado */
const PASSOS=[
  {pose:'base',h:`Você chegou! Eu sou o ${NOME}!`,p:'A meia-noite está quase aí. Vem comigo que eu te mostro como o jogo funciona.',botao:'Abrir o livro'},
  {pose:'explica',arte:'niveis',titulo:'São 10 níveis',corpo:'<p>Cada nível tem uma pergunta, e elas vão ficando mais difíceis.</p><p>Todo mundo responde à mesma pergunta, ao mesmo tempo.</p>',fala:'Começa fácil. Fácil até demais. Depois… boa sorte!'},
  {pose:'base',arte:'roleta',titulo:'A roleta escolhe o tema',grande:1,corpo:`<p>Cada jogador é dono de um tema:</p><ul class="donos">${DONOS.map(([n,t,c])=>`<li style="--c:${c}"><span><b>${n}</b>, ${t}</span></li>`).join('')}</ul>`,fala:'Gira, gira, gira! Será que cai no seu?'},
  {pose:'explica',arte:'relogio',titulo:'Você tem 60 segundos',corpo:'<p>Escolha uma das 4 respostas. Quanto mais rápido você acertar, mais pontos ganha.</p><p>Se o tempo acabar, conta como erro.</p>',fala:'Olho no relógio! Cada segundo vale ponto.'},
  {pose:'festa',arte:'acerto',titulo:'Quando você acerta',corpo:'<p><b>No seu tema:</b> você ganha pontos.</p><p><b>No tema dos outros:</b> você ganha ainda mais!</p>',fala:'Acertar o tema dos outros é uma FESTA!',fogos:4},
  {pose:'doer',arte:'erro',titulo:'Quando você erra',corpo:'<p><b>No tema dos outros:</b> nada acontece.</p><p><b>No seu tema:</b> você perde pontos. E quanto mais rápido errar, mais perde.</p>',fala:'Errar o próprio tema? Iiiih… vai doer!'},
  {pose:'explica',arte:'placar',titulo:'De olho no placar',corpo:'<p>Depois de cada pergunta, todo mundo vê os pontos e quem subiu ou caiu.</p><p>Quem tiver mais pontos depois do nível 10 vence!</p>',fala:'Fica esperto com quem vem logo atrás!',botao:'Fechar o livro'},
  {pose:'jogo',h:'É isso! Bora jogar?',p:'Quando estiver pronto, avisa aqui. O Roger dá a largada.',botao:'Estou pronto',fogos:3},
  {pose:'festa',h:'Você está pronto!',p:'Agora é só esperar o Roger começar.',espera:1,fogos:5}
];

const $=i=>document.getElementById(i);
document.body.insertAdjacentHTML('beforeend',`<section id="guia" aria-label="Como funciona o jogo">
<div class="boneco"><div>${['base','explica','festa','doer','jogo'].map(p=>`<img data-p="${p}" src="personagem/${p}.webp" alt="">`).join('')}</div></div>
<div class="fala" aria-live="polite"><h2 id="fh"></h2><p id="fp"></p></div>
<div class="livro"><div class="pg esq" id="pe"></div><div class="pg dir" id="pd" aria-live="polite"></div></div>
<p class="recado" id="recado"></p>
<div class="nav"><button type="button" id="antes">Voltar</button><button type="button" id="depois"></button></div></section>`);
const G=$('guia'), PE=$('pe'), PD=$('pd');
const esq=p=>ARTES[p.arte], dir=p=>`<div class="mini${p.grande?' gr':''}">${ARTES[p.arte]}</div><h2>${p.titulo}</h2>${p.corpo}`;
let n=0, virada=null;

function vira(de,para,frente){
  virada?.();
  const f=document.createElement('div');f.className='folha';
  f.innerHTML=`<div class="pg dir">${dir(frente?de:para)}</div><div class="pg esq">${esq(frente?para:de)}</div>`;
  if(frente)PD.innerHTML=dir(para);else PE.innerHTML=esq(para);
  PE.parentNode.append(f);
  const a=f.animate([{transform:'rotateY(0)'},{transform:'rotateY(-180deg)'}],{duration:520,easing:'cubic-bezier(.45,0,.3,1)',direction:frente?'normal':'reverse',fill:'both'});
  const fim=virada=()=>{if(virada!==fim)return;virada=null;a.cancel();f.remove();PE.innerHTML=esq(para);PD.innerHTML=dir(para)};
  a.onfinish=fim;
}
function vai(k,inicio){
  const de=PASSOS[n], p=PASSOS[k], frente=k>n;n=k;
  G.querySelectorAll('.boneco img').forEach(i=>i.classList.toggle('on',i.dataset.p===p.pose));
  G.classList.remove('pula');void G.offsetWidth;G.classList.add('pula');
  if(p.titulo){
    if(de.titulo&&!inicio&&!jogo.parado)vira(de,p,frente);
    else{virada?.();PE.innerHTML=esq(p);PD.innerHTML=dir(p)}
    $('recado').textContent=p.fala;
  }else{virada?.();$('fh').textContent=p.h;$('fp').textContent=p.p}
  G.classList.toggle('com-livro',!!p.titulo);
  $('antes').hidden=k===0;$('antes').textContent=p.espera?'Rever as regras':'Voltar';
  $('depois').hidden=!!p.espera;$('depois').textContent=p.botao||'Próxima';
  jogo.relogio(Math.min(5,k*5/7));
  if(p.espera)rede.manda({t:'pronto'});
  if(p.fogos&&!inicio)jogo.salva(p.fogos);
}
const avanca=()=>{if(n<8)vai(n+1)}, volta=()=>{if(PASSOS[n].espera)vai(1);else if(n)vai(n-1)};
$('depois').addEventListener('click',avanca);$('antes').addEventListener('click',volta);
addEventListener('keydown',e=>{if(!document.body.classList.contains('guia'))return;
  if(e.key==='ArrowRight'&&!PASSOS[n].botao)avanca();else if(e.key==='ArrowLeft'&&!PASSOS[n].espera)volta()});
let eu=null;const ESPERA=8;
rede.aoEstado(e=>{if(!eu)return;const m=e.jogadores.find(j=>j.id===eu.id);
  if(e.fase!=='sala'){if(n!==ESPERA)vai(ESPERA)}
  else if(n===ESPERA&&!m.pronto)rede.manda({t:'pronto'})});
window.guia={abrir(quem){
  if(!eu){PASSOS[0].h=`Você chegou, ${quem.nome}!`;PASSOS[0].p=`Eu sou o ${NOME}. A meia-noite está quase aí, então vem comigo que eu te mostro como o jogo funciona.`}
  eu=quem;document.body.classList.add('guia');vai(0,true);$('depois').focus({preventScroll:true})}};
}
