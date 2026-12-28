// (782) El letrero no tapa al vecino que tiene detrás, aunque sea el de otra parada. La cámara, los huesos y los carteles del mapa
// se arman de verdad. Sólo se finge la tarjeta gráfica. MUNDO=remiendo o MUNDO='' comprueban también los otros dos mapas.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from '../valle3d/mundos.mjs';
import { sinTarjeta } from './sin_tarjeta.mjs';

process.env.MUNDO ??= 'reino';
const mapa = process.env.MUNDO || 'valle';
const { outputFiles } = await build({
  stdin: { contents: "import { montar } from './montar.js'; import { Box3, Vector3, Raycaster } from 'three'; window.estudio = { montar, Box3, Vector3, Raycaster };", resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) },
  write: false, bundle: true, format: 'iife', logLevel: 'error',
});
const b = await chromium.launch();
try {
  const p = await b.newPage();
  await p.evaluate(sinTarjeta);
  await p.addScriptTag({ content: outputFiles[0].text });
  const resultados = await p.evaluate(async (tallas) => {
    const { montar, Box3, Vector3, Raycaster } = /** @type {any} */ (window).estudio;
    const lienzo = document.createElement('canvas');
    let cam, talla = tallas[0];
    const v = await montar(lienzo, {
      gl: /** @type {any} */ (window).sinTarjeta(lienzo), caja: () => talla, pie: () => talla[2] ?? 0, hora: 'dia', fijo: true, foto: true, ligero: true,
      altitud: 0.33, dia: { hoy: '2027-06-10' }, alArmar: (o) => { cam = o.cam; },
    });
    // Una parada de prado entre las ninfas y los hitos de 36 m. Pegado a un hito, el osezno sólo saldría en él.
    const orilla = v.orilla, lugares = ['faro', 'molino', 'embarcadero', 'garzas', 'vado', 'ninfas', 'tren', 'arco', 'escalinata'].map((id, i) => ({
      id, nombre: id, m: i + 1, x: i < 7 ? 18 * i : i === 7 ? 135 : 171, ancho: i < 7 ? 18 : 36, region: 'lago', cifra: '1,500,000 sats', abajo: 'faltan 12,750',
    }));
    // Conservar esta franja corta en memoria al saltar entre vecinos. Cambia sólo la distancia de descarga de las mallas.
    // La cámara y el sitio de cada letrero siguen siendo los de la app.
    const pide = orilla.pide;
    orilla.pide = (x, _radio, cabe) => pide(x, 240, cabe);
    const pon = (tu) => v.ponOrilla({ tu, lugares: lugares.map((q) => ({ ...q, hecho: tu >= q.x })), traje: 'faro', banderines: [] });
    const espera = async () => { while (!orilla.prepara()) await new Promise((ya) => { setTimeout(ya, 20); }); };
    pon(3);
    await espera();
    v.ve('orilla', 0);
    // Igual que en valle3d/caras.mjs, 42 puntos de la cara, de la barbilla a la frente. Cada rayo termina en su punto, nunca detrás.
    const puntos = [], rayo = new Raycaster();
    rayo.layers.enableAll();
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 2; j++) {
      const g = i * 0.24, e = j * 0.21;
      puntos.push(new Vector3(30 * Math.sin(g) * Math.cos(e), 22 + 26.5 * Math.sin(e), 1 + 28 * Math.cos(g) * Math.cos(e)));
    }
    function tapa(cartel, cabeza) {
      let n = 0;
      for (const p of puntos) {
        const d = p.clone().applyMatrix4(cabeza.matrixWorld).sub(cam.position);
        rayo.far = d.length();
        rayo.set(cam.position, d.normalize());
        if (rayo.intersectObject(cartel, true).length) n++;
      }
      return n / puntos.length;
    }
    // También medimos el rectángulo del campamento 693. Cuenta el hueco entre las dos agujas aunque allí no haya piedra.
    function caja(c, ancho, alto) {
      const p = c.clone().project(cam), h = c.clone().add(new Vector3(0, alto, 0)).project(cam).y - p.y, w = (h * ancho * talla[1]) / (alto * talla[0]);
      return [p.x - w, p.y - h, p.x + w, p.y + h];
    }
    const cruce = (a, b) => (Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))) / ((a[2] - a[0]) * (a[3] - a[1]));
    const salen = [];
    for (talla of tallas) {
      v.mide();
      v.raton(talla[3] ?? 0, talla[4] ?? 0);
      v.cuadro({ t: 6, dt: 0.03, ver: false });
      cam.updateMatrixWorld(true);
      const medidas = {}, fallos = [], peor = { caja: 0, cara: 0, donde: '' }, guia = { veces: 0, cara: 0, donde: '' };
      let vistas = 0, comprobadas = 0, letreros = 0, margen = Infinity, lateral = Infinity;
      for (let tu = -18; tu <= 171; tu += 1.5) {
        v.miraA('tu', 0);
        pon(tu);
        const conTu = orilla.foco;
        for (const centro of [conTu, ...lugares.filter((q) => Math.abs(q.x - tu) <= 18).map((q) => q.x)]) {
          v.paseaA(centro);
          await espera();
          vistas++;
          const aqui = orilla.lista.filter((q) => q.cartel);
          const carteles = aqui.map((q) => {
            const g = q.cartel.G;
            g.updateWorldMatrix(true, true);
            const c = g.getWorldPosition(new Vector3()), { min, max } = new Box3().setFromObject(g);
            c.y = (max.y + min.y) / 2;
            return { id: q.id, m: q.m, g, r: caja(c, (max.x - min.x) / 2, (max.y - min.y) / 2) };
          });
          // Si lo apartáramos demasiado, dejaría de molestar pero las letras se saldrían del cuadro.
          // Como en orilla-viva.js, la primera parada sólo tiene vista propia si está a más de 16 m.
          // La visita al lugar anterior sigue siendo posible aunque «Tú» aún esté en el cuadro.
          const proxima = lugares.find((q) => q.x > tu);
          const elegida = centro === conTu ? proxima : lugares.find((q) => q.x === centro && (q !== proxima || q.x - tu > 16));
          if (elegida) {
            letreros++;
            const cartel = carteles.find((q) => q.m === elegida.m);
            const letras = cartel?.g.children[0].children[1];
            if (!cartel?.g.visible || !letras?.visible || !letras.geometry.attributes.position.count) fallos.push(`sin letrero en ${tu}`);
            else {
              const puntos = letras.geometry.attributes.position;
              for (let i = 0; i < puntos.count; i++) {
                const p = new Vector3().fromBufferAttribute(puntos, i).applyMatrix4(letras.matrixWorld).project(cam);
                const debajo = ((1 + p.y) * talla[1]) / 2 - (talla[2] ?? 0);
                margen = Math.min(margen, debajo);
                lateral = Math.min(lateral, ((1 - Math.abs(p.x)) * talla[0]) / 2);
                if (Math.abs(p.x) > 1 || p.y > 1 || debajo < 0) { fallos.push(`${elegida.id} sale del cuadro en ${tu} mirando a ${centro}`); break; }
              }
            }
          }
          // Al volver a una parada cercana, meter también el cartel de la siguiente en la pantalla podía tapar a «Tú».
          if (centro <= tu && tu - centro < 9) {
            const cabeza = orilla.tu.oso.huesos[2];
            cabeza.updateWorldMatrix(true, false);
            guia.veces++;
            for (const { id, g } of carteles) {
              const da = tapa(g, cabeza);
              if (da > guia.cara) { guia.cara = da; guia.donde = `tras ${id}, en ${tu} mirando a ${centro}`; }
            }
          }
          for (const q of aqui) for (const s of q.osos) {
            const cabeza = s.huesos[2];
            cabeza.updateWorldMatrix(true, false);
            const c = new Vector3(0, 22, 1).applyMatrix4(cabeza.matrixWorld), r = 0.285 * s.alto, a = caja(c, r, r);
            if (a[0] > 1 || a[2] < -1 || a[1] > 1 || a[3] < -1) continue;
            const nombre = `${q.id}-${s.quien}`;
            medidas[nombre] ??= { caja: 0, cara: 0, veces: 0 };
            const fila = medidas[nombre];
            fila.veces++;
            comprobadas++;
            for (const { id, g, r: b } of carteles) {
              // Descartar sólo las parejas distantes. La piedra sobresale del plano de las tablas.
              if (a[2] < b[0] - 0.03 || a[0] > b[2] + 0.03 || a[1] > b[3] + 0.03) continue;
              const cubre = cruce(a, b), da = tapa(g, cabeza);
              fila.caja = Math.max(fila.caja, cubre);
              fila.cara = Math.max(fila.cara, da);
              if (Math.max(cubre, da) > Math.max(peor.caja, peor.cara)) peor.donde = `${q.id}/${s.quien} tras ${id}, en ${tu} mirando a ${centro}`;
              peor.caja = Math.max(peor.caja, cubre);
              peor.cara = Math.max(peor.cara, da);
            }
          }
        }
      }
      salen.push({ talla, vistas, comprobadas, letreros, fallos, peor, guia, margen, lateral, medidas });
    }
    v.destruye();
    return salen;
  }, [
    [1920, 1080], [390, 844], [768, 1024, 86], [390, 844, 0, 1, 1], [1920, 1080, 0, -1, 1],
    ...(process.env.EXTENSO ? [[844, 390], [320, 640], [768, 1024], [1920, 1080, 0, 1, 1], [768, 1024, 86, 1, -1], [844, 390, 0, -1, 1]] : []),
  ]);
  if (process.env.MEDIDAS_ORILLA) console.log(JSON.stringify(resultados));
  for (const { talla, vistas, comprobadas, letreros, medidas, fallos, peor, guia, margen, lateral } of resultados) {
    const caras = Object.keys(medidas);
    const donde = `${mapa} ${talla[0]}×${talla[1]}${talla[2] ? ` con pie de ${talla[2]}` : ''}${talla[3] ? ` con puntero en ${talla.slice(3)}` : ''}`;
    assert.deepEqual(fallos, [], `${donde}: se leen las dos tablas de la parada elegida`);
    assert.ok(vistas >= 300 && comprobadas > 300 && letreros > 200 && Number.isFinite(margen + lateral), `${donde}: se recorrió la franja entera con sus letreros`);
    for (const lugar of ['embarcadero', 'garzas', 'vado', 'ninfas', 'escalinata']) assert.ok(caras.some((k) => k.startsWith(`${lugar}-`)), `${donde}: falta ${lugar}`);
    if (mapa === 'reino') for (const quien of ['embarcadero-osezna', 'embarcadero-maestra', 'embarcadero-pescador', 'garzas-osezno', 'vado-osezna', 'vado-globero', 'ninfas-panadera', 'escalinata-osezna', 'escalinata-forastera']) assert.ok(caras.includes(quien), `${donde}: falta ${quien}`);
    console.log(`${donde}, ${vistas} vistas y ${comprobadas} caras, máximo ${(100 * peor.caja).toFixed(1)} % de caja y ${(100 * peor.cara).toFixed(1)} % de cara. Margen inferior de ${margen.toFixed(1)} px.`);
    assert.ok(Math.max(peor.caja, peor.cara) < 1 / 3, `${donde}: un letrero tapa un tercio o más, ${peor.donde}`);
    assert.ok(guia.veces >= 40 && guia.cara < 1 / 3, `${donde}: se ve la cara de «Tú» al volver, ${guia.donde}`);
  }
} finally { await b.close(); }
