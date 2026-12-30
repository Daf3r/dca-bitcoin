// (785) Sobre el WebP que llega al cuaderno, y sobre los modelos originales que usa el revelado de Reyes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { piezasDelMapa } from './piezas_del_mapa.mjs';

const mapas = ['', 'reino', 'remiendo'];
const webp = (m, cual) => readFileSync(new URL(`../app/static/${m ? m + '/' : ''}foto-${cual}.webp`, import.meta.url)).toString('base64');
const b = await chromium.launch();
try {
  const p = await b.newPage();
  for (const m of mapas) {
    const partes = await p.evaluate(
      async ([grande, tira]) => {
        const foto = async (s, x, w, h) => {
          const img = new Image();
          img.src = 'data:image/webp;base64,' + s;
          await img.decode();
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const g = c.getContext('2d');
          g.drawImage(img, -x, 0);
          return g.getImageData(0, 0, w, h).data;
        };
        const piel = await foto(grande, 0, 720, 480);
        // A la altura de los pétalos, la última pata termina antes de que empiece el rojo de la flor.
        let pata = 0,
          flor = 720,
          oscuro = 0,
          rojo = 0;
        for (let y = 180; y < 300; y++) {
          for (let x = 180; x < 505; x++) {
            const i = 4 * (720 * y + x),
              r = piel[i],
              g = piel[i + 1],
              a = piel[i + 2];
            if (r < 84 && g < 34 && a < 68) {
              pata = Math.max(pata, x);
              oscuro++;
            }
            // (879) El pétalo lleva algo de azul; el naranja de la panza, que ahora tiene pelusa, no.
            if (r > 210 && g < 130 && a < 119 && a > 15) {
              flor = Math.min(flor, x);
              rojo++;
            }
          }
        }
        // En la séptima celda han de quedar los ojos y las rayas. Medir el ancho de la silueta evita aceptar una celda vacía.
        const recorte = await foto(tira, 6 * 250, 250, 200);
        let izq = 250,
          der = 0,
          marcas = 0;
        for (let y = 42; y < 148; y++) {
          for (let x = 0; x < 210; x++) {
            const i = 4 * (250 * y + x);
            if (recorte[i] < 84 && recorte[i + 1] < 34 && recorte[i + 2] < 68) {
              izq = Math.min(izq, x);
              der = Math.max(der, x);
              marcas++;
            }
          }
        }
        return { pata, flor, oscuro, rojo, izq, der, marcas };
      },
      [webp(m, 'fauna-abeja'), webp(m, 'especies')]
    );
    console.log(m || 'valle', 'abeja', JSON.stringify(partes));
    assert.ok(partes.oscuro > 250 && partes.rojo > 1000 && partes.flor - partes.pata > 10, 'la abeja se confunde con la flor');
    assert.ok(partes.marcas > 850 && partes.der - partes.izq > 85, 'falta parte de la abeja en la tira');
  }
} finally {
  await b.close();
}

/** @type {any} */
const nada = new Proxy(() => nada, {
  get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada),
  set: () => true,
});
/** @type {any} */ (globalThis).document = {
  createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }),
  hidden: false,
  fonts: { status: 'loaded' },
};
const fuentes = `export { animal } from './animales.js';
  export { vida } from './vida.js';
  export { momentos } from './momentos.js';
  export { hay } from './aparte.js';
  export { llegan } from './osos.js';
  export { PerspectiveCamera, Vector3 } from 'three';`;
const fechas = JSON.parse(readFileSync(new URL('../valle3d/fechas.json', import.meta.url), 'utf8'));
async function tomas(mundo) {
  const antes = process.env.MUNDO;
  try {
    process.env.MUNDO = mundo;
    const { alModo } = await import(`../valle3d/mundos.mjs?postal=${mundo}`);
    return fechas.filter(t => ['fecha-reyes', 'fecha-vispera'].includes(t.nombre)).map(alModo);
  } finally {
    if (antes === undefined) delete process.env.MUNDO;
    else process.env.MUNDO = antes;
  }
}
for (const mundo of mapas) {
  const P = await piezasDelMapa(mundo, fuentes);
  for (const k of ['los-diez', 'peluche']) if (P.hay(k)) P.llegan(P.hay(k).visten);
  const g = P.vida(),
    mom = P.momentos(
      g,
      true,
      t => t,
      () => ({ hoy: '2027-01-05', hora: 20 })
    );
  const lista = await tomas(mundo);
  assert.equal(lista.length, 2);
  for (const { nombre, foto, an, al, dia } of lista) {
    const visitas = foto.reparto.cosas.filter(c => c.que === 'animal' && c.con[0] === 'perro');
    assert.equal(visitas.length, 1, 'el perro necesita un lugar en la toma de ' + nombre);
    const [d] = visitas,
      perro = P.animal(...d.con).obj,
      cam = new P.PerspectiveCamera(foto.fov, an / al);
    cam.position.set(...foto.p);
    cam.lookAt(...foto.o);
    cam.updateMatrixWorld();
    perro.position.set(...d.p);
    perro.rotation.set(...d.r);
    mom.ponDias(dia);
    const reyes = mom.grupo.children.filter(o => mom.reyes.includes(o.position));
    assert.equal(reyes.length, 3);
    // Proyectar todos los vértices desde esa cámara, incluidas las coronas y las orejas.
    const anchura = obj => {
      let izq = Infinity,
        der = -Infinity;
      const v = new P.Vector3();
      obj.updateMatrixWorld(true);
      obj.traverseVisible(o => {
        if (!o.isMesh) return;
        for (let i = 0; i < o.geometry.attributes.position.count; i++) {
          const x = o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld).project(cam).x;
          izq = Math.min(izq, x);
          der = Math.max(der, x);
        }
      });
      assert.ok(izq > -1 && der < 1 && izq < der, 'falta una silueta o se corta al borde');
      return { izq, der };
    };
    const a = anchura(perro);
    const hueco =
      (Math.min(
        ...reyes.map(o => {
          const r = anchura(o);
          return Math.max(r.izq - a.der, a.izq - r.der);
        })
      ) *
        an) /
      2;
    console.log(mundo || 'valle', nombre, hueco.toFixed(1), 'px entre el perro y los Reyes');
    assert.ok(hueco > 0, 'el perro se cruza con los Reyes en la foto');
  }
}
console.log('OK la abeja y los Reyes');
