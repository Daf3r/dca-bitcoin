import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {qrVisita} from '../app/static/qr-visita.js';

// Vectores de referencia generados con python-qrcode 8.2 en modo byte,
// corrección M, sin optimización y máscaras 4, 2, 2 y 2, en ese orden.
const referencia=[
  ['valle.test',5,'', 'a1900a6c4007b580dffb15a0e8968bc8d642ea45f44f0645c00175b6f3fd7166'],
  ['paisaje-entre-los-pinos.valle.test',6,'.ocaso','6bcaa2bb50e9a60f83902eaba4d84701126953ae831a75184d082700c9c0217a'],
  ['un-largo-camino-por-la-cordillera.'.repeat(3)+'valle.test',10,'','8bd7c48c0a0a354265cabe8be9903abbf44efe4fd0fb0e08ea76e3d20e2eef68'],
  ['colina-del-parque-de-los-abedules-en-flor.'.repeat(5)+'valle.test',14,'.ocaso','7ec3078da052f7449ff20175a3dd02cab319e371d9d89d4a64e535603893fc2a'],
];
for(const [dominio,version,modo,esperado] of referencia){
  const enlace=`https://${dominio}/visita#${'aB17-_Z'.repeat(6)+'2'}${modo}`;
  const matriz=qrVisita(enlace);
  const ancho=17+4*version;
  assert.equal(matriz.length,ancho);
  assert.ok(matriz.every(f=>f.length===ancho&&f.every(x=>x===0||x===1)));
  const huella=createHash('sha256');
  for(const fila of matriz) huella.update(fila);
  assert.equal(huella.digest('hex'),esperado,`QR v${version} · datos, paridad, máscara y alineación`);
}
assert.equal(qrVisita(''),null);
assert.equal(qrVisita('x'.repeat(363)),null);
assert.equal(qrVisita('á'),null);
console.log('303 · Cuatro matrices de referencia para direcciones cortas y largas');
