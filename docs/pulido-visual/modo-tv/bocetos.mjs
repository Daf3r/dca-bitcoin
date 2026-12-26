// Retrata un boceto sobre la tele de verdad: node bocetos.mjs <carpeta de js> <carpeta> <plan.json>
// Cada parte del plan es una tele abierta: { mundo, libro, hora, w, efectos, v: 'a'|'b'|'c'|'d', fotos: [{ n, turno, grande, reposa, ve, toma, op, vira, sale, css, espera }] }
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { navegador, tele } from './estudio.mjs';
const aqui = dirname(fileURLToPath(import.meta.url)), [js, dir, plan, solo] = process.argv.slice(2);
const [boceto, css, partes] = await Promise.all([readFile(join(aqui, 'boceto.js'), 'utf8'), readFile(join(aqui, 'boceto.css'), 'utf8'), readFile(plan, 'utf8').then(JSON.parse)]);
const b = await navegador();
for (const q of partes.filter((_, i) => solo === undefined || i === +solo)) {
  const W = q.w ?? 1920, t0 = Date.now(), t = await tele(b, { js, mundo: q.mundo, libro: q.libro ?? 'medio', hora: q.hora ?? 20, dia: q.dia, width: W, height: q.h ?? Math.round((W * 9) / 16), efectos: q.efectos ?? 'todos', tema: q.tema });
  // La app trae CSP estricta: el módulo entra como un archivo de su propio origen.
  await t.p.route('**/boceto-tv.js', (r) => r.fulfill({ contentType: 'text/javascript', body: boceto }));
  const datos = await t.p.evaluate(async ([v, css]) => (await import('/boceto-tv.js')).pon(v, css), [q.v, css]);
  for (const f of q.fotos) {
    await t.p.evaluate(async ({ turno, grande, reposa, ve, toma, op, vira, sale, saluda, css }) => {
      const T = window.__T, v = window.__valle;
      if (css) { const c = new CSSStyleSheet(); c.replaceSync(css); document.adoptedStyleSheets = [...document.adoptedStyleSheets, c]; }
      // `tu`: la cámara va con quien sube, esté donde esté: desde `tu` metros de él y mirando a `mira` metros.
      const el = toma?.tu && window.__armado.osos.todos.find((o) => o.quien === 'tu').obj.getWorldPosition(new T.Vector3());
      if (el) window.__tomaTV = () => ({ p: el.clone().add(new T.Vector3(...toma.tu)), o: el.clone().add(new T.Vector3(...toma.mira)), fov: toma.fov, aire: 0.2 });
      else if (toma) window.__tomaTV = (a) => (toma.de ? { ...a, p: a.p.clone().add(new T.Vector3(...(toma.p ?? [0, 0, 0]))), o: a.o.clone().add(new T.Vector3(...(toma.o ?? [0, 0, 0]))), fov: a.fov * (toma.fov ?? 1) } : { p: new T.Vector3(...toma.p), o: new T.Vector3(...toma.o), fov: toma.fov, aire: 0.2 });
      if (toma) { v.ve('portada', 0.001); await new Promise((s) => setTimeout(s, 80)); v.ve('tv', 0.001); }
      else if (ve) v.ve(ve, 0.001);
      if (vira !== undefined) window.__letrero.vira(vira);
      if (sale !== undefined) window.__letrero.sale(sale, saluda ?? 0);
      if (reposa !== undefined) window.reposa(reposa, 1);
      if (turno !== undefined) window.muestra(turno, 1, op);
      if (grande !== undefined) window.grande(grande, 1, op);
    }, f);
    if (f.toma || f.ve) await t.p.waitForFunction(() => window.__valle.llego);
    await t.p.waitForTimeout(f.espera ?? 1500);
    // A las :05, :15… la tele enseña un cuadro de la historia durante 40 s: se espera a que se vaya.
    if (await t.p.evaluate(() => !document.getElementById('tv-marco').hidden)) { await t.p.waitForFunction(() => document.getElementById('tv-marco').hidden); await t.p.waitForTimeout(2500); }
    await t.p.screenshot({ path: `${dir}/${f.n}.png` });
  }
  if (q.datos) await writeFile(`${dir}/${q.datos}.json`, JSON.stringify(datos, null, 1));
  console.log(q.v, q.mundo ?? 'valle', q.hora ?? 20, W, `${((Date.now() - t0) / 1000).toFixed(0)} s`, JSON.stringify(datos), t.errores?.length ? t.errores : '');
  await t.cierra();
}
await b.close();
