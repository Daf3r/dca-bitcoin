import {origen as abreOrigen,compruebaHilo} from '../../932/sondas/origen.mjs';
// Las marcas se añaden al paquete de diagnóstico en memoria. El navegador se desconecta antes de montar.
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,join,resolve} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {relojDeCine} from '../../../../valle3d/reloj-de-cine.mjs';
import {sinTarjeta,appSinTarjeta} from '../../../../tests/sin_tarjeta.mjs';
import {cuentas} from '../../../../tests/cuentas.mjs';
import {observa} from './observa.mjs';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url)), arbol=process.env.VILLA_939?resolve(process.env.VILLA_939):raiz;
const {delMundo,MUNDOS,cocidoDe}=await import(pathToFileURL(join(arbol,'valle3d/mundos.mjs')).href);
const {chromium}=createRequire(raiz+'tests/package.json')('playwright');
const {build}=createRequire(raiz+'valle3d/package.json')('esbuild');
const mapa=process.argv[2]||'valle',m=mapa==='valle'?'':mapa;
assert(['valle',...MUNDOS].includes(mapa));
const posiciones=!!process.env.MATRIZ;
if(posiciones)assert(['no','si'].includes(process.env.MATRIZ));
const cuadros=Number(process.env.CUADROS||(posiciones?94:192)),hz=Number(process.env.HZ||(posiciones?60:180));
assert([60,120,144,180,240].includes(hz) && cuadros>=20 && cuadros<=1200 && Number.isInteger(cuadros));
const marcas=new Set();
const instrumenta={name:'origen939',setup(b){
  b.onLoad({filter:/\/fuente\/(montar|una-pieza|tren)\.js$/},({path})=>{
    let contents=readFileSync(path,'utf8');
    function marca(clave,antes,luego){
      if(contents.split(antes).length!==2)throw Error('Cambió la entrada de '+clave);
      contents=contents.replace(antes,luego);
      marcas.add(clave);
    }
    if(path.endsWith('montar.js')){
      const lago='const lago = agua(16, 16);';
      marca('espejo',lago,lago+' window.espejo939=()=>lago;');
    }else if(path.endsWith('una-pieza.js')){
      if(posiciones){
        const impulso='if (parada) return;';
        marca('abre',impulso,impulso+' if(window.motor939()&&'+String(process.env.MATRIZ==='si')+')for(const r of [...raices(),...bichos()])r.updateWorldMatrix(true,true);');
        const enlace='if (cerca) p.position.setFromMatrixPosition(cerca.matrixWorld);';
        marca('mira',enlace,enlace+' window.pos939(p,quien,cerca);');
      }
      const reutiliza=contents.includes('const j = igual ? antes : funde(l);');
      const junta=reutiliza?'const j = igual ? antes : funde(l);':'const j = funde(l);';
      marca('junta',junta,junta+' window.union939(!m.lista,l,j.p,'+(reutiliza?'igual':'false')+');');
    }else{
      marca('tren','haz(i, false); falta = 14;', 'const fin939=window.tren939(i,piezas[i][0].children[3]);haz(i, false);fin939(); falta = 14;');
    }
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
}};
const {outputFiles:[js]}=await build({
  stdin:{contents:"export {montar} from './montar.js';export {BufferGeometry} from 'three';",resolveDir:join(arbol,'valle3d/fuente')},
  plugins:[instrumenta,delMundo(m,{cocido:m && existsSync(cocidoDe(m))?'dentro':'crudo'})],
  write:false,bundle:true,format:'iife',globalName:'diagnostico939',minify:false,target:'es2022',legalComments:'none'
});
assert.equal(marcas.size,posiciones?5:3);
const hilo=readFileSync(join(arbol,'app/static/detalle-3d.js'),'utf8');
const b=await chromium.launch();
try{
  const p=await b.newPage({viewport:posiciones?{width:960,height:475}:{width:1910,height:946},deviceScaleFactor:1});
  await abreOrigen(p);
  const errores=[];
  p.on('pageerror',e=>errores.push(e.name));
  p.on('request',q=>{if(q.url().startsWith('http'))errores.push('Red')});
  await p.setContent('<canvas class="valle-3d"></canvas>');
  const verAyudante=await compruebaHilo(p);
  for(const f of [sinTarjeta,cuentas,appSinTarjeta])await p.evaluate(f);
  await p.evaluate(relojDeCine,posiciones?11:39640/3600);
  const fijo=posiciones||process.env.ORIGEN_939==='fijo';
  await p.evaluate(fija=>{
    __congela();
    if(fija){
      // Antes de montar, las páginas no tienen la misma edad. Igualar el origen evita que
      // (t + dt) - t redondee distinto al comparar coordenadas de doble precisión.
      const origen=2**20;
      __salta(origen-performance.now());
      if(performance.now()!==origen)throw Error('No se fijó la referencia de tiempo');
    }
    cuentas.reloj();
  },fijo);
  await p.addScriptTag({content:js.text});
  const cola=process.env.COLA_939==='1',retraso=Number(process.env.RETRASO_939||0);
  assert(Number.isSafeInteger(retraso)&&retraso>=0&&(!retraso||cola));
  const datos=await p.evaluate(observa,{mapa,cuadros,hz,hilo,posiciones,cola,retraso,modo:process.env.MODO||'no'});
  if(fijo)datos.origen=2**20;
  assert(datos.entregas.every(([paso,id],i)=>id===i+1&&paso>=0));
  assert.equal(datos.pintados.length,datos.conteo);
  assert.equal(datos.pintados.reduce((s,r)=>s+r[1],0),datos.total.triangulos);
  assert.equal(datos.pintados.reduce((s,r)=>s+r[0],0),datos.total.dibujos);
  assert.deepEqual(errores,[]);
  assert(datos.alAbrir && datos.programas>0 && datos.enDibujo>0);
  const u=datos.uso;
  assert.equal(u.enlaces,datos.programas);
  assert.equal(u.antes,u.primero+u.detras+u.despues+u.sinEstreno);
  assert(datos.detalles.some(q=>q.uniones.length));
  assert(datos.detalles.every(q=>q.fuera>=0 && q.huesos<=q.T));
  console.log(JSON.stringify({...datos,ayudante:await verAyudante()}));
  const exige=process.env.CUMPLE;
  if(exige){
    assert(['1','B5','B6'].includes(exige));
    const pasos=datos.detalles.flatMap(q=>q.lejos);
    assert(pasos.length>0&&pasos.every(q=>q.unidas>0),'No se probó el montaje con formas unidas');
    assert.deepEqual(pasos.map(q=>q.i),[0,1,2,3],'No se prepararon las cuatro piezas en orden');
    if(exige==='B6'){
      const estrenos=datos.detalles.filter(q=>q.vagones.length);
      assert.equal(estrenos.length,4);
      assert(estrenos.every(q=>q.reutilizadas.length===1&&q.reutilizadas[0].lejos&&
        !q.reutilizadas[0].prueba&&!q.uniones.some(z=>z.lejos)),'Se reconstruyó la forma de lejos');
    }else assert.equal(pasos.reduce((s,q)=>s+q.cambiadas,0),0,'Se alteró la versión de lejos al construir la de cerca');
  }
}finally{await b.close()}
