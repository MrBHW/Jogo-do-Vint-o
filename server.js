const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const {admin,jogadores,temas}=require('./jogadores.js'),perguntas=require('./perguntas.js'),criarJogo=require('./motor.js');
const RAIZ=path.join(__dirname,'public');
const TIPO={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.woff2':'font/woff2'};
/* se o envio ao GitHub perder as pastas, os arquivos ficam soltos ao lado deste: procura ali pelo nome, menos os que guardam códigos e respostas */
const SECRETO=new Set(['server.js','motor.js','arbitro.js','perguntas.js','jogadores.js']);
const acha=(f,cb)=>fs.readFile(f,(e,d)=>{const n=path.basename(f);
  if(!e||SECRETO.has(n.toLowerCase())||!TIPO[path.extname(n)])return cb(e,d);
  fs.readFile(path.join(__dirname,n),cb)});
const srv=http.createServer((req,res)=>{
  let p;try{p=decodeURIComponent(req.url.split('?')[0])}catch{res.writeHead(400).end();return}
  const f=path.normalize(path.join(RAIZ,p==='/'?'index.html':p));
  if(!f.startsWith(RAIZ+path.sep)){res.writeHead(403).end();return}
  acha(f,(e,d)=>{if(e){res.writeHead(404).end('Não encontrado');return}
    /* marca feita do conteúdo: depois de uma atualização, o navegador baixa de novo só o que mudou */
    const x=path.extname(f),m='"'+crypto.createHash('sha1').update(d).digest('hex').slice(0,16)+'"',cab={'Cache-Control':/webp|mp3|woff2/.test(x)?'public,max-age=3600':'no-cache',ETag:m};
    if((req.headers['if-none-match']||'').includes(m)){res.writeHead(304,cab).end();return}
    res.writeHead(200,{...cab,'Content-Type':TIPO[x]||'application/octet-stream'});res.end(d)});
});
const wss=new WebSocketServer({server:srv,maxPayload:2048}), sala=new Map(); /* id -> conexão */
const manda=(ws,m)=>{if(ws.readyState===1)ws.send(JSON.stringify(m))};
const jogo=criarJogo({jogadores,temas,perguntas,aoMudar(){for(const[id,ws]of sala)manda(ws,{t:'estado',e:jogo.visao(id)})},
  /* corrida: 20 vezes por segundo, a mesma mensagem para todos. Quem está com a conexão entupida pula a vez */
  aoCorrida(m){const s=JSON.stringify(m);for(const ws of sala.values())if(ws.readyState===1&&(m.t!=='c'||ws.bufferedAmount<20000))ws.send(s)}});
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
    }else try{if(id==='admin')jogo.admin(m);else if(id)jogo.jogador(id,m)}catch(e){console.error(e)}
  });
  ws.on('close',()=>{if(id&&sala.get(id)===ws){sala.delete(id);if(id!=='admin')jogo.conecta(id,false)}});
});
/* derruba conexões mortas (celular que perdeu o sinal) */
setInterval(()=>{for(const ws of wss.clients){if(!ws.vivo){ws.terminate();continue}ws.vivo=false;ws.ping()}},45000);
/* um erro inesperado fica anotado, mas não derruba a partida (os pontos vivem na memória do servidor) */
process.on('uncaughtException',e=>console.error(e));
srv.listen(process.env.PORT||3000,()=>console.log('Jogo no ar na porta '+(process.env.PORT||3000)));
