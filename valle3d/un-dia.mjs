// (810) Un día entero de tele con el reloj acelerado: la app de verdad, con su paseo, sus turnos y su medianoche. Dice qué se vio y cuánto pesa la página cada hora, y guarda un cuadro cada tanto.
//   node un-dia.mjs carpeta --desde 4.9 --horas 25 --dia 2026-12-12      cada hora, lo que ocupa; al final, `dia.json` con todo lo que se vio
//   … --cuadros 30      un cuadro cada media hora: lo primero que la tele va a ver después de esa hora, ya quieta la cámara (o la portada, si en ocho minutos no salió)
//   … --paso 500        milisegundos por cuadro; antes de guardar uno, el valle corre cuatro segundos a su paso de siempre
//   … --memoria 8,14   a esas horas guarda además una foto de la memoria (que-crece.mjs dice qué hay de más en la segunda)
//   … --despierta 1     como si se hubiera apagado «La tele duerme de noche»      --ancho 1920 --alto 1080      MUNDO=reino|remiendo|tortuga|islas
import { createWriteStream } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { relojDeCine } from './reloj-de-cine.mjs';

const { chromium } = createRequire(join(dirname(fileURLToPath(import.meta.url)), '../tests/'))('playwright');
const { servidor, pagina } = await import('../tests/segunda_base.mjs');
const [carpeta, ...resto] = process.argv.slice(2), op = {};
for (let i = 0; i < resto.length; i += 2) op[resto[i].slice(2)] = resto[i + 1];
const num = (k, si) => (op[k] === undefined ? si : Number(op[k])), DESDE = num('desde', 4.9), HORAS = num('horas', 25), PASO = num('paso', 500), CADA = num('cuadros', 0) / 60, dia = op.dia ?? '2026-12-12';
const t0 = Date.now(), dice = (...q) => console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`, ...q), dos = (n) => String(n).padStart(2, '0'), reloj = (h) => { const m = Math.floor(h * 60 + 1e-6); return `${dos(Math.floor(m / 60) % 24)}:${dos(m % 60)}`; };
await mkdir(carpeta, { recursive: true });
const b = await chromium.launch({ ...(process.env.NAVEGADOR && { executablePath: process.env.NAVEGADOR }), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await servidor(op.libro ?? 'anio');
try {
  const { p, abrir } = await pagina(b, s.url, { width: num('ancho', 1920), height: num('alto', 1080), diaReal: true, config: { tresd: '3d', 'valle.nivel': 'pleno', ...(op.despierta && { 'tv.duerme': '0' }) } });
  p.setDefaultTimeout(1_600_000);
  const errores = [];
  p.on('pageerror', (e) => { errores.push(e.message); dice('ERROR', String(e.stack).split('\n').slice(0, 3).join(' · ').slice(0, 400)); });
  await p.addInitScript(() => { for (const k of ['hora', 'dia', 'madrugada']) localStorage.removeItem(`libro.${k}`); });
  const primero = Date.parse(`${dia}T00:00:00-06:00`) + DESDE * 3600e3;
  await p.addInitScript({ content: `window.__desde = ${primero}; (${relojDeCine})(0, ${primero});` });
  // Lo que no se va a mirar no se dibuja: uno de cada ocho cuadros sí se prepara entero, para que la tarjeta reciba lo que va llegando y se vea cuánto pesa.
  await p.addInitScript(() => {
    const canal = new EventTarget(); let n = 0;
    window.__THREE_DEVTOOLS__ = canal;
    canal.addEventListener('observe', ({ detail: r }) => { if (!r.isWebGLRenderer) return; const pinta = r.render; r.render = (e, c) => { if (!window.__aciegas || window.__tapa?.pinta || n++ % 8 === 0) pinta.call(r, e, c); else e.updateMatrixWorld(); }; });
  });
  await p.route('**/paisaje-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = v;', 'valle = window.valle = v;').replace('function alaTele() {', 'window.tele = tele;\nfunction alaTele() {') }); });
  // El valle nunca da pasos de más de 50 ms; aquí, mientras no se le mira, los da de medio segundo.
  await p.route(/valle-3d(-reino|-remiendo|-tortuga|-islas)?\.js/, async (r) => { const q = await r.fetch(), t = await q.text(), n = t.replace(/Math\.min\(\.05,/, 'Math.min(window.__dt||.05,').replace(/Math\.min\(\.25,/, 'Math.min(window.__dt||.25,'); if (n.length !== t.length + 26) throw new Error('montar.js: ya no encuentro su paso'); await r.fulfill({ response: q, body: n }); });
  await abrir('/#tv');
  const hasta = async (f) => { for (const fin = Date.now() + 120000; !(await p.evaluate(f)); await new Promise((ya) => { setTimeout(ya, 300); })) if (Date.now() > fin) throw new Error(`No llegó: ${f}`); };
  await hasta('Boolean(window.valle)');
  await p.evaluate(() => {
    const V = window.valle.tele, f = V.actos, raiz = document.documentElement, tardan = window.__tardan = [], real = window.__ahora;
    V.actos = () => { const l = f(); window.__tapa ??= V.mirones?.tapa; return l; };
    window.__aciegas = true;
    window.__congela();
    const seg = () => (Date.now() - window.__desde) / 1000, visto = [];
    /** Qué enseña la tele. */
    const que = () => {
      const v = window.valle, d = raiz.dataset;
      if (d.tvDuerme === '1') return 'duerme';
      if (!v) return 'nada';
      if (d.tvVuela) return `en vivo · ${d.tvVuela}${d.tvVuela === 'recuerdo' ? ` · ${document.querySelector('.tva-dia')?.textContent.split(' · ')[1] ?? window.__cual ?? ''}` : ''}`;
      const a = v.tele.acto;
      return a ? `acto · ${a.id ?? a.quienes?.map((x) => x.quien).join('+')}` : v.vista;
    };
    const anota = () => { const q = que(), u = visto.at(-1); if (d0(q) === d0(u?.que ?? '')) { if (q.length > (u?.que.length ?? 0)) u.que = q; return; } visto.push({ t: Math.round(seg()), que: q, momento: window.valle?.momento ?? '' }); };
    const d0 = (/** @type {string} */ q) => q.split(' · ').slice(0, 2).join(' · ');
    /** Corre `n` cuadros de `ms`; con `parar`, se detiene en cuanto se cumple. */
    window.__corre = async (n, ms, parar = null) => {
      window.__aciegas = true;
      window.__dt = ms > 50 ? ms / 1000 : 0;
      for (let i = 0; i < n; i++) { const t = real(); await window.__pasa(ms); if (real() - t > 45) tardan.push([Math.round(real() - t), que(), Math.round(seg())]); anota(); if (parar?.()) return true; }
      return false;
    };
    window.__visto = visto;
    window.__quieta = () => { const u = visto.at(-1), v = window.valle, lleva = seg() - u.t; return u.que === 'duerme' ? lleva > 60 : u.que.startsWith('en vivo') ? lleva > 13 && lleva < 16 : u.que !== 'portada' && lleva > 12 && Boolean(v?.llego); };
    window.__seg = seg;
  });
  await p.evaluate(async () => { for (let i = 0; i < 40 && !window.valle.tele.letrero?.en; i++) await window.__corre(25, 20); const V = window.valle.tele; for (let i = 0; i < 300 && !V.mirones?.tapa.mapa; i++) { V.actos(); await window.__pasa(20); await window.__aguarda(200); } });
  dice('listo');
  const cdp = await p.context().newCDPSession(p), pesos = [], fotos = [];
  const pesa = async (h) => {
    await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage');
    const { usedSize } = await cdp.send('Runtime.getHeapUsage'), n = await cdp.send('Memory.getDOMCounters'), q = await p.evaluate(() => ({ ...window.__pendientes(), ...(window.valle ? (({ geometrias, texturas, programas }) => ({ geometrias, texturas, programas }))(window.valle.info) : {}), elementos: document.querySelectorAll('*').length, que: window.__visto.at(-1)?.que }));
    pesos.push({ h, mb: Math.round(usedSize / 1e5) / 10, nodos: n.nodes, oyentes: n.jsEventListeners, ...q });
    dice(reloj(h), JSON.stringify(pesos.at(-1)));
  };
  const retrata = async (h) => {
    // De noche no se retrata lo dormido más que una vez por hora.
    const llego = await p.evaluate(([n, ms]) => window.__corre(n, ms, window.__quieta), [Math.round(480e3 / PASO), PASO]);
    await p.evaluate(async () => { window.valle?.ahorra?.(true); await window.__corre(200, 20); for (let i = 0; i < 3; i++) { window.__aciegas = i < 2 && 'fuera'; await window.__pasa(20); } window.__aciegas = true; });
    const f = `${reloj(h).replace(':', '')}.jpg`, aqui = await p.evaluate(() => ({ seg: window.__seg(), ...window.__visto.at(-1) }));
    await p.screenshot({ path: join(carpeta, f), type: 'jpeg', quality: 90 });
    fotos.push({ h, foto: f, a: reloj(DESDE + aqui.seg / 3600), que: aqui.que, momento: aqui.momento, llego });
  };
  let h = DESDE;
  const va = async (x) => { const aqui = DESDE + (await p.evaluate(() => window.__seg())) / 3600; if (x > aqui) await p.evaluate(([n, ms]) => window.__corre(n, ms), [Math.round(((x - aqui) * 3600e3) / PASO), PASO]); h = x; };
  await pesa(h);
  if (process.env.PERFIL) { // en qué se va el tiempo de esta herramienta
    await cdp.send('Profiler.enable'); await cdp.send('Profiler.start');
    const t = Date.now(); await p.evaluate(([n, ms]) => window.__corre(n, ms), [600, PASO]);
    const { profile } = await cdp.send('Profiler.stop'), propio = new Map(), pasan = profile.timeDeltas, de = new Map(profile.nodes.map((n) => [n.id, n]));
    profile.samples.forEach((id, i) => { const f = de.get(id).callFrame, k = `${f.functionName || '·'} ${f.url.split('/').pop().split('?')[0]}:${f.lineNumber}:${f.columnNumber}`; propio.set(k, (propio.get(k) ?? 0) + pasan[i] / 1000); });
    dice(`${(Date.now() - t) / 600} ms por cuadro`);
    dice('los que más tardaron', JSON.stringify(await p.evaluate(() => window.__tardan.slice().sort((a, z) => z[0] - a[0]).slice(0, 14))));
    if (process.env.PERFIL.length > 1) { // PERFIL=dme: desde dónde se llega a esa función, y cuánto dura de corrido
      const padre = new Map(); for (const n of profile.nodes) for (const c of n.children ?? []) padre.set(c, n.id);
      const pilas = new Map(); let racha = 0, mayor = [];
      profile.samples.forEach((id, i) => { const l = []; for (let q = id; q; q = padre.get(q)) { const f = de.get(q).callFrame; l.push(`${f.functionName || '·'}@${f.url.split('/').pop().split('?')[0]}:${f.lineNumber}:${f.columnNumber}`); } const si = l.some((x) => x.startsWith(`${process.env.PERFIL}@`)); if (si) { racha += pasan[i] / 1000; const k = l.slice(0, 16).filter((x) => !/^(Jt|dn|pme|dme|·|t_|B|R)@/.test(x)).slice(0, 6).join(' < '); pilas.set(k, (pilas.get(k) ?? 0) + pasan[i] / 1000); } else { if (racha) mayor.push(Math.round(racha)); racha = 0; } });
      for (const [k, ms] of [...pilas].sort((x, y) => y[1] - x[1]).slice(0, 10)) console.log((ms / 600).toFixed(2), k);
      console.log('de corrido:', mayor.sort((x, y) => y - x).slice(0, 12).join(' '));
    }
    for (const [k, ms] of [...propio].sort((x, y) => y[1] - x[1]).slice(0, 28)) console.log((ms / 600).toFixed(2), k);
  }
  const retrataMemoria = async (h) => {
    for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage');
    const f = createWriteStream(join(carpeta, `${reloj(h).replace(':', '')}.heapsnapshot`)), llega = (x) => f.write(x.chunk);
    cdp.on('HeapProfiler.addHeapSnapshotChunk', llega);
    await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false });
    cdp.off('HeapProfiler.addHeapSnapshotChunk', llega);
    await new Promise((ya) => { f.end(ya); });
  };
  const marcas = [...(op.memoria ? op.memoria.split(',').map((x) => ['memoria', Number(x)]) : []), ...Array.from({ length: Math.floor(HORAS) }, (_, i) => ['pesa', Math.floor(DESDE) + 1 + i]), ...(CADA ? Array.from({ length: Math.floor(HORAS / CADA) + 1 }, (_, i) => ['retrata', Math.ceil(DESDE / CADA) * CADA + i * CADA]) : [])].filter(([, x]) => x <= DESDE + HORAS).sort((x, y) => x[1] - y[1] || (x[0] === 'pesa' ? -1 : 1));
  for (const [que, x] of marcas) { await va(x); if (que === 'pesa') await pesa(x); else if (que === 'memoria') await retrataMemoria(x); else await retrata(x); await writeFile(join(carpeta, 'dia.json'), JSON.stringify({ mundo: process.env.MUNDO ?? 'valle', dia, desde: DESDE, pesos, fotos, errores, visto: await p.evaluate(() => window.__visto) }, null, 1)); }
  await va(DESDE + HORAS); await pesa(DESDE + HORAS);
  await writeFile(join(carpeta, 'dia.json'), JSON.stringify({ mundo: process.env.MUNDO ?? 'valle', dia, desde: DESDE, pesos, fotos, errores, visto: await p.evaluate(() => window.__visto) }, null, 1));
  dice('fin', errores.length ? `${errores.length} errores` : 'sin errores');
} finally { await b.close(); s.parar(); }
process.exit(0);
