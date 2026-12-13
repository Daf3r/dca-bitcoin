// 213 · Cuenta candidatos y descartes dentro de una copia del módulo SVG.
// El comparador ejecuta el original con la misma geometría (incluidas las
// cajas de texto) y comprueba cada coordenada devuelta en cada dibujo.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina, servidor} from './segunda_base.mjs';

function comparar(codigo) {
  const inicio = codigo.indexOf('export function sitioOsos(geo) {');
  const fin = codigo.indexOf('\n}', inicio) + 2;
  assert.ok(inicio >= 0 && fin > inicio);
  const original = codigo.slice(inicio, fin);
  const causas = ['bordes','textos','apoyo','sendero','silueta'];
  let prueba = original.replace('export function sitioOsos(geo)', 'function medir(geo, m)')
    .replace('cand.sort(', 'm.candidatos=cand.length; cand.sort(')
    .replace('const [x, y] = cand[ci];','m.visitados++; const [x, y] = cand[ci];')
    .replace("const cabe = (x, y, s, quien, z) => {", "const cabe = (x, y, s, quien, z) => { m.intentos++;")
    .replace('for (const [px, py] of senda) {', 'for (const [px, py] of senda) { m.distancias++;');
  const inicioCabe = prueba.indexOf('const cabe =');
  assert.ok(inicioCabe > 0);
  let i=0;
  prueba = prueba.slice(0,inicioCabe)+prueba.slice(inicioCabe).replaceAll('return false;',()=>`{ m.${causas[i++]}++; return false; }`);
  assert.equal(i,causas.length);
  const parche=`
    ${original.replace('export function sitioOsos','function base')}
    ${prueba}
    window.registroNieve=[];
    export function sitioOsos(geo) {
      const m={candidatos:0,visitados:0,intentos:0,distancias:0,bordes:0,textos:0,apoyo:0,sendero:0,silueta:0};
      const real=base(geo);
      const medido=medir(geo,m);
      m.iguales=JSON.stringify(real)===JSON.stringify(medido);
      m.osos=real?.lista?.length??0;
      m.zona=real?.zona??'sin grupo';
      window.registroNieve.push(m);
      return real;
    }
  `;
  return codigo.slice(0,inicio) + parche + codigo.slice(fin);
}

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  for(const [width,height] of [[390,852],[320,740],[1440,900]]) {
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height,muestra:true,efectos:'ninguno',
      config:width===320 ? {letra:'muy-grande'} : {}});
    p.setDefaultTimeout(45000);
    try {
      await p.route(/\/arte-osos\.js\?v=/,async ruta=>{
        const r=await ruta.fetch();
        await ruta.fulfill({response:r,body:comparar(await r.text())});
      });
      await abrir();
      for(const giro of [false,true]){
        if(giro) {
          await p.setViewportSize({width:height,height:width});
          await p.waitForTimeout(950);
          const n=await p.evaluate(()=>window.registroNieve.length);
          await p.setViewportSize({width,height});
          await p.waitForFunction(n=>window.registroNieve.length>n,n);
          await p.waitForTimeout(700);
        }
        const lista=await p.evaluate(()=>window.registroNieve);
        assert.ok(lista?.length && lista.every(m=>m.iguales && m.candidatos && m.visitados && m.intentos));
        console.log(width, giro?'regreso':'inicio',lista.length,JSON.stringify(lista.at(-1)));
      }
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
