// El origen elegido para el grupo no es la posición de cada rueda. Se comprueba por separado.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

function serie(f){
  const q=JSON.parse(readFileSync(f,'utf8'));
  assert(q.hz===60&&q.ancho===960&&q.alto===475);
  const pasos=q.detalles.filter(p=>p.pos?.length);
  assert.deepEqual(pasos.map(p=>p.i),[41,42,43,56,57,58,71,72,73,86,87,88]);
  return {mapa:q.mapa,pasos};
}
const [original,ruedas,sincronizado,ejes]=process.argv.slice(2).map(serie);
assert(original&&ruedas&&sincronizado,'Uso: node posiciones.mjs base.json b5.json sincronizado.json [b6.json]');
assert([ruedas,sincronizado,...(ejes?[ejes]:[])].every(q=>q.mapa===original.mapa));
const grupos=paso=>{
  const indexados=new Map(paso.pos.map(p=>[JSON.stringify(p.slice(0,4)),p.slice(4)]));
  assert.equal(indexados.size,paso.pos.length,'Hay dos grupos con las mismas propiedades');
  return indexados;
};
const salida=[];
for(const [i,p] of original.pasos.entries()){
  const a=grupos(p),b=grupos(ruedas.pasos[i]),c=grupos(sincronizado.pasos[i]);
  const d=ejes&&grupos(ejes.pasos[i]);
  const cambios=[];
  for(const [k,[cerca,xyz,visible]] of a){
    const [j,otra,ve]=b.get(k);
    assert.equal(j,cerca);
    assert.equal(ve,visible);
    const delta=Math.hypot(...xyz.map((x,n)=>x-otra[n]));
    if(delta){
      const [tanda,piezas]=JSON.parse(k);
      assert.equal(tanda,'lejos');
      cambios.push({piezas,delta});
    }
    assert.deepEqual(c.get(k),a.get(k),'La actualización de matrices no recuperó la referencia');
  }
  const extra=[...b.keys()].filter(k=>!a.has(k));
  assert.equal(extra.length,Number(i%3===0));
  if(extra.length)assert.deepEqual(JSON.parse(extra[0]).slice(0,3),['lejos',4,false]);
  assert.deepEqual([...b.keys()],[...c.keys()]);
  if(d)assert.deepEqual(d,a,'La nueva versión debe conservar todos los orígenes');
  assert.equal(cambios.length,[1,2,0][i%3]);
  salida.push({cuadro:p.i,extra:extra.length,cambios});
}
console.log(JSON.stringify({mapa:original.mapa,salida}));
