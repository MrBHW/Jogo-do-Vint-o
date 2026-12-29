/* Armadilhas da corrida: como cada uma aparece e faz barulho. Quando dispara e quem ela derruba está em pista.js.
   fundo(): atrás dos jogadores; frente(): na frente. a = ambiente que corrida.js empresta (quadro, cenário, efeitos) */
window.armadilhas=(()=>{
const S=PISTA,{L,P,O,Y,DURA,AVISO,LARG,OURO,VENTO}=S, INK='#070713', V=Math.PI*2, R=Math.round;
const de=(...k)=>O.filter(o=>k.includes(o.k)), CAEM=de('monte','estaca'), LUVAS=de('luva'), CUCO=de('cuco')[0], PRENSAS=de('prensa'), PENDULOS=de('pendulo'), TRENOS=de('treno'), ESTEIRAS=P.filter(q=>q.v);
/* onde o braço da prensa se prende: a primeira plataforma acima dela */
for(const o of PRENSAS){const y=o.y-o.alt*L-24;const q=P.filter(q=>!q.mv&&q.y<y&&o.x>q.x&&o.x<q.x+q.w).reduce((a,b)=>!a||b.y>a.y?b:a,null);o.teto=q?q.y+13:y-60}
let ant={}; /* o que já fez barulho */
const vez=(k,v,f)=>{if(ant[k]!==v){const n=ant[k];ant[k]=v;if(n!==undefined)f()}};
const COR={galho:['#8a5a34','#2f8f5c','#ffffff'],gelo:['#ffffff','#9fe0ff','#4aa6ea'],nuvem:['#ffffff','#d6e0ff','#9db2f2'],tijolo:['#8a92c4','#b9c0ea','#565d94']};
/* mola sanfonada, da caixa até a luva (ou da casinha até o cuco) */
function sanfona(m,x0,x1,y,c){const n=Math.max(2,R(Math.abs(x1-x0)/9)),e=(x1-x0)/n;for(const[w,k]of[[4,INK],[2,c]]){m.fillStyle=k;for(let i=0;i<n;i++){const a=i%2?-5:5;for(let q=0;q<=1;q+=.2){m.fillRect(R(x0+e*(i+q))-(w>>1),R(y+a-2*a*q)-(w>>1),w,w);m.fillRect(R(x0+e*(i+q))-(w>>1),R(y-a+2*a*q)-(w>>1),w,w)}}}}
const vira=(m,im,x,y,d)=>{if(d>0)m.drawImage(im,R(x),R(y));else{m.save();m.translate(R(x)+im.width,R(y));m.scale(-1,1);m.drawImage(im,0,0);m.restore()}};

function fundo(t,px,py,a){const{m,cen,VH}=a, perto=y=>y>-90&&y<VH+90;
  /* plataformas que racham e plataformas que andam */
  for(const[q,im]of cen.mv){const[x,y]=S.onde(q,t);if(!perto(py(y)))continue;
    if(q.mv?.[0]==='y'){m.fillStyle=INK;const b=py(q.y-q.mv[1]*L-26);m.fillRect(px(x+q.w/2)-1,b,2,py(y)-b)}
    if(!q.fino){m.drawImage(im,px(x)-12,py(y)-12);continue}
    const u=a.ha(q.fi), X=px(x)-12, H=py(y)-12, k='f'+q.i, cs=COR[q.t];
    if(u<AVISO.fino){vez(k,1,()=>a.barulho('racha',x+q.w/2,y,.8));const s=R(Math.sin(u*70)*(1+u*2.4));m.drawImage(im,X+s,H+(u>.3?1:0));if(Math.random()<.5)a.solto(x+Math.random()*q.w,y+12,1,()=>({v:.4,s:2,g:600,c:cs[Math.random()*3|0]}))}
    else if(u<DURA.fino-.5){vez(k,2,()=>{a.cacos(x+q.w/2,y+8,18,cs);a.barulho(q.t==='nuvem'?'neve':q.t==='gelo'?'gelo':'caco',x+q.w/2,y,.8)});
      const v=u-AVISO.fino,n=5,w=im.width/n;if(v<.75)for(let i=0;i<n;i++){m.save();m.globalAlpha=v>.45?(.75-v)/.3:1;m.translate(R(X+w*(i+.5)+(i-2)*v*26),R(H+20+v*v*(620+i%2*160)));m.rotate(Math.floor((i-2)*v*4.5*4)/4);m.drawImage(im,i*w,0,w,44,-w/2,-20,w,44);m.restore()}}
    else{if(u<DURA.fino){m.globalAlpha=Math.floor(t*16)%2?.3:.7}else ant[k]=0;m.drawImage(im,X,H);m.globalAlpha=1}}
  for(const q of ESTEIRAS){const y=py(q.y);if(!perto(y))continue;const o=((t*q.v)%17+17)%17;for(let x=q.x+o;x<q.x+q.w-24;x+=17)if(x>q.x+13)m.drawImage(cen.chev[q.v>0?0:1],px(x),y+4)}
  /* presente mal-encarado */
  for(const o of LUVAS){const y=py(o.y);if(!perto(y))continue;const u=a.ha(o.i),x=px(o.x),k='l'+o.i;
    if(u>=DURA.luva){ant[k]=0;const p=(t*.37+o.i*.31)%1;m.drawImage(cen.olhos[p>.93?1:0],x-24+(p>.40&&p<.46?R(Math.sin(t*50)):0),y-46);continue}
    if(u<AVISO.luva){vez(k,1,()=>a.barulho('racha',o.x,o.y,.5,1.5));m.drawImage(cen.olhos[0],x-24+R(Math.sin(u*80)*2),y-46-R(Math.abs(Math.sin(u*26))*3));continue}
    const v=u-AVISO.luva,d=a.lado(o.i),e=S.luva(u)*S.LUVA;vez(k,2,()=>{a.barulho('soco',o.x,o.y,.9);a.cacos(o.x,o.y-36,8,['#8a3fd6','#5dea9a','#ffffff'])});
    if(e>1)sanfona(m,x,x+d*(e-8),y-27,'#dfe5ff');m.drawImage(cen.olhos[u>DURA.luva-.4?0:2],x-24,y-46);
    if(e>1)vira(m,cen.luva,x+d*e-17,y-42,d);
    if(v<.7){m.save();m.translate(x-d*v*70,y-38-v*300+v*v*480);m.rotate(-d*Math.floor(v*16)*.5);m.drawImage(cen.olhos[0],0,0,48,20,-24,-10,48,20);m.restore()}}
  /* prensa: braço, cabeça e luzes de aviso */
  for(const o of PRENSAS){if(!perto(py(o.y)-40))continue;const q=S.prensa(o,t),yb=o.y-(1-q.h)*o.alt*L,x=px(o.x)+(q.aviso?R(Math.sin(t*90)):0),y=py(yb),y0=py(o.teto);
    m.fillStyle=INK;m.fillRect(x-7,y0,14,y-26-y0);m.fillStyle='#c9cfee';m.fillRect(x-5,y0,10,y-26-y0);m.fillStyle='#ffffff';m.fillRect(x-4,y0,2,y-26-y0);m.fillStyle='#7d85b8';m.fillRect(x+3,y0,2,y-26-y0);const c=y0+R((y-26-y0)*.45);m.fillStyle=INK;m.fillRect(x-10,y0,20,c-y0);m.fillStyle='#565d94';m.fillRect(x-8,y0,16,c-y0-2);m.fillStyle='#8790c4';m.fillRect(x-7,y0,3,c-y0-2);
    m.drawImage(cen.prensa,x-31,y-33);const on=q.aviso>0&&Math.floor(t*18)%2;for(const s of[-1,1]){m.fillStyle=INK;m.fillRect(x+s*22-3,y-29,6,6);m.fillStyle=on?'#ff3b4e':'#7a1830';m.fillRect(x+s*22-2,y-28,4,4)}
    const n=Math.floor((t+o.fa)/o.per);if(q.h>=1)vez('p'+o.i,n,()=>{for(const s of[-1,0,1])a.poeira(o.x+s*20,o.y,4);a.barulho('prensa',o.x,o.y,.75);a.treme(o.x,o.y,.35)})}
  /* pêndulo */
  for(const o of PENDULOS){if(py(o.y)>VH+30||py(o.y)<-260)continue;const q=S.pendulo(o,t),x0=px(o.x),y0=py(o.y),x1=px(q.x),y1=py(q.y);for(const[w,c]of[[6,INK],[3,'#e0b040']]){m.fillStyle=c;for(let i=0;i<=36;i++)m.fillRect(R(x0+(x1-x0)*i/36)-(w>>1),R(y0+(y1-y0)*i/36)-(w>>1),w,w)}
    m.fillStyle=INK;m.fillRect(x0-9,y0-8,18,14);m.fillStyle='#8790c4';m.fillRect(x0-7,y0-6,14,10);m.drawImage(cen.bob,x1-28,y1-28);vez('b'+o.i,Math.sign(Math.sin(q.g)),()=>a.barulho('balanca',q.x,q.y,.5))}
  /* casinhas do cuco */
  {const o=CUCO,y=py(o.y);if(perto(y)){const u=a.fim<0?a.ha(o.i):99,d=a.lado(o.i);for(const s of[-1,1]){const on=s===d&&u<AVISO.cuco;m.drawImage(cen.casinha,px(o.x+s*5.6*L)-25+(on?R(Math.sin(u*80)*2):0),y-35-(on?R(Math.abs(Math.sin(u*30))*2):0))}if(u<AVISO.cuco){vez('c',1,()=>a.barulho('racha',o.x,o.y,.9,.7));if(Math.floor(u*9)%2===0)m.drawImage(cen.aviso,px(o.x+d*5.6*L)-9,y-68)}else if(u>=DURA.cuco)ant.c=0}}
}

function frente(t,px,py,a){const{m,cen,VW,VH}=a, perto=y=>y>-90&&y<VH+90;
  /* neve e estalactites despencando */
  for(const o of CAEM){const y=py(o.y);if(!perto(y)&&!perto(py(o.fim)))continue;const u=a.ha(o.i),x=px(o.x),n=o.k==='monte',im=n?cen.monte:cen.estaca,ox=n?27:15,oy=n?16:8,k='q'+o.i,cs=n?['#ffffff','#cfe0ff','#b4ccff']:['#ffffff','#9fe0ff','#4aa6ea'];
    if(u>=DURA[o.k]){ant[k]=0;m.drawImage(im,x-ox,y-oy);continue}
    if(u<AVISO[o.k]){vez(k,1,()=>a.barulho('racha',o.x,o.y,.8,n?.7:1.2));m.drawImage(im,x-ox+R(Math.sin(u*75)*(1+u*2)),y-oy+(u>.25?1:0));if(Math.random()<.6)a.solto(o.x+(Math.random()-.5)*ox*1.6,o.y+6,1,()=>({v:.45,s:2,g:500,c:cs[Math.random()*3|0]}));continue}
    const f=S.queda(o,u);if(f!=null){m.drawImage(im,x-ox,py(f)-oy);if(Math.random()<.5)a.solto(o.x+(Math.random()-.5)*ox,f-6,1,()=>({v:.3,s:2,c:'#ffffff'}));continue}
    vez(k,2,()=>{a.cacos(o.x,o.fim-8,n?30:22,cs,14);a.poeira(o.x,o.fim,10);a.barulho(n?'neve':'gelo',o.x,o.fim,1)});
    /* cresce de novo no último segundo */
    const v=(u-DURA[o.k]+1.1)/1.1;if(v>0){const h=R(im.height*v);m.globalAlpha=.75;m.drawImage(im,0,im.height-h,im.width,h,x-ox,y-oy,im.width,h);m.globalAlpha=1}}
  /* cuco atravessando a plataforma dourada; quando alguém pega a moeda, ele volta correndo para a casinha */
  {const o=CUCO,u=a.ha(o.i),y=py(o.y);if(u>=AVISO.cuco&&u<3&&a.fim<.25&&perto(y)){vez('c',2,()=>{if(a.fim<0){a.barulho('cuco',o.x,o.y,1);a.treme(o.x,o.y,.3)}});const d=a.lado(o.i),e=S.cuco(u)*S.CUCO*(a.fim<0?1:1-a.fim*4);if(e>1){const x=px(o.x+d*5.6*L),b=x-d*e;sanfona(m,x-d*6,b+d*12,y-1,'#d08a48');vira(m,cen.passaro,b-21,y-20+R(Math.sin(t*40)),-d);m.drawImage(cen.casinha,20,26,12,18,x-5,y-9,12,18)}}}
  /* trenó: sininhos e um aviso piscando na beirada por onde ele entra */
  for(const o of TRENOS){const y=py(o.y);if(!perto(y))continue;const q=S.treno(o,t),n=Math.floor((t+o.fa)/o.per+(q.vem>0?1:0));if(q.vem>0){vez('t'+o.i,n,()=>a.barulho('sinos',o.x,o.y,.8));if(Math.floor(t*7)%2)m.drawImage(cen.aviso,px(o.d>0?6:LARG-24),y-14)}
    if(q.longe)continue;const x=px(q.x);if(x<-90||x>VW+90)continue;vira(m,cen.treno[Math.floor(t*9)%2],x-68,py(q.y)-28,q.d);if(Math.random()<.7)a.solto(q.x-q.d*60,q.y+14-Math.random()*20,1,()=>({v:.6,s:2,g:60,vx:-q.d*40,c:Math.random()<.5?'#fff3b0':'#ffffff'}))}
  /* vento: setas avisam, depois as riscas passam correndo */
  {const y0=py(Y(VENTO.a1)),y1=py(Y(VENTO.a0));if(t>0&&y1>0&&y0<VH){const w=S.vento(t),n=Math.floor(t/VENTO.per),c0=Math.max(0,y0),c1=Math.min(VH,y1);
    if(w.aviso){if(Math.floor(t*7)%2)for(let i=0;i<3;i++){const y=y0+(y1-y0)*(.22+i*.28);if(y>10&&y<VH-10)for(const e of[.2,.5,.8])vira(m,cen.seta,px(LARG*e)-17+w.d*w.aviso*14,y-11,w.d)}}
    if(w.f>.05){vez('v',n,()=>a.barulho('vento',LARG/2,a.cam.y+VH/2,.9));m.fillStyle='#ffffff';for(let i=0;i<34;i++){const h=(i*97.13)%1,z=((i*53.7)%17)/17,q=((i*0.6180339)%1),s=420+z*420,e=14+z*30,x=(((q*1300+t*w.d*s)%(VW+120))+VW+120)%(VW+120)-60,y=y0+(y1-y0)*((i*.7548776)%1)+Math.sin(t*5+i)*4;if(y<c0||y>c1)continue;m.globalAlpha=(.25+z*.45)*w.f;m.fillRect(R(x),R(y),R(e),z>.6?2:1)}m.globalAlpha=1}}}
}
/* o que aparece no canto da tela quando alguém cai */
const TEXTO={monte:n=>`${n} virou boneco de neve!`,estaca:n=>`${n} levou uma estalactite!`,luva:n=>`${n} levou um soco do presente!`,cuco:n=>`${n} levou uma bicada do cuco!`,prensa:n=>`A prensa pegou ${n}!`,pendulo:n=>`O pêndulo acertou ${n}!`,treno:n=>`O trenó atropelou ${n}!`};
return{fundo,frente,sanfona,vira,TEXTO,zera(){ant={}}};
})();
