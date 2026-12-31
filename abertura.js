/* Abertura do Show do Vintão, antes da tela do código. Espera um toque (os navegadores só liberam som depois disso),
   as lâmpadas acendem uma a uma, tudo apaga e a logo bate na tela. Outro toque pula. Quem recarrega a página já dentro do jogo não passa por aqui. */
window.abertura=(()=>{
const LUZ0=.25,LUZ1=2.25,APAGA=2.33,BATE=2.7,BRILHO=4.42,FIM=6.5; /* segundos; os mesmos de musica/abertura.py */
const corpo=document.body,cx=document.getElementById('abre');
/* lugar das lâmpadas na logo. Na espera, a volta inteira; depois que a logo entra, só as que aparecem no desenho */
const VOLTA=(()=>{const P=[],n=2000;let s=[0],q=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;q.push([876+738*Math.sin(a),534-497*Math.cos(a)]);if(i)s.push(s[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]))}
  for(let k=0,i=0;k<40;k++){while(s[i]<k*s[n]/40)i++;P.push(q[i])}return P})();
const LOGO=[[152,438],[238,283],[310,214],[392,159],[481,115],[576,79],[673,54],[774,41],[876,37],[977,41],[1077,54],[1176,79],[1270,115],[1512,283],[1598,438],[1360,907],[1271,951],[1176,987],[1078,1011],[977,1026],[875,1031],[774,1026],[673,1011],[575,987],[481,951],[391,907],[310,850]];
let fase='',t0=0,prazos=[];const parado=matchMedia('(prefers-reduced-motion:reduce)').matches;
const em=(s,f)=>prazos.push(setTimeout(f,Math.max(0,s*1000-(performance.now()-t0))));
function acaba(){
  if(fase==='fim')return;fase='fim';prazos.forEach(clearTimeout);cx.classList.add('sai');corpo.classList.remove('abrindo');corpo.classList.add('abriu');som.cala(.25);som.fundo(true);
  const c=document.getElementById('codigo');if(matchMedia('(hover:hover)').matches)c.focus({preventScroll:true});
  setTimeout(()=>{cx.remove();corpo.classList.remove('abriu')},parado?0:900);
}
function vai(){
  if(fase==='toca'){if(performance.now()-t0>900)acaba();return}if(fase!=='espera')return;
  fase='toca';const pulo=parado?BATE:0;t0=performance.now()-pulo*1000;som.toca([{nome:'abertura',em:0}],pulo);cx.classList.add('foi');
  const L=[...cx.querySelectorAll('.volta g')];
  if(!parado){L.forEach((l,i)=>em(LUZ0+(LUZ1-LUZ0)*(i/(L.length-1))**.72,()=>l.classList.add('on')));em(APAGA,()=>cx.classList.add('breu'))}
  em(BATE,()=>{cx.classList.add('bate');jogo.salva(8);navigator.vibrate?.(60)});
  em(BATE+1.62,()=>jogo.salva(7));em(BRILHO,()=>cx.classList.add('brilha'));em(FIM,acaba);
}
if(rede.salvo?.()){fase='fim';corpo.classList.remove('abrindo');cx.remove()}
else{
  const dedo=matchMedia('(hover:none)').matches,lamp=([x,y],i)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" class="${i%2?'par':''}"><circle class="halo" r="46"/><circle class="bulbo" r="19"/></g>`;
  cx.innerHTML=`<span class="a-raios"></span><span class="a-caixa"><svg class="volta" viewBox="0 0 1752 1068" aria-hidden="true"><ellipse cx="876" cy="534" rx="738" ry="497"/>${VOLTA.map(lamp).join('')}</svg><b class="a-toque">${dedo?'Toque':'Clique'} para<br>começar</b><span class="a-logo"><img src="personagem/logo.webp" alt="Show do Vintão"><svg viewBox="0 0 1752 1068" aria-hidden="true">${LOGO.map(lamp).join('')}</svg><i></i></span></span><span class="a-clarao"></span>`;
  fase='espera';som.fundo(false);cx.addEventListener('click',vai);cx.focus({preventScroll:true});
  addEventListener('keydown',e=>{if(!['Enter','Space','NumpadEnter','Escape'].includes(e.code)||e.repeat||fase==='fim'||e.target===cx&&e.code!=='Escape')return;e.preventDefault();vai()});
}
return{acaba,_:()=>({fase,t:(performance.now()-t0)/1000})};
})();
