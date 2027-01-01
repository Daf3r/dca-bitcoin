// node docs/campamentos/897/sondas/comparar.mjs /tmp/gesto.jsonl /tmp/gesto
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
const [ruta,dir]=process.argv.slice(2);
assert(ruta && dir,'Falta el registro o la carpeta de trazas');
const [inicio,...filas]=readFileSync(ruta,'utf8').trim().split('\n').map(l=>JSON.parse(l));
assert.equal(inicio.zona,'arriba');
assert(inicio.continuo && inicio.mapa===inicio.mundo);
assert.equal(filas.length,3);
const inversa=filas[1].variante==='hereda';
assert.deepEqual(filas.map(q=>q.variante),['normal',inversa?'hereda':'local','normal']);
const grupos=['principal','pasos','desde','hasta','real','an','al','nivel','mini','pideIO','entregaIO','pideRO','entregaRO'];
for(const [i,q] of filas.entries()){
  const {nombre}=q;
  assert(/^[a-z0-9-]+$/i.test(nombre) && nombre===[inicio.mundo,inicio.modo,inicio.zona,inicio.numero,i,q.variante].join('-'));
  assert(q.comparable && q.recalculos>0 && q.mini===2 && q.principal>0,nombre);
  assert(!q.estaciones && !q.errores && !q.lienzo && !q.oculto && !q.fuera && !q.detenciones,nombre);
  assert(q.scroll===inicio.numero && q.pasos===inicio.numero && q.retenidas>0,nombre);
  for(const k of grupos)assert.equal(q[k],filas[0][k],nombre+' '+k);
  const {traceEvents}=JSON.parse(gunzipSync(readFileSync(join(dir,nombre+'.json.gz'))));
  const observado={};
  let conNodos=0,total=0;
  for(const e of traceEvents){
    assert(e.cat==='897'&&e.ph==='X'&&e.ts>=0&&e.dur>=0);
    observado[e.name]=(observado[e.name]||0)+1;
    if(e.name==='UpdateLayoutTree' && e.args?.nodos!==undefined){
      conNodos++;total+=e.args.nodos;
    }
  }
  assert.deepEqual(observado,q.contadores,nombre);
  assert(observado.UpdateLayoutTree && observado['b897-inicio']===1 && observado['b897-fin']===1,nombre);
  if(conNodos){
    assert.equal(conNodos,observado.UpdateLayoutTree,nombre);
    assert.equal(total,q.recalculos,nombre);
  }
  if(i===1){
    const {antes,despues}=q.posiciones;
    assert.deepEqual(antes.map(v=>v.slice(1)),despues.map(v=>v.slice(1)),nombre);
    assert.equal(antes[0][0]===antes[1][0],inversa);
    assert.equal(despues[0][0]!==despues[1][0],inversa);
  }
}
const [a,b,c]=filas.map(q=>q.recalculos);
const secuencia=k=>filas.map(q=>q.contadores[k]||0);
console.log(JSON.stringify({mundo:inicio.mundo,modo:inicio.modo,estilo:[a,b,c],
 ...(inversa?{prueba:'normal,hereda,normal'}:{}),
 reduccionPorCiento:Math.round(1000*(1-(inversa?(a+c)/(2*b):2*b/(a+c))))/10,disposicion:secuencia('Layout'),
 pintura:secuencia('Paint'),raster:secuencia('RasterTask'),entrega:secuencia('Commit'),
 capas:filas.map(q=>q.capas),consultaPausa:filas.map(q=>q.pausas)}));
