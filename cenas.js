/* Um cenário para cada tema, usado na contagem, na pergunta e na resposta.
   fundo  = parte fixa, desenhada uma vez por tamanho de tela
   anima  = o que se mexe, desenhado a cada quadro (t em segundos; corre = 10 segundos finais)
   moldura = cores da página em volta da janela; corte = cores da passagem entre telas; veu = cor que escurece atrás do texto
   Um tema novo que não esteja aqui usa as engrenagens do relógio. */
window.CENAS=(()=>{
const V=Math.PI*2, INK='#070713', GIRO=-7*Math.PI/180;
const lim=(x,a,b)=>Math.min(b,Math.max(a,x)), mod=(x,n)=>((x%n)+n)%n, mix=(a,b,u)=>a+(b-a)*u;
/* sorteio que dá sempre os mesmos números: o cenário fica igual em todas as telas */
const dado=s=>()=>(s=s*16807%2147483647)/2147483647;
const forma=(x,p,aberta)=>{x.beginPath();for(let i=0;i<p.length;i+=2)i?x.lineTo(p[i],p[i+1]):x.moveTo(p[0],p[1]);if(!aberta)x.closePath()};
const bola=(x,a,b,r)=>{x.beginPath();x.arc(a,b,Math.max(0,r),0,V)};
const oval=(x,a,b,r,s,g=0)=>{x.beginPath();x.ellipse(a,b,Math.max(0,r),Math.max(0,s),g,0,V)};
const ret=(x,a,b,w,h,r=0)=>{x.beginPath();if(!r)return x.rect(a,b,w,h);r=Math.min(r,w/2,h/2);x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
const tinta=(x,cor,esp,borda=INK)=>{if(cor){x.fillStyle=cor;x.fill()}if(esp){x.strokeStyle=borda;x.lineWidth=esp;x.stroke()}};
const degrade=(x,a,b,c,d,cores)=>{const g=x.createLinearGradient(a,b,c,d);cores.forEach((q,i)=>g.addColorStop(i/(cores.length-1),q));x.fillStyle=g};
/* faixas inclinadas, a marca visual do jogo */
const faixas=(x,S,l)=>{x.save();x.translate(0,S.H*.5);x.rotate(GIRO);for(const[y,h,c]of l){x.fillStyle=c;x.fillRect(-S.W,y*S.H,S.W*3,h*S.H)}x.restore()};
/* carimbo: desenho pronto em um quadro próprio, para repetir e girar sem refazer */
function carimbo(S,w,h,f){const c=document.createElement('canvas');c.width=Math.ceil(w*S.E);c.height=Math.ceil(h*S.E);const x=c.getContext('2d');x.scale(S.E,S.E);x.translate(w/2,h/2);x.lineJoin=x.lineCap='round';f(x);return{c,w,h}}
function bate(g,s,x,y,rot=0,ex=1,ey=ex,alfa=1){g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(ex,ey);if(alfa<1)g.globalAlpha=alfa;g.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);g.restore()}

/* ==================== FUTEBOL: estádio à noite, torcida fazendo ola e bolas quicando no gramado ==================== */
const futebol={
  moldura:['#04291b','#063524'],corte:['#ffffff','#12834a'],veu:'2,26,16',
  fundo(x,S){
    const{W,H,k,em}=S, y0=S.y0=H*(em?.60:.56), a0=S.a0=H*(em?.30:.25);
    degrade(x,0,0,0,y0,['#010f0a','#053a26','#0c6a42']);x.fillRect(0,0,W,y0);
    faixas(x,S,[[-.46,.09,'rgba(120,255,190,.05)'],[-.31,.03,'rgba(120,255,190,.05)']]);
    /* arquibancada */
    degrade(x,0,a0,0,y0,['#06301f','#0a4a30']);forma(x,[0,a0+k*.03,W*.5,a0-k*.03,W,a0+k*.03,W,y0,0,y0]);x.fill();
    /* holofotes, com o feixe caindo no gramado */
    for(const[p,s]of em?[[.16,1],[.84,-1]]:[[.2,1],[.8,-1]]){
      const px=W*p, py=H*(em?.20:.15), l=k*.052;
      x.fillStyle='rgba(226,255,232,.07)';forma(x,[px-l,py,px+l,py,W*(p+s*.62),H,W*(p-s*.10),H]);x.fill();
      x.fillStyle='rgba(226,255,232,.06)';forma(x,[px-l*.5,py,px+l*.5,py,W*(p+s*.42),H,W*(p+s*.10),H]);x.fill();
      ret(x,px-k*.006,py,k*.012,a0-py+k*.03);tinta(x,'#0b1512');
      ret(x,px-l*1.15,py-l*.8,l*2.3,l*1.5,k*.008);tinta(x,'#10241c',k*.006);
      for(let i=0;i<4;i++)for(let j=0;j<2;j++){bola(x,px+(i-1.5)*l*.54,py-l*.42+j*l*.62,l*.2);tinta(x,'#f4ffe9')}
    }
    /* mureta com placas coloridas */
    const n=em?9:16, hm=k*.045;for(let i=0;i<n;i++){forma(x,[W*i/n,y0-hm,W*(i+1)/n,y0-hm,W*(i+1)/n,y0,W*i/n,y0]);tinta(x,['#f2fff6','#d30f34','#ffcf4d','#0b45e0'][i%4])}
    x.fillStyle='rgba(2,26,16,.25)';x.fillRect(0,y0-hm*.35,W,hm*.35);x.fillStyle=INK;x.fillRect(0,y0-hm-k*.006,W,k*.007);x.fillRect(0,y0-k*.003,W,k*.007);
    /* gramado aparado em listras, em perspectiva */
    const m=14, tp=W*(em?2.2:1.35), bs=tp*2.5;
    for(let i=0;i<m;i++){const a=i/m-.5,b=(i+1)/m-.5;degrade(x,0,y0,0,H,i%2?['#0c6638','#128a4b']:['#0a5a31','#0f7841']);forma(x,[W/2+a*tp-1,y0,W/2+b*tp+1,y0,W/2+b*bs+1,H,W/2+a*bs-1,H]);x.fill()}
    /* linhas do campo: a mesma perspectiva das listras */
    const P=(u,v)=>{const y=y0+(H-y0)*v;return[W/2+u*mix(tp,bs,v),y]}, linha=(p,e)=>{x.strokeStyle='rgba(240,255,245,.85)';x.lineWidth=e;x.lineCap='butt';forma(x,p,1);x.stroke()};
    const f=em?1.35:1, area=(l,v0,v1,e)=>linha([...P(-l*f,v0),...P(-l*f,v1),...P(l*f,v1),...P(l*f,v0)],e);
    linha([...P(-1,.05),...P(1,.05)],k*.006);area(.21,.05,.40,k*.009);area(.10,.05,.19,k*.007);
    x.lineWidth=k*.010;x.beginPath();{const[a,b]=P(0,.40);x.ellipse(a,b,W*.075*f,(H-y0)*.10,0,.0,Math.PI)}x.stroke();
    {const[a,b]=P(0,.29);oval(x,a,b,k*.010,k*.005);x.fillStyle='#f0fff5';x.fill()}
    /* gol com rede: fica na frente da torcida */
    const[gx,gy]=P(0,.05), lg=W*(em?.17:.105), hg=k*(em?.20:.17);S.gx=gx;S.gy=gy;
    S.gol=carimbo(S,lg*2+k*.05,hg*2+k*.05,c=>{c.strokeStyle='rgba(240,255,245,.5)';c.lineWidth=k*.0028;c.beginPath();for(let i=0;i<=14;i++){const q=-1+i/7;c.moveTo(q*lg,-hg);c.lineTo(q*lg*.86,-k*.02)}for(let j=1;j<7;j++){const v=j/7,q=lg*mix(1,.86,v),y=-hg+v*(hg-k*.02);c.moveTo(-q,y);c.lineTo(q,y)}c.stroke();
      for(const[o,e]of[[INK,k*.020],['#ffffff',k*.011]]){c.strokeStyle=o;c.lineWidth=e;forma(c,[-lg,0,-lg,-hg,lg,-hg,lg,0],1);c.stroke()}});
    /* carimbo da bola */
    const R=k*.11, pent=(a,b,r,g)=>{const p=[];for(let i=0;i<5;i++)p.push(a+Math.cos(g+i*V/5)*r,b+Math.sin(g+i*V/5)*r);return p};
    S.R=R;S.bola=carimbo(S,R*2.3,R*2.3,c=>{
      bola(c,0,0,R);c.save();c.clip();c.fillStyle='#ffffff';c.fillRect(-R,-R,R*2,R*2);
      c.fillStyle='#cfe0ea';c.beginPath();c.arc(0,0,R,0,V);c.arc(-R*.22,-R*.26,R*1.02,0,V,true);c.fill('evenodd');
      c.strokeStyle=INK;c.lineWidth=R*.055;const fora=[];
      for(let i=0;i<5;i++){const g=-V/4+i*V/5,cx=Math.cos(g),cy=Math.sin(g),p=pent(cx*R*.99,cy*R*.99,R*.37,g+Math.PI);fora.push(p);forma(c,[cx*R*.34,cy*R*.34,p[0],p[1]],1);c.stroke()}
      for(let i=0;i<5;i++){const a=fora[i],b=fora[(i+1)%5];forma(c,[a[8],a[9],b[2],b[3]],1);c.stroke();forma(c,[a[2],a[3],b[8],b[9]],1)}
      for(const p of fora){forma(c,p);tinta(c,'#16162a',R*.04)}
      forma(c,pent(0,0,R*.36,-V/4));tinta(c,'#16162a',R*.04);c.restore();
      bola(c,0,0,R);tinta(c,null,R*.10)});
    const d=dado(77);S.bolas=Array.from({length:em?6:8},(_,i)=>({d:i/(em?5:7),x:d()*1.3,v:(i%2?1:-1)*mix(.05,.10,d()),h:mix(.55,1,d()),f:d()}));
    S.torcida=[];const px=k*(em?.05:.034), nl=em?5:6;for(let l=0;l<nl;l++)for(let i=0;i*px<W+px;i++){const q=d();S.torcida.push([i*px+(l%2)*px/2,mix(a0+k*.05,y0-hm-k*.03,l/(nl-1)),q<.08?'#ffcf4d':q<.16?'#e9fff2':q<.22?'#d30f34':q<.5?'#1d7a52':q<.75?'#156244':'#2b9767',d()])}
  },
  anima(g,S,t){
    const{W,H,k,y0}=S, r=k*(S.em?.017:.0125);
    /* ola: uma onda atravessa a torcida */
    for(const[x,y,c,q]of S.torcida){const o=Math.max(0,Math.sin(x/W*V*.9-t*2.1))**10;g.fillStyle=c;g.beginPath();g.arc(x,y-o*k*.035-Math.abs(Math.sin(t*2.6+q*20))*k*.004,r*(1+o*.25),0,V);g.fill()}
    for(let i=0;i<3;i++){const u=mod(t*.9+i*.41,1),n=Math.floor(t*.9+i*.41)*7+i*13,p=S.torcida[(n*97)%S.torcida.length];if(u<.13){g.fillStyle=`rgba(255,255,255,${1-u/.13})`;const q=k*.03*(1-u*4);forma(g,[p[0],p[1]-q,p[0]+q*.2,p[1]-q*.2,p[0]+q,p[1],p[0]+q*.2,p[1]+q*.2,p[0],p[1]+q,p[0]-q*.2,p[1]+q*.2,p[0]-q,p[1],p[0]-q*.2,p[1]-q*.2]);g.fill()}}
    bate(g,S.gol,S.gx,S.gy);
    /* bolas: as do fundo primeiro */
    for(const b of S.bolas){
      const e=mix(.24,1.0,b.d), chao=mix(y0+(H-y0)*.16,H*.965,b.d), alt=H*mix(.11,.29,b.d)*b.h, T=1.15*Math.sqrt(alt/(H*.32)), u=mod(t/T+b.f,1), y=4*u*(1-u), L=1.5, x=(mod(b.x+t*b.v*mix(.6,1.25,b.d),L)-.25)*W;
      const R=S.R*e, chapa=1-.2*Math.exp(-(((Math.min(u,1-u))/.045)**2));
      g.fillStyle=`rgba(1,24,13,${.42-.2*y})`;oval(g,x,chao,R*(1.02-.35*y),R*(.27-.09*y));g.fill();
      g.save();g.translate(x,chao-y*alt);g.scale(1/Math.sqrt(chapa),chapa);g.translate(0,-R);bate(g,S.bola,0,0,Math.sign(b.v)*t*2.6+b.f*6,e);g.restore();
    }
  }
};

/* ==================== SÉRIES E ANIMAÇÕES: parede de televisores antigos, cada um com sua animação ==================== */
const series={
  moldura:['#3a0410','#490717'],corte:['#ff6b7f','#a10d2c'],veu:'44,2,14',
  fundo(x,S){
    const{W,H,k,em}=S;degrade(x,0,0,W*.35,H,['#33020f','#7d0a24','#b3132f']);x.fillRect(0,0,W,H);
    faixas(x,S,[[-.50,.13,'rgba(255,120,130,.10)'],[-.25,.04,'rgba(255,120,130,.10)'],[.14,.2,'rgba(30,0,8,.22)']]);
    /* retícula de quadrinho */
    const q=k*.032;x.fillStyle='rgba(30,0,8,.20)';for(let j=0,y=0;y<H+q;y+=q*.87,j++)for(let a=(j%2)*q/2;a<W+q;a+=q){const r=q*.42*lim((y/H-.25)*1.1,0,1);if(r>.4){bola(x,a,y,r);x.fill()}}
    const h=S.h=k*(em?.40:.27), w=S.w=h*1.22;
    S.tela={x:-w*.42+h*.045,y:-h*.36+h*.045,w:w*.62-h*.09,h:h*.72-h*.09};
    S.tv=['#ffcf4d','#e4f8ff','#2ba7a0','#ff7a1a','#0b45e0'].map((cor,i)=>carimbo(S,w*1.12,h*1.56,c=>{
      c.translate(0,h*.2);const e=h*.034;
      for(const[a,b]of[[-.24,-.86],[.2,-.93]]){for(const[co,l]of[[INK,e*1.9],['#d7dbe8',e*.8]]){c.strokeStyle=co;c.lineWidth=l;forma(c,[0,-h*.48,w*a,h*b],1);c.stroke()}bola(c,w*a,h*b,h*.032);tinta(c,'#ffffff',e*.7)}
      oval(c,0,-h*.49,h*.13,h*.05);tinta(c,'#3b3f55',e*.8);
      for(const s of[-1,1]){forma(c,[s*w*.36,h*.46,s*w*.26,h*.46,s*w*.31,h*.60,s*w*.37,h*.60]);tinta(c,'#3b3f55',e*.8)}
      ret(c,-w/2,-h/2,w,h,h*.13);tinta(c,cor,e);
      c.save();ret(c,-w/2,-h/2,w,h,h*.13);c.clip();c.fillStyle='rgba(7,7,19,.16)';c.fillRect(-w/2,h*.36,w,h*.2);c.fillStyle='rgba(255,255,255,.32)';c.fillRect(-w/2,-h*.47,w,h*.045);c.restore();
      ret(c,-w*.42,-h*.36,w*.62,h*.72,h*.12);tinta(c,'#20162c',e*.8);
      for(const y of[-.22,.0]){bola(c,w*.35,h*y,h*.075);tinta(c,'#f7f3ea',e*.7);c.strokeStyle=INK;c.lineWidth=e*.7;const g=i*1.3+y*9;forma(c,[w*.35,h*y,w*.35+Math.cos(g)*h*.055,h*y+Math.sin(g)*h*.055],1);c.stroke()}
      c.strokeStyle=INK;c.lineWidth=e*.7;for(let j=0;j<4;j++){forma(c,[w*.28,h*(.16+j*.055),w*.42,h*(.16+j*.055)],1);c.stroke()}
    }));
    S.filas=em?[[.17,.028],[.47,-.034],[.80,.030]]:[[.10,.020],[.47,-.024],[.86,.021]];
  },
  /* o que passa em cada tela; 0,0 é o centro dela */
  canal(g,n,w,h,t){
    const F=(c)=>{g.fillStyle=c;g.fillRect(-w/2-1,-h/2-1,w+2,h+2)};
    if(n===0){['#f7f3ea','#ffcf4d','#43d9ff','#2fd37a','#ff5fa2','#d30f34','#0b45e0'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(-w/2+i*w/7,-h/2,w/7+1,h*.74)});for(let i=0;i<7;i++){g.fillStyle=['#0b45e0','#20162c','#ff5fa2','#20162c','#43d9ff','#20162c','#f7f3ea'][i];g.fillRect(-w/2+i*w/7,h*.24,w/7+1,h*.27)}}
    else if(n===1){F('#c9ccd9');const q=Math.floor(t*14);for(let j=0;j<8;j++)for(let i=0;i<10;i++){const a=(i*73+j*151+q*197+i*j*31)%7;if(a>3)continue;g.fillStyle=['#20162c','#7d8197','#ffffff','#4a4d61'][a];g.fillRect(-w/2+i*w/10,-h/2+j*h/8,w/10+.5,h/8+.5)}}
    else if(n===2){ /* bola que amassa e estica, o exercício clássico de animação */
      F('#ffcf4d');g.fillStyle='#ff9d3c';g.fillRect(-w/2,h*.28,w,h*.3);const u=mod(t*1.15,1),y=4*u*(1-u),c=Math.min(u,1-u),a=1-.38*Math.exp(-((c/.06)**2)),v=Math.abs(1-2*u)*.22*(c>.07?1:0),r=h*.15,sy=a*(1+v),X=Math.sin(t*1.15*Math.PI)*w*.2;
      g.fillStyle='rgba(32,22,44,.35)';oval(g,X,h*.33,r*(1.2-.5*y),r*.25);g.fill();oval(g,X,h*.33-r*sy-y*h*.42,r/Math.sqrt(sy),r*sy);tinta(g,'#d30f34',h*.03)}
    else if(n===3){F('#0b45e0');const r=h*.27*(1+.07*Math.sin(t*4));bola(g,0,0,r);tinta(g,'#ffffff',h*.035);forma(g,[-r*.32,-r*.5,r*.58,0,-r*.32,r*.5]);tinta(g,'#d30f34',h*.02)}
    else if(n===4){ /* olhos que procuram e piscam */
      F('#2fd37a');const p=mod(t,3.1)<.13?.08:1,ox=Math.sin(t*.9)*.35+Math.sin(t*2.3)*.12,oy=Math.cos(t*.7)*.2;for(const s of[-1,1]){oval(g,s*w*.17,-h*.04,w*.14,h*.25*p);tinta(g,'#ffffff',h*.03);if(p===1){bola(g,s*w*.17+ox*w*.13,-h*.04+oy*h*.3,h*.085);tinta(g,INK)}}g.strokeStyle=INK;g.lineWidth=h*.035;g.beginPath();g.arc(0,h*.2,w*.09,.3,Math.PI-.3);g.stroke()}
    else if(n===5){F('#20162c');for(const[c,l]of[['rgba(67,217,255,.3)',h*.07],['#43d9ff',h*.028]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();for(let i=0;i<=30;i++){const a=i/30,q=mod(a*2-t*.9,1),y=q>.42&&q<.5?-(q-.42)*9:q>=.5&&q<.6?-.72+(q-.5)*13:q>=.6&&q<.66?.58-(q-.6)*9.6:0;const X=-w/2+a*w,Y=y*h*.42;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}}
    else{ /* sol nascente girando */
      F('#ff5fa2');g.save();g.translate(0,h*.34);g.rotate(t*.35);g.fillStyle='#ffd3e4';for(let i=0;i<12;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,w,i*V/12,(i+.5)*V/12);g.fill()}g.restore();bola(g,0,h*.34,h*.27);tinta(g,'#ffcf4d',h*.03)}
  },
  anima(g,S,t){
    const{W,H,h,w,tela:T}=S, passo=w*1.42;
    g.save();g.translate(W/2,H/2);g.rotate(GIRO);
    S.filas.forEach(([y,v],l)=>{const n=Math.ceil(W*1.25/passo)+2, d=t*v*W*1.6+l*passo*.37, i0=Math.floor(-d/passo-n/2);
      for(let i=i0;i<=i0+n;i++){const id=mod(i*3+l*2,35),x=i*passo+d,Y=(y-.5)*H+Math.sin(t*1.3+i*1.7+l)*h*.02;if(Math.abs(x)>W*.5+w)continue;
        g.save();g.translate(x,Y);g.rotate(Math.sin(i*2.1+l)*.05);g.drawImage(S.tv[id%5].c,-w*.56,-h*.98,w*1.12,h*1.56);
        ret(g,T.x,T.y,T.w,T.h,h*.085);g.save();g.clip();g.translate(T.x+T.w/2,T.y+T.h/2);series.canal(g,id%7,T.w,T.h,t+i*.7);
        g.fillStyle='rgba(255,255,255,.16)';forma(g,[-T.w*.5,-T.h*.5,-T.w*.08,-T.h*.5,-T.w*.3,T.h*.5,-T.w*.5,T.h*.5]);g.fill();g.restore();
        ret(g,T.x,T.y,T.w,T.h,h*.085);tinta(g,null,h*.02);g.restore()}});
    g.restore();
  }
};

/* ==================== JOGOS: um mundo de pixels, com um robozinho que corre e pula ==================== */
const COR={K:'#1b0703',W:'#ffffff',Y:'#ffd23f',O:'#e8901c',R:'#e0263f',C:'#5fe3ff',D:'#1e9fd6',P:'#a24bf0',Q:'#6c25b8',T:'#22c2a0',U:'#128571',B:'#e9edf7',L:'#b4bdd4',G:'#58f06a',N:'#ffb066',M:'#ef8a3c'};
const PIXEL={
  moeda0:['..KKKKK..','.KYYYYYK.','KYYWWYYOK','KYWYYYYOK','KYWYYYYOK','KYYYYYYOK','KYYYYYOOK','.KOOOOOK.','..KKKKK..'],
  moeda1:['...KKK...','..KYYYK..','.KYWYYOK.','.KYWYYOK.','.KYWYYOK.','.KYYYYOK.','.KYYYYOK.','..KOOOK..','...KKK...'],
  moeda2:['....K....','...KYK...','...KYK...','...KYK...','...KYK...','...KYK...','...KYK...','...KOK...','....K....'],
  vida:['..KKK.KKK..','.KRRRKRRRK.','KRWWRRRRRRK','KRWRRRRRRRK','KRRRRRRRRRK','.KRRRRRRRK.','..KRRRRRK..','...KRRRK...','....KRK....','.....K.....'],
  joia:['..KKKKKKK..','.KCWCCCDDK.','KCWCCCCDDDK','KKKKKKKKKKK','.KCCWCCDDK.','..KCWCCDK..','...KCCDK...','....KCK....','.....K.....'],
  chave:['.KKKK.......','KYYYYKKKKKKK','KYKKYYYYYYYK','KYKKYKKKYKYK','KYYYYK..KKK.','.KKKK.......'],
  pocao:['...KKK...','...KOK...','...KWK...','..KKWKK..','.KWWWWWK.','KWPPPPPWK','KPPWPPPPK','KPWPPPPPK','KPPPPPPPK','.KQQQQQK.','..KKKKK..'],
  bicho0:['..K......K..','...K....K...','..KKKKKKKK..','.KTTTTTTTTK.','KTTWWTTWWTTK','KTTWKTTWKTTK','KTTTTTTTTTTK','KTTKKKKKKTTK','.KUUUUUUUUK.','..KK.KK.KK..'],
  bicho1:['.K........K.','..KK....KK..','..KKKKKKKK..','.KTTTTTTTTK.','KTTWWTTWWTTK','KTTWKTTWKTTK','KTTTTTTTTTTK','KTTKKKKKKTTK','.KUUUUUUUUK.','.KK..KK..KK.'],
  robo0:['.....KK.....','.....RR.....','.....KK.....','..KKKKKKKK..','.KBBBBBBBLK.','.KBKKKKKKLK.','.KBKGKKGKLK.','.KBKKKKKKLK.','.KBBBBBBLLK.','..KKKKKKKK..','.KYYYOOYYOK.','KBKYYYYYOKBK','.K.KYYOOK.K.','..KKK..KKK..'],
  robo1:['.....KK.....','.....RR.....','.....KK.....','..KKKKKKKK..','.KBBBBBBBLK.','.KBKKKKKKLK.','.KBKGKKGKLK.','.KBKKKKKKLK.','.KBBBBBBLLK.','..KKKKKKKK..','.KYYYOOYYOK.','KBKYYYYYOKBK','.K.KYYOOK.K.','....KKKK....'],
  controle:['...KKKKKKKKKKKK...','..KBBBBBBBBBBBBK..','.KBBKBBBBBBBRBBBK.','KBBKKKBBBBBYBCBBBK','KBBBKBBKBKBBGBBBBK','KBBBBBBBBBBBBBBBBK','KBLLKKKKKKKKKKLLBK','KBLK..........KLBK','.KK............KK.'],
  nuvem:['.....NNNN.......','...NNNNNNNN.....','..NNNNNNNNNNN...','.NNNNNNNNNNNNNN.','NNNNNNNNNNNNNNNN','NNNNNNNNNNNNNNNN','.MMMMMMMMMMMMMM.']
};
const jogos={
  moldura:['#4a1a05','#59210a'],corte:['#ffcf4d','#ff7a1a'],veu:'44,14,3',
  fundo(x,S){
    const{W,H,k,em}=S,u=S.u=Math.max(3,Math.round(k/(em?98:118))),q=n=>Math.round(n/u)*u;
    /* céu em degraus, com a emenda pontilhada */
    const cs=['#2b0c04','#4f1807','#7d290a','#ad3f0c','#d95a10','#f47a1c','#ff9d3a'],ch=S.chao=q(H*(em?.90:.875));
    cs.forEach((c,i)=>{const a=q(ch*i/cs.length),b=q(ch*(i+1)/cs.length);x.fillStyle=c;x.fillRect(0,a,W,b-a+u);if(i){x.fillStyle=cs[i-1];for(let r=0;r<3;r++)for(let p=(r%2)*u;p<W;p+=u*(2+r*2))x.fillRect(p,a+r*u,u,u)}});
    /* sol de pixels */
    const sx=q(W*(em?.72:.80)),sy=q(ch*(em?.70:.64)),R=Math.round(k*(em?.20:.17)/u);for(let j=-R;j<=R;j++){if(j>R*.1&&((j-Math.round(R*.1))%5)<2)continue;const l=Math.round(Math.sqrt(R*R-j*j));x.fillStyle=j<-R*.3?'#ffe08a':j<R*.35?'#ffc64f':'#ffa836';x.fillRect(sx-l*u,sy+j*u,l*2*u,u)}
    /* estrelas quadradas no alto */
    const d=dado(31);x.fillStyle='#ffd9a0';for(let i=0;i<34;i++){const a=d()*W,b=d()*ch*.34;x.globalAlpha=.35+d()*.5;x.fillRect(q(a),q(b),u,u)}x.globalAlpha=1;
    /* relevo: cada camada é uma tira que se repete */
    const tira=(larg,alt,f)=>{const c=document.createElement('canvas');c.width=Math.round(larg*S.E);c.height=Math.round(alt*S.E);const y=c.getContext('2d');y.scale(S.E,S.E);f(y);return{c,larg,alt}};
    const serra=(s,cor,luz,alt,passo)=>{const n=Math.ceil(W*1.15/u/passo)*passo,z=dado(s),hs=[];let v=.5;for(let i=0;i<n/passo;i++){v=lim(v+(z()-.5)*.55,.15,1);hs.push(v)}
      return tira(n*u,alt,y=>{for(let i=0;i<n;i++){const a=i/passo,j=Math.floor(a),f=a-j,A=Math.round(mix(hs[j%hs.length],hs[(j+1)%hs.length],f)*alt/u);y.fillStyle=cor;y.fillRect(i*u,alt-A*u,u+.6,A*u);y.fillStyle=luz;y.fillRect(i*u,alt-A*u,u+.6,u*2)}})};
    S.longe=serra(5,'#8a2f0a','#b84a12',q(ch*.42),14);S.perto=serra(11,'#551a06','#7f2c0b',q(ch*.24),9);
    S.piso=tira(Math.ceil(W*1.1/u/24)*24*u,H-ch+u,y=>{const A=H-ch+u,L=Math.ceil(W*1.1/u/24)*24*u;y.fillStyle='#2f0f05';y.fillRect(0,0,L,A);y.fillStyle='#ffb347';y.fillRect(0,0,L,u*2);y.fillStyle='#d9681a';y.fillRect(0,u*2,L,u);for(let i=0;i<L/u;i+=6){y.fillStyle='#ffb347';y.fillRect(i*u,u*2,u*3,u)}
      y.fillStyle='#57200b';for(let r=0,b=u*5;b<A;b+=u*7,r++){for(let i=0;i<L/u;i+=24){y.fillRect((i+(r%2)*12)*u,b,u*22,u);y.fillRect((i+(r%2)*12)*u,b,u,u*5)}}});
    S.px={};for(const n in PIXEL){const m=PIXEL[n],w=m[0].length,h=m.length;S.px[n]=carimbo(S,w*u,h*u,c=>{c.translate(-w*u/2,-h*u/2);m.forEach((l,j)=>{for(let i=0;i<w;){const a=l[i];let f=i;while(f<w&&l[f]===a)f++;if(a!=='.'){c.fillStyle=COR[a];c.fillRect(i*u,j*u,(f-i)*u+.4,u+.4)}i=f}})})}
    const z=dado(9);S.ceu=Array.from({length:em?7:11},(_,i)=>({n:['moeda','joia','vida','controle','chave','pocao','moeda','controle','joia','moeda','vida'][i],x:i/(em?7:11)+z()*.05,y:mix(.16,.62,z()),v:mix(.03,.05,z()),f:z()*6}));
    S.nuvens=Array.from({length:4},(_,i)=>({x:i/4+z()*.1,y:mix(.12,.40,z()),v:.008+z()*.008,e:1+Math.round(z())}));
  },
  anima(g,S,t){
    const{W,H,u,chao,px,em}=S,q=n=>Math.round(n/u)*u;g.imageSmoothingEnabled=false;
    for(const n of S.nuvens)bate(g,px.nuvem,q((mod(n.x-t*n.v,1.3)-.15)*W),q(n.y*chao),0,n.e,n.e,.55);
    const corre=(c,v,y)=>{const o=q(mod(t*v*W,c.larg));for(let a=-o;a<W;a+=c.larg)g.drawImage(c.c,a,y,c.larg+.5,c.alt)};
    corre(S.longe,.016,chao-S.longe.alt+u);corre(S.perto,.045,chao-S.perto.alt+u);
    for(const o of S.ceu){const X=(mod(o.x-t*o.v,1.24)-.12)*W,Y=o.y*chao+Math.sin(t*1.8+o.f)*u*3,n=o.n==='moeda'?'moeda'+[0,1,2,1][Math.floor(t*7+o.f)%4]:o.n;bate(g,px[n],q(X),q(Y),0,o.n==='controle'?2:1.5)}
    const vel=.13;corre(S.piso,vel,chao);
    /* bichinhos vêm pelo chão; o robô pula na hora certa */
    const vao=W*(em?.95:.52), x0=W*(em?.24:.13), alcance=u*21;let perto=1e9;
    for(let i=-1;i<4;i++){const X=i*vao+W*.6-mod(t*vel*W*1.35,vao),b=px['bicho'+Math.floor(t*6)%2];if(Math.abs(X-x0)<Math.abs(perto))perto=X-x0;bate(g,b,q(X),chao-b.h+u*2,0,2)}
    const pulo=Math.abs(perto)<alcance?(1-(perto/alcance)**2)*u*34:0, r=px['robo'+(pulo?1:Math.floor(t*9)%2)];
    g.fillStyle='rgba(27,7,3,.4)';g.fillRect(q(x0-u*8),chao+u,u*16,u);bate(g,r,q(x0),q(chao-r.h+u*2-pulo),0,2);
    g.imageSmoothingEnabled=true;
  }
};

/* ==================== FILMES: sala de cinema, com projetor, rolos de filme e pipoca estourando ==================== */
const filmes={
  moldura:['#2a1d06','#37270a'],corte:['#fff3cf','#ffcf4d'],veu:'22,14,2',
  fundo(x,S){
    const{W,H,k,em}=S;degrade(x,W*.9,0,W*.1,H,['#7a5510','#46300a','#1a1104']);x.fillRect(0,0,W,H);
    faixas(x,S,[[-.44,.10,'rgba(255,214,110,.07)'],[-.29,.03,'rgba(255,214,110,.07)'],[.10,.18,'rgba(12,7,0,.26)']]);
    /* poltronas da sala, de costas */
    for(let l=0;l<3;l++){const r=k*mix(.055,.095,l/2),y=H*mix(.86,1.02,l/2),p=r*2.25,c=['#2b1d06','#231704','#180f02'][l];for(let i=-1;i*p<W+p;i++){const a=i*p+(l%2)*p/2;ret(x,a-r,y-r*1.25,r*2,r*3,r*.55);tinta(x,c,k*.004,'#0c0701')}}
    /* um fotograma por desenho, com os furos da película */
    const a=S.lf=k*(em?.24:.155), l=S.pf=a*1.12;
    const quadro=f=>carimbo(S,l+2,a*1.04,c=>{ret(c,-l/2-1,-a/2,l+2,a);tinta(c,'#100a02');c.fillStyle='#e9c878';for(const s of[-1,1])for(let i=0;i<4;i++){ret(c,-l/2+l*(i+.24)/4,s*a*.415-a*.045,l*.13,a*.09,a*.02);c.fill()}
      const w=l*.86,h=a*.60;ret(c,-w/2,-h/2,w,h,a*.05);c.save();c.clip();f(c,w,h);c.restore();ret(c,-w/2,-h/2,w,h,a*.05);tinta(c,null,a*.02,'#e9c878')});
    const chapa=(c,w,h,p,b)=>{degrade(c,0,-h/2,0,h/2,[p,b]);c.fillRect(-w/2,-h/2,w,h)};
    S.fotos=[
      quadro((c,w,h)=>{chapa(c,w,h,'#ff9d3c','#ffe08a');bola(c,w*.12,-h*.02,h*.22);tinta(c,'#fff6d8');forma(c,[-w*.5,h*.5,-w*.22,-h*.10,-w*.04,h*.18,w*.14,-h*.02,w*.5,h*.5]);tinta(c,'#5b2a0a')}),
      quadro((c,w,h)=>{chapa(c,w,h,'#0a1440','#3a2a80');bola(c,w*.24,-h*.2,h*.15);tinta(c,'#fff3cf');c.fillStyle='#fff3cf';for(const[p,q]of[[-.36,-.3],[-.12,-.36],[-.26,-.08],[.04,-.12],[.42,-.02]])c.fillRect(p*w,q*h,w*.022,w*.022);c.fillStyle='#070713';for(const[p,q]of[[-.5,.2],[-.32,.02],[-.16,.24],[.02,.1],[.18,.28],[.34,.06]])c.fillRect(p*w,q*h,w*.15,h)}),
      quadro((c,w,h)=>{chapa(c,w,h,'#d30f34','#7a0a22');const r=h*.30,p=[];for(let i=0;i<10;i++){const g=-V/4+i*V/10,q=i%2?r*.45:r;p.push(Math.cos(g)*q,Math.sin(g)*q)}forma(c,p);tinta(c,'#ffcf4d',h*.045)}),
      quadro((c,w,h)=>{chapa(c,w,h,'#43d9ff','#c9f4ff');c.fillStyle='#12834a';c.fillRect(-w/2,h*.2,w,h*.4);ret(c,-w*.24,-h*.02,w*.46,h*.24,h*.05);tinta(c,'#ff7a1a',h*.04);ret(c,-w*.13,-h*.2,w*.24,h*.2,h*.05);tinta(c,'#ffffff',h*.04);for(const s of[-.13,.11]){bola(c,w*s,h*.24,h*.095);tinta(c,'#20162c',h*.03)}}),
      quadro((c,w,h)=>{chapa(c,w,h,'#f3ead2','#d9c9a0');c.strokeStyle='#4a3b22';c.lineWidth=h*.025;for(const r of[.40,.29]){bola(c,0,0,h*r);c.stroke()}forma(c,[-w/2,0,w/2,0],1);c.stroke();forma(c,[0,-h/2,0,h/2],1);c.stroke();c.fillStyle='rgba(74,59,34,.35)';c.beginPath();c.moveTo(0,0);c.arc(0,0,h*.8,-V/4,V*.09);c.fill()})];
    /* pipoca: três formatos */
    const R=S.rp=k*.026;S.pipoca=[[[-.5,-.2,.62],[.45,-.35,.6],[.1,.45,.62],[-.1,-.55,.5]],[[-.45,.25,.6],[.4,.3,.62],[0,-.42,.68]],[[-.5,-.35,.5],[.15,-.55,.55],[.55,.05,.55],[-.05,.45,.62],[-.6,.2,.45]]].map(m=>carimbo(S,R*3.2,R*3.2,c=>{
      for(const[a,b,r]of m){bola(c,a*R,b*R,r*R);tinta(c,null,R*.36)}for(const[a,b,r]of m){bola(c,a*R,b*R,r*R);tinta(c,'#fff8e2')}for(const[a,b,r]of m){c.beginPath();c.arc(a*R,b*R,r*R*.62,.4,2.2);c.strokeStyle='#f2c65a';c.lineWidth=R*.2;c.stroke()}bola(c,0,0,R*.2);tinta(c,'#d98f22')}));
    /* balde listrado */
    const b=S.lb=k*(em?.24:.19);S.balde=carimbo(S,b*1.5,b*1.5,c=>{const p=[-b*.5,-b*.42,b*.5,-b*.42,b*.36,b*.62,-b*.36,b*.62];forma(c,p);c.save();c.clip();c.fillStyle='#fffaf0';c.fillRect(-b,-b,b*2,b*2);c.fillStyle='#d30f34';for(let i=0;i<4;i++){const f=(i*2)/7-.5,g=(i*2+1)/7-.5;forma(c,[f*b,-b*.42,g*b,-b*.42,g*b*.72,b*.62,f*b*.72,b*.62]);c.fill()}c.fillStyle='rgba(20,8,0,.18)';c.fillRect(b*.18,-b,b,b*2);c.restore();forma(c,p);tinta(c,null,b*.055);
      for(let i=0;i<9;i++){const g=Math.PI+i*Math.PI/8;bola(c,Math.cos(g)*b*.42,-b*.44+Math.sin(g)*b*.16,b*.125);tinta(c,'#fff8e2',b*.05)}ret(c,-b*.54,-b*.47,b*1.08,b*.12,b*.05);tinta(c,'#ffffff',b*.05)});
    S.baldes=em?[[.15,1]]:[[.055,1],[.945,-1]];
    /* claquete */
    const q=S.lc=k*(em?.0:.17);if(q){S.claquete=carimbo(S,q*1.4,q*1.2,c=>{ret(c,-q*.55,-q*.24,q*1.1,q*.74,q*.03);tinta(c,'#20201f',q*.04);c.strokeStyle='#f3ead2';c.lineWidth=q*.022;for(const y of[.02,.22]){forma(c,[-q*.47,q*y,q*.47,q*y],1);c.stroke()}forma(c,[0,q*.22,0,q*.44],1);c.stroke()});
      S.haste=carimbo(S,q*2.6,q*.6,c=>{const p=[0,-q*.16,q*1.1,-q*.16,q*1.1,0,0,0];forma(c,p);c.save();c.clip();c.fillStyle='#20201f';c.fillRect(-q,-q,q*3,q*2);c.fillStyle='#fffaf0';for(let i=0;i<5;i++){forma(c,[q*(i*.26+.04),-q*.16,q*(i*.26+.17),-q*.16,q*(i*.26+.09),0,q*(i*.26-.04),0]);c.fill()}c.restore();forma(c,p);tinta(c,null,q*.04)})}
    const d=dado(41);S.graos=Array.from({length:30},()=>[d(),d(),.6+d()*1.8,d()*6]);S.estouros=Array.from({length:em?9:18},(_,i)=>[i,d(),d(),d(),.62+d()*.35]);
  },
  anima(g,S,t){
    const{W,H,k,em}=S;
    /* feixe do projetor, com a poeira que aparece na luz */
    const ox=W*1.03,oy=-H*.05,b=Math.sin(t*.35)*.035;
    for(const[a,c,l]of[[.80,.085,.62],[.80,.12,.40],[.80,.07,.20]]){g.fillStyle=`rgba(255,226,140,${c*(.88+.12*Math.sin(t*17)*Math.sin(t*5.3))})`;const m=Math.PI*a+b,z=W*1.6;forma(g,[ox,oy,ox+Math.cos(m-l*.5)*z,oy+Math.sin(m-l*.5)*z,ox+Math.cos(m+l*.5)*z,oy+Math.sin(m+l*.5)*z]);g.fill()}
    g.fillStyle='rgba(255,240,196,.8)';for(const[a,c,r,f]of S.graos){const u=mod(a+t*.012+Math.sin(t*.3+f)*.02,1),v=(c-.5)*.5*u;g.globalAlpha=.25+.5*Math.abs(Math.sin(t*.8+f));bola(g,W*(1-u*1.05),H*(u*1.0+v),r);g.fill()}g.globalAlpha=1;
    /* dois rolos de filme ondulando em sentidos opostos */
    for(const[y0,A,f,v,s,n0]of em?[[.20,.018,.9,.035,1,0],[.90,.022,1.0,-.04,-1,2]]:[[.115,.030,.62,.035,1,0],[.865,.036,.55,-.04,-1,2]]){
      const p=S.pf,d=t*v*W,m=Math.ceil(W/p)+3,i0=Math.floor(-d/p)-1;
      for(let i=i0;i<i0+m;i++){const X=i*p+d+p/2,F=f*V/W,Y=y0*H+Math.sin(X*F+t*.5*s)*A*H+(X-W/2)*Math.tan(GIRO)*.35,in_=Math.atan(A*H*F*Math.cos(X*F+t*.5*s)+Math.tan(GIRO)*.35);bate(g,S.fotos[mod(i*2+n0,5)],X,Y,in_)}}
    if(S.lc){const u=mod(t,2.4),ab=u<1.7?.42:u<1.8?.42*(1-(u-1.7)/.1):u<2.0?0:.42*((u-2.0)/.4),X=W*.90,Y=H*.42,q=S.lc,r=-.12+Math.sin(t*.7)*.04;g.save();g.translate(X,Y);g.rotate(r);g.drawImage(S.claquete.c,-q*.7,-q*.6,q*1.4,q*1.2);g.save();g.translate(-q*.55,-q*.24);g.rotate(-ab);g.drawImage(S.haste.c,-q*1.3,-q*.3,q*2.6,q*.6);g.restore();g.restore()}
    /* pipoca salta dos baldes e cai */
    for(const[i,a,c,d,p]of S.estouros){const[bx,lado]=S.baldes[i%S.baldes.length],u=mod(t*p*.62+a,1),n=Math.floor(t*p*.62+a),x0=W*bx,alc=(.06+mod(c+n*.37,1)*(em?.55:.34))*W*lado,alt=H*mix(.22,.58,mod(d+n*.61,1)),y=H*.86-4*u*(1-u)*alt+u*u*H*.22;bate(g,S.pipoca[i%3],x0+alc*u,y,t*(2+c*4)*lado+i,mix(.8,1.25,d))}
    for(const[bx,l]of S.baldes){const m=1+.03*Math.sin(t*9);bate(g,S.balde,W*bx,H-S.lb*.50,l*-.07,m,2-m)}
  }
};

/* ==================== MITOLOGIA: templo acima das nuvens, constelações, relíquias flutuando e raios ==================== */
const mito={
  moldura:['#0d1d63','#122772'],corte:['#ffffff','#2f5fd0'],veu:'4,9,46',
  fundo(x,S){
    const{W,H,k,em}=S,d=dado(23);degrade(x,0,0,0,H,['#040722','#0c1a5e','#1c3da6','#4a7ce6','#a9c8ff']);x.fillRect(0,0,W,H);
    faixas(x,S,[[-.46,.10,'rgba(130,170,255,.08)'],[-.30,.03,'rgba(130,170,255,.08)']]);
    S.astros=Array.from({length:70},()=>[d()*W,d()*H*.6,.6+d()*1.5,d()*6]);
    /* constelações inventadas: harpa, arco e barco */
    const C=[[[0,0],[.25,-.5],[.7,-.62],[1,-.2],[.72,.25],[.3,.32],[0,0],[.72,.25]],[[0,.1],[.35,-.35],[.8,-.4],[1.15,-.05],[.55,.05],[0,.1]],[[0,0],[.3,.35],[.9,.35],[1.2,0],[.6,.02],[.6,-.55],[1,-.12]]];
    S.const=(em?[[.08,.27,.24],[.62,.24,.22],[.30,.40,.22]]:[[.06,.34,.19],[.76,.26,.18],[.40,.16,.15]]).map(([a,b,e],i)=>C[i].map(([p,q])=>[a*W+p*e*k,b*H+q*e*k]));
    /* montanha com o templo ao longe */
    const mx=W*(em?.5:.5),my=H*(em?.80:.78),mh=H*(em?.24:.33);forma(x,[mx-W*.42,H,mx-W*.27,my-mh*.18,mx-W*.19,my-mh*.10,mx-W*.10,my-mh*.62,mx+W*.10,my-mh*.62,mx+W*.17,my-mh*.24,mx+W*.27,my-mh*.32,mx+W*.44,H]);tinta(x,'#2a4fb8');
    forma(x,[mx+W*.02,my-mh*.62,mx+W*.10,my-mh*.62,mx+W*.17,my-mh*.24,mx+W*.27,my-mh*.32,mx+W*.44,H,mx+W*.10,H]);tinta(x,'#20409c');
    const tw=k*(em?.40:.32),ty=my-mh*.62,e=k*.005;
    const coluna=(c,a,b,l,h,n,es)=>{ret(c,a-l*.72,b-h,l*1.44,h*.055);tinta(c,'#ffffff',es);ret(c,a-l*.60,b-h*.945,l*1.2,h*.04);tinta(c,'#dfe8ff',es);forma(c,[a-l*.46,b-h*.905,a+l*.46,b-h*.905,a+l*.54,b-h*.09,a-l*.54,b-h*.09]);tinta(c,'#f4f7ff',es);c.strokeStyle='#b9c8f0';c.lineWidth=Math.max(.8,es*.7);for(let i=1;i<n;i++){const u=i/n*2-1;forma(c,[a+u*l*.44,b-h*.88,a+u*l*.52,b-h*.11],1);c.stroke()}forma(c,[a+l*.18,b-h*.905,a+l*.46,b-h*.905,a+l*.54,b-h*.09,a+l*.22,b-h*.09]);c.fillStyle='rgba(60,95,190,.22)';c.fill();ret(c,a-l*.66,b-h*.09,l*1.32,h*.045);tinta(c,'#dfe8ff',es);ret(c,a-l*.78,b-h*.045,l*1.56,h*.045);tinta(c,'#ffffff',es)};
    for(let i=0;i<3;i++){ret(x,mx-tw*(.60-i*.03),ty-tw*.045*(i+1),tw*(1.20-i*.06),tw*.045);tinta(x,i%2?'#ffffff':'#dfe8ff',e)}
    const b0=ty-tw*.135,ch=tw*.44;ret(x,mx-tw*.40,b0-ch,tw*.80,ch);tinta(x,'#223f96');for(let i=0;i<6;i++)coluna(x,mx+(i-2.5)*tw*.18,b0,tw*.075,ch,3,e*.8);
    ret(x,mx-tw*.53,b0-ch-tw*.075,tw*1.06,tw*.075);tinta(x,'#ffffff',e);forma(x,[mx-tw*.57,b0-ch-tw*.075,mx,b0-ch-tw*.29,mx+tw*.57,b0-ch-tw*.075]);tinta(x,'#ffffff',e);forma(x,[mx-tw*.38,b0-ch-tw*.10,mx,b0-ch-tw*.245,mx+tw*.38,b0-ch-tw*.10]);tinta(x,'#c9d7fb',e*.7);bola(x,mx,b0-ch-tw*.145,tw*.035);tinta(x,'#ffcf4d',e*.8);
    /* colunas grandes nas bordas */
    const l=k*(em?.13:.115);for(const a of em?[-.01,1.01]:[.035,.965])coluna(x,W*a,H*1.04,l,H*(em?.80:.93),6,k*.007);
    /* relíquias */
    const R=S.rel=k*(em?.17:.135),r=R/100,es=6;const obj=f=>carimbo(S,R*1.5,R*1.5,c=>{c.scale(r,r);f(c)});
    const cam=(c,p,cor,esp=es)=>{const q=new Path2D(p);if(cor){c.fillStyle=cor;c.fill(q)}if(esp){c.strokeStyle=INK;c.lineWidth=esp;c.stroke(q)}};
    S.reliquias=[
      obj(c=>{ /* ânfora */
        for(const s of[-1,1])for(const[co,l]of[[INK,15],['#c9602b',5]]){c.strokeStyle=co;c.lineWidth=l;c.beginPath();c.moveTo(s*9,-36);c.bezierCurveTo(s*40,-44,s*42,-14,s*25,-8);c.stroke()}
        const p='M-12-50L12-50L9-33C36-22 34 16 9 42L15 52L-15 52L-9 42C-34 16-36-22-9-33Z';cam(c,p,'#e07a3c');c.save();c.clip(new Path2D(p));c.fillStyle='#20162c';c.fillRect(-50,-16,100,5);c.fillRect(-50,12,100,5);c.fillRect(-50,32,100,30);c.beginPath();for(let i=0;i<9;i++){const a=-36+i*9;i?c.lineTo(a,i%2?9:-7):c.moveTo(a,-7)}c.strokeStyle='#20162c';c.lineWidth=4;c.stroke();c.fillStyle='rgba(255,255,255,.28)';c.fillRect(-22,-60,7,120);c.restore();cam(c,p,null)}),
      obj(c=>{ /* elmo com penacho */
        cam(c,'M-40 34C-58-22-34-62 8-62C44-62 60-34 58 4L44 6C44-22 34-42 6-42C-18-42-32-16-24 30Z','#d30f34');c.strokeStyle=INK;c.lineWidth=3.5;for(let i=0;i<7;i++){const g=2.75+i*.52;c.beginPath();c.moveTo(4+Math.cos(g)*43,2+Math.sin(g)*43);c.lineTo(4+Math.cos(g)*58,2+Math.sin(g)*60);c.stroke()}
        cam(c,'M-24 22C-30-20-14-42 8-42C32-42 44-20 42 8L40 40C39 50 28 52 20 48L18 20L8 20L8 34C-2 46-14 44-22 38Z','#ffcf4d');cam(c,'M14-6C24-12 34-10 40-4L40 8C32 8 24 10 18 16L10 16C10 8 11 0 14-6Z','#20162c',4);c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=5;c.beginPath();c.moveTo(-14,4);c.quadraticCurveTo(-14,-24,2,-30);c.stroke()}),
      obj(c=>{ /* lira */
        for(const[co,l]of[[INK,18],['#ffcf4d',8]]){c.strokeStyle=co;c.lineWidth=l;c.beginPath();c.moveTo(-14,34);c.bezierCurveTo(-58,16,-24,-22,-40,-48);c.moveTo(14,34);c.bezierCurveTo(58,16,24,-22,40,-48);c.moveTo(-42,-30);c.lineTo(42,-30);c.stroke()}
        c.strokeStyle='#ffffff';c.lineWidth=3;for(const a of[-15,-5,5,15]){c.beginPath();c.moveTo(a*1.1,-28);c.lineTo(a*.7,34);c.stroke()}cam(c,'M-24 28L24 28L20 50L-20 50Z','#e39a1f');for(const s of[-1,1]){c.beginPath();c.arc(s*41,-50,8,0,V);c.fillStyle='#ffcf4d';c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke()}}),
      obj(c=>{ /* tridente */
        c.rotate(.5);cam(c,'M-4 62L-4-8L4-8L4 62Z','#8a5a2b');cam(c,'M-34-52L-27-66L-20-52L-20-30C-20-18-12-14-5-14L-5-54L0-70L5-54L5-14C12-14 20-18 20-30L20-52L27-66L34-52L34-28C34-8 18-2 6-2L-6-2C-18-2-34-8-34-28Z','#ffcf4d');cam(c,'M-9-4L9-4L7 8L-7 8Z','#e39a1f',4.5)}),
      obj(c=>{ /* coroa de louros */
        for(const s of[-1,1])for(let i=0;i<8;i++){const g=s*(.30+i*.36)+Math.PI/2,a=Math.cos(g)*42,b=Math.sin(g)*42;for(const m of[-1,1]){c.save();c.translate(a,b);c.rotate(g+s*Math.PI/2+m*.62);oval(c,13,0,14,6.5);tinta(c,m>0?'#2fb56b':'#ffcf4d',4);c.restore()}}bola(c,0,43,6);tinta(c,'#d30f34',4)})];
    S.voo=Array.from({length:em?5:7},(_,i)=>({n:i%5,x:i/(em?5:7)+d()*.05,y:[.80,.17,.70,.86,.24,.76,.12][i],v:.018+d()*.012,f:d()*6,e:.8+d()*.35}));
    /* três camadas de nuvem: uma tira por camada */
    S.nuvens=[[.90,.085,'#7ea6f5','#6a93ea',.010],[.955,.095,'#bcd2ff','#a3c0fb',-.016],[1.02,.105,'#ffffff','#dbe7ff',.024]].map(([y,r,c,c2,v],l)=>{const L=W*1.3,A=k*.30,z=dado(60+l*7),q=document.createElement('canvas');q.width=Math.ceil(L*S.E);q.height=Math.ceil(A*S.E);const n=q.getContext('2d');n.scale(S.E,S.E);const m=Math.round(L/(k*.115)),P=Array.from({length:m},(_,i)=>[i*L/m,A*.52+z()*A*.12,k*r*(.75+z()*.55)]);
      for(const[co,dy]of[[c,0],[c2,k*.028]]){n.fillStyle=co;for(const[a,b,R]of P)for(const o of[-L,0,L]){bola(n,a+o,b+dy,R);n.fill()}n.fillRect(0,A*.55+dy,L,A)}
      return{c:q,L,A,y:H*y,v}});
  },
  anima(g,S,t,corre){
    const{W,H,k}=S;
    for(const[a,b,r,f]of S.astros){g.globalAlpha=.35+.6*Math.abs(Math.sin(t*.9+f));g.fillStyle='#ffffff';g.fillRect(a,b,r,r)}g.globalAlpha=1;
    S.const.forEach((p,i)=>{const u=lim(mod(t*.10+i*.33,1)*2.2,0,1),n=u*(p.length-1);g.strokeStyle='rgba(190,214,255,.55)';g.lineWidth=k*.0035;g.beginPath();p.forEach(([a,b],j)=>{if(!j)return g.moveTo(a,b);if(j-1<n){const f=Math.min(1,n-j+1),[c,d]=p[j-1];g.lineTo(mix(c,a,f),mix(d,b,f))}});g.stroke();g.fillStyle='#fff6d0';for(const[a,b]of p){const q=k*(.008+.003*Math.sin(t*3+a));forma(g,[a,b-q*1.7,a+q*.5,b-q*.5,a+q*1.7,b,a+q*.5,b+q*.5,a,b+q*1.7,a-q*.5,b+q*.5,a-q*1.7,b,a-q*.5,b-q*.5]);g.fill()}});
    /* raio: um clarão só, sem piscar */
    const P=3.4,u=mod(t,P),n=Math.floor(t/P);if(u<.5){const z=dado(n*7919+17);z();const a=W*(z()<.5?.10+z()*.24:.66+z()*.24),alt=H*.80,f=1-u/.5,m=9,L=[];let x=a;for(let i=0;i<=m;i++){L.push([x,alt*i/m]);x+=(z()-.5)*k*.13}
      g.fillStyle=`rgba(205,222,255,${.17*f})`;g.fillRect(0,0,W,H);const larg=k*.030*Math.min(1,f*1.6);
      for(const[c,e]of[[INK,1.7],['#ffcf4d',1],['#ffffff',.42]]){g.fillStyle=c;g.beginPath();L.forEach(([a,b],i)=>{const w=larg*e*(1-i/m*.9)+(e>1?k*.004:0);i?g.lineTo(a+w/2+(i%2?larg*.35:0),b):g.moveTo(a+w/2,b)});for(let i=m;i>=0;i--){const[a,b]=L[i],w=larg*e*(1-i/m*.9)+(e>1?k*.004:0);g.lineTo(a-w/2+(i%2?larg*.35:0),b)}g.closePath();g.fill()}}
    for(const o of S.voo){const X=(mod(o.x+t*o.v,1.3)-.15)*W;bate(g,S.reliquias[o.n],X,o.y*H+Math.sin(t*1.1+o.f)*k*.018,Math.sin(t*.7+o.f)*.16,o.e)}
    for(const n of S.nuvens){const o=mod(t*n.v*W,n.L);for(let a=o-n.L;a<W;a+=n.L)g.drawImage(n.c,a,n.y-n.A*.5,n.L+.5,n.A);g.fillStyle='#fff'}
  }
};

/* ==================== MATEMÁTICA: papel quadriculado, o círculo que desenha a onda, sólidos girando e símbolos ==================== */
const G1=(1+Math.sqrt(5))/2, liga=(p,d)=>{const l=[];for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){const s=p[i].reduce((a,c,q)=>a+(c-p[j][q])**2,0);if(Math.abs(s-d)<.02)l.push([i,j])}return l};
const SOLIDO=[
  (p=>({p,l:liga(p,4),r:1.732}))([-1,1].flatMap(a=>[-1,1].flatMap(b=>[-1,1].map(c=>[a,b,c])))),
  (p=>({p,l:liga(p,2),r:1}))([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]),
  (p=>({p,l:liga(p,4),r:1.902}))([-1,1].flatMap(a=>[-1,1].flatMap(b=>[[0,a,b*G1],[a,b*G1,0],[b*G1,0,a]]))),
  (p=>({p,l:liga(p,8),r:1.732}))([[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]])];
const mat={
  moldura:['#230b4a','#2c1059'],corte:['#ffcf4d','#7a3fe0'],veu:'18,5,44',
  fundo(x,S){
    const{W,H,k,em}=S;degrade(x,0,0,W*.3,H,['#12042a','#36127a','#6a34c9']);x.fillRect(0,0,W,H);
    faixas(x,S,[[-.46,.11,'rgba(200,160,255,.08)'],[-.29,.035,'rgba(200,160,255,.08)'],[.12,.19,'rgba(12,2,30,.22)']]);
    /* símbolos em traço de giz, feitos à mão para não depender da fonte do aparelho */
    const R=S.rs=k*(em?.13:.105),r=R/100,obj=(cor,f)=>carimbo(S,R*1.5,R*1.5,c=>{c.scale(r,r);const p=new Path2D(f);c.strokeStyle=INK;c.lineWidth=27;c.stroke(p);c.strokeStyle=cor;c.lineWidth=14;c.stroke(p)});
    S.sinais=[obj('#ffcf4d','M-42-26C-34-38-20-34 0-34L44-34M-18-34C-18 0-22 20-34 38M16-34C14 0 14 38 38 32'),
      obj('#ffffff','M-46 4L-32-4L-16 38L6-42L48-42'),
      obj('#7fe3ff','M34-32L34-42L-32-42L6 0L-32 42L34 42L34 32'),
      obj('#ff8fb8','M0 0C14-26 48-26 48 0C48 26 14 26 0 0C-14-26-48-26-48 0C-48 26-14 26 0 0'),
      obj('#ffcf4d','M24-40C16-56 2-48 0-30L-2 30C-4 48-18 56-26 40'),
      obj('#ffffff','M-36 0L36 0M0-34L0-33.900M0 34L0 34.100'),
      obj('#7fe3ff','M-28-28L28 28M28-28L-28 28'),
      obj('#ff8fb8','M0-38L0 38M-38 0L38 0'),
      obj('#ffffff','M-34-13L34-13M-34 15L34 15'),
      obj('#ffcf4d','M30-38L-30 38M-26-28L-25.900-28M26 28L26.100 28')];
    const d=dado(53);S.chuva=Array.from({length:em?10:15},(_,i)=>({n:i%10,x:(i+.5)/(em?10:15)*.98+.01+(d()-.5)*.05,y:d(),v:.022+d()*.022,g:(d()-.5)*.8,e:.62+d()*.5}));
    S.solidos=(em?[[0,.86,.27,.13],[2,.13,.40,.12],[1,.88,.70,.10]]:[[0,.915,.30,.105],[2,.075,.37,.115],[1,.93,.64,.080],[3,.30,.135,.060]]);
  },
  anima(g,S,t){
    const{W,H,k,em}=S,q=k*(em?.085:.062);
    /* o papel anda devagar */
    const dx=mod(t*k*.012,q*5),dy=mod(t*k*.007,q*5);for(const[p,c,e]of[[q,'rgba(210,180,255,.13)',1],[q*5,'rgba(210,180,255,.28)',1.6]]){g.strokeStyle=c;g.lineWidth=e;g.beginPath();for(let a=dx-q*5;a<W;a+=p){g.moveTo(a,0);g.lineTo(a,H)}for(let b=dy-q*5;b<H;b+=p){g.moveTo(0,b);g.lineTo(W,b)}g.stroke()}
    for(const s of S.chuva)bate(g,S.sinais[s.n],s.x*W+Math.sin(t*.5+s.y*9)*k*.02,(1.12-mod(s.y+t*s.v,1.24))*H,s.g+Math.sin(t*.6+s.x*9)*.18,s.e);
    /* sólidos em arame, com a face da frente mais forte */
    for(const[n,a,b,r]of S.solidos){const{p,l,r:m}=SOLIDO[n],A=t*.6+n,B=t*.43+n*2,ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B),P=p.map(([X,Y,Z])=>{const u=X*ca+Z*sa,w=-X*sa+Z*ca,y=Y*cb-w*sb,z=Y*sb+w*cb,f=3.4/(3.4-z/m)*r*k/m;return[a*W+u*f,b*H+y*f,z/m]});
      const L=l.map(([i,j])=>[P[i],P[j],P[i][2]+P[j][2]]).sort((a,b)=>a[2]-b[2]);g.lineCap='round';for(const[c,e]of[[INK,k*.017],['',k*.0085]])for(const[u,w,z]of L){g.strokeStyle=c||(z>0?'#ffffff':'#a98be8');g.lineWidth=e;forma(g,[u[0],u[1],w[0],w[1]],1);g.stroke()}
      for(const[X,Y,z]of P){bola(g,X,Y,k*(z>0?.0095:.007));tinta(g,z>0?'#ffcf4d':'#c79a2f',k*.0035)}}
    /* círculo trigonométrico: a bolinha gira e puxa a onda */
    const R=H*(em?.055:.085),cx=W*(em?.17:.115),cy=H*(em?.885:.865),w=t*1.9,x0=cx+R*1.75,bx=cx+Math.cos(w)*R,by=cy-Math.sin(w)*R;g.lineCap=g.lineJoin='round';
    const eixo=(a,b,c,d)=>{g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=k*.004;forma(g,[a,b,c,d],1);g.stroke()};eixo(cx-R*1.3,cy,W,cy);eixo(cx,cy-R*1.3,cx,cy+R*1.3);
    const onda=(f,cor,esp,A)=>{for(const[c,e]of[[INK,esp*2],[cor,esp]]){g.strokeStyle=c;g.lineWidth=e;g.beginPath();for(let a=0;x0+a<W+10;a+=5){const y=cy-Math.sin(w-a/R*1.05+f)*A;a?g.lineTo(x0+a,y):g.moveTo(x0+a,y)}g.stroke()}};
    onda(V/4,'#b48cff',k*.0075,R*.62);onda(0,'#ffcf4d',k*.0125,R);
    bola(g,cx,cy,R);tinta(g,'rgba(255,255,255,.08)',k*.018);bola(g,cx,cy,R);tinta(g,null,k*.009,'#ffffff');
    g.setLineDash([k*.012,k*.012]);g.strokeStyle='#ffffff';g.lineWidth=k*.004;forma(g,[bx,by,x0,by],1);g.stroke();g.setLineDash([]);
    for(const[c,e]of[[INK,k*.018],['#ff8fb8',k*.009]]){g.strokeStyle=c;g.lineWidth=e;forma(g,[cx,cy,bx,by],1);g.stroke()}bola(g,bx,by,k*.016);tinta(g,'#ffcf4d',k*.006);bola(g,x0,by,k*.013);tinta(g,'#ffcf4d',k*.006);
  }
};

/* ==================== MUNDO: o planeta girando no horizonte, com aviões, balões e uma rosa dos ventos ==================== */
/* contorno dos continentes em pares longitude,latitude (Natural Earth, domínio público) */
const TERRA=[[-180,-85,-170,-84,-158,-85,-149,-86,-143,-85,-154,-84,-153,-82,-147,-80,-155,-79,-157,-77,-151,-77,-144,-76,-135,-74,-120,-74,-114,-74,-108,-75,-101,-75,-104,-73,-96,-74,-88,-73,-76,-74,-67,-72,-68,-67,-63,-65,-62,-66,-66,-68,-62,-71,-62,-74,-71,-77,-77,-77,-75,-80,-60,-82,-58,-83,-50,-82,-43,-82,-29,-80,-30,-79,-36,-79,-36,-78,-29,-77,-22,-76,-10,-71,0,-72,10,-70,19,-70,23,-71,29,-70,34,-69,40,-69,56,-66,62,-68,69,-68,68,-72,71,-72,74,-70,78,-69,83,-67,88,-66,91,-67,100,-67,103,-66,106,-67,114,-66,121,-67,135,-66,137,-67,145,-67,147,-68,154,-69,163,-71,171,-72,169,-74,164,-75,163,-77,167,-79,162,-79,160,-81,164,-82,173,-84,178,-84],[50,-15,47,-25,44,-25,43,-22,44,-20,44,-16,48,-15,49,-12],[144,-15,145,-15,146,-19,149,-20,150,-22,153,-25,154,-28,153,-32,150,-37,146,-39,141,-38,140,-36,136,-35,134,-33,131,-31,126,-32,124,-34,120,-34,118,-35,115,-34,116,-32,113,-24,114,-22,121,-20,123,-16,127,-14,128,-15,132,-11,137,-12,135,-15,139,-17,141,-17,143,-11],[134,-3,138,-2,145,-4,149,-9,148,-10,145,-8,143,-9,139,-7,138,-5,134,-4,131,-1,134,-1],[106,-6,103,-4,99,2,95,5,97,5,101,2,104,0,106,-3],[118,1,116,-4,110,-3,109,0,110,2,111,2,117,7,119,5,117,3],[-180,69,-170,66,-174,64,-180,65,180,65,179,63,170,60,164,60,162,55,157,51,155,55,164,61,157,61,154,60,142,59,135,55,141,53,140,48,135,43,132,43,128,40,129,37,129,35,126,34,126,38,124,40,121,39,122,41,118,39,121,37,119,35,122,32,122,30,119,25,116,23,111,21,109,22,106,19,109,15,109,12,105,9,105,10,100,13,99,10,100,7,103,5,104,1,101,3,100,7,98,8,99,11,97,17,94,16,94,18,91,23,87,21,80,16,80,10,78,8,77,9,74,16,73,21,70,21,66,25,61,25,55,26,52,28,50,30,48,30,49,28,52,24,56,25,60,22,58,19,55,17,49,14,43,13,43,17,39,21,39,23,35,28,33,29,37,22,37,19,39,16,43,12,44,10,51,12,49,7,47,3,40,-3,39,-6,40,-11,41,-15,39,-17,35,-20,35,-24,33,-25,32,-28,28,-33,26,-34,20,-35,15,-27,14,-22,12,-17,14,-12,12,-5,9,-1,10,3,9,5,6,4,4,6,-2,5,-4,5,-8,4,-13,8,-17,12,-18,15,-16,16,-17,21,-14,26,-10,30,-9,33,-6,36,-2,35,1,37,10,37,11,33,15,32,19,30,21,33,29,31,34,31,36,36,28,37,26,39,29,41,35,42,38,41,41,43,37,45,39,47,34,46,31,47,28,43,29,41,23,40,24,38,22,37,20,42,13,46,13,44,18,40,16,38,15,40,9,44,3,43,-2,37,-5,36,-9,37,-9,43,-8,44,-2,43,-1,46,-5,49,-2,49,9,54,9,57,11,54,14,54,21,55,23,59,21,63,25,65,22,66,18,63,19,60,16,56,13,55,10,59,6,59,5,62,11,64,15,68,19,70,28,71,30,70,40,68,38,66,34,67,35,64,54,69,61,70,69,68,67,71,70,73,74,68,73,71,80,72,81,74,87,74,87,75,101,76,102,77,111,77,114,75,109,74,123,73,129,73,132,72,140,71,140,73,150,72,153,71,159,71,161,69,170,70,179,69],[-89,69,-87,67,-86,70,-81,69,-81,67,-86,67,-94,61,-92,57,-82,55,-81,52,-79,53,-80,55,-77,57,-79,59,-78,62,-74,62,-70,61,-68,58,-65,60,-62,56,-57,55,-56,52,-60,50,-66,50,-64,46,-60,46,-65,44,-67,45,-70,44,-70,42,-73,41,-76,38,-76,36,-79,34,-81,31,-80,27,-81,25,-84,30,-90,30,-89,29,-95,29,-97,27,-98,22,-96,19,-94,18,-91,19,-90,21,-87,22,-89,16,-84,16,-83,15,-84,11,-81,9,-80,10,-77,9,-75,11,-72,12,-71,11,-62,11,-62,10,-57,6,-53,5,-51,4,-49,0,-43,-2,-40,-3,-35,-5,-35,-9,-39,-14,-40,-20,-42,-23,-46,-24,-48,-26,-49,-29,-55,-35,-58,-34,-57,-37,-59,-39,-62,-39,-62,-41,-65,-41,-63,-43,-68,-46,-66,-47,-69,-51,-68,-52,-71,-54,-75,-52,-76,-47,-74,-44,-73,-37,-71,-32,-70,-21,-70,-18,-76,-15,-81,-5,-80,1,-77,4,-77,7,-79,9,-80,8,-83,8,-86,10,-88,13,-91,14,-95,16,-97,16,-103,18,-106,20,-106,23,-112,29,-113,31,-115,30,-109,23,-112,25,-114,27,-117,33,-120,34,-124,39,-125,43,-125,48,-123,49,-127,51,-134,58,-147,61,-153,59,-158,56,-165,55,-158,58,-166,61,-161,65,-165,64,-168,66,-164,67,-165,68,-162,70,-157,71,-144,70,-137,69,-128,70,-114,68,-106,69,-104,68,-95,68,-96,70,-95,72],[-82,74,-81,72,-78,73,-69,71,-69,69,-62,67,-64,65,-67,66,-65,63,-69,62,-78,65,-74,65,-73,68,-79,70,-89,70,-88,74],[-62,82,-75,79,-81,76,-89,76,-85,79,-92,82,-85,83,-73,83],[-21,83,-32,82,-23,81,-16,82,-12,81,-20,79,-19,74,-24,73,-22,70,-32,68,-40,65,-43,63,-43,60,-48,61,-54,67,-55,73,-59,76,-69,76,-73,78,-66,79,-68,80,-57,82,-35,84]];
const mundo={
  moldura:['#05343c','#084149'],corte:['#ffffff','#12979e'],veu:'2,26,32',
  fundo(x,S){
    const{W,H,k,em}=S;degrade(x,0,0,W*.2,H,['#021a21','#06444f','#0f7f88','#2bb0b0']);x.fillRect(0,0,W,H);
    faixas(x,S,[[-.47,.11,'rgba(160,255,250,.07)'],[-.30,.035,'rgba(160,255,250,.07)']]);
    /* curvas de nível, como em mapa */
    const d=dado(19);x.strokeStyle='rgba(190,255,250,.13)';x.lineWidth=k*.003;for(const[a,b,n,r]of[[.10,.62,6,.055],[.93,.20,7,.05],[.70,.06,4,.05]]){const f=[d()*6,d()*6,d()*6];for(let i=1;i<=n;i++){x.beginPath();for(let j=0;j<=60;j++){const g=j/60*V,q=k*r*i*(1+.16*Math.sin(g*2+f[0])+.09*Math.sin(g*3+f[1]+i*.2)+.05*Math.sin(g*5+f[2]));const X=a*W+Math.cos(g)*q*1.25,Y=b*H+Math.sin(g)*q;j?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}}
    S.g=em?{x:W*.5,y:H*.98,r:W*.80}:{x:W*.5,y:H*1.13,r:H*.74};
    const{x:a,y:b,r}=S.g;for(const[m,c]of[[1.10,'rgba(200,255,252,.10)'],[1.055,'rgba(200,255,252,.16)']]){bola(x,a,b,r*m);x.fillStyle=c;x.fill()}
    bola(x,a,b,r);x.fillStyle=INK;x.lineWidth=k*.024;x.strokeStyle=INK;x.stroke();degrade(x,a-r*.6,b-r,a+r*.5,b+r*.3,['#19b5bd','#0c8590','#07606c']);x.fill();
    /* avião visto de cima, apontando para a direita */
    const A=S.av=k*(em?.13:.105),e=A/100;S.aviao=['#ffffff','#ffcf4d','#ff6b7f'].map(cor=>carimbo(S,A*1.3,A*1.3,c=>{c.scale(e,e);const p=new Path2D('M52 0C50-7 40-8 30-8L12-8L-14-50L-26-50L-12-8L-32-7L-44-22L-53-22L-46 0L-53 22L-44 22L-32 7L-12 8L-26 50L-14 50L12 8L30 8C40 8 50 7 52 0Z');c.strokeStyle='#ffffff';c.lineWidth=15;c.stroke(p);c.fillStyle='#ffffff';c.fill(p);c.fillStyle=cor;c.fill(p);c.strokeStyle=INK;c.lineWidth=6;c.stroke(p);c.fillStyle='#0b45e0';c.beginPath();c.ellipse(36,0,5,4.5,0,0,V);c.fill();c.fillStyle='rgba(7,7,19,.14)';c.fill(new Path2D('M52 0L-46 0L-53 22L-44 22L-32 7L-12 8L-26 50L-14 50L12 8L30 8C40 8 50 7 52 0Z'))}));
    S.rotas=[[.93,.20,.052,0,1],[1.17,-.06,.040,1,-1],[1.36,.10,.034,2,1],[1.55,.0,.030,0,-1]].slice(0,em?3:4).map(([q,f,v,c,s],i)=>({q,f:f+i*.27,v,c,s}));
    /* balão de ar quente */
    const B=S.ba=k*(em?.19:.155);S.balao=[['#d30f34','#ffffff'],['#ffcf4d','#ff7a1a']].map(([c1,c2])=>carimbo(S,B*1.1,B*1.5,c=>{const p=()=>{c.beginPath();c.moveTo(-B*.13,B*.26);c.bezierCurveTo(-B*.20,B*.12,-B*.42,B*.02,-B*.42,-B*.26);c.bezierCurveTo(-B*.42,-B*.74,B*.42,-B*.74,B*.42,-B*.26);c.bezierCurveTo(B*.42,B*.02,B*.20,B*.12,B*.13,B*.26);c.closePath()};
      c.strokeStyle=INK;c.lineWidth=B*.02;for(const s of[-1,1]){forma(c,[s*B*.12,B*.26,s*B*.08,B*.44],1);c.stroke()}ret(c,-B*.10,B*.43,B*.20,B*.16,B*.03);tinta(c,'#a8682f',B*.035);
      p();c.save();c.clip();c.fillStyle=c1;c.fillRect(-B,-B,B*2,B*2);c.fillStyle=c2;for(const[a,l]of[[-.30,.13],[-.065,.13],[.17,.13]]){c.beginPath();c.moveTo(0,-B*.66);c.quadraticCurveTo(a*B*1.5,-B*.4,a*B*1.1,B*.3);c.lineTo((a+l)*B*1.1,B*.3);c.quadraticCurveTo((a+l)*B*1.5,-B*.4,0,-B*.66);c.fill()}c.fillStyle='rgba(255,255,255,.35)';oval(c,-B*.22,-B*.38,B*.06,B*.13,.3);c.fill();c.restore();p();tinta(c,null,B*.045)}));
    /* rosa dos ventos */
    const Q=S.ro=k*(em?.17:.15);S.rosa=carimbo(S,Q*2.1,Q*2.1,c=>{bola(c,0,0,Q*.94);tinta(c,'#e9fffd',Q*.07);bola(c,0,0,Q*.78);tinta(c,null,Q*.025);for(let i=0;i<24;i++){const g=i*V/24;forma(c,[Math.cos(g)*Q*.78,Math.sin(g)*Q*.78,Math.cos(g)*Q*(i%6?.85:.92),Math.sin(g)*Q*(i%6?.85:.92)],1);c.stroke()}});
    S.agulha=carimbo(S,Q*2.1,Q*2.1,c=>{for(const[n,m,o]of[[4,.40,V/8],[4,.72,0]])for(let i=0;i<n;i++){const g=i*V/4+o-V/4,p=[Math.cos(g)*Q*m,Math.sin(g)*Q*m];for(const s of[-1,1]){forma(c,[0,0,Math.cos(g+s*V/8)*Q*.17,Math.sin(g+s*V/8)*Q*.17,...p]);tinta(c,s<0?(i===0&&!o?'#ff3b5c':'#0c8590'):(i===0&&!o?'#d30f34':'#ffffff'),Q*.03)}}bola(c,0,0,Q*.07);tinta(c,'#ffcf4d',Q*.03)});
    S.baloes=em?[[.86,.30,.9,1,0],[.12,.36,.8,0,2]]:[[.055,.34,1,0,0],[.945,.45,.95,1,2],[.665,.16,.62,0,4]];S.rx=em?W*.20:W*.915;S.ry=em?H*.235:H*.215;
    /* em 3D; trechos longos ganham pontos no meio, para acompanharem a curva da esfera */
    S.v3=TERRA.map(r=>{const p=[],m=r.length;for(let i=0;i<m;i+=2){const c=r[(i+2)%m]-r[i],d=r[(i+3)%m]-r[i+1],q=Math.max(1,Math.ceil(Math.abs(c)/6));for(let j=0;j<q;j++){const a=(r[i]+c*j/q)*Math.PI/180,b=(r[i+1]+d*j/q)*Math.PI/180;p.push([Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)])}}return p});
  },
  /* desenha uma linha fechada sobre a esfera, cortando o que está do lado de trás */
  terra(g,p,X,Y,R,f){
    const n=p.length,q=p.map(f),l=[];let algum=false;for(const v of q)if(v[2]>0){algum=true;break}if(!algum)return;
    let ini=q.findIndex((v,i)=>v[2]>0&&q[(i+n-1)%n][2]<=0);if(ini<0)ini=0;
    const corta=(a,b)=>{const u=a[2]/(a[2]-b[2]),x=mix(a[0],b[0],u),y=mix(a[1],b[1],u),m=Math.hypot(x,y)||1;return[x/m,y/m]};
    let saida=null;g.beginPath();
    const arco=(a,b)=>{let g0=Math.atan2(a[1],a[0]),d=Math.atan2(b[1],b[0])-g0;d=mod(d+Math.PI,V)-Math.PI;const m=Math.ceil(Math.abs(d)/.12);for(let i=1;i<=m;i++){const h=g0+d*i/m;l.push([Math.cos(h),Math.sin(h)])}};
    let primeira=null;
    for(let i=0;i<n;i++){const a=q[(ini+i)%n],b=q[(ini+i+1)%n],antes=q[(ini+i+n-1)%n];
      if(a[2]>0){if(antes[2]<=0){const e=corta(antes,a);if(saida)arco(saida,e);else primeira=e;l.push(e);saida=null}l.push([a[0],a[1]]);if(b[2]<=0){saida=corta(a,b);l.push(saida)}}}
    if(saida&&primeira)arco(saida,primeira);
    l.forEach(([x,y],i)=>i?g.lineTo(X+x*R,Y-y*R):g.moveTo(X+x*R,Y-y*R));g.closePath();
  },
  anima(g,S,t){
    const{W,H,k,em}=S,{x:X,y:Y,r:R}=S.g,lon=-t*.10+.9,inc=-.22,cl=Math.cos(lon),sl=Math.sin(lon),ci=Math.cos(inc),si=Math.sin(inc);
    const f=([a,b,c])=>{const x=a*cl+c*sl,z=-a*sl+c*cl;return[x,b*ci-z*si,b*si+z*ci]};
    g.save();bola(g,X,Y,R);g.clip();
    g.strokeStyle='rgba(225,255,253,.30)';g.lineWidth=k*.003;for(let m=0;m<12;m++){const a=m*V/12;g.beginPath();let pena=0;for(let i=0;i<=24;i++){const b=(i/24-.5)*Math.PI,v=f([Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]);if(v[2]>0){pena?g.lineTo(X+v[0]*R,Y-v[1]*R):g.moveTo(X+v[0]*R,Y-v[1]*R);pena=1}else pena=0}g.stroke()}
    for(const q of[-60,-30,0,30,60]){const b=q*Math.PI/180;g.beginPath();let pena=0;for(let i=0;i<=48;i++){const a=i/48*V,v=f([Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]);if(v[2]>0){pena?g.lineTo(X+v[0]*R,Y-v[1]*R):g.moveTo(X+v[0]*R,Y-v[1]*R);pena=1}else pena=0}g.stroke()}
    g.lineJoin='round';for(const p of S.v3){mundo.terra(g,p,X,Y,R,f);g.fillStyle='#f4fffb';g.fill();g.strokeStyle=INK;g.lineWidth=k*.0065;g.stroke()}
    /* lado da sombra */
    g.fillStyle='rgba(3,40,48,.30)';g.beginPath();g.arc(X,Y,R*1.02,0,V);g.arc(X-R*.20,Y-R*.16,R*1.02,0,V,true);g.fill('evenodd');g.restore();bola(g,X,Y,R);tinta(g,null,k*.013);
    /* rotas tracejadas acompanhando a curva do planeta */
    for(const r of S.rotas){const Q=R*r.q*(em?.92:1)+k*.05,a0=mod(r.f+t*r.v,1)*Math.PI*1.3-Math.PI*1.15,a=r.s>0?a0:-Math.PI-a0,x=X+Math.cos(a)*Q,y=Y+Math.sin(a)*Q;
      g.strokeStyle='#ffffff';g.lineWidth=k*.0055;g.lineCap='butt';g.setLineDash([k*.020,k*.016]);g.beginPath();r.s>0?g.arc(X,Y,Q,a-.55,a-.06):g.arc(X,Y,Q,a+.06,a+.55);g.stroke();g.setLineDash([]);bate(g,S.aviao[r.c],x,y,a+(r.s>0?V/4:-V/4),.92)}
    for(const[a,b,e,c,o]of S.baloes)bate(g,S.balao[c],a*W+Math.sin(t*.35+o)*k*.02,b*H+Math.sin(t*.8+o)*k*.02,Math.sin(t*.6+o)*.05,e);
    bate(g,S.rosa,S.rx,S.ry,0,em?.75:.8);bate(g,S.agulha,S.rx,S.ry,Math.sin(t*.9)*.35+Math.sin(t*2.7)*.08,em?.75:.8);
  }
};

/* ==================== CONHECIMENTOS GERAIS: biblioteca sem fim, com livros que voam e lâmpadas de ideia ==================== */
const cg={
  moldura:['#070d38','#0c1549'],corte:['#ffcf4d','#1b2f8a'],veu:'2,5,28',
  fundo(x,S){
    const{W,H,k,em}=S;S.base='#04082a';x.fillStyle=S.base;x.fillRect(0,0,W,H);
    /* estante: uma tira que desce devagar e se repete */
    const n=em?5:4,a=S.alt=H/(em?6.4:3.9),d=dado(83),L=n*a,c=S.estante=document.createElement('canvas');c.width=Math.ceil(W*S.E);c.height=Math.ceil(L*S.E);const y=c.getContext('2d');y.scale(S.E,S.E);y.fillStyle='#060b36';y.fillRect(0,0,W,L);
    const cor=['#1b2f7c','#243b98','#2c2a78','#15506f','#4a2a72','#1d3f5e','#6a2350','#23479b','#6b4a1c'];
    for(let l=0;l<n;l++){const ch=(l+1)*a-a*.09;let p=-k*.02;while(p<W){const w=k*mix(.026,.062,d()),h=a*mix(.56,.82,d()),q=d();
        if(q<.07){p+=w*1.6;continue}
        const tomba=q>.93,m=cor[Math.floor(d()*cor.length)];y.save();y.translate(p,ch);if(tomba)y.rotate(-.13);ret(y,0,-h,w,h,k*.004);tinta(y,m,k*.0035,'#04082a');y.fillStyle='rgba(255,255,255,.10)';y.fillRect(w*.14,-h,w*.16,h);y.fillStyle='rgba(255,207,77,.42)';const s=Math.floor(d()*3);if(s<2){y.fillRect(0,-h*.84,w,h*.025);y.fillRect(0,-h*.16,w,h*.025)}if(s===1)y.fillRect(w*.3,-h*.62,w*.4,h*.24);if(s===2){bola(y,w/2,-h*.72,w*.2);y.fill()}y.restore();p+=w+(tomba?h*.13:0)+k*.0015}
      y.fillStyle='#02051c';y.fillRect(0,ch,W,a*.09);y.fillStyle='#22358a';y.fillRect(0,ch,W,k*.005)}
    S.L=L;
    /* lâmpada acesa, apagada e o clarão */
    const R=S.rl=k*(em?.058:.050);const lamp=(on)=>carimbo(S,R*3.4,R*4.2,c=>{c.beginPath();c.arc(0,R*.35,R,-Math.PI*1.25,Math.PI*.25);c.lineTo(R*.42,R*1.0);c.beginPath();
      c.moveTo(-R*.38,-R*.62);c.bezierCurveTo(-R*.42,-R*.15,-R,-R*.02,-R,R*.62);c.bezierCurveTo(-R,R*1.95,R,R*1.95,R,R*.62);c.bezierCurveTo(R,-R*.02,R*.42,-R*.15,R*.38,-R*.62);c.closePath();tinta(c,on?'#ffe07a':'#33448f',R*.13);
      c.strokeStyle=on?'#ff9d1f':'#7285d0';c.lineWidth=R*.10;forma(c,[-R*.30,-R*.45,-R*.34,R*.55,-R*.12,R*.32,0,R*.60,R*.12,R*.32,R*.34,R*.55,R*.30,-R*.45],1);c.stroke();c.fillStyle=on?'rgba(255,255,255,.75)':'rgba(255,255,255,.18)';oval(c,-R*.52,R*.62,R*.13,R*.30,.25);c.fill();
      ret(c,-R*.44,-R*1.22,R*.88,R*.66,R*.12);tinta(c,'#c7cede',R*.12);c.strokeStyle=INK;c.lineWidth=R*.08;for(const q of[-1.02,-.80]){forma(c,[-R*.44,R*q,R*.44,R*(q-.05)],1);c.stroke()}});
    S.acesa=lamp(1);S.apagada=lamp(0);const Q=S.rb=k*.30;S.brilho=carimbo(S,Q*2,Q*2,c=>{const g=c.createRadialGradient(0,0,0,0,0,Q);g.addColorStop(0,'rgba(255,214,110,.50)');g.addColorStop(.35,'rgba(255,190,80,.20)');g.addColorStop(1,'rgba(255,180,60,0)');c.fillStyle=g;c.fillRect(-Q,-Q,Q*2,Q*2)});
    S.fios=(em?[[.12,.20,0],[.40,.13,2],[.66,.16,4],[.90,.24,1]]:[[.045,.30,0],[.17,.13,2.2],[.36,.09,4],[.55,.12,1],[.70,.09,3.1],[.955,.34,5]]).map(([a,b,f])=>({x:a*W,l:b*H,f}));
    const z=dado(29);S.livros=Array.from({length:em?7:10},(_,i)=>({x:z()*1.3,y:[.80,.30,.90,.66,.18,.84,.48,.74,.94,.56][i],v:(i%3===1?-1:1)*mix(.034,.062,z()),e:mix(.7,1.2,z()),b:mix(5,7.5,z()),f:z()*6,c:['#d30f34','#ffcf4d','#2fb56b','#43b7f0','#ff7a1a','#9b5cf0'][i%6]}));
    S.po=Array.from({length:26},()=>[z(),z(),.7+z()*1.6,z()*6]);
  },
  livro(g,L,bat,cor){
    /* aberto, de frente: cada metade é uma asa */
    const s=Math.sin(bat),h=L*.62;
    for(const l of[-1,1]){const px=l*L*(.92-.10*Math.abs(s)),py=-s*L*.46,m=-s*L*.12-L*.10;
      const asa=(e,co,bo)=>{g.beginPath();g.moveTo(0,-h*.5-e);g.quadraticCurveTo(px*.45,m-h*.5-e,px+l*e,py-h*.5-e);g.lineTo(px+l*e,py+h*.5+e);g.quadraticCurveTo(px*.45,m+h*.5+e,0,h*.5+e);g.closePath();g.fillStyle=co;g.fill();g.strokeStyle=INK;g.lineWidth=bo;g.stroke()};
      asa(L*.075,cor,L*.06);asa(0,l<0?'#fffaf0':'#f1e9d6',L*.035);
      g.strokeStyle='#8f8aa3';g.lineWidth=L*.028;for(let i=0;i<4;i++){const y=-h*.30+i*h*.20;g.beginPath();g.moveTo(px*.16,y+m*.32);g.quadraticCurveTo(px*.48,y+m*.95,px*.84,y+py*.86);g.stroke()}}
    g.strokeStyle=INK;g.lineWidth=L*.05;forma(g,[0,-h*.5-L*.06,0,h*.5+L*.06],1);g.stroke();
  },
  anima(g,S,t){
    const{W,H,k,L}=S,o=mod(t*k*.022,L);g.lineCap=g.lineJoin='round';for(let y=o-L;y<H;y+=L)g.drawImage(S.estante,0,y,W,L+.5);
    faixas(g,S,[[-.36,.10,'rgba(120,150,255,.05)'],[.16,.18,'rgba(0,2,16,.22)']]);
    for(const b of S.livros){const X=(mod(b.x+t*b.v,1.36)-.18)*W,q=k*.082*b.e,bat=t*b.b+b.f,Y=b.y*H+Math.sin(t*.8+b.f)*k*.03+Math.sin(bat+.6)*q*.16;g.save();g.translate(X,Y);g.rotate(Math.sign(b.v)*(.16+Math.sin(t*.8+b.f)*.08));cg.livro(g,q,bat,b.c);g.restore()}
    g.fillStyle='#ffe9ae';for(const[a,b,r,f]of S.po){g.globalAlpha=.2+.5*Math.abs(Math.sin(t*.7+f));bola(g,mod(a+Math.sin(t*.1+f)*.03,1)*W,mod(b-t*.012,1)*H,r);g.fill()}g.globalAlpha=1;
    for(const f of S.fios){const a=Math.sin(t*1.1+f.f)*.10,x=f.x+Math.sin(a)*f.l,y=Math.cos(a)*f.l,on=mod(t*.33+f.f*.37,1)<.72;g.strokeStyle=INK;g.lineWidth=k*.009;forma(g,[f.x,-4,x,y],1);g.stroke();g.strokeStyle='#5a6bb8';g.lineWidth=k*.0035;g.stroke();if(on)bate(g,S.brilho,x,y+S.rl*1.6);bate(g,on?S.acesa:S.apagada,x,y+S.rl*1.1,-a)}
  }
};

/* ==================== RODADA MALUCA: redemoinho que cospe um pedaço de cada tema ==================== */
const DE={futebol,series,jogos,filmes,mito,mat,mundo,cg}, FESTA=['#ffcf4d','#ffffff','#43d9ff','#2fd37a','#d30f34','#ff8fd0'];
const maluca={
  moldura:['#4d0638','#5f0b48'],corte:['#ffcf4d','#ff2e88'],veu:'46,2,36',forca:.35,
  fundo(x,S){
    const{W,H,k,em}=S,cx=S.cx=W*.5,cy=S.cy=H*(em?.44:.5),R=S.R=Math.hypot(W*.5,Math.max(cy,H-cy))*1.05;
    const d=x.createRadialGradient(cx,cy,0,cx,cy,R);(this.tons||['#ff86bd','#f0287f','#b80c60','#5c0743']).forEach((c,i)=>d.addColorStop([0,.30,.68,1][i],c));x.fillStyle=d;x.fillRect(0,0,W,H);
    /* pede emprestado um desenho de cada cenário: cada um é montado em um quadro pequeno, só pelo carimbo */
    const nada=document.createElement('canvas');nada.width=nada.height=4;const y=nada.getContext('2d'), L=k*.24;
    const traz=(n,q=1,f)=>{const s={n,W:k,H:k,E:S.E,em:false,k:k*.9};DE[n].fundo(y,s);const c=f(s);return{s,c,e:L*q/Math.max(c.w,c.h)}};
    S.pecas=[traz('futebol',.86,s=>s.bola),traz('series',1.25,s=>s.tv[0]),traz('mito',1.1,s=>s.reliquias[3]),traz('jogos',1.15,s=>s.px.controle),traz('mundo',1.2,s=>s.balao[0]),traz('filmes',1.1,s=>s.balde),traz('mat',1.05,s=>s.sinais[0]),{livro:'#2fb56b'},traz('cg',1.0,s=>s.acesa)];
    S.pecas.push({s:S.pecas[4].s,c:S.pecas[4].s.aviao[1],e:L/S.pecas[4].s.aviao[1].w});
    const z=dado(91);S.brilhos=Array.from({length:26},()=>[z()*W,z()*H,z()*6,.6+z()*.9]);
    S.papel=Array.from({length:em?34:56},(_,i)=>[z(),z(),k*(.007+z()*.008),.05+z()*.09,FESTA[i%6],z()*6]);
  },
  anima(g,S,t){
    const{W,H,k,cx,cy,R}=S,n=9,q=V/n,P=22,torce=u=>2.7*u**.62;
    /* braços do redemoinho, com um filete dourado na borda */
    for(let i=0;i<n;i++){const a0=i*q-t*.75;
      const braco=(a,l,c)=>{g.beginPath();g.moveTo(cx,cy);for(let j=1;j<=P;j++){const u=j/P,a1=a0+a+torce(u);g.lineTo(cx+Math.cos(a1)*u*R,cy+Math.sin(a1)*u*R)}for(let j=P;j>=1;j--){const u=j/P,a1=a0+a+l+torce(u);g.lineTo(cx+Math.cos(a1)*u*R,cy+Math.sin(a1)*u*R)}g.closePath();g.fillStyle=c;g.fill()};
      braco(0,q*.5,this.escuro||'#4a0640');braco(q*.5,q*.07,'#ffcf4d')}
    /* ondas que saem do meio na batida da música */
    for(let i=0;i<3;i++){const u=mod(t/1.08+i/3,1);g.strokeStyle=`rgba(255,255,255,${.42*(1-u)})`;g.lineWidth=k*.016*(1-u*.4);bola(g,cx,cy,u**1.35*R);g.stroke()}
    for(const[x,y,f,e]of S.brilhos){const u=Math.max(0,Math.sin(t*2.6+f)),r=k*.022*e*u;if(r<1)continue;g.fillStyle='#fff';forma(g,[x,y-r*1.6,x+r*.35,y-r*.35,x+r*1.6,y,x+r*.35,y+r*.35,x,y+r*1.6,x-r*.35,y+r*.35,x-r*1.6,y,x-r*.35,y-r*.35]);g.fill()}
    /* os pedaços nascem no meio e vêm para fora girando, do mais longe para o mais perto */
    const m=S.pecas.length;S.pecas.map((p,i)=>[mod(t*.17+i/m,1),p,i]).sort((a,b)=>a[0]-b[0]).forEach(([u,p,i])=>{
      const a=i*V/m*3-t*.55+torce(u)*.8,r=(.06+u**1.25)*R*1.06,e=.18+u*1.25,X=cx+Math.cos(a)*r,Y=cy+Math.sin(a)*r,gira=Math.sin(t*1.3+i)*.5+u*(i%2?3.2:-3.2),al=lim(u*9,0,1);
      if(p.livro){g.save();g.translate(X,Y);g.rotate(gira*.4);g.globalAlpha=al;cg.livro(g,k*.12*e,t*7+i,p.livro);g.restore();return}
      bate(g,p.c,X,Y,gira,p.e*e,p.e*e,al);
      if(i===1){const T=p.s.tela,q=p.e*e;g.save();g.translate(X,Y);g.rotate(gira);g.scale(q,q);g.translate(0,p.s.h*.2);g.globalAlpha=al;ret(g,T.x,T.y,T.w,T.h,p.s.h*.085);g.save();g.clip();g.translate(T.x+T.w/2,T.y+T.h/2);series.canal(g,4,T.w,T.h,t);g.restore();g.restore()}});
    maluca.confete(g,S,t,1);
  },
  confete(g,S,t,al){const{W,H}=S,P=S.papel||(S.papel=(z=>Array.from({length:S.em?30:48},(_,i)=>[z(),z(),S.k*(.007+z()*.008),.05+z()*.09,FESTA[i%6],z()*6]))(dado(91)));g.globalAlpha=al;for(const[a,b,s,v,c,o]of P){const x=mod(a+Math.sin(t*.7+o)*.03,1)*W,y=mod(b+t*v*1.6,1.1)*H-H*.05,f=Math.cos(t*3.4+o);g.save();g.translate(x,y);g.rotate(o+t*1.6);g.fillStyle=c;g.fillRect(-s,-s*.55*f,s*2,s*1.1*f);g.restore()}g.globalAlpha=1},
  /* tempero: por cima do cenário do tema, enquanto a pergunta da rodada está valendo */
  tempero(g,S,t){
    const{W,H}=S,cx=W/2,cy=H/2,R=Math.hypot(W,H)*.56,n=12;g.save();
    for(let i=0;i<n;i++){const a=i*V/n+t*.32;const d=g.createRadialGradient(cx,cy,R*.42,cx,cy,R);d.addColorStop(0,`rgba(${this.raio||'255,46,136'},0)`);d.addColorStop(1,`rgba(${this.raio||'255,46,136'},.62)`);g.fillStyle=d;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,a,a+V/n*.5);g.closePath();g.fill()}
    g.restore();maluca.confete(g,S,t,.9);
  }
};
/* o mesmo redemoinho em azul e laranja, para a rodada em duplas */
const duplas={...maluca,moldura:['#0a2366','#0d2f8a'],corte:['#ffcf4d','#ff6a2b'],veu:'6,14,60',forca:.55,tons:['#ffb27a','#ff7a2e','#e04a12','#8a2308'],escuro:'#0c2a86',raio:'255,122,26'};
/* rodada dos impostores: começa como festa (uniao) e, quando a luz volta, é uma cidade à noite cheia de olhos desconfiados (noir) */
const uniao={...maluca,moldura:['#06443f','#085a50'],corte:['#ffcf4d','#12b886'],veu:'2,40,36',forca:.45,tons:['#fff0a8','#ffc93c','#2fc58a','#0a7d6a'],escuro:'#0b8f78',raio:'255,207,77'};
/* grande final: vermelho e ouro no escuro */
const final={...maluca,moldura:['#2a0410','#4a0a1c'],corte:['#ffcf4d','#d30f34'],veu:'20,2,10',forca:.5,tons:['#ffd977','#c21336','#6d0a22','#1d030c'],escuro:'#1a040d',raio:'255,207,77'};
const noir={
  moldura:['#150a33','#1e0f42'],corte:['#ffcf4d','#d30f34'],veu:'8,4,28',forca:.95,
  fundo(x,S){
    const{W,H,k,em}=S,z=dado(733),chao=S.chao=H*(em?.93:.9);
    degrade(x,0,0,0,H,['#0b0726','#23104d','#5b1b63','#a12a5c']);x.fillRect(0,0,W,H);
    /* lua grande, com pontinhos de gibi */
    const lx=S.lx=W*(em?.74:.80),ly=S.ly=H*(em?.17:.30),lr=S.lr=k*(em?.20:.21);bola(x,lx,ly,lr*1.28);tinta(x,'rgba(255,232,170,.10)');bola(x,lx,ly,lr*1.12);tinta(x,'rgba(255,232,170,.14)');bola(x,lx,ly,lr);tinta(x,'#ffe9b0',k*.007);
    x.save();bola(x,lx,ly,lr);x.clip();x.fillStyle='#f3c978';for(let i=-9;i<10;i++)for(let j=-9;j<10;j++){const a=lx+(i+(j%2)*.5)*lr*.16,b=ly+j*lr*.14,u=(a-lx-(b-ly)*-.6)/lr;bola(x,a,b,lr*.055*lim(u+.35,0,1));x.fill()}x.restore();
    for(let i=0;i<46;i++){x.fillStyle=i%5?'rgba(255,255,255,.65)':'#ffcf4d';const q=k*(.0012+z()*.0022);bola(x,z()*W,z()*H*.5,q);x.fill()}
    faixas(x,S,[[-.40,.10,'rgba(255,255,255,.035)'],[-.2,.03,'rgba(255,255,255,.035)'],[.06,.16,'rgba(20,4,40,.16)']]);
    /* três fileiras de prédios, da mais distante para a mais próxima; na da frente ficam as janelas com olhos */
    S.olhos=[];S.janelas=[];const L=[['#3a1750',.36,.58,.055,0],['#241040',.26,.44,.075,1],['#120823',.12,.31,.11,2]];
    for(const[cor,h0,h1,lar,n]of L){let a=-W*.03;while(a<W*1.03){const w=Math.max(k*.11,lar*W*(em?2.1:1)*(.75+z()*.7)),h=H*(h0+(h1-h0)*z())*(n===2&&Math.abs(a+w/2-W/2)<W*.22?.55:1),y=chao-h,t=z();
        x.fillStyle=cor;x.beginPath();if(t<.3){x.moveTo(a,chao);x.lineTo(a,y);x.lineTo(a+w/2,y-w*.42);x.lineTo(a+w,y);x.lineTo(a+w,chao)}else if(t<.55){x.moveTo(a,chao);x.lineTo(a,y);x.lineTo(a+w*.62,y);x.lineTo(a+w*.62,y-k*.045);x.lineTo(a+w*.80,y-k*.045);x.lineTo(a+w*.80,y);x.lineTo(a+w,y);x.lineTo(a+w,chao)}else{x.rect(a,y,w,h+2)}x.fill();if(n)tinta(x,null,k*.006,'#07030f');
        /* neve no telhado */
        x.strokeStyle=n===2?'#e6ecff':n?'#a79ad0':'#6d4f92';x.lineWidth=k*(.006+.004*n);x.beginPath();if(t<.3){x.moveTo(a-k*.006,y+k*.004);x.lineTo(a+w/2,y-w*.42);x.lineTo(a+w+k*.006,y+k*.004)}else{x.moveTo(a-k*.004,y);x.lineTo(a+w*(t<.55?.62:1)+k*.004,y)}x.stroke();
        const jw=k*(n===2?.036:.024),jh=jw*1.35,cx=Math.max(1,Math.floor((w-jw*.8)/(jw*1.9))),m=(w-cx*jw*1.9+jw*.9)/2;
        for(let c=0;c<cx;c++)for(let r=0;r<Math.floor((h-jh)/(jh*1.75));r++){const X=a+m+c*jw*1.9,Y=y+jh*.8+r*jh*1.75,s=z();if(Y>chao-jh)continue;if(s<.34-(2-n)*.05){x.fillStyle=n===2?'#ffcf4d':n?'#e0962f':'#8d4a6e';x.fillRect(X,Y,jw,jh);if(n===2){x.fillStyle='#120823';x.fillRect(X+jw*.44,Y,jw*.12,jh);x.fillRect(X,Y+jh*.45,jw,jh*.08)}}
          else if(n===2&&s>.80){x.fillStyle='#05020b';x.fillRect(X,Y,jw,jh);S.olhos.push([X+jw/2,Y+jh*.45,jw*.30,z()*9,.6+z()*.7])}else if(n){x.fillStyle='rgba(255,255,255,.05)';x.fillRect(X,Y,jw,jh)}}
        a+=w+(n===2?k*.012*z():-k*.004)}}
    /* rua com neve */
    x.fillStyle='#e6ecff';x.beginPath();x.moveTo(0,H);x.lineTo(0,chao);for(let i=0;i<=14;i++)x.quadraticCurveTo(W*(i+.5)/14,chao-k*(.008+.018*z()),W*(i+1)/14,chao+k*.002);x.lineTo(W,H);x.fill();degrade(x,0,chao,0,H,['rgba(80,50,140,.25)','rgba(40,16,80,.75)']);x.fillRect(0,chao-k*.02,W,H);
    S.neve=Array.from({length:em?46:80},(_,i)=>[z(),z(),k*(.0022+z()*.0045),.035+z()*.06,z()*6]);
    S.sinais=Array.from({length:em?5:8},(_,i)=>[(i+.5)/(em?5:8)+(z()-.5)*.08,z(),k*(.09+z()*.08),.012+z()*.014,z()*6]);
    S.interroga=carimbo(S,k*.2,k*.24,g=>{g.font=`italic 900 ${k*.22}px Archivo,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=k*.02;g.strokeStyle='#07030f';g.strokeText('?',0,k*.012);g.fillStyle='#ffcf4d';g.fillText('?',0,k*.012)});
  },
  anima(g,S,t){
    const{W,H,k}=S;
    /* holofotes: dois fachos que varrem o céu e se cruzam */
    g.save();g.globalCompositeOperation='lighter';for(const[x0,v,f,ab]of[[.16,.42,0,.10],[.90,.35,2.2,.09],[.52,.27,4,.07]]){const a=-V/4+Math.sin(t*v+f)*.62,l=Math.hypot(W,H)*1.1,X=W*x0,Y=S.chao+k*.02;const d=g.createLinearGradient(X,Y,X+Math.cos(a)*l*.9,Y+Math.sin(a)*l*.9);d.addColorStop(0,'rgba(255,236,170,.34)');d.addColorStop(.5,'rgba(255,226,170,.13)');d.addColorStop(1,'rgba(255,220,170,0)');g.fillStyle=d;forma(g,[X-k*.012,Y,X+Math.cos(a-ab)*l,Y+Math.sin(a-ab)*l,X+Math.cos(a+ab)*l,Y+Math.sin(a+ab)*l,X+k*.012,Y]);g.fill()}g.restore();
    /* interrogações que sobem devagar */
    for(const[a,b,r,v,f]of S.sinais){const u=mod(b+t*v,1.25);bate(g,S.interroga,W*(a+Math.sin(t*.3+f)*.02),H*(1.1-u),Math.sin(t*.5+f)*.28,r/(k*.2),r/(k*.2),.20)}
    /* olhos nas janelas escuras: olham para um lado, para o outro e piscam */
    for(const[x,y,r,f,v]of S.olhos){const c=mod(t*v*.31+f,1),pisca=c>.94?0:c>.90?.3:1,o=Math.sin(t*v*.8+f),olha=(o>.25?1:o<-.25?-1:0)*r*.42;if(mod(t*.05*v+f,1)<.18)continue;for(const s of[-1,1]){oval(g,x+s*r*.95,y,r*.78,r*1.02*Math.max(.08,pisca));g.fillStyle='#fff';g.fill();if(pisca>.5){bola(g,x+s*r*.95+olha,y+r*.12,r*.36);g.fillStyle='#07030f';g.fill()}}}
    g.fillStyle='#fff';for(const[a,b,r,v,f]of S.neve){const x=mod(a+Math.sin(t*.6+f)*.02-t*v*.18,1)*W,y=mod(b+t*v,1.04)*H;bola(g,x,y,r);g.fill()}
    /* clarão vermelho de sirene, bem de leve, embaixo */
    const p=.5+.5*Math.sin(t*1.7),d=g.createLinearGradient(0,H,0,H*.62);d.addColorStop(0,`rgba(255,30,70,${.16+.18*p})`);d.addColorStop(1,'rgba(255,30,70,0)');g.fillStyle=d;g.fillRect(0,H*.6,W,H*.4);
  },
  tempero(){}
};
/* ==================== PÓDIO: réveillon na praia. O relógio no meio do céu, os morros acesos no horizonte e, quando sai o campeão, um sol de raios na cor dele ====================
   Quem comanda é podio.js, que mexe em "e" a cada quadro:
   x, y, r = centro e raio do relógio; luz = 0 (tudo apagado) a 1; lua = quanto o relógio brilha no escuro; seg = segundo do último minuto (60 = meia-noite);
   raios = 0 a 1; cor = cor do campeão; pulso = 0 a 1, a batida da música; show = holofotes */
const podio={
  moldura:['#050a34','#0b1454'],corte:['#ffcf4d','#0b45e0'],veu:'2,4,30',forca:0,
  e:{x:0,y:0,r:0,luz:1,lua:1,seg:30,raios:0,cor:'#d30f34',pulso:0,show:1},
  fundo(x,S){
    const{W,H,k,em}=S,z=dado(2027),M=S.mar=H*(em?.845:.80);
    degrade(x,0,0,0,M,['#02052a','#071a74','#1a3bc4','#5a4fe0','#c86ad8']);x.fillRect(0,0,W,M+2);x.fillStyle='#0a1a66';x.fillRect(0,M,W,H-M);
    faixas(x,S,[[-.44,.10,'rgba(110,160,255,.10)'],[-.27,.035,'rgba(110,160,255,.10)'],[-.02,.17,'rgba(4,8,60,.20)'],[.2,.03,'rgba(255,255,255,.05)']]);
    for(let i=0;i<(em?70:130);i++){const q=k*(.0011+z()*.0021);x.fillStyle=i%6?'rgba(214,230,255,.8)':'#ffe9a8';bola(x,z()*W,z()*M*.82,q);x.fill()}
    S.pisca=Array.from({length:em?12:20},()=>[z()*W,z()*M*.6,z()*6,.6+z()]);
    /* morros e prédios do outro lado da baía, em uma folha própria: os raios passam por trás deles */
    const c=S.morros=document.createElement('canvas');c.width=Math.ceil(W*S.E);c.height=Math.ceil(H*S.E);const g=c.getContext('2d');g.scale(S.E,S.E);g.lineJoin=g.lineCap='round';
    const morro=(a,l,h,cor,pico=.5)=>{g.beginPath();g.moveTo(a-l,M+2);g.bezierCurveTo(a-l*.55,M-h*.12,a-l*(.52-pico*.2),M-h,a,M-h);g.bezierCurveTo(a+l*(.30+pico*.2),M-h,a+l*.45,M-h*.18,a+l,M+2);g.closePath();g.fillStyle=cor;g.fill()};
    for(const[p,l,h,cor]of[[.03,.30,.20,'#1c2f9e'],[.30,.24,.11,'#1c2f9e'],[.72,.26,.13,'#1c2f9e'],[1,.28,.22,'#1c2f9e'],[-.02,.20,.15,'#0e1c74'],[.155,.075,.225,'#0e1c74'],[.235,.10,.10,'#0e1c74'],[.88,.17,.14,'#0e1c74'],[1.04,.16,.20,'#0e1c74']])morro(W*p,W*l*(em?1.5:1),H*h*(em?.62:1),cor);
    /* bondinho do morro mais alto */
    g.strokeStyle='#0a1254';g.lineWidth=k*.0035;g.beginPath();g.moveTo(W*.155,M-H*(em?.140:.225));g.quadraticCurveTo(W*.22,M-H*(em?.085:.135),W*(em?.31:.262),M-H*(em?.062:.098));g.stroke();
    let a=-W*.02;while(a<W*1.02){const w=k*(.022+z()*.034),h=k*(.018+z()*.075)*(Math.abs(a/W-.5)<.24?.55:1);g.fillStyle='#070f4c';g.fillRect(a,M-h,w+1,h+2);for(let i=0;i<w*h/(k*k)*2600;i++){g.fillStyle=z()<.7?'#ffcf4d':'#fff3cf';if(z()<.55)g.fillRect(a+w*(.12+z()*.7),M-h*(.12+z()*.76),k*.0042,k*.0055)}a+=w}
    for(let i=0;i<(em?40:80);i++){const p=z(),q=z();g.fillStyle=q<.6?'#ffcf4d':q<.8?'#ff8fa0':'#9fe6ff';bola(g,p*W,M-H*.012-z()*H*(Math.abs(p-.5)>.3?.075:.02)*(em?.6:1),k*.0024);g.fill()}
    g.fillStyle='#ffe2a0';g.fillRect(0,M-k*.004,W,k*.005);
    /* mostrador: azul-noite, com aro dourado e marcas claras, para o Pipoco e as fotos aparecerem bem na frente dele */
    const R=S.R0=k*(em?.40:.36);
    S.disco=carimbo(S,R*2.7,R*2.7,g=>{const d=(r,f)=>{g.fillStyle=f;bola(g,0,0,r);g.fill()};d(R*1.32,'rgba(130,190,255,.10)');d(R*1.21,'rgba(130,190,255,.16)');d(R*1.10,INK);d(R*1.075,'#ffcf4d');d(R*1.0,INK);
      const f=g.createRadialGradient(0,-R*.2,R*.1,0,0,R);f.addColorStop(0,'#3b74ff');f.addColorStop(.55,'#1a3fd0');f.addColorStop(1,'#0a1c84');d(R*.965,f);
      g.save();bola(g,0,0,R*.965);g.clip();g.fillStyle='rgba(255,255,255,.07)';for(const[a,b,q]of[[-.5,-.42,.27],[.52,.3,.36],[-.22,.55,.2],[.4,-.55,.15],[-.72,.2,.13]]){bola(g,a*R,b*R,q*R);g.fill()}g.rotate(GIRO);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(-R,-R*.62,R*2,R*.24);g.restore();
      for(let i=0;i<60;i++){const h=i%5===0,m=i%15===0;g.save();g.rotate(i*V/60);const l=m?.17:h?.11:.045,w=m?.060:h?.036:.012;g.fillStyle=m?'#ffcf4d':h?'#ffffff':'rgba(255,255,255,.7)';g.fillRect(-w*R/2,-R*.92,w*R,l*R);g.restore()}});
    S.neve=Array.from({length:em?34:60},()=>[z(),z(),k*(.0018+z()*.0040),.03+z()*.05,z()*6]);
  },
  ponteiro(g,x,y,a,r,l,w,cor){g.save();g.translate(x,y);g.rotate(a);forma(g,[-w*r,r*.16,-w*r*.5,-l*r*.9,0,-l*r,w*r*.5,-l*r*.9,w*r,r*.16]);tinta(g,cor,r*.022);g.restore()},
  sol(S,R,q){
    const k=q.cor+q.funda+Math.round(R/40);if(S.sol?.k===k)return S.sol.c;const L=Math.min(1100,Math.ceil(R*2*S.E)),c=document.createElement('canvas');c.width=c.height=L;const g=c.getContext('2d'),r=L/2;g.translate(r,r);
    const d=g.createRadialGradient(0,0,r*.12,0,0,r);d.addColorStop(0,'#fff3b8');d.addColorStop(.28,'#ffcf4d');d.addColorStop(.68,q.cor);d.addColorStop(1,q.funda||q.cor);g.fillStyle=d;bola(g,0,0,r);g.fill();
    for(let i=0;i<12;i++){const a=i*V/12,l=V/12*.25;for(const[m,o]of[[1,.40],[.28,.34]]){g.fillStyle=`rgba(255,246,210,${o})`;g.beginPath();g.moveTo(0,0);g.arc(0,0,r,a-l*m,a+l*m);g.closePath();g.fill()}}
    S.sol={k,c};return c;
  },
  relogio(g,S,q){
    const e=q.r/S.R0*(1+q.pulso*.035),r=S.R0*e,f=60-q.seg;bate(g,S.disco,q.x,q.y,0,e);
    this.ponteiro(g,q.x,q.y,-f/60*V/60/12,r,.50,.066,'#ffffff');this.ponteiro(g,q.x,q.y,-f/60*V/60,r,.78,.046,'#ff3b5c');
    /* segundos */
    g.save();g.translate(q.x,q.y);g.rotate(-f*V/60);g.strokeStyle=INK;g.lineWidth=r*.040;g.beginPath();g.moveTo(0,r*.24);g.lineTo(0,-r*.88);g.stroke();g.strokeStyle='#ffcf4d';g.lineWidth=r*.022;g.stroke();g.restore();
    bola(g,q.x,q.y,r*.075);tinta(g,'#ffcf4d',r*.022);
  },
  anima(g,S,t){
    const{W,H,k}=S,M=S.mar,q=this.e,p=q.pulso;if(!q.r){q.x=W/2;q.y=H*.4;q.r=S.R0}
    if(q.luz>.03){
      for(const[x,y,f,v]of S.pisca){const u=Math.max(0,Math.sin(t*1.7*v+f)),r=k*.013*u;if(r<1)continue;g.fillStyle='#fff';forma(g,[x,y-r*1.6,x+r*.3,y-r*.3,x+r*1.6,y,x+r*.3,y+r*.3,x,y+r*1.6,x-r*.3,y+r*.3,x-r*1.6,y,x-r*.3,y-r*.3]);g.fill()}
      if(q.raios>.01){
        const R=Math.hypot(Math.max(q.x,W-q.x),Math.max(q.y,M-q.y))*1.05,n=12;g.save();g.beginPath();g.rect(0,0,W,M);g.clip();g.globalAlpha=q.raios;
        /* no celular o sol já vem pronto em uma folha, que só gira */
        if(S.em||H<480){const s=this.sol(S,R,q);g.save();g.translate(q.x,q.y);g.rotate(t*.17);const z=1.02+p*.03;g.scale(z,z);g.drawImage(s,-R,-R,R*2,R*2);g.restore();if(p>.15){g.fillStyle=`rgba(255,250,215,${.34*p})`;bola(g,q.x,q.y,q.r*(1.25+p*.3));g.fill()}}
        else{
        const d=g.createRadialGradient(q.x,q.y,q.r*.8,q.x,q.y,R);d.addColorStop(0,'#fff3b8');d.addColorStop(.22+p*.08,'#ffcf4d');d.addColorStop(.62+p*.06,q.cor);d.addColorStop(1,q.funda||q.cor);g.fillStyle=d;g.fillRect(0,0,W,M);
        for(let i=0;i<n;i++){const a=t*.17+i*V/n,l=V/n*(.23+p*.06);g.fillStyle='rgba(255,244,200,.40)';g.beginPath();g.moveTo(q.x,q.y);g.arc(q.x,q.y,R,a-l,a+l);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.34)';g.beginPath();g.moveTo(q.x,q.y);g.arc(q.x,q.y,R,a-l*.28,a+l*.28);g.closePath();g.fill()}
        for(let i=0;i<3;i++){const u=mod(t/1.5+i/3,1);g.strokeStyle=`rgba(255,255,255,${.38*(1-u)})`;g.lineWidth=k*.018*(1-u*.5);bola(g,q.x,q.y,q.r*1.1+u**1.3*(R-q.r));g.stroke()}}
        g.restore();
      }
      if(q.show>.01&&q.raios<.5){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=q.show*(1-q.raios*.45);
        for(const[x0,v,f,ab,c]of[[.10,.36,0,.085,'255,226,150'],[.90,.31,2.2,.085,'255,226,150'],[.30,.27,4,.06,'140,200,255'],[.70,.29,1.1,.06,'255,150,190']]){const a=-V/4+Math.sin(t*v+f)*.55,l=Math.hypot(W,H),X=W*x0;const d=g.createLinearGradient(X,M,X+Math.cos(a)*l*.9,M+Math.sin(a)*l*.9);d.addColorStop(0,`rgba(${c},.46)`);d.addColorStop(.55,`rgba(${c},.13)`);d.addColorStop(1,`rgba(${c},0)`);g.fillStyle=d;forma(g,[X-k*.01,M,X+Math.cos(a-ab)*l,M+Math.sin(a-ab)*l,X+Math.cos(a+ab)*l,M+Math.sin(a+ab)*l,X+k*.01,M]);g.fill()}g.restore()}
      {const y=M-H*.27,E=S.morros.height/H;g.drawImage(S.morros,0,y*E,S.morros.width,H*.28*E,0,y,W,H*.28)}this.relogio(g,S,q);
      g.fillStyle=q.raios>.5?'#fff3b8':'#fff';const s=q.raios>.5?-1.6:1;
      for(const[a,b,r,v,f]of S.neve){const x=mod(a+Math.sin(t*.6+f)*.02-t*v*.18,1)*W,y=mod(b+t*v*s,1.04)*M;bola(g,x,y,r);g.fill()}
    }
    if(q.luz<1){g.fillStyle=`rgba(2,3,20,${(1-q.luz)*.955})`;g.fillRect(0,0,W,H);if(q.lua>.01){g.globalAlpha=q.lua;this.relogio(g,S,q);g.globalAlpha=1}}
  },
  tempero(){}
};
return{futebol,series,jogos,filmes,mito,mat,mundo,cg,maluca,duplas,uniao,noir,final,podio};
})();
