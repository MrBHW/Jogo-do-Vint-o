/* Conversa com o servidor. Se a conexão cair, volta sozinha com o mesmo código. */
{
let ws,codigo=null,espera=null,tenta=0,ultimo=null;const ouvintes=[], corridas=[], fogos=[];
const guarda=c=>{try{c?sessionStorage.setItem('codigo',c):sessionStorage.removeItem('codigo')}catch(e){}};
const manda=m=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))};
const aviso=t=>{let a=document.getElementById('conexao');if(!a){a=document.createElement('p');a.id='conexao';a.setAttribute('role','status');document.body.append(a)}a.textContent=t;a.hidden=!t};
function liga(){
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);const eu=ws;
  ws.onopen=()=>{tenta=0;if(codigo)manda({t:'entrar',codigo})};
  ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.t==='entrou'){if(m.ok)guarda(codigo);else{codigo=null;guarda(null)}aviso('');espera?.(m);espera=null}
    else if(m.t==='estado'){ultimo=m.e;ultimo.chegou=performance.now();ouvintes.forEach(f=>f(ultimo))}
    else if(m.t==='c'||m.t==='ce')corridas.forEach(f=>f(m)); /* posições e acontecimentos da corrida */
    else if(m.t==='fogo')fogos.forEach(f=>f(m)); /* alguém tocou na tela, na festa do pódio */
    else if(m.t==='trocou'){codigo=null;guarda(null);eu.onclose=null;aviso('Esse código entrou em outro aparelho. Recarregue a página para voltar aqui.')}};
  ws.onclose=()=>{if(codigo&&!espera)aviso('Sem conexão. Tentando voltar…');setTimeout(liga,Math.min(5000,600*2**tenta++))};
}
liga();setInterval(()=>manda({t:'oi'}),20000);
window.rede={
  entrar(c){return new Promise(r=>{codigo=c;espera=r;if(ws.readyState===1)manda({t:'entrar',codigo:c})})},
  manda,repete(){if(ultimo)ouvintes.forEach(f=>f(ultimo))},aoEstado(f){ouvintes.push(f);if(ultimo)f(ultimo)},aoCorrida(f){corridas.push(f)},aoFogo(f){fogos.push(f)},
  salvo(){try{return sessionStorage.getItem('codigo')}catch(e){return null}}
};
}
