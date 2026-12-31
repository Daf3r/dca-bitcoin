// (788) La sierra de «Próxima parada». Las fotos pueden quedarse viejas al cambiar la malla, así que se comprueban las dos cosas.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from '../valle3d/mundos.mjs';

const b = await chromium.launch();
try {
  const p = await b.newPage({ offline: true }), fotos = [];
  const mide = async (nombre, hora = '') => {
    const lee = (mapa) => readFile(new URL(`../app/static/${mapa}foto-${nombre}.webp`, import.meta.url), 'base64');
    const r = await p.evaluate(async ({ imagenes, retrato, cabina }) => {
      // El valle y el reino se revelan a distinta escala. Alineamos el cielo y los picos, por debajo de las nubes y por encima del tren.
      const lienzo = document.createElement('canvas');
      lienzo.width = 600; lienzo.height = retrato ? 300 : 567;
      const c = lienzo.getContext('2d', { willReadFrequently: true });
      const banda = async (s) => {
        const foto = await createImageBitmap(new Blob([Uint8Array.from(atob(s), (x) => x.charCodeAt(0))], { type: 'image/webp' }));
        c.drawImage(foto, 0, 0, 600, lienzo.height);
        foto.close();
        // En las visitas y las firmas apenas queda una franja de cielo encima de las copas.
        // En la visita al teleférico se mira la ladera a la izquierda de la torre que sostiene los cables.
        return retrato ? c.getImageData(0, 0, cabina ? 350 : 600, 24).data : c.getImageData(0, 88, 600, 122).data;
      };
      const a = await banda(imagenes[0]), z = await banda(imagenes[1]);
      let distintos = 0, valle = 0, reino = 0;
      // El horizonte amarillo del jardín también es claro. En la nieve el azul se mantiene cerca del máximo.
      const blanco = (r, g, b) => r > 210 && g > 220 && b > 208 && Math.max(r, g, b) - Math.min(r, g, b) < 25 && b >= Math.max(r, g) - 12;
      // (879) El cielo del reino pasa de azul a crema y en medio es casi blanco, pero de lado a lado: es el color que más se repite en su renglón. La nieve se distingue de él.
      const ancho = retrato && cabina ? 350 : 600;
      const cielos = [a, z].map((d) => Array.from({ length: d.length / 4 / ancho }, (_, y) => {
        const veces = new Map();
        for (let i = 4 * y * ancho, fin = i + 4 * ancho; i < fin; i += 4) { const k = [d[i], d[i + 1], d[i + 2]].map((v) => v >> 2).join(); veces.set(k, (veces.get(k) ?? 0) + 1); }
        return [...veces].sort((q, w) => w[1] - q[1])[0][0].split(',').map((v) => 4 * v + 2);
      }));
      const nieve = (d, i, cielo) => blanco(d[i], d[i + 1], d[i + 2]) && cielo[Math.floor(i / 4 / ancho)].some((v, k) => Math.abs(v - d[i + k]) > 12);
      for (let i = 0; i < a.length; i += 4) {
        if (Math.max(Math.abs(a[i] - z[i]), Math.abs(a[i + 1] - z[i + 1]), Math.abs(a[i + 2] - z[i + 2])) > 26) distintos++;
        if (nieve(a, i, cielos[0])) valle++;
        if (nieve(z, i, cielos[1])) reino++;
      }
      return { distintos: distintos * 4 / a.length, valle, reino };
    }, { imagenes: [await lee(''), await lee('reino/')], retrato: !hora, cabina: nombre === 'visita-cabina' });
    fotos.push({ nombre, hora, ...r });
  };
  for (const lugar of ['tren', 'cristal', 'nido', 'cabina']) for (const hora of ['dia', 'amanecer', 'atardecer', 'noche']) for (const adornos of ['', '-navidad']) await mide(`lugar-${lugar}-${hora}${adornos}`, hora);
  for (const lugar of ['tren', 'nido', 'cabina']) await mide(`visita-${lugar}`);
  for (const firma of ['estacion', 'mirador', 'faro']) for (const hora of ['dia', 'noche']) await mide(`firma-${firma}-${hora}`);
  const dias = fotos.filter((f) => f.hora === 'dia');
  console.log(`${fotos.length} fotos. Diferencia mínima en el horizonte ${(100 * Math.min(...fotos.map((f) => f.distintos))).toFixed(2)} %, blancos de día en el valle ${dias.map((f) => f.valle).join(', ')}; en el reino ${dias.map((f) => f.reino).join(', ')}`);
  assert.deepEqual(fotos.filter((f) => f.distintos < 0.02), [], 'El horizonte cambia en cada luz, con y sin adornos');
  assert.deepEqual(dias.filter((f) => f.valle < 4000 || f.reino > f.valle / 10), [], 'La sierra del valle conserva la nieve y la del reino queda verde');
  await p.close();

  for (const mapa of ['', 'remiendo', 'reino']) {
    process.env.MUNDO = mapa;
    const { outputFiles } = await build({
      stdin: { contents: "import { cerros, L } from './lugares.js'; import { DoubleSide, Raycaster } from 'three'; window.estudio = { cerros, L, DoubleSide, Raycaster };", resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) },
      write: false, bundle: true, format: 'iife', logLevel: 'error',
    });
    const q = await b.newPage({ offline: true });
    await q.addScriptTag({ content: outputFiles[0].text });
    const reino = mapa === 'reino';
    for (const retrato of reino ? [false, true] : [false]) {
      const { junta, nieve, apoyos, piezas, mal } = await q.evaluate((retrato) => {
        const { cerros, L, DoubleSide, Raycaster } = /** @type {any} */ (window).estudio;
        const lomas = cerros(retrato), [, media, alta, obra] = lomas;
        let junta = 0, nieve = 0, apoyos = 0;
        for (const { geometry: g } of lomas.slice(0, 3)) {
          const { position: p, color: c } = g.attributes;
          let inicio = 0, filas = 0;
          for (let i = 0; i < p.count; i++) {
            if (g === alta.geometry && c.getX(i) > 0.9) nieve++;
            if (p.getX(i) === 0) inicio = i;
            if (p.getX(i) !== L) continue;
            filas++;
            junta = Math.max(junta, Math.abs(p.getY(inicio) - p.getY(i)), Math.abs(p.getZ(inicio) - p.getZ(i)));
            for (let k = 0; k < 3; k++) junta = Math.max(junta, Math.abs(c.array[inicio * 3 + k] - c.array[i * 3 + k]));
          }
          if (filas < 2 || !p.array.every(Number.isFinite)) throw new Error('Loma incompleta');
        }
        const mal = [];
        if (obra) {
          // Un rayo vertical por cada torre y cada pilar, hasta el cimiento. El suelo debe cruzar la fábrica y ser horizontal allí.
          obra.material.side = DoubleSide;
          const rayo = new Raycaster();
          rayo.ray.direction.set(0, -1, 0);
          const mira = (x, z = -29.5) => {
            rayo.ray.origin.set(x + 0.02, 10, z + 0.02);
            const suelo = rayo.intersectObject(media)[0], muros = rayo.intersectObject(obra);
            if (!suelo || muros.length < 2 || Math.abs(suelo.face.normal.y) < 0.995 || muros[0].point.y < suelo.point.y + 0.1 || muros.at(-1).point.y > suelo.point.y - 0.1) mal.push(x);
            apoyos++;
          };
          for (const i of [-46, 44, -8, 14, -28, 29]) mira(47.7 + i * 0.051, Math.abs(i) > 40 ? -29.194 : -29.5);
          for (const i of [0, -16, -44]) { mira(59.8 + i * 0.041); mira(100.1 + i * 0.048); }
          for (let i = 0; i < 6; i++) mira(65.1 + i * 21 * (retrato ? 0.026 : 0.047));
          for (const i of [0, 13]) mira(85.5 + i * (retrato ? 0.024 : 0.047));
          if (retrato) {
            // La firma del nido recorta por arriba los primeros 12 px de la visita. Tiene que caber la aguja entera.
            const p = obra.geometry.attributes.position, ancho = 1.38 * 18;
            let punta = -Infinity;
            for (let i = 0; i < p.count; i++) if (p.getX(i) > 84 && p.getX(i) < 88) punta = Math.max(punta, p.getY(i) * Math.cos(0.2) - p.getZ(i) * Math.sin(0.2));
            const desdeArriba = 788 - (punta + 12.4 * Math.sin(0.2)) * 1544 / ancho;
            if (!Number.isFinite(punta) || desdeArriba < 24) throw new Error('La firma corta la torre del nido');
          }
        }
        return { junta, nieve, apoyos, piezas: lomas.length, mal };
      }, retrato);
      console.log(`${mapa || 'valle'}${retrato ? ' en la visita' : ''} · ${piezas} mallas, ${nieve} puntos nevados, ${apoyos} apoyos, salto máximo ${junta}`);
      assert.ok(junta < 1e-5, 'Las tres lomas empalman a los 108 m');
      assert.ok(reino ? nieve === 0 : nieve > 0, 'La nieve se conserva en los otros dos mapas');
      assert.equal(piezas, reino ? 4 : 3);
      assert.equal(apoyos, reino ? 20 : 0);
      assert.deepEqual(mal, [], 'Torres o pilares sin apoyo en la loma');
    }
    await q.close();
  }
} finally { await b.close(); }
