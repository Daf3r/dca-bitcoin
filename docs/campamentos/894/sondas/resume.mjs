// node docs/campamentos/894/sondas/resume.mjs /tmp/color-*.jsonl
// Un TSV con una fila por pasada y otra por contraste, sin información del equipo.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const completas=process.env.COMPLETA_894==='1';
const listas=process.argv.slice(2),vistas=new Set();
assert(listas.length);
const fila=(...a)=>console.log(a.join('\t'));
fila('mapa','equipo','clima','operación','envíos','triángulos','píxeles con cambio',
  'suma de cambios','diferencias frente a A','bytes de textura respecto a A');
for(const archivo of listas){
  const q=readFileSync(archivo,'utf8').trim().split('\n').map(l=>JSON.parse(l));
  const {mapa,pantalla}=q[0];
  assert.equal(q[0].fase,'pantalla');
  assert.equal(q.at(-1).fase,'fin');
  assert(q.every(r=>r.mapa===mapa&&r.pantalla===pantalla),'Se mezclaron dos vistas');
  if(completas){
    const clave=mapa+' '+pantalla;
    assert(!vistas.has(clave),'Vista duplicada '+clave);
    vistas.add(clave);
    assert.deepEqual(q.slice(1,-1).map(o=>o.clima+' '+o.fase).sort(),
      ['seco','lluvia','noche'].flatMap(t=>['sombra','color','contrastes'].map(f=>t+' '+f)).sort());
  }
  const impresos=new Set();
  for(const x of q.slice(1,-1)){
    assert.equal(mapa,x.mapa);assert.equal(pantalla,x.pantalla);
    const imprime=(...a)=>fila(mapa,pantalla,x.clima,...a);
    const clave=x.clima+' '+x.fase;
    assert(!impresos.has(clave),clave+' repetida');
    impresos.add(clave);
    if(x.fase==='sombra'){
      const a=x.pruebas[0],lado=q[0].sombra;
      assert.deepEqual(x.pruebas.map(t=>t.modo),['base','copia','dos','vuelta']);
      assert.deepEqual(x.pruebas.map(t=>a.bytes-t.bytes),[0,3*lado**2,6*lado**2,0]);
      for(const t of x.pruebas){
        imprime('sombra '+t.modo,'','','','',t.distintos,t.bytes-a.bytes);
        assert.equal(t.distintos,0);
      }
    }else if(x.fase==='color'){
      for(const [paso,w] of Object.entries(x.totales)){
        const s=x.superficie.find(a=>a.paso===paso);
        if(s)assert(s.cambios>=s.unicos && s.unicos<=s.an*s.al);
        imprime(paso,w.ll,w.tri,s?.unicos,s?.cambios,'','');
        const sub=new Map();
        for(const o of x.registros.filter(o=>o.paso===paso)){
          const k=o.clase;
          const f=sub.get(k)||{ll:0,tri:0,n:0};
          f.ll+=o.ll;f.tri+=o.tri;f.n+=o.cambios||0;
          sub.set(k,f);
        }
        const suma=k=>[...sub.values()].reduce((z,r)=>z+r[k],0);
        assert.equal(suma('ll'),w.ll);
        assert.equal(suma('tri'),w.tri);
        if(s)assert.equal(suma('n'),s.cambios);
        for(const [k,y] of sub)imprime(paso+' '+k,y.ll,y.tri,'',s?y.n:'','','');
      }
    }else if(x.fase==='contrastes'){
      assert.equal(x.control,0);
      assert.deepEqual(x.a,x.vuelta);
      if(completas){
        const {ll,tri}=q.find(y=>y.fase==='color'&&y.clima===x.clima).totales.principal;
        assert.deepEqual([ll,tri],[x.a.ll,x.a.tri]);
      }
      imprime('A',x.a.ll,x.a.tri,'','',0,'');
      for(const z of x.resultados)
        imprime([z.nombre,z.recuento?.minimo].filter(Boolean).join(' '),z.ll,z.tri,'','',z.distintos,'');
    }else throw Error(x.fase);
  }
}
