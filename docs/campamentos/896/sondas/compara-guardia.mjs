// Dos aplicaciones ya compiladas. No se fuerza la cámara para que recorran
// destinos iguales. Contar explícitamente los desacuerdos impide atribuirlos a B.
import assert from 'node:assert/strict';
import {ventana} from './ventana.mjs';
const archivos=process.argv.slice(2);
assert.equal(archivos.length,2);
const [a,b]=archivos.map(f=>ventana(f,720));
const {mundo,version,paso}=a;
const perfil=q=>[q.mundo,q.version,q.paso,...q.cortes.map(c=>[c.ancho,c.alto,c.nivel])];
assert.deepEqual(perfil(a),perfil(b));
const difieren=a.avances.filter(({vistas},i)=>vistas.join('|')!==b.avances[i].vistas.join('|')).map(x=>x.minuto);
const pares=[a,b].map(q=>({sinReferencia:q.sin,cuadros:q.cortes.at(-1).cuadros3d}));
console.log(JSON.stringify({mundo,version,paso,pares,muestras:a.avances.length,difieren}));
