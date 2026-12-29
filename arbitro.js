/* Corrida da moeda no servidor: junta as posições, confere os chutes e decide quem pegou a moeda primeiro.
   Cada jogador move o próprio boneco no aparelho dele; por isso o controle não tem atraso, mesmo com internet ruim. */
(function(f){typeof module==='object'?module.exports=f(require(require('fs').existsSync(__dirname+'/public/pista.js')?'./public/pista.js':'./pista.js')):window.criaArbitro=f(window.PISTA)})(function(S){
const{L,LARG,ALT,O,DURA,MOEDA,CHUTAVEL,F,Y}=S, num=v=>typeof v==='number'&&Number.isFinite(v);
/* ids = quem corre, na ordem da linha de largada; aquece = segundos para testar os comandos; largada = contagem 3, 2, 1; envia(m) = manda para todo mundo; venceu(id) */
return function criaArbitro({ids,aquece=12,largada=3.6,envia,venceu}){
  const ini=Date.now()+(aquece+largada)*1000, T=()=>(Date.now()-ini)/1000;
  const vagas=[...ids], J=Object.create(null), obj=O.map(()=>null), coisa=i=>Number.isInteger(i)&&i>=0&&i<O.length;let fim=null,avisado=false;
  const largaEm=i=>[Math.round(LARG*(vagas.indexOf(i)+.5)/Math.max(1,vagas.length)),Y(0)];
  const cria=i=>{const[x,y]=largaEm(i);J[i]={s:null,h:[[x,y,-1e9]],imune:-1e9,chuteEm:-1e9,gelou:-1e9,chutes:0,quedas:0,armas:0,objs:0,alto:0,moeda:0}};
  vagas.forEach(cria);
  const ev=e=>envia({t:'ce',e}), perto=(a,x,y,dx,dy)=>a.h.some(p=>Math.abs(p[0]-x)<dx&&Math.abs(p[1]-y)<dy);
  const relogio=setInterval(()=>{const t=T();
    /* na largada todo mundo volta para a linha */
    if(!avisado&&t>=-largada){avisado=true;for(const i in J){const[x,y]=largaEm(i);J[i].h=[[x,y,t]];J[i].s=null;J[i].imune=-1e9;J[i].chutes=J[i].quedas=J[i].armas=J[i].objs=0;J[i].alto=0}obj.fill(null)}
    const p={};for(const i in J)if(J[i].s&&t-J[i].h.at(-1)[2]<3)p[i]=J[i].s;envia({t:'c',T:Math.round(t*1000),p})},50);
  return{
    entra(i){if(!J[i]){vagas.push(i);cria(i)}},
    recebe(i,m){
      const j=J[i];if(!j||fim)return;const t=T();
      if(m.t==='p'){const s=m.s;if(!Array.isArray(s)||s.length!==8||!s.every(num))return;if(s[1]<-40||s[1]>LARG+40||s[2]<-200||s[2]>ALT+80)return;if(t>=-largada&&t<0)return;
        j.s=s.map(Math.round);j.h.push([s[1],s[2],t]);while(j.h.length>1&&t-j.h[0][2]>.75)j.h.shift();if(t>0)j.alto=Math.max(j.alto,S.A(s[2]))}
      /* "acertei fulano": vale se os dois estiveram perto há pouco (a tela de cada um mostra os outros com um tiquinho de atraso) */
      else if(m.t==='acerta'){const v=typeof m.v==='string'&&J[m.v];if(!v||m.v===i||t>=-largada&&t<0||t<v.imune||t-j.chuteEm<.1&&!m.junto||t<j.imune-2)return;const a=j.h.at(-1);if(!perto(v,a[0],a[1],4.2*L,3.6*L))return;
        j.chuteEm=t;v.imune=t+3;j.chutes++;v.quedas++;ev({k:'chute',de:i,em:m.v,d:m.d<0?-1:1})}
      /* alguém chutou uma coisa do cenário, ou acordou uma armadilha ao passar perto */
      else if(m.t==='obj'){const o=coisa(m.i)&&O[m.i];if(!o||!DURA[o.k]||t>=-largada&&t<0)return;const q=obj[m.i],a=j.h.at(-1);if(q&&t-q[0]<DURA[o.k]-.25||o.k!=='cuco'&&Math.abs(a[0]-o.x)>5*L||Math.abs(a[1]-o.y)>5*L)return;
        obj[m.i]=[t,m.d<0?-1:1,i];if(CHUTAVEL[o.k]&&o.k!=='luva')j.objs++;ev({k:'obj',i:m.i,d:obj[m.i][1],de:i,T:Math.round(t*1000)})}
      /* "levei um enfeite na cabeça": quem avisa é quem levou */
      else if(m.t==='levou'){const q=coisa(m.i)&&obj[m.i];if(!q||t<j.imune||t-q[0]>4)return;j.imune=t+3;j.quedas++;if(J[q[2]]&&q[2]!==i)J[q[2]].chutes++;ev({k:'bola',i:m.i,em:i,de:q[2],d:q[1]})}
      /* "caí numa armadilha": também é quem caiu que avisa, porque só a tela dele sabe a hora exata */
      else if(m.t==='caiu'){const o=coisa(m.i)&&O[m.i];if(!o||CHUTAVEL[o.k]&&o.k!=='luva'||o.k==='fino'||t>=-largada&&t<0||t<j.imune||t-j.gelou<1.5)return;if(DURA[o.k]&&!(obj[m.i]&&t-obj[m.i][0]<4))return;
        if(o.k==='monte')j.gelou=t;else j.imune=t+3;j.armas++;ev({k:'arma',i:m.i,em:i,d:m.d<0?-1:1})}
      else if(m.t==='moeda'){if(t<=0||!perto(j,MOEDA.x,MOEDA.y+F.alt/2,3*L,3.4*L))return;fim=i;j.alto=S.A(MOEDA.y);j.moeda=1;ev({k:'moeda',em:i,T:Math.round(t*1000)});venceu(i,t)}
    },
    estado(){return{T:Math.round(T()*1000),aquece,largada,fim,vagas:Object.fromEntries(vagas.map(i=>[i,largaEm(i)])),p:Object.fromEntries(Object.entries(J).filter(([,j])=>j.s).map(([i,j])=>[i,j.s])),obj:obj.map(q=>q&&[Math.round(q[0]*1000),q[1],q[2]])}},
    resumo(){return Object.fromEntries(Object.entries(J).map(([i,j])=>[i,{chutes:j.chutes,quedas:j.quedas,armas:j.armas,objs:j.objs,alto:Math.round(j.alto*10)/10,moeda:j.moeda}]))},
    para(){clearInterval(relogio)}
  };
};
});
