/* Placar: a dança das posições, o chute no antigo líder e a coroa. */
{
const BOTA='<img class="bota" src="personagem/chuta.webp" alt="">';
const ESTOURO=`<svg class="estouro" viewBox="-110 -110 220 220" aria-hidden="true">${[[104,'#030b30'],[92,'#fff'],[62,'#d30f34']].map(([r,c])=>`<path d="M${Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,q=i%2?r*.58:r*(i%4?1:.84);return (Math.cos(a)*q).toFixed(1)+' '+(Math.sin(a)*q).toFixed(1)}).join('L')}Z" fill="${c}"/>`).join('')}</svg>`;
/* instantes, em ms, que o som também usa */
const T={chute:1850,coroa:1250};
window.tempoLider=e=>(e.troca?.de?T.chute+130:T.coroa)/1000;
const num=n=>n.toLocaleString('pt-BR').replace('-','−');

window.animaPlacar=function(raiz,E){
  const ol=raiz.querySelector('.rank'), h=raiz.querySelector('h1'), depois=()=>{if(h?.dataset.depois){h.textContent=h.dataset.depois;h.animate([{transform:'scale(1.25) rotate(-2deg)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,1.5,.4,1)'})}};
  if(!ol)return;
  if(jogo.parado||E.faz>3500){if(h?.dataset.depois)h.textContent=h.dataset.depois;return}
  const L=[...ol.children], passo=L.length>1?L[1].offsetTop-L[0].offsetTop:0, por=id=>E.jogadores.find(j=>j.id===id);
  const tela=raiz.closest('.tela');tela.classList.add('dancando');setTimeout(()=>tela.classList.remove('dancando'),4200);
  const de=E.troca?.de, para=E.troca?.para, comChute=!!de;
  /* pontos contam até o valor novo */
  const ini=performance.now(), pts=L.map(li=>{const j=por(li.dataset.id);return[li.querySelector('.pt'),j.pontosAntes,j.pontos]});
  const conta=()=>{const k=Math.min(1,Math.max(0,(performance.now()-ini-150)/750)),q=1-(1-k)**3;pts.forEach(([el,a,b])=>el.textContent=num(Math.round(a+(b-a)*q)));if(k<1&&ol.isConnected)requestAnimationFrame(conta)};conta();
  const total=3600, y=v=>`translate(0,${v}px)`;
  L.forEach((li,i)=>{
    const id=li.dataset.id, a=(por(id).antes-i)*passo;
    if(comChute&&id===de){
      const vw=innerWidth,vh=innerHeight,f=t=>t/total;
      li.style.zIndex=4;li.style.transformOrigin='20% 50%';
      li.animate([{transform:y(a)+' rotate(0)',offset:0},{transform:y(a)+' rotate(0)',offset:f(T.chute),easing:'cubic-bezier(.15,.6,.5,1)'},
        {transform:`translate(${vw*.26}px,${a+vh*.12}px) rotate(130deg) scale(.8)`,offset:f(T.chute+380),easing:'cubic-bezier(.5,0,.9,.6)'},
        {transform:`translate(${vw*.44}px,${vh*1.25}px) rotate(430deg) scale(.8)`,offset:f(T.chute+900)},{transform:`translate(0,${vh}px) rotate(12deg)`,offset:f(T.chute+910),easing:'cubic-bezier(.2,.8,.3,1)'},
        {transform:'translate(0,-14px) rotate(-3deg)',offset:f(T.chute+1330)},{transform:'translate(0,5px) rotate(1.500deg)',offset:f(T.chute+1480)},{transform:'none',offset:1}],{duration:total});
    }else if(comChute&&id===para){
      const f=t=>t/total, vez=passo*Math.min(1,L.length-1);li.style.zIndex=3;
      li.animate([{transform:y(a),offset:0},{transform:y(a),offset:f(850),easing:'cubic-bezier(.5,0,.2,1)'},{transform:y(vez),offset:f(1300)},{transform:`translate(-16px,${vez+5}px) rotate(1deg)`,offset:f(1650)},
        {transform:`translate(20px,${vez-4}px) rotate(-1.500deg)`,offset:f(T.chute)},{transform:y(vez),offset:f(T.chute+150),easing:'cubic-bezier(.3,0,.3,1)'},{transform:'translate(0,-12px) scale(1.035)',offset:f(T.chute+480)},{transform:'none',offset:f(T.chute+640)},{transform:'none',offset:1}],{duration:total});
    }else li.animate([{transform:y(a)},{transform:y(0)}],{duration:560,delay:850,fill:'backwards',easing:'cubic-bezier(.4,0,.2,1)'});
  });
  const coroa=ol.querySelector('.coroa'), quando=comChute?T.chute+620:T.coroa;
  if(coroa&&E.troca)coroa.animate([{transform:'translateY(-75vh) rotate(-200deg)'},{transform:'translateY(6px) rotate(-6deg)',offset:.62},{transform:'translateY(-16px) rotate(-22deg)',offset:.8},{transform:'none'}],{duration:620,delay:quando-300,fill:'backwards',easing:'cubic-bezier(.4,0,.8,.7)'});
  /* continua em primeiro: a coroa pula e a linha dele cresce, junto com o som */
  else if(coroa&&E.lider){const li=coroa.closest('li');li.style.zIndex=3;
    coroa.animate([{transform:'none'},{transform:'translateY(-34px) rotate(-26deg) scale(1.35)',offset:.3},{transform:'translateY(4px) rotate(8deg)',offset:.55},{transform:'translateY(-12px) rotate(-10deg) scale(1.1)',offset:.75},{transform:'none'}],{duration:760,delay:T.coroa,easing:'cubic-bezier(.3,0,.4,1)'});
    li.animate([{transform:'none'},{transform:'scale(1.03) rotate(-.5deg)',offset:.3},{transform:'none'}],{duration:520,delay:T.coroa,easing:'cubic-bezier(.2,1.4,.4,1)',composite:'add'})}
  if(!comChute){if(E.lider)setTimeout(()=>{if(ol.isConnected){depois();jogo.salva(E.troca?4:2)}},T.coroa);return}
  ol.insertAdjacentHTML('beforeend',`<li class="golpe" aria-hidden="true">${BOTA}${ESTOURO}</li>`);
  const g=ol.lastElementChild;g.style.setProperty('--h',L[0].offsetHeight+'px');
  /* corre, arma o chute para trás, acerta e volta comemorando */
  g.querySelector('.bota').animate([{transform:'translate(-150%,0) rotate(-8deg)'},{transform:'translate(-58%,0) rotate(-16deg)',offset:.42,easing:'cubic-bezier(.8,0,1,.5)'},{transform:'translate(0,0) rotate(5deg)',offset:.56},{transform:'translate(-2%,0) rotate(0)',offset:.64},{transform:'translate(-2%,-3%) rotate(-2deg)',offset:.8},{transform:'translate(-150%,0) rotate(-10deg)'}],{duration:1600,delay:T.chute-900,fill:'both'});
  g.querySelector('.estouro').animate([{opacity:1,transform:'translate(-50%,-50%) scale(.2) rotate(-20deg)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.15) rotate(6deg)',offset:.35},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.7},{opacity:0,transform:'translate(-50%,-50%) scale(1.25)'}],{duration:480,delay:T.chute});
  setTimeout(()=>{if(!ol.isConnected)return;depois();jogo.salva(5);
    raiz.animate([{transform:'none'},{transform:'translate(16px,-9px)'},{transform:'translate(-13px,8px)'},{transform:'translate(8px,-4px)'},{transform:'translate(-4px,2px)'},{transform:'none'}],{duration:380})},T.chute);
  setTimeout(()=>g.remove(),3400);
};
}
