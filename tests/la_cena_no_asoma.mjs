// (857) La cena de Puppy se arma mientras todos caminan a su sitio, y hasta que cada quien toma lo suyo no se ve: sin acomodar, el cucharón mide 39 metros y su caldo asomaba por detrás de la
// montaña al empezar la cena, en la app que ya venía abierta. Abriendo a esa hora no pasaba: por eso aquí se vive el rato entero, en los cuatro mapas y sin pintar un píxel. Lee lo compilado.
//   node tests/la_cena_no_asoma.mjs     MAPA=reino node tests/la_cena_no_asoma.mjs   solo uno
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import { chromium } from 'playwright';
import { sinTarjeta } from './sin_tarjeta.mjs';

const RAIZ = new URL(process.env.RAIZ ?? '../app/static/', import.meta.url), MAPAS = process.env.MAPA ? [process.env.MAPA] : ['valle', 'reino', 'remiendo', 'tortuga', 'islas'];
const servidor = http.createServer((pide, da) => {
  const cual = String(pide.url).split('?')[0].slice(1);
  if (!cual) { da.setHeader('content-type', 'text/html'); da.end('<!doctype html><body></body>'); return; }
  try { const x = readFileSync(new URL(cual, RAIZ)); da.setHeader('content-type', cual.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); da.end(x); } catch { da.statusCode = 404; da.end(); }
});
await new Promise((listo) => servidor.listen(0, '127.0.0.1', () => listo(null)));
const dir = /** @type {any} */ (servidor.address()), b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), malos = /** @type {string[]} */ ([]);
try {
  for (const mapa of MAPAS) {
    const p = await b.newPage();
    await p.goto(`http://127.0.0.1:${dir.port}/`);
    await p.evaluate(sinTarjeta);
    const r = await p.evaluate(async ({ mundo }) => {
      const w = /** @type {any} */ (window), espera = (/** @type {number} */ ms) => new Promise((listo) => { setTimeout(listo, ms); });
      document.documentElement.dataset.mundo = mundo;
      await new Promise((si, no) => { const s = document.createElement('script'); s.src = '/cielo.js'; s.onload = si; s.onerror = no; document.head.append(s); });
      const { otroDia } = await import(/** @type {any} */ ('/dia-3d.js')), V = await import(`/valle-3d${mundo ? `-${mundo}` : ''}.js`);
      // El primer día corriente en que ella cocina, y a qué hora: en el remendado es otra. (En diciembre no hay: a esa hora la plaza es de la posada.)
      const [DIA, CENA] = Array.from({ length: 120 }, (_, k) => new Date(Date.UTC(2027, 1, 3 + k)).toISOString().slice(0, 10)).flatMap((f) => Array.from({ length: 36 }, (_, k) => /** @type {[string, number]} */ ([f, 16 + k / 12]))).find(([f, h]) => otroDia(f, h).turno === 'cocina') ?? ['2027-02-03', 18];
      const l = document.createElement('canvas'), hora = () => Math.floor(s / 300) / 12;
      let s = (CENA - 0.2) * 3600, e = /** @type {any} */ (null), clave = -1;
      const v = await V.montar(l, { gl: w.sinTarjeta(l), caja: () => [960, 540], hora: 'dia', vista: 'portada', t: 0, fijo: true, doce: () => s, dia: otroDia(DIA, hora()), alArmar: (/** @type {any} */ a) => { e = a.e; } });
      const paso = (/** @type {number} */ dt) => { s += dt; if (hora() !== clave) { clave = hora(); v.ponDia(otroDia(DIA, clave)); } v.cuadro({ t: s, dt, ver: false, horas: [s / 3600] }); };
      // Lo que cada mapa trae después de abrir llega por su cuenta.
      for (let i = 0; i < 40; i++) { paso(0.02); await espera(50); }
      /** El caldo del cucharón, que cuelga de la punta del palo. */
      const caldo = () => { let q = /** @type {any} */ (null); e.traverse((/** @type {any} */ o) => { if (Math.abs(o.position.y - 39.6) < 1e-6 && Math.abs(o.position.z - 3.4) < 1e-6) q = o; }); return q; };
      const asoma = []; let armada = '', luego = false, i = 0;
      const reloj = () => new Date(s * 1000).toISOString().slice(11, 22);
      while (s < (CENA + 0.12) * 3600) {
        const fino = s % 300 < 4 || s % 300 > 299;
        paso(fino ? 0.05 : 0.5);
        if (++i % 40 === 0) await espera(4);
        if (i % 4 && !fino) continue;
        const q = caldo();
        if (!q) continue;
        armada ||= reloj();
        let ve = true, k = 1;
        for (let o = q; o; o = o.parent) { ve &&= o.visible; k *= o.scale.x; }
        if (ve && k > 0.2) asoma.push(reloj());
        if (ve && k <= 0.2) luego = true;
      }
      v.destruye?.();
      return { dia: DIA, armada, luego, asoma };
    }, { mundo: mapa === 'valle' ? '' : mapa });
    assert.ok(r.armada, `${mapa}: la cena no se armó, y la prueba no miró nada`);
    assert.ok(r.luego, `${mapa}: a su hora el cucharón no salió`);
    if (r.asoma.length) malos.push(`${mapa}: el cucharón se ve sin acomodar de ${r.asoma[0]} a ${r.asoma.at(-1)}`); else console.log(`✓ ${mapa}: el ${r.dia} la cena se arma a las ${r.armada.slice(0, 5)} y no se ve hasta que la acomodan`);
    await p.close();
  }
} finally { await b.close(); servidor.close(); }
assert.deepEqual(malos, [], malos.join('\n'));
