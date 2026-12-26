// Busca los encuadres: node tomas.mjs <carpeta de js> <carpeta> <mundo|-> <hora> <lista.json>   · cada toma es { n, ve } (una vista de la app) o { n, p, o, fov }.
import { readFile } from 'node:fs/promises';
import { navegador, tele } from './estudio.mjs';
const [js, dir, mundo, hora, lista] = process.argv.slice(2), W = +(process.env.W || 960), H = Math.round(W * 9 / 16);
const b = await navegador(), t = await tele(b, { js, mundo: mundo === '-' ? '' : mundo, hora: +hora, width: W, height: H });
await t.p.evaluate(() => { const c = new CSSStyleSheet(); c.replaceSync('.escena > :not(.montana, .valle-3d), .v3-rotulos { visibility: hidden !important; }'); document.adoptedStyleSheets = [c]; });
for (const { n, ve, ...q } of JSON.parse(await readFile(lista, 'utf8'))) {
  await t.p.evaluate(async ([k, q]) => {
    const T = window.__T, v = window.__valle;
    window.__tomaTV = (portada) => (q.de === 'portada' ? { ...portada, o: portada.o.clone().add(new T.Vector3(...q.o)), p: portada.p.clone().add(new T.Vector3(...(q.p ?? [0, 0, 0]))), fov: portada.fov * (q.fov ?? 1) } : { p: new T.Vector3(...q.p), o: new T.Vector3(...q.o), fov: q.fov, aire: 0 });
    if (!k) v.ve('portada', 0.001);
    await new Promise((f) => setTimeout(f, 60));
    v.ve(k ?? 'tv', 0.001);
  }, [ve, q]);
  await t.p.waitForFunction(() => window.__valle.llego);
  await t.p.waitForTimeout(1300);
  await t.p.screenshot({ path: `${dir}/${n}-${mundo === '-' ? 'valle' : mundo}-${hora}.jpg`, quality: 85, type: 'jpeg' });
}
console.log('tomas', mundo, hora); await t.cierra(); await b.close();
