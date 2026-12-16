// Tiny local helper: receives a recorded video from the trailer page and saves it into ../trailer/.
// Only listens on 127.0.0.1, only accepts plain file names.
const http=require('http'),fs=require('fs'),path=require('path');
const out=path.join(__dirname,'..','trailer');fs.mkdirSync(out,{recursive:true});
http.createServer((q,r)=>{
  const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'*','Access-Control-Allow-Private-Network':'true'};
  if(q.method==='OPTIONS'){r.writeHead(204,cors);return r.end()}
  const u=new URL(q.url,'http://x'),name=u.searchParams.get('name')||'';
  if(q.method!=='POST'||!/^[\w.-]+$/.test(name)){r.writeHead(400,cors);return r.end('bad')}
  const ws=fs.createWriteStream(path.join(out,name));q.pipe(ws);
  ws.on('finish',()=>{r.writeHead(200,cors);r.end('saved '+name);console.log('saved',name,fs.statSync(path.join(out,name)).size)});
}).listen(5174,'127.0.0.1',()=>console.log('save server on 5174'));
