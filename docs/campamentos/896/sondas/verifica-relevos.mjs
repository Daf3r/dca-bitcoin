// Recibe el prefijo del conjunto, por ejemplo /tmp/prueba o /tmp/referencia.
// Los mapas se leen del catálogo de la revisión que se quiere verificar.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const raiz=process.env.VILLA_896||fileURLToPath(new URL('../../../../',import.meta.url));
const {LISTOS}=await import(pathToFileURL(resolve(raiz,'app/static/mapa.js')).href);
const mapas=LISTOS.map(q=>q.id);
assert(mapas.length>1&&new Set(mapas).size===mapas.length);
const prefijos=process.argv.slice(2);
assert(prefijos.length>0&&new Set(prefijos).size===prefijos.length);
let navegador,telefono;
for(const prefijo of prefijos){
  const abre=(modo,id)=>{
    const ruta=prefijo+'-'+modo+'-'+id+'.jsonl';
    const q=readFileSync(ruta,'utf8').trim().split('\n').map(s=>JSON.parse(s));
    assert(q.every(r=>r.modo===modo&&r.dibujo==='reservas'),ruta);
    const p=q.shift();
    assert.equal(p.fase,'inicio');
    assert.equal(q.pop().fase,'fin');
    assert.equal(p.primero,id);
    assert.equal(p.vueltas,modo==='mapas'?2:1);
    navegador??=p.version;
    telefono??=p.movil;
    assert.equal(p.version,navegador);
    assert.equal(p.movil,telefono);
    for(const z of q){
      assert.equal(z.fallos,0,ruta);
      assert.equal(z.fuera,0,ruta);
    }
    return q;
  };
  const dibuja=z=>{
    assert.equal(z.vivo,true,z.fase);
    assert.equal(z.lienzos,1);
    assert.equal(z.altas-z.bajas,1);
    assert(z.geometrias>0&&z.texturas>0&&z.cuadros>0);
    assert(z.gl.vivos.Buffer>0&&z.gl.vivos.Texture>0&&z.gl.vivos.Program>0);
    assert.deepEqual(z.gl.formatos,{});
  };
  const ruta=abre('mapas',mapas[0]);
  assert.equal(ruta.length,2*mapas.length+1);
  for(const [i,z] of ruta.entries()){
    assert.equal(z.mapa,mapas[i%mapas.length]);
    assert.equal(z.fase,i?'mapa':'base');
    assert.equal(z.i,i);
    assert.equal(z.documentos,i+1);
    assert(z.tele);
    assert(!z.perdidas);
    dibuja(z);
  }
  const recuperados=[];
  for(const id of mapas){
    const q=abre('perdida',id);
    assert.deepEqual(q.map(z=>z.fase),['base','sin contexto','tras restaurar','recuperado']);
    const [base,sin,tras,fin]=q;
    assert(q.every(z=>!z.tele&&z.documentos===1&&z.mapa===id));
    assert(!base.perdidas&&sin.perdidas===1);
    dibuja(base);
    dibuja(fin);
    // En este recorrido la app sustituye el contexto. No confundir la llegada
    // de la portada con la restauración del lienzo anterior o con un paso manual.
    assert.equal(base.altas,1);
    assert(tras.vivo||tras.lienzos!==0,'Se utilizó el mando de recuperación manual');
    dibuja(tras);
    for(const etapa of [sin,tras,fin]){
      assert.equal(etapa.perdidas,1);
      assert.equal(etapa.altas,2);
      assert.equal(etapa.bajas,1);
      assert.equal(etapa.lienzos,1);
      assert.deepEqual(etapa.anteriores,[[]],'Sobrevive un objeto del montaje anterior en '+id);
    }
    recuperados.push({id,antesDeRestaurar:sin.vivo&&sin.altas===2&&sin.lienzos===1,
      avisoRestauracion:fin.restauradas,dibujos:fin.cuadros});
  }
  console.log(JSON.stringify({navegador,telefono,cambios:ruta.length-1,recuperados}));
}
