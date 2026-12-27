const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const {admin,jogadores,temas}=require('./jogadores.js'),perguntas=require('./perguntas.js'),criarJogo=require('./motor.js');
const RAIZ=path.join(__dirname,'public');
const TIPO={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{
  let p;try{p=decodeURIComponent(req.url.split('?')[0])}catch{res.writeHead(400).end();return}
  const f=path.normalize(path.join(RAIZ,p==='/'?'index.html':p));
  if(!f.startsWith(RAIZ+path.sep)){res.writeHead(403).end();return}
  fs.readFile(f,(e,d)=>{if(e){res.writeHead(404).end('Não encontrado');return}
    const x=path.extname(f);res.writeHead(200,{'Content-Type':TIPO[x]||'application/octet-stream','Cache-Control':/webp|mp3|woff2/.test(x)?'public,max-age=86400':'no-cache'});res.end(d)});
});
const wss=new WebSocketServer({server:srv,maxPayload:2048}), sala=new Map(); /* id -> conexão */
const manda=(ws,m)=>{if(ws.readyState===1)ws.send(JSON.stringify(m))};
const jogo=criarJogo({jogadores,temas,perguntas,aoMudar(){for(const[id,ws]of sala)manda(ws,{t:'estado',e:jogo.visao(id)})}});
wss.on('connection',ws=>{
  let id=null,erros=0,ultimo=0;ws.vivo=true;
  ws.on('error',()=>{});
  ws.on('pong',()=>{ws.vivo=true});
  ws.on('message',d=>{
    ws.vivo=true;let m;try{m=JSON.parse(d)}catch{return}
    if(!m||typeof m!=='object')return;
    if(m.t==='entrar'){
      if(id)return;
      if(erros>=15||Date.now()-ultimo<200){manda(ws,{t:'entrou',ok:false});return}
      ultimo=Date.now();
      const c=String(m.codigo||'').toUpperCase(), j=jogadores.find(x=>x.codigo===c);
      if(c===admin.codigo)id='admin';else if(j)id=j.id;else{erros++;manda(ws,{t:'entrou',ok:false});return}
      const velho=sala.get(id);sala.set(id,ws);
      if(velho){manda(velho,{t:'trocou'});velho.close()}
      manda(ws,{t:'entrou',ok:true,papel:id==='admin'?'admin':'jogador',eu:id==='admin'?{id,nome:admin.nome}:{id,nome:j.nome,tema:j.tema}});
      if(id==='admin')manda(ws,{t:'estado',e:jogo.visao(id)});else jogo.conecta(id,true);
    }else if(id==='admin')jogo.admin(m);else if(id)jogo.jogador(id,m);
  });
  ws.on('close',()=>{if(id&&sala.get(id)===ws){sala.delete(id);if(id!=='admin')jogo.conecta(id,false)}});
});
/* derruba conexões mortas (celular que perdeu o sinal) */
setInterval(()=>{for(const ws of wss.clients){if(!ws.vivo){ws.terminate();continue}ws.vivo=false;ws.ping()}},45000);
srv.listen(process.env.PORT||3000,()=>console.log('Jogo no ar na porta '+(process.env.PORT||3000)));
