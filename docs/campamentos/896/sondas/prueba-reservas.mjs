// Control positivo del muestreo. El sitio local solo guarda un arreglo
// desechable. Las salidas contienen cantidades, sin la ruta del servidor.
import {createRequire} from 'node:module';
import {observaReservas} from './reservas-js.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
const {chromium}=createRequire(new URL('../../../../tests/package.json',import.meta.url))('playwright');
const server=createServer((q,r)=>{
 if(q.url.startsWith('/local.js')){
  r.setHeader('content-type','text/javascript');
  r.end('function crece(){window.lista=Array.from({length:165000},(_,i)=>({v:i,d:i*2}));}');
 }else{r.setHeader('content-type','text/html');r.end('<script src="/local.js?prueba=x"></script>')}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/';
let b;
try{
 b=await chromium.launch({args:['--disable-gpu']});
 const p=await b.newPage(),c=await p.context().newCDPSession(p);
 await p.goto(url);
 const lee=await observaReservas(c,url);
 for(const i of [0,1,2]){
  if(i===1)await p.evaluate(()=>crece());
  if(i===2)await p.evaluate(()=>{window.lista=null;});
  await c.send('HeapProfiler.collectGarbage');
  await c.send('HeapProfiler.collectGarbage');
  const q=await lee(i===2),datos=q.lista.filter(x=>x.sitio[0]==='local.js');
  assert(!JSON.stringify(q).includes('prueba=x')&&!JSON.stringify(q).includes('http'));
  const total=datos.reduce((a,b)=>a+b.bytes,0);
  console.log(i,q.bytes,q.muestras,total);
  if(i===1)assert(total>1000000);
  else assert(total<100000);
 }
}finally{await b?.close();server.close()}
