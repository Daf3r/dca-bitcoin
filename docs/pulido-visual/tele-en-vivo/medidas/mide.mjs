import {resolve,dirname} from'node:path';
import {fileURLToPath,pathToFileURL} from'node:url';
import {readFileSync,writeFileSync}from'node:fs';
import {gzipSync}from'node:zlib';
import assert from'node:assert/strict';
const base=dirname(fileURLToPath(import.meta.url)),dir=resolve('valle3d/fuente'), lee=p=>readFileSync(p,'utf8');
const cli=pathToFileURL(resolve('valle3d/node_modules/esbuild/lib/main.js')).href;
const {build}=await import(cli);
const url=pathToFileURL(resolve('valle3d/mundos.mjs'));
const datos=lee(url).replaceAll('import.meta.url',JSON.stringify(url.href)).replace("from 'esbuild'","from "+JSON.stringify(cli)).replace('return { valle: (await valle([{ name:',"globalThis.prestaMontar=contents;return { valle: (await valle([{ name:");
const {delMundo,paraLaApp,archivoDe}=await import('data:text/javascript;base64,'+Buffer.from(datos).toString('base64'));
const fuente=lee(dir+'/galeria.js'), recorte=lee(resolve('valle3d/compilar.mjs')).split('\n').find(l=>l.startsWith('const sinNotas ='));
const sinNotas=Function(recorte+';return sinNotas')();
const res={mallas:[],peso:[]};
const escalas={foto:s=>s,vivo:s=>s.replace('72, 216','32, 86').replace('tramos: 60','tramos: 24').replace('w, h, 40, 50','w, h, 14, 20').replace('1, 220, 150','1, 48, 32').replace('1, 160, 90','1, 48, 28')};
const nombres=['telar','atril','torrecita','losa'];
const externo=(nivel,prueba=[])=>({name:'medidas',setup(b){
 b.onLoad({filter:/\/fuente\/galeria\.js$/},()=>({contents:escalas[nivel](fuente).split('export const GALERIA =')[0]+'\nexport { '+nombres.join(', ')+' };',resolveDir:dir}));
 b.onLoad({filter:/\/fuente\/presta\.js$/},()=>({contents:globalThis.prestaMontar,resolveDir:dir}));
 if(prueba.length)b.onLoad({filter:/\/fuente\/montar\.js$/},({path})=>({contents:lee(path)+'\nexport { '+prueba.join(', ')+" } from './galeria.js';",resolveDir:dir}));
}});
for(const nivel of Object.keys(escalas)) {
 const r=await build({stdin:{contents:"export * as T from 'three'; export {"+nombres.join(', ')+"} from './galeria.js';",resolveDir:dir},write:false,bundle:true,format:'esm',target:'es2022',plugins:[externo(nivel),delMundo('',{cocido:'aparte'})]});
 const vacio=new Proxy(()=>vacio,{get:(_o,k)=>k===Symbol.toPrimitive?()=>0:k==='width'?10:k==='data'?new Uint8ClampedArray(4):vacio});
 globalThis.document={createElement:()=>vacio,createElementNS:()=>vacio,hidden:false,fonts:{status:'loaded'}};
 const v=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
 const {T}=v;
 for(const pieza of nombres){
  const o=v[pieza](),medida={nivel,pieza,vert:0,tri:0,mallas:0,sombras:0,bytes:0};
  o.updateMatrixWorld(true);
  o.traverse(n=>{
   if(!n.isMesh)return;
   const g=n.geometry;
   medida.mallas++;medida.sombras+=+n.castShadow;medida.tri+=(g.index?.count||g.attributes.position.count)/3;
   medida.vert+=g.attributes.position.count;
   medida.bytes+=Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)+(g.index?.array.byteLength||0);
  });
  medida.tam=new T.Box3().setFromObject(o).getSize(new T.Vector3()).toArray().map(n=>+n.toFixed(1));
  res.mallas.push(medida);console.log(nivel,pieza,medida.tri,medida.mallas,medida.sombras,medida.bytes);
 }
}
writeFileSync(base+'/perfil.json',JSON.stringify(res,null,1));
for(const mapa of ['','reino','remiendo']){
 const fabricado=await paraLaApp(mapa);
 const real=lee(archivoDe(mapa)),pos=real.indexOf('*/\n')+3;
 assert.equal(real.substring(pos)===sinNotas(fabricado.valle),true,'desfase con el original');
 const licencia=real.slice(0,pos),total=gzipSync(real).length;
 for(const grupo of [['telar'],['atril'],['torrecita','losa'],nombres]){
  const {outputFiles}=await build({entryPoints:[dir+'/montar.js'],write:false,bundle:true,format:'esm',minify:true,legalComments:'none',supported:{'template-literal':false},target:'es2022',plugins:[externo('vivo',grupo),delMundo(mapa,{cocido:'aparte'})]});
  const ne=licencia+sinNotas(outputFiles[0].text),t=gzipSync(ne).length;
  const p={mapa:mapa||'valle',grupo:grupo.join('+'),incremento:ne.length-real.length,gzip:t-total,original:total,estimado:t};res.peso.push(p);console.log(p.mapa,p.grupo,p.gzip);
 }
 writeFileSync(base+'/perfil.json',JSON.stringify(res,null,1));
}
