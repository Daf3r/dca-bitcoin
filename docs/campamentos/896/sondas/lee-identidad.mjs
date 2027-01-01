// Un control distinto de exigir que se suelte todo en un solo cierre.
// La siguiente vista debe usar las mismas formas y bloques que sobrevivieron.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const s=readFileSync(process.argv[2]||0,'utf8').trim().split(/\r?\n/).map(l=>JSON.parse(l));
const {vueltas,primero,modo,dibujo}=s[0];
assert(modo==='visita'&&s[2].destino==='orilla'&&s.at(-1).fase==='fin'&&vueltas>=2);
assert.equal(s.length,vueltas*4+4);
const cortes=[];
for(let i=1;i<=vueltas;i++){
  const t=s.slice(4*i-1,4*i+3);
  assert.deepEqual(t.map(x=>x.fase),['vista','apagado','espera','reinicio']);
  for(const q of t){
    assert(q.i===i&&q.mapa===primero&&q.dibujo===dibujo&&q.identidad.visita===i);
    assert(q.documentos===1&&q.fallos===0&&q.fuera===0);
    const h=q.identidad;
    assert(['formas','bloques','bytes','formasVista','bloquesVista','formasRepetidas','bloquesRepetidos','bytesRepetidos','ajenas']
      .every(k=>Number.isSafeInteger(h[k])&&h[k]>=0));
    assert(h.formas+h.bloques===h.formasVista+h.bloquesVista+h.ajenas);
    if(q.fase==='vista')assert(h.formas>0&&h.bloques>0&&h.bytes>0);
    if(q.fase==='espera'||q.fase==='reinicio'){
      assert.equal(h.numeros.length,h.formas);
      assert.equal(h.posiciones.length,h.formas);
      assert.equal(h.indices.length,h.bloques);
      assert.equal(new Set([...h.numeros,...h.indices]).size,h.formas+h.bloques);
      assert(q.anteriores.every(x=>x.length===0),'Quedan referencias a un motor anterior');
    }
  }
  const [vista,,espera,reinicio]=t.map(q=>q.identidad);
  const anterior=cortes.at(-1);
  if(anterior){
    assert.equal(vista.ajenas,0,'En la nueva visita quedan objetos que no se usan');
    assert.equal(vista.formasRepetidas,anterior.formas,'Faltan formas de la visita anterior');
    assert.equal(vista.bloquesRepetidos,anterior.bloques,'Faltan bloques de la visita anterior');
    assert.equal(vista.bytesRepetidos,anterior.bytes);
    assert.deepEqual(reinicio.numeros,anterior.numeros,'Cambia la identidad de las formas retenidas');
    assert.deepEqual(reinicio.indices,anterior.indices,'Cambia la identidad de los bloques retenidos');
    assert.equal(reinicio.bytes,anterior.bytes,'Cambia el tamaño retenido');
  }
  assert.deepEqual(espera.numeros,reinicio.numeros);
  assert.deepEqual(espera.indices,reinicio.indices);
  assert.equal(espera.bytes,reinicio.bytes);
  cortes.push(reinicio);
  console.log(JSON.stringify({mapa:primero,dibujo,i,formas:vista.formas,bloques:vista.bloques,
    recuperadas:vista.formasRepetidas,formasTrasCierre:reinicio.formas,bloquesTrasCierre:reinicio.bloques,
    bytesTrasCierre:reinicio.bytes,posiciones:reinicio.posiciones}));
}
