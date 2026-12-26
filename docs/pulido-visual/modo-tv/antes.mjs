// La tele de hoy, tal cual, y la medida de cada cosa que sale: node antes.mjs <carpeta> <mundo|-> <libro> <hora> <ancho> <alto> [efectos] [traza]
// Con `traza` se le da una hora de precios, para que salga su tarjeta (la tele la junta de a un punto por minuto).
import { writeFile } from 'node:fs/promises';
import { navegador, tele } from './estudio.mjs';
const [dir, mundo, libro, hora, w, h, efectos = 'todos', traza] = process.argv.slice(2);
const b = await navegador(), t0 = Date.now();
const t = await tele(b, { mundo: mundo === '-' ? '' : mundo, libro, hora: +hora, width: +w, height: +h, efectos });
await t.p.waitForTimeout(1500);
if (traza) {
  // Las lecturas de una hora: se cambia lo que «llegó» y se vuelve a pintar, con el reloj de la página corrido un minuto cada vez.
  await t.p.evaluate(async () => {
    const m = (n) => performance.getEntriesByType('resource').map((r) => r.name).find((x) => x.includes(n));
    const { S } = await import(m('/estado.js')), tv = await import(m('/tv.js')), D = Date.now, p0 = S.precio, ts0 = S.precioTs;
    for (let k = 58; k >= 0; k -= 2) { const va = D() - k * 60000; Date.now = () => va; S.precio = Math.round(p0 * (1 + 0.004 * Math.sin(k / 9) + 0.0012 * Math.sin(k))); S.precioTs = ts0 - k * 60; tv.pintarTV(); }
    Date.now = D; S.precio = p0; S.precioTs = ts0 + 1; tv.pintarTV();
  });
  await t.p.waitForTimeout(1500);
}
const medidas = await t.p.evaluate(() => {
  const W = innerWidth, H = innerHeight, sale = [];
  const ve = (s, que) => { for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (!r.width || c.visibility === 'hidden' || +c.opacity === 0) continue; sale.push({ que, texto: e.innerText?.replace(/\s+/g, ' ').trim().slice(0, 90), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), area: +(100 * r.width * r.height / (W * H)).toFixed(2), letra: Math.max(0, ...[...e.querySelectorAll('*'), e].filter((n) => [...n.childNodes].some((q) => q.nodeType === 3 && q.data.trim())).map((n) => Number.parseFloat(getComputedStyle(n).fontSize))), menor: Math.min(...[...e.querySelectorAll('*'), e].filter((n) => n.getClientRects().length && getComputedStyle(n).display !== 'none' && !n.classList.contains('sr') && [...n.childNodes].some((q) => q.nodeType === 3 && q.data.trim())).map((n) => Number.parseFloat(getComputedStyle(n).fontSize))) }); } };
  ve('.escena .marca', 'marca'); ve('#tv-nombre', 'nombre de la montaña'); ve('#t-saldo', 'etiqueta del saldo'); ve('#s-saldo-v', 'saldo'); ve('#s-valor', 'valor y ganancia');
  ve('#tv-ultimo', 'último movimiento'); ve('#tv-sismo', 'traza del precio'); ve('#tv-red', 'último bloque'); ve('#tv-reloj', 'reloj'); ve('#cotizacion', 'precio');
  ve('.v3-rotulos > b', 'rótulo de la montaña');
  return sale;
});
const n = `${dir}/antes-${mundo === '-' ? 'valle' : mundo}-${libro}-${hora}-${w}${efectos === 'todos' ? '' : '-' + efectos}${traza ? '-traza' : ''}`;
await t.p.screenshot({ path: `${n}.png` });
await writeFile(`${n}.json`, JSON.stringify(medidas, null, 1));
console.log(n, ((Date.now() - t0) / 1000).toFixed(0), 's');
await t.cierra(); await b.close();
