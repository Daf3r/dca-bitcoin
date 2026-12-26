// El valle con el reloj en la mano, para la B pulida: node tira.mjs <js> <carpeta> <plan.json> [índice]
// El cuadro de la historia se deja puesto pero sin verse: con él, el valle no se pinta solo, y así cada foto sale en el segundo exacto.
// plan: [{ n, mundo, hora, libro, w, h, dia, turno, sitio, visita, v, cuadros: [segundos], recorte: [x, y, w, h], tele: true (con las letras de la página) }]
// Los segundos cuentan desde que el cartero echa a andar (o desde que el letrero está puesto).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { navegador, tele } from './estudio.mjs';
const aqui = dirname(fileURLToPath(import.meta.url)), [js, dir, lista, i] = process.argv.slice(2);
const [boceto, css] = await Promise.all(['boceto.js', 'boceto.css'].map((n) => readFile(join(aqui, n), 'utf8'))), todo = JSON.parse(await readFile(lista, 'utf8')), b = await navegador();
for (const q of i === undefined ? todo : [todo[+i]]) {
  const t0 = Date.now(), t = await tele(b, { js, mundo: q.mundo, hora: q.hora, libro: q.libro, dia: q.dia, width: q.w ?? 1920, height: q.h ?? 1080 });
  await t.p.route('**/boceto-tv.js', (r) => r.fulfill({ contentType: 'text/javascript', body: boceto }));
  const info = await t.p.evaluate(async ({ q, css }) => {
    const v = window.__valle, luz = { atardecer: 'tarde' }[document.documentElement.dataset.cielo] ?? document.documentElement.dataset.cielo;
    await (await import('/boceto-tv.js')).pon(q.v ?? 'p', css);
    const h = new CSSStyleSheet();
    // Con el cuadro puesto, la app desvanece todo lo que no es el valle (styles.css, `:has(> #tv-marco:not([hidden]))`): el saldo tiene que seguir.
    h.replaceSync('#tv-marco { visibility: hidden !important; } #tv-marco * { visibility: hidden !important; } #boceto { opacity: 1 !important; }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, h];
    document.getElementById('tv-marco').hidden = false;
    await new Promise((f) => setTimeout(f, 400));
    let casa, r = 60;
    window.__tomaTV = (a) => (casa = a);
    // Los relojes marcan el segundo de la tira y no el de verdad: pintar tarda, y la agenda del pueblo se adelantaría (ver pelicula.mjs).
    const p0 = performance.now(), d0 = Date.now();
    performance.now = () => p0 + (r - 60) * 1000;
    Date.now = () => d0 + (r - 60) * 1000;
    v.ve('tv', 0.001);
    const pinta = (ver, dt = 0.05) => v.cuadro({ t: (r += dt), dt, horas: [luz], p: casa.p.toArray(), o: casa.o.toArray(), fov: casa.fov, ver });
    pinta(true); // la primera deja todo en su sitio
    if (q.sitio) window.__prado.planta(q.sitio);
    window.muestra(q.turno ?? 'vale', 1, { gira: false });
    for (let k = 0; k < 40; k++) pinta(false);
    if (q.visita) window.visita();
    window.pintaHasta = (s) => { while (r + 0.0501 < window.cero + s) pinta(false); pinta(true, Math.max(0.001, window.cero + s - r)); };
    window.cero = r;
    if (q.mide) {
      // Cada veinteavo de segundo: cuánto avanza, cuánto gira y cuánto se mueve la patita respecto a su cuerpo. Un salto se ve como un pico.
      const o = window.__armado.osos.todos.find((x) => x.quien === 'cartero'), V = window.__T.Vector3, l = [], m = new V(), e = window.__prado.estado;
      let a = null;
      while (r < e.fin + 1) {
        pinta(false);
        o.huesos[12].getWorldPosition(m);
        const c = { s: r - e.sale, p: o.obj.position.clone(), g: o.obj.rotation.y, m: m.clone().sub(o.obj.position).applyAxisAngle(new V(0, 1, 0), -o.obj.rotation.y) };
        if (a) l.push([+c.s.toFixed(2), Math.hypot(c.p.x - a.p.x, c.p.z - a.p.z) / 0.05, Math.abs(c.p.y - a.p.y), Math.abs(((c.g - a.g + 9.4248) % 6.2832) - 3.1416), c.m.distanceTo(a.m) / 0.05]);
        a = c;
      }
      const pico = (k) => l.reduce((x, y) => (y[k] > x[k] ? y : x)), brinco = l.slice(1).map((y, k) => [y[0], Math.abs(y[1] - l[k][1])]).reduce((x, y) => (y[1] > x[1] ? y : x));
      return { mide: { pasos: l.length, 'metros por segundo': pico(1), 'cambio de velocidad de un cuadro a otro': brinco, 'sube o baja (m)': pico(2), 'giro (rad)': pico(3), 'patita (m/s)': pico(4) } };
    }
    return window.__prado?.estado;
  }, { q, css });
  if (info?.mide) { console.log(q.n, JSON.stringify(info.mide)); await t.cierra(); continue; }
  if (info) console.log(q.n, JSON.stringify(Object.fromEntries(Object.entries(info).map(([k, x]) => [k, +(x - info.sale).toFixed(1)]))));
  const base = info ? info.sale : 0;
  let dicho, desde = 0;
  // Con `peli: [desde, hasta]`, todos los cuadros de ese rato, veinte por segundo y sin letras (pelicula.py se las pone).
  if (q.peli) {
    const [de, a] = q.peli.map((s) => { const [, k, d = '0'] = String(s).match(/^([a-z]*)([+-]?[\d.]+)?$/); return (k ? info[k] - base : 0) + Number(d); });
    await mkdir(`${dir}/${q.n}`, { recursive: true });
    for (let f = 0; f < (a - de) * 20; f++) {
      const d = await t.p.evaluate((en) => { window.pintaHasta(en); return document.querySelector('canvas.valle-3d').toDataURL('image/jpeg', 0.93); }, de + f / 20);
      await writeFile(`${dir}/${q.n}/${String(f).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
    }
  }
  for (const s of q.cuadros ?? (q.peli ? [] : [0])) {
    // Un nombre en lugar de un número: «llega+0.5», «cuelga-1», «va+3», «fin».
    // Y { turno, mas }: lo que dice el letrero y cuánto hace que empezó a decirlo.
    if (s.turno && s.turno !== dicho) desde = await t.p.evaluate(([k]) => { window.muestra(k); return window.__prado.reloj - window.cero; }, [(dicho = s.turno)]);
    const en = s.turno ? desde + s.mas : typeof s === 'number' ? s : (() => { const [, k, d = '0'] = s.match(/^([a-z]+)([+-][\d.]+)?$/); return info[k] - base + Number(d); })();
    const d = await t.p.evaluate(([en, tele]) => { window.pintaHasta(en); return tele ? '' : document.querySelector('canvas.valle-3d').toDataURL('image/png'); }, [en, q.tele]);
    const ruta = `${dir}/${q.n}-${String(q.cuadros.indexOf(s)).padStart(2, '0')}.png`;
    if (q.tele) {
      await t.p.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))));
      await t.p.waitForTimeout(400);
      await t.p.screenshot({ path: ruta });
    } else await writeFile(ruta, Buffer.from(d.split(',')[1], 'base64'));
  }
  console.log(q.n, 'listo', `${((Date.now() - t0) / 1000).toFixed(0)} s`);
  await t.cierra();
}
await b.close();
