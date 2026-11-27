const fs=require('node:fs'),net=require('node:net'),http=require('node:http'),crypto=require('node:crypto');
const {activity}=require('./presence.cjs');
const config=JSON.parse(fs.readFileSync(__dirname+'/config.json','utf8'));
if(!/^\d{17,22}$/.test(config.applicationId)){console.error('Укажите Application ID в bridge/config.json. См. README.md');process.exit(1);}
let socket,ready=false,connecting=false,message='Ожидание Discord',lastKey='',owner,lastSeen=0,current=null;
function frame(op,data){const b=Buffer.from(JSON.stringify(data)),h=Buffer.alloc(8);h.writeUInt32LE(op);h.writeUInt32LE(b.length,4);return Buffer.concat([h,b]);}
function send(a){if(!ready)return;socket.write(frame(1,{cmd:'SET_ACTIVITY',args:{pid:process.pid,activity:a},nonce:crypto.randomUUID()}));}
function connect(n=0){
 if(n>9){connecting=false;return;} connecting=true;
 const s=net.createConnection('\\\\?\\pipe\\discord-ipc-'+n);let buffer=Buffer.alloc(0),opened=false;
 s.setTimeout(5000,()=>{if(!ready)s.destroy();});
 s.on('connect',()=>{opened=true;socket=s;s.write(frame(0,{v:1,client_id:config.applicationId}));});
 s.on('data',chunk=>{buffer=Buffer.concat([buffer,chunk]);while(buffer.length>=8){const op=buffer.readUInt32LE(0),len=buffer.readUInt32LE(4);if(len>1048576){s.destroy();return;}if(buffer.length<8+len)return;const raw=buffer.subarray(8,8+len);buffer=buffer.subarray(8+len);let p;try{p=JSON.parse(raw);}catch{continue;}if(op===3)s.write(frame(4,p));if(op===2){message=JSON.stringify(p);s.destroy();}if(p.evt==='READY'){ready=true;connecting=false;message='Готов к воспроизведению';lastKey='';send(current);}if(p.evt==='ERROR'){message=JSON.stringify(p.data);console.error(message);}}});
 s.on('error',()=>{});s.on('close',()=>{if(socket===s){ready=false;message='Ожидание Discord';}if(!opened)connect(n+1);else connecting=false;});
}
const server=http.createServer((req,res)=>{
 if(req.headers.host!=='127.0.0.1:18765'||req.headers.authorization!=='Bearer '+config.token){res.writeHead(403);res.end();return;}
 if(req.method!=='POST'||!['/presence','/status'].includes(req.url)){res.writeHead(404);res.end();return;}
 let body='';req.on('data',c=>{body+=c;if(body.length>16384)req.destroy();});req.on('end',()=>{try{
 const p=JSON.parse(body);if(req.url==='/presence'){
 if(p.playing||owner===p.tab||Date.now()-lastSeen>20000){owner=p.tab;lastSeen=Date.now();current=activity(p);const key=JSON.stringify(current);if(key!==lastKey){send(current);lastKey=key;}}
 }
 res.setHeader('Content-Type','application/json');res.end(JSON.stringify({connected:ready,message}));
 }catch{res.writeHead(400);res.end();}});
});
server.on('error',e=>{console.error(e.message);process.exit(1);});server.listen(18765,'127.0.0.1',()=>console.log('SoundCloud Presence: мост запущен. Не закрывайте это окно.'));
setInterval(()=>{if(!ready&&!connecting)connect();if(current&&Date.now()-lastSeen>20000){current=null;lastKey='';send(null);}},5000);connect();
