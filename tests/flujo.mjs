// 640 · El flujo de la app: qué se ve, cuadro por cuadro, al abrir, cerrar, cambiar y guardar. Apunta lo que aparece o se corta de golpe, lo que brinca
// y lo que empuja a lo demás. `--inventario` lo enseña todo sin juzgar; sin él, falla si vuelve algo que ya se había arreglado.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const INVENTARIO = process.argv.includes('--inventario'), SOLO = process.env.SOLO;
/** Dentro de la página: mira esas piezas en cada cuadro durante `ms`. */
const graba = () => {
  const alfa = (e) => { let o = 1; for (let n = e; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o; };
  window.graba = (que, ms) => {
    const F = [], t0 = performance.now(), corre = [];
    new PerformanceObserver((l) => corre.push(...l.getEntries().map((x) => ({ t: x.startTime - t0, v: x.value, de: x.sources?.map((s) => s.node?.id || s.node?.className || s.node?.nodeName).slice(0, 3) })))).observe({ type: 'layout-shift' });
    return new Promise((ok) => {
      const cuadro = () => {
        const t = performance.now() - t0, p = {};
        for (const s of que) for (const [i, e] of [...document.querySelectorAll(s)].entries()) {
          if (!e.checkVisibility({ visibilityProperty: true })) continue;
          const r = e.getBoundingClientRect();
          if (r.width && r.height && r.bottom > 0 && r.top < innerHeight) p[i ? `${s}:${i}` : s] = [alfa(e), r.x + r.width / 2, r.y + r.height / 2, r.width, r.height];
        }
        F.push([t, scrollY, p]);
        if (t < ms) requestAnimationFrame(cuadro); else ok({ F, corre });
      };
      requestAnimationFrame(cuadro);
    });
  };
};
/** De los cuadros, lo que le pasó a cada pieza: cómo llegó, cómo se fue, cuánto tardó y lo más que brincó de un cuadro a otro. */
export function lee({ F, corre }) {
  const piezas = new Set(F.flatMap(([, , p]) => Object.keys(p))), sale = {};
  for (const k of piezas) {
    const V = F.map(([t, y, p]) => [t, p[k], y]), esta = V.map(([, x]) => Boolean(x)), q = {}, fin = V.findLast(([, x]) => x)[1], ini = V.find(([, x]) => x)[1];
    const lejos = (a, b) => Math.max(Math.hypot(a[1] - b[1], a[2] - b[2]), Math.abs(a[3] - b[3]) / 2, Math.abs(a[4] - b[4]) / 2);
    const nace = esta.findIndex((e, i) => e && i && !esta[i - 1]), va = esta.findLastIndex((e, i) => !e && i && esta[i - 1]);
    if (nace > 0) q.llega = V[nace][1][0] > 0.6 && lejos(V[nace][1], fin) < 3 ? 'de golpe' : 'poco a poco';
    if (va > 0) q.seVa = V[va - 1][1][0] > 0.4 && lejos(V[va - 1][1], ini) < 3 ? 'de golpe' : 'poco a poco';
    const cambia = V.map(([, x], i) => i && Boolean(x) !== Boolean(V[i - 1][1]) || (i && x && V[i - 1][1] && (lejos(x, V[i - 1][1]) > 0.4 || Math.abs(x[0] - V[i - 1][1][0]) > 0.01)));
    const a = cambia.indexOf(true), z = cambia.lastIndexOf(true);
    if (a < 0) continue;
    q.de = Math.round(V[a][0]); q.a = Math.round(V[z][0]);
    // Un brinco: se mueve mucho en un cuadro y ni antes ni después venía moviéndose.
    for (let i = 2; i < V.length - 1; i++) if ([-2, -1, 0, 1].every((d) => V[i + d][1])) {
      const d = (j) => lejos(V[j][1], V[j - 1][1]), h = d(i);
      if (h > 12 && d(i - 1) < 1 && d(i + 1) < 1 && Math.abs(V[i][2] - V[i - 1][2]) < 1 && h > (q.brinca ?? 0)) { q.brinca = Math.round(h); q.en = Math.round(V[i][0]); }
    }
    sale[k] = q;
  }
  const huecos = F.slice(1).map((f, i) => f[0] - F[i][0]), empuja = corre.reduce((s, x) => s + x.v, 0);
  return { piezas: sale, cuadros: F.length, peor: Math.round(Math.max(...huecos)), ...(empuja > 0.001 && { empuja: +empuja.toFixed(3), quien: corre.sort((a, b) => b.v - a.v)[0].de }) };
}
const TARJETAS = '#principal > [data-p], #principal > * > [data-p]';
const guarda = async (p) => {
  if (!await p.locator('.hoja-panel').isVisible()) await p.click('#anotar');
  await p.fill('#h-sats', '30000');
  await p.click('#guardar');
};
/** Lo que el dueño hace a diario. Cada paso: qué se mira, cuánto y cómo se provoca. */
export const PASOS = [
  ['abrir «Anotar»', ['.hoja-panel', '.hoja-fondo'], 900, (p) => p.click('#anotar')],
  ['cerrar «Anotar»', ['.hoja-panel', '.hoja-fondo'], 900, (p) => p.keyboard.press('Escape')],
  ['abrir y cerrar «Anotar» a medias', ['.hoja-panel', '.hoja-fondo'], 1100, async (p) => { await p.click('#anotar'); await p.waitForTimeout(90); await p.keyboard.press('Escape'); await p.waitForTimeout(90); await p.evaluate(() => document.getElementById('anotar').click()); }],
  ['guardar una compra', ['.hoja-panel', '.hoja-fondo', '#s-saldo-v', '.saldo', '.re-caja', '.re-suelto', '#aviso', '.celebra', 'dialog[open]', TARJETAS], 9000, guarda],
  ['abrir «Tu cuenta»', ['#d-cuenta'], 700, (p) => p.click('#cuenta-btn')],
  ['cerrar «Tu cuenta»', ['#d-cuenta'], 700, (p) => p.keyboard.press('Escape')],
  ['abrir el precio', ['#d-precio'], 700, (p) => p.click('#precio-abrir')],
  ['cerrar el precio', ['#d-precio'], 700, (p) => p.keyboard.press('Escape')],
  ['abrir el buscador', ['#d-paleta'], 700, (p) => p.keyboard.press('Control+k')],
  ['cerrar el buscador', ['#d-paleta'], 700, (p) => p.keyboard.press('Escape')],
  ['tapar los importes', ['#s-saldo-v', '#d-privado', '.escena'], 700, (p) => p.click('#s-ocultar')],
  ['enseñar los importes', ['#s-saldo-v', '#d-privado', '.escena'], 900, (p) => p.click('#pr-abrir')],
  ['a Gráficos', [TARJETAS, '#barra', '.escena'], 1100, (p) => p.click('#pestanas [data-pestana="graficos"]')],
  ['cambiar el rango', ['#mercado', '#mercado svg', TARJETAS], 800, (p) => p.locator('#rangos button:not([aria-pressed="true"]):visible').first().click()],
  ['ampliar el gráfico', ['#d-grafico', '#mercado'], 900, (p) => p.click('#g-ampliar')],
  ['cerrar el gráfico', ['#d-grafico', '#mercado'], 900, (p) => p.keyboard.press('Escape')],
  ['a Movimientos', [TARJETAS, '#barra', '.escena'], 1100, (p) => p.click('#pestanas [data-pestana="movimientos"]')],
  ['plegar un mes', ['#lista > *', '#movs > *', '.mes-grupo'], 700, (p) => p.locator('#principal details:visible > summary').first().click()],
  ['a Historia', [TARJETAS, '#barra', '.escena'], 1100, (p) => p.click('#pestanas [data-pestana="historia"]')],
  ['a Resumen', [TARJETAS, '#barra', '.escena'], 1100, (p) => p.click('#pestanas [data-pestana="resumen"]')],
];
if (import.meta.url === `file://${process.argv[1]}`) {
  const s = await servidor('anio'), b = await chromium.launch(), todo = {}, malos = [];
  try {
    await Promise.all([[1920, 1080], [390, 844]].map(async ([width, height]) => {
      const { p, abrir, cerrar } = await pagina(b, s.url, { width, height });
      await p.addInitScript(graba);
      await abrir();
      p.setDefaultTimeout(3000);
      // Aquí no hay tarjeta gráfica: sin pintar la escena, la interfaz va a sesenta cuadros y se mide lo suyo.
      await p.addStyleTag({ content: '#montana { visibility: hidden !important; } #montana * { animation: none !important; }' }).catch(() => p.evaluate(() => { document.getElementById('montana').style.visibility = 'hidden'; }));
      await p.waitForTimeout(300);
      for (const [que, mira, ms, hace] of PASOS) {
        if (SOLO && !que.includes(SOLO)) {
          if (/^a [A-Z]/.test(que)) { await hace(p); await p.waitForTimeout(500); } // lo suelto se mira en su pestaña
          continue;
        }
        const cinta = p.evaluate(([q, m]) => window.graba(q, m), [mira, ms]);
        await p.waitForTimeout(60);
        await hace(p).catch((e) => malos.push(`${width} · ${que}: ${e.message.split('\n')[0]}`));
        const r = lee(await cinta);
        todo[`${width} · ${que}`] = r;
      }
      await cerrar().catch((e) => malos.push(`${width}: ${e.message}`));
    }));
  } finally { await b.close(); s.parar(); }
  for (const [k, r] of Object.entries(todo)) {
    console.log(`${k}  (${r.cuadros} cuadros, el peor ${r.peor} ms${r.empuja ? `, empuja ${r.empuja}: ${r.quien}` : ''})`);
    for (const [q, x] of Object.entries(r.piezas)) if (INVENTARIO || x.llega === 'de golpe' || x.seVa === 'de golpe' || x.brinca) console.log(`     ${q.slice(-40)}: ${[x.llega && `llega ${x.llega}`, x.seVa && `se va ${x.seVa}`, x.brinca && `brinca ${x.brinca} px a los ${x.en} ms`, `de ${x.de} a ${x.a} ms`].filter(Boolean).join(', ')}`);
  }
  if (malos.length) console.log(malos.join('\n'));
  if (process.env.SALIDA) await writeFile(process.env.SALIDA, JSON.stringify(todo));
}
export { graba };
void assert;
