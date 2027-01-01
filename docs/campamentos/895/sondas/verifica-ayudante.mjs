// La misma función de la app en módulo, desde disco y sin red.
// VILLA_895=/ruta/a/la/revision node docs/campamentos/895/sondas/verifica-ayudante.mjs
import {strict as assert} from 'node:assert';
import {mkdtemp,readFile,writeFile,unlink,rmdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {clasico895,confirma895} from './cuadros.mjs';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const base=resolve(process.env.VILLA_895||raiz);
const {chromium}=createRequire(join(raiz,'tests/package.json'))('playwright');
const hilo=await readFile(join(base,'app/static/detalle-3d.js'),'utf8');
assert.throws(()=>clasico895(hilo+'\nexport const nuevo=0;'));
const clasico=clasico895(hilo);
const carpeta=await mkdtemp(join(tmpdir(),'sonda-895-'));
const copia=join(carpeta,'local.html');
const html='<!doctype html><meta charset="utf-8"><title>895</title>';
const b=await chromium.launch();
let referencia;
try{
  await writeFile(copia,html);
  for(const local of [false,true]){
    const p=await b.newPage();
    await p.context().setOffline(true);
    const url='http://127.0.0.1/ensayo-895';
    if(!local)await p.route(url,r=>r.fulfill({body:html,contentType:'text/html'}));
    await p.goto(local?pathToFileURL(copia).href:url);
    const red=[];
    p.on('request',q=>{if(q.url().startsWith('http'))red.push('petición');});
    await p.addScriptTag({content:confirma895.toString()});
    const prueba=await p.evaluate(async({hilo,clasico})=>{
      const crea=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
      const m=crea(hilo),c=crea(clasico),malo=crea('self.onmessage=()=>self.postMessage([0,null])');
      const valida=url=>confirma895(url,new AbortController().signal);
      const recorre=async(url,op)=>{
        const w=new Worker(url,op);
        try{
          const entradas=[];
          for(const n of [3,10,32,64]){
            const pos=new Float32Array(n*n*3),indice=[];
            for(let j=0;j<n;j++)for(let i=0;i<n;i++){
              const k=n*j+i;
              pos.set([i,j,Math.sin(i*j*.015)],3*k);
              if(i&&j)indice.push(k-1,k-n-1,k-n,k-1,k-n,k);
            }
            const respuesta=await new Promise((bien,mal)=>{
              const reloj=setTimeout(()=>mal(Error('Sin respuesta')),15000);
              w.onmessage=q=>{clearTimeout(reloj);bien(q.data);};
              w.onerror=()=>{clearTimeout(reloj);mal(Error('Error de módulo'));};
              w.postMessage([n,{pos,indice:Uint32Array.from(indice)},1.2]);
            });
            entradas.push([respuesta[0],respuesta[1]===null?null:Array.from(respuesta[1])]);
          }
          return entradas;
        }finally{w.terminate();}
      };
      try{
        const bien=await valida(c),rechaza=!await valida(malo);
        const a=await recorre(m,{type:'module'}).catch(()=>null);
        return {bien,rechaza,a,b:await recorre(c)};
      }finally{for(const u of [m,c,malo])URL.revokeObjectURL(u);}
    },{hilo,clasico});
    assert(prueba.bien&&prueba.rechaza);
    if(!local)assert(prueba.a);
    if(prueba.a)assert.deepEqual(prueba.a,prueba.b);
    if(local)assert.deepEqual(prueba.b,referencia);
    else referencia=prueba.b;
    assert(prueba.b.some(q=>q[1]?.length));
    assert.deepEqual(red,[]);
    console.log(local?'Disco':'Origen local',prueba.a?'módulo disponible':'módulo rechazado','· índices',prueba.b.map(q=>q[1]?.length??0));
    await p.close();
  }
}finally{await b.close();await unlink(copia);await rmdir(carpeta);}
