// VILLA_937=/ruta/de/una/copia node docs/campamentos/937/sondas/cierre-tarde.mjs
// El montaje viejo no debe afectar a una apertura nueva que ya dispone del mismo módulo.
import {strict as assert} from 'node:assert';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const base=process.env.VILLA_937?resolve(process.env.VILLA_937):fileURLToPath(new URL('../../../../',import.meta.url));
const fuente=join(base,'valle3d','fuente','tortuga','atras-tarde.js');
const {deAtras,OLAS,ATRAS}=await import(pathToFileURL(fuente));
const vacia=OLAS.al,grupo=()=>vacia.clone(false);
let anade=0,actualiza=0;
const piezas={olas:()=>{anade++;return grupo();}};
const montaje=({hay,trae})=>deAtras(()=>grupo(),{hay,trae});
const listo=()=>montaje({hay:()=>piezas,trae:()=>assert.fail('Descarga duplicada')});
const retira=g=>g.userData.suelta?.();
const empieza=()=>{
  let llega;
  const pedido=new Promise(si=>{llega=si;});
  const g=montaje({hay:()=>null,trae:()=>pedido});
  g.userData.mira(true,()=>actualiza++);
  return {g,termina:async()=>{llega(piezas);await pedido;await Promise.resolve();}};
};

assert(!ATRAS.libre());
const a=empieza(),grupoA=OLAS.al;
retira(a.g);
await a.termina();
assert.equal(anade,0,'Se construyó la playa después del cierre');
assert.equal(actualiza,0);
assert.equal(grupoA.children.length,0);
assert.equal(OLAS.al,vacia);
assert(!ATRAS.libre());

const b=empieza(),grupoB=OLAS.al;
const c=listo(),grupoC=OLAS.al;
assert.notEqual(grupoB,grupoC);
retira(b.g);
await b.termina();
assert.equal(OLAS.al,grupoC);
assert.equal(grupoC.children.length,1);
assert.equal(grupoB.children.length,0);
assert(ATRAS.libre());
assert.equal(actualiza,0);
assert.equal(anade,1);
c.userData.mira(false);
assert(!ATRAS.libre());
c.userData.mira(true);
assert(ATRAS.libre());
retira(c);
retira(c);
assert.equal(OLAS.al,vacia);
assert(!ATRAS.libre());

const d=empieza();
await d.termina();
assert.equal(anade,2);
assert.equal(actualiza,1);
assert(ATRAS.libre());
retira(d.g);
assert.equal(OLAS.al,vacia);
assert(!ATRAS.libre());
console.log('Bien · cierre durante la carga, reapertura, cierre repetido y carga normal');
