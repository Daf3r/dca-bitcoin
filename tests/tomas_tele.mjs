// (813, 814) Las tomas de la tele, con el valle de verdad y sin pintar un píxel: que cada una se pueda contar en su mapa y a su hora, que la cámara no dé tirones, que ningún cuadro pase de
// 320 dibujos, que la cámara no se meta en nada ni en nadie (815), que al gato se le vea siempre, y que al acabar, o si entra una compra a la mitad, cada quien vuelva a lo suyo: los que se acercaron a oír, los que madrugaron y el gato.
//   node tests/tomas_tele.mjs            · MUNDO=reino, remiendo, tortuga o islas; TOMA=cielo para una sola; PARTE=1/2, la mitad
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { roces } from './roces.mjs';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

/** Un reloj parejo: cada cuadro son 50 ms, tarde lo que tarde. Y se cuentan los dibujos de cada uno. */
const RELOJ = () => {
  const pide = window.requestAnimationFrame.bind(window), pon = window.setTimeout.bind(window), quita = window.clearTimeout.bind(window), cola = new Map(), t = () => k * 50;
  let k = 0, visto = -1, id = 1e9;
  performance.now = t;
  const hoy = Date.now(), quieta = hoy - (hoy % 600e3) + 90e3; // un minuto sin turno
  Date.now = () => quieta;
  window.setTimeout = /** @type {any} */ ((/** @type {any} */ f, ms = 0, /** @type {any[]} */ ...a) => { if (ms < 40 || typeof f !== 'function') return pon(f, ms, ...a); cola.set(++id, [t() + ms, f, a]); return id; });
  window.clearTimeout = (i) => { cola.delete(i); quita(i); };
  window.requestAnimationFrame = (f) => pide((r) => { if (r !== visto) { visto = r; k++; for (const [i, [d, g, a]] of [...cola]) if (t() >= d && cola.delete(i)) g(...a); } f(t()); });
  const late = () => pide(() => { window.requestAnimationFrame(() => {}); late(); });
  late();
  const w = /** @type {any} */ (window), hace = w.sinTarjeta;
  w.__dibujos = 0;
  w.sinTarjeta = (/** @type {any} */ c) => { const gl = hace(c), cuenta = () => { w.__dibujos++; }; return new Proxy(gl, { get: (o, q) => (typeof q === 'string' && /^draw(Elements|Arrays)/.test(q) ? cuenta : o[q]) }); };
};
const b = await chromium.launch(), mundo = process.env.MUNDO || 'valle', s = await servidor('anio');
/** Cada toma: qué día y a qué hora se prueba, cuál de las suyas, en qué segundo le entra una compra y, si importa, en qué segundo de esa hora empieza. (816) El juego de los cinco cuenta desde que se abrió la app: una máquina
 * rápida y una lenta lo agarraban en momentos distintos, y lo que se cruzaba en uno no se cruzaba en el otro. (940) Y el gato: arrancando en el segundo 15.5, en el reino la cámara pasaba a 70 cm de la ventana de piedra. @type {[string, string, number, number | undefined, number, number?][]} */
const TOMAS = [
  ['amanece', '2026-12-14', 5.0834, undefined, 12], ['neblina', '2026-12-11', 6.6, undefined, 20], ['gato', '2026-12-14', 10.2, undefined, 18, 15.5], ['gato', '2026-12-30', 9.2, undefined, 6], ['gato', '2026-12-15', 17.1, undefined, 40], ['fogata', '2026-11-20', 20.6, undefined, 20],
  ['cancion', '2026-11-18', ['reino', 'tortuga'].includes(mundo) ? 18.1 : 10.1, undefined, 24],
  // (811) Y un rato con alguien, hasta el final: quien ande por ahí, el cachorrito y uno de los hermanos.
  ['rato:vecino', '2026-12-14', 10.05, undefined, 15], ['rato:peluche', '2026-11-18', mundo === 'remiendo' ? 17.2 : 18.2, undefined, 15], ['rato:hermano', '2026-12-15', 16, undefined, 15, 75],
  // (816) Y cuando el juego de la mañana está por empezar: aún parados, la cámara ya sabe a dónde van. (817) También desde un segundo fijo: según la máquina, la cámara tomaba otro camino y una vez pasó a 63 cm de algo.
  ['rato:hermano', '2026-12-14', 9.9964, undefined, 15, 16],
  // (816) Con el cartero, cuando va a colgar la carta de esa hora.
  ['rato:carta', '2026-12-30', 12.8, undefined, 12],
  // (815) Las de la noche y las de la laguna. La cabina, de bajada y de subida: sale una cada cuarenta segundos.
  ['luna', '2026-12-22', mundo === 'remiendo' ? 20.9 : 20.5, undefined, 15], ['cabina', '2026-12-14', 9.1, undefined, 20], ['cabina', '2026-12-14', 9.1111, undefined, 20], ['ventanas', '2026-12-14', 20.5, undefined, 20], ['pesca', '2026-12-14', 7.2, undefined, 25], ['buenasNoches', '2026-12-14', 22.9168, undefined, 20],
  // (819) La primera hornada, el reparto de la mañana (cuando ya todos están en lo suyo) y el globo, en tres de sus tramos: el que despega, el de la montaña y el que baja.
  ['telar', '2026-12-15', { valle: 9.3, tortuga: 14.5, reino: 12.5, remiendo: 11.5, islas: 11.5 }[mundo] ?? 9.3, undefined, 20, 60],
  ['hornada', '2026-12-15', 5.9, undefined, 20], ['reparto', '2026-12-15', 9.2, undefined, 20, 110], ['globo', '2026-12-15', 6.9917, undefined, 20, 55], ['globo', '2026-12-15', 7.0333, undefined, 20, 70], ['globo', '2026-12-15', 7.0694, undefined, 20, 45],
  ...(mundo === 'reino' ? /** @type {[string, string, number, number, number, number?][]} */ ([['cielo', '2026-11-18', 10.2, 10, 20], ['cielo', '2026-11-18', 15.2, 0, 30]]) : []),
];
/** Pasan `seg` segundos del reloj de la página, y el director de la tele mira una vez por segundo. */
const pasan = (/** @type {import('playwright').Page} */ p, /** @type {number} */ seg) => p.evaluate((n) => { const w = /** @type {any} */ (window), de = performance.now(); let ult = de; return new Promise((ya) => { const m = () => { const t = performance.now(); if (t - ult > 1000) { ult = t; w.__paso(); w.__roces.estorbos(w.__valle); } if (t - de > n * 1000) ya(0); else requestAnimationFrame(m); }; m(); }); }, seg);
/** Los que siguen haciendo algo de la toma. */
const QUEDAN = () => { const v = /** @type {any} */ (window).__valle, l = v.tele.mirones.gente.filter((/** @type {any} */ q) => q.s.visita || q.s.aun || q.s.cede?.camina).map((/** @type {any} */ q) => q.quien); if (!['no', undefined].includes(v.aGatas?.fase)) l.push(`el gato: ${v.aGatas.fase}`); return l; };

async function una(/** @type {(typeof TOMAS)[number]} */ [cual, hoy, hora, n, compra, segundo]) {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, hora: String(hora), dia: hoy, hoy, config: { tresd: '3d' } }), nombre = `${mundo}, ${cual}${n ?? ''} (${hoy.slice(5)}, ${hora})`;
  p.setDefaultTimeout(150_000);
  /** @type {string[]} */
  const errores = [];
  /** Un fallo en la página acaba con la toma: si no, se espera para siempre. */
  const falla = new Promise((_, no) => p.on('pageerror', (e) => { errores.push(e.message); no(new Error(`${nombre}: ${e.message}`)); }));
  falla.catch(() => {});
  for (const f of [sinTarjeta, appSinTarjeta, RELOJ, roces]) await p.addInitScript(f);
  await p.route('**/tele-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = suyo;', 'valle = window.__valle = suyo;').replace('reloj = window.setInterval(paso, 1000);', 'window.__paso = paso;') }); });
  await abrir('/#tv');
  await p.evaluate(async () => { const w = /** @type {any} */ (window), de = (/** @type {string} */ x) => performance.getEntriesByType('resource').map((r) => r.name).find((y) => y.includes(x)); w.__tele = (await import(/** @type {string} */ (de('/tresd.js')))).tele; w.__R = (await import(/** @type {string} */ (de('/estado.js')))).R; });
  await p.waitForFunction(() => { const w = /** @type {any} */ (window); return w.__tele.toma && w.__R.items?.length && w.__valle.tele.va === 1; }).catch(async () => { throw new Error(`${nombre}: la tele no abrió (${JSON.stringify(await p.evaluate(() => { const w = /** @type {any} */ (window), v = w.__valle; return [Boolean(w.__tele.toma), w.__R.items?.length, v?.vista, v?.tele.va, performance.now()]; }))}${errores.length ? `; ${errores}` : ''})`); });
  // Hasta que el valle sabe qué estorba y la gente se asentó.
  await Promise.race([pasan(p, 6), falla]);
  await p.evaluate(() => { const w = /** @type {any} */ (window), m = () => { w.__roces.alDia(w.__valle); requestAnimationFrame(m); }; m(); });
  // La cámara de verdad: la del reflejo del agua mira desde abajo.
  await p.evaluate(() => { const w = /** @type {any} */ (window); w.__roces.escena(w.__valle).onBeforeRender = (/** @type {any} */ _r, /** @type {any} */ _e, /** @type {any} */ c) => { if (c.isPerspectiveCamera && c.position.y > 0) w.__cam = c; }; });
  await Promise.race([pasan(p, segundo ? 1 : 8), falla]);
  if (segundo) {
    const falta = await p.evaluate(async ([h, s1]) => { const m = await import(/** @type {string} */ (performance.getEntriesByType('resource').map((r) => r.name).find((y) => y.includes('/dia-3d.js')))); return s1 - ((m.desdeLasDoce() - h * 3600) % 86400 + 86400) % 86400; }, [hora, segundo]);
    assert.ok(falta > 0, `${nombre}: la app tardó más de ${segundo} s en abrir, y ese momento del juego ya pasó`);
    await Promise.race([pasan(p, falta), falla]);
  }
  // (816) Con el farolero de ronda la canción no empieza, que él cruza la plaza entera: primero acaba.
  if (cual === 'cancion') {
    const anda = () => p.evaluate(() => Boolean(/** @type {any} */ (window).__valle.tele.presta.farolero));
    if (await anda()) assert.equal(await p.evaluate(async () => Boolean(await /** @type {any} */ (window).__valle.tele.toma('cancion'))), false, `${nombre}: empieza con el farolero de ronda`);
    for (let i = 0; i < 30 && (await anda()); i++) await Promise.race([pasan(p, 5), falla]);
    assert.ok(!(await anda()), `${nombre}: el farolero no acaba su ronda`);
  }
  for (const corta of [false, true]) {
    if (cual === 'rato:carta') await p.waitForFunction(() => /** @type {any} */ (window).__valle.tele.reparte(() => {})).catch(() => { throw new Error(`${nombre}: el cartero no sale`); });
    await p.evaluate(([c, k]) => { const w = /** @type {any} */ (window); w.__dibujos = 0; if (c.startsWith('rato:')) w.__tele.rato(c.slice(5).replace('carta', 'vecino')); else w.__tele.toma(c, k); }, /** @type {[string, number | undefined]} */ ([cual, n]));
    await p.waitForFunction(() => /** @type {any} */ (window).__valle.vista === 'acto').catch(async () => { throw new Error(`${nombre}: no salió${corta ? ', la segunda vez' : ''} (${JSON.stringify(await p.evaluate(() => { const v = /** @type {any} */ (window).__valle; return [v.vista, v.enPortada, v.tele.va, v.tele.mirones.tomada, v.apagado, document.documentElement.dataset.tvPasea]; }))})`); });
    const tomada = await p.evaluate(() => /** @type {any} */ (window).__valle.tele.mirones.este.id);
    assert.ok(cual.startsWith('rato:') ? tomada.startsWith('rato:') : tomada === `toma:${cual}`, `${nombre}: no se pudo contar, y la tele se fue con otro (${tomada}; ${JSON.stringify(await p.evaluate(() => /** @type {any} */ (window).__valle.tele.mirones.tomada))})`);
    if (corta) {
      await pasan(p, compra);
      const tarda = await p.evaluate(async () => { const w = /** @type {any} */ (window), t = performance.now(); let sale = 0; w.__compra = 0; w.__tele.compra({ antes: w.__R.sats - 25_000, alSalir() { sale = performance.now(); }, alLlegar() {}, alVolver() {}, alTerminar() { w.__compra = 3; } }); await new Promise((ya) => { const m = () => (sale ? ya(0) : requestAnimationFrame(m)); m(); }); return (sale - t) / 1000; });
      assert.ok(tarda < 2, `${nombre}: la compra espera ${tarda} s`);
      await p.waitForFunction(() => /** @type {any} */ (window).__compra === 3);
    } else {
      const a = await Promise.race([/** @type {Promise<never>} */ (falla), p.evaluate(() => {
        const w = /** @type {any} */ (window), v = w.__valle, de = performance.now(), { id: este, con } = v.tele.mirones.este, r = { lleno: 0, llena: '', sinCara: 0, cuandoCara: 0, tapada: 0, cuandoTapa: 0, quienTapa: '', ven: 0, miran: 0, sinVer: 0, cuandoVer: 0, linea: '', con: '', segundos: 0, dibujos: 0, cuando: 0, tiron: 0, donde: 0, gente: 9, quien: '', corte: '', sinEl: 0, cuandoEl: 0, tabla: 9, cuandoTabla: 0, sabe: 0, falla: 0, fallo: '', partida: 0, cuandoParte: 0, llego: false, pila: '', roce: /** @type {any} */ (null) };
        /** @type {any} */
        let antes = null, ult = de, antesT = de, sinEl = 0, sinCara = 0, tapada = 0, sinVer = 0;
        /** @type {number[][]} */
        const camino = [], CINCO = ['guia', 'camisita', 'chiquitin', 'peque', 'peluche'], dijo = /** @type {{ t: number, q: string, p: number[], g: number }[]} */ ([]);
        let pregunta = 0;
        /** (815) Quien viaja en la cabina no es de los que andan por el valle: dónde va y hacia dónde mira. */
        const enCabina = () => {
          const k = v.tele.presta.cabina.cuerpo, e = v.enCabina, m = k.matrixWorld.elements, [x, y, z] = e.vecino ?? [], alto = 1.66;
          return este === 'toma:cabina' && e.vecino ? [{ quien: 'teleferico', alto, x: m[0] * x + m[4] * y + m[8] * z + m[12], y: m[1] * x + m[5] * y + m[9] * z + m[13] - 0.8 * alto, z: m[2] * x + m[6] * y + m[10] * z + m[14], g: k.rotation.y + e.gira }] : [];
        };
        w.__dibujos = 0;
        return new Promise((ya) => {
          const mira = () => {
            const t = performance.now(), s1 = (t - de) / 1000;
            if (w.__dibujos > r.dibujos) Object.assign(r, { dibujos: w.__dibujos, cuando: s1 });
            w.__dibujos = 0;
            if (v.vista !== 'acto' || v.tele.mirones.este.id !== este || s1 > 90) { r.roce = w.__roces.mide(v, camino); ya(r); return; }
            r.segundos = s1;
            const q = v.tele.mirones.pose, p1 = q.p.toArray(), o = q.o.toArray(), l = Math.hypot(...o.map((/** @type {number} */ x, /** @type {number} */ i) => x - p1[i])), d = o.map((/** @type {number} */ x, /** @type {number} */ i) => (x - p1[i]) / l);
            // Cuánto cambia de un cuadro al otro lo que se mueve la cámara, según lo cerca que está de lo que mira.
            if (antes) { const m = Math.hypot(...d.map((/** @type {number} */ x, /** @type {number} */ i) => x - antes.d[i])) + Math.hypot(...p1.map((/** @type {number} */ x, /** @type {number} */ i) => x - antes.p[i])) / l; if (Math.abs(m - (antes.m ?? m)) > r.tiron) Object.assign(r, { tiron: Math.abs(m - antes.m), donde: s1 }); antes = { p: p1, d, m }; } else antes = { p: p1, d };
            // Dónde está la cámara de verdad, también mientras va y viene. De cada quien, lo que hay hasta su cuerpo: un poste redondo de los pies a la coronilla.
            const c = w.__cam.position.toArray(), M = w.__cam.matrixWorld.elements, mira1 = { d: [-M[8], -M[9], -M[10]], cerca: w.__cam.near, t: Math.tan((w.__cam.fov * Math.PI) / 360), as: w.__cam.aspect };
            camino.push([s1, ...c, mira1]);
            // (816) El letrero, mientras está plantado, es una pared más. Y si el cartero le trae la carta, al colgarla se ven los dos enteros.
            const L = v.tele.letrero, B = L?.dePie && L.caja()?.map((/** @type {any} */ k) => k.toArray()), carta = v.tele.cartero?.horas;
            if (B) {
              const l1 = Math.hypot(...[0, 1, 2].map((i) => Math.max(0, Math.min(B[0][i], B[1][i]) - c[i], c[i] - Math.max(B[0][i], B[1][i]))));
              if (l1 < r.tabla) Object.assign(r, { tabla: l1, cuandoTabla: s1 });
              if (carta && v.tele.va === 1 && v.vista === 'acto' && v.tele.mirones.reloj > carta.cuelga - 1 && v.tele.mirones.reloj < carta.va) {
                r.llego = true;
                const fuera = [0, 1].some((i) => [0, 1].some((j) => { const e = [B[i][0] - c[0], B[j][1] - c[1], B[0][2] - c[2]], l2 = -(e[0] * M[8] + e[1] * M[9] + e[2] * M[10]); return l2 < 0.5 || Math.abs(e[0] * M[0] + e[1] * M[1] + e[2] * M[2]) > l2 * mira1.t * mira1.as || Math.abs(e[0] * M[4] + e[1] * M[5] + e[2] * M[6]) > l2 * mira1.t; }));
                if (fuera && v.tele.mirones.este?.con?.includes('cartero')) Object.assign(r, { partida: r.partida + (t - antesT) / 1000, cuandoParte: s1 });
              }
            }
            // (816) Y nadie de pie dentro de la fuente: quien viene a oír la canción se para donde se puede.
            for (const g of v.tele.mirones.gente) if (!r.pila && Math.hypot(g.x + 45.6, g.z - 104.2) < 3.3 && g.y < 2) r.pila = `${g.quien}, a los ${s1.toFixed(1)} s`;
            for (const g of v.tele.mirones.gente) { const l1 = Math.hypot(Math.max(0, Math.hypot(g.x - c[0], g.z - c[2]) - 0.36 * g.alto), Math.max(0, g.y - c[1], c[1] - g.y - g.alto)); if (l1 < r.gente) Object.assign(r, { gente: l1, quien: `${g.quien} a los ${s1.toFixed(1)} s` });
              // Y nadie cortado por el plano cercano: se le vería por dentro.
              for (let k = 0.1; k < 1 && !r.corte; k += 0.2) for (const m of [-0.3, 0, 0.3]) { const q = [g.x + m * g.alto * mira1.d[2] - c[0], g.y + k * g.alto - c[1], g.z - m * g.alto * mira1.d[0] - c[2]], f = 0.3 * g.alto; if (w.__roces.corta(q.map((x, i) => x - f * mira1.d[i]), mira1)) { r.corte = `${g.quien}, a los ${s1.toFixed(1)} s`; break; } } }
            // Ya ahí, nadie más llena una cuarta parte del cuadro, y al primero de quienes se cuenta se le ve la cara, entera y sin nadie delante.
            if (v.tele.va === 1 && v.vista === 'acto') {
              const T1 = mira1.t, en = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { const a = x - c[0], b = y - c[1], e = z - c[2], l1 = -(a * M[8] + b * M[9] + e * M[10]); return [(a * M[0] + b * M[1] + e * M[2]) / l1 / T1 / mira1.as, (a * M[4] + b * M[5] + e * M[6]) / l1 / T1, l1]; };
              const caja = (/** @type {any} */ g, /** @type {number} */ abajo, /** @type {number} */ arriba, /** @type {number} */ ancho) => { const [x, y, l1] = en(g.x, g.y + g.alto * abajo, g.z), [x1, y1, l2] = en(g.x, g.y + g.alto * arriba, g.z), k = (ancho * g.alto) / l1 / T1 / mira1.as; return { x0: Math.min(x, x1) - k, x1: Math.max(x, x1) + k, y0: Math.min(y, y1), y1: Math.max(y, y1), l: Math.min(l1, l2) }; };
              // Con quién va ahora: un rato puede irse de uno a otro, y mientras pasa cuentan los dos.
              const ahora = v.tele.mirones.este?.con ?? [], rato = este.startsWith('rato:');
              const todos = [...v.tele.mirones.gente, ...enCabina()].map((/** @type {any} */ g) => ({ g, suya: (rato ? ahora : con).includes(g.quien), es: rato ? ahora.includes(g.quien) : g.quien === con[0], q: caja(g, 0, 1.05, 0.36) })).filter((/** @type {any} */ k) => k.q.l > 0.4), dentro = (/** @type {number} */ x) => Math.max(-1, Math.min(1, x));
              for (const { g, suya, q } of todos) { const s2 = ((dentro(q.x1) - dentro(q.x0)) * (dentro(q.y1) - dentro(q.y0))) / 4; if (!suya && s2 > r.lleno) Object.assign(r, { lleno: s2, llena: `${g.quien}, a los ${s1.toFixed(1)} s` }); }
              const caras = todos.filter((/** @type {any} */ k) => k.es).map((/** @type {any} */ k) => ({ ...k, f: caja(k.g, 0.62, 0.98, 0.2) })), enteras = caras.filter((/** @type {any} */ k) => k.f.x0 > -1 && k.f.x1 < 1 && k.f.y0 > -1 && k.f.y1 < 1);
              const libres = enteras.filter((/** @type {any} */ k) => { const x = (k.f.x0 + k.f.x1) / 2, y = (k.f.y0 + k.f.y1) / 2; return !todos.some((/** @type {any} */ o1) => o1.g !== k.g && o1.q.l < k.f.l - 0.5 && x > o1.q.x0 && x < o1.q.x1 && y > o1.q.y0 && y < o1.q.y1); });
              sinCara = caras.length && !enteras.length ? sinCara + t - antesT : 0; tapada = enteras.length && !libres.length ? tapada + t - antesT : 0;
              // Y que esa cara de verdad se vea: vuelta hacia la cámara, aunque sea de lado, y sin una pared ni un árbol delante. Con varios, basta con uno.
              const deEl = todos.filter((/** @type {any} */ k) => ahora.includes(k.g.quien)).map((/** @type {any} */ k) => {
                const f = caja(k.g, 0.62, 0.98, 0.2), x = (f.x0 + f.x1) / 2, y = (f.y0 + f.y1) / 2;
                if (f.x0 < -1 || f.x1 > 1 || f.y0 < -1 || f.y1 > 1) return 'f';
                if (Math.cos(k.g.g - Math.atan2(c[0] - k.g.x, c[2] - k.g.z)) < 0) return 'e';
                if (todos.some((/** @type {any} */ o1) => o1.g !== k.g && o1.q.l < f.l - 0.5 && x > o1.q.x0 && x < o1.q.x1 && y > o1.q.y0 && y < o1.q.y1)) return 't';
                return v.tele.mirones.tapa.ve(w.__cam.position, { ...k.g, y: k.g.y + k.g.alto * 0.4 }) > 0.4 ? '#' : 'c';
              }), se = deEl.includes('#') ? '#' : (deEl[0] ?? '-');
              if (Math.floor(s1) >= r.linea.length) r.linea = r.linea.padEnd(Math.floor(s1), ' ') + se;
              if (!r.con.endsWith(ahora.join('+'))) r.con += ` ${s1.toFixed(0)}:${ahora.join('+')}`;
              r.miran += t - antesT; if (se === '#') { r.ven += t - antesT; sinVer = 0; } else sinVer += t - antesT;
              if (sinVer / 1000 > r.sinVer) Object.assign(r, { sinVer: sinVer / 1000, cuandoVer: s1 });
              if (sinCara / 1000 > r.sinCara) Object.assign(r, { sinCara: sinCara / 1000, cuandoCara: s1 });
              if (tapada / 1000 > r.tapada) Object.assign(r, { tapada: tapada / 1000, cuandoTapa: s1, quienTapa: enteras.map((/** @type {any} */ k) => { const x = (k.f.x0 + k.f.x1) / 2, y = (k.f.y0 + k.f.y1) / 2; return todos.filter((/** @type {any} */ o1) => o1.g !== k.g && o1.q.l < k.f.l - 0.5 && x > o1.q.x0 && x < o1.q.x1 && y > o1.q.y0 && y < o1.q.y1).map((/** @type {any} */ o1) => o1.g.quien); }).join() });
            }
            // (816) A los que juegan la cámara se les adelanta: lo que dice que harán en dos segundos es lo que hacen.
            if (CINCO.includes(este.slice(5))) {
              while (dijo[0]?.t <= s1) { const d = /** @type {any} */ (dijo.shift()), g = v.tele.mirones.gente.find((/** @type {any} */ q) => q.quien === d.q); if (!g) continue; const l1 = Math.hypot(g.x - d.p[0], g.z - d.p[1]); r.sabe++; if (l1 > 1.4 || Math.cos(g.g - d.g) < 0.3) { r.falla++; r.fallo = `${d.q}, a los ${s1.toFixed(1)} s, a ${l1.toFixed(1)} m`; } }
              if (s1 * 2 > pregunta) { pregunta = Math.floor(s1 * 2) + 1; for (const g of v.tele.mirones.gente) if (CINCO.includes(g.quien)) { if (g.en?.mira) dijo.push({ t: s1 + 2, q: g.quien, p: g.en(2), g: g.en.mira(2) }); else if (g.anda > 0.3) { r.sabe++; r.falla++; r.fallo = `de ${g.quien} no se sabe, a los ${s1.toFixed(1)} s`; } } }
            }
            // El gato, desde que se llega: en el cuadro, y nadie delante más de un segundo.
            if (este === 'toma:gato' && s1 > 5) {
              const g = v.aGatas, l1 = Math.hypot(g.x - c[0], g.z - c[2]), tapan = !g.pantalla || Math.abs(g.pantalla[0] / 960 - 1) > 0.94 || g.pantalla[1] > 1080 || g.pantalla[1] < 0 || v.tele.mirones.gente.some((/** @type {any} */ q) => { const a1 = q.x - c[0], b1 = q.z - c[2], k = (a1 * (g.x - c[0]) + b1 * (g.z - c[2])) / l1; return k > 0.3 && k < l1 - 0.4 && c[1] + ((g.y + 0.8 - c[1]) * k) / l1 < q.y + q.alto * 1.05 && Math.abs(a1 * (g.z - c[2]) - b1 * (g.x - c[0])) / l1 < 0.24 * q.alto; });
              sinEl = tapan ? sinEl + t - antesT : 0;
              if (sinEl / 1000 > r.sinEl) Object.assign(r, { sinEl: sinEl / 1000, cuandoEl: s1 });
            }
            antesT = t;
            if (t - ult > 1000) { ult = t; w.__paso(); w.__roces.estorbos(v); }
            requestAnimationFrame(mira);
          };
          mira();
        });
      })]);
      if (process.env.DICE) console.log(`${nombre}: ${a.linea} (${Math.round((a.ven / a.miran) * 100)} %, sin ella ${a.sinVer.toFixed(1)} s hasta los ${a.cuandoVer.toFixed(1)};${a.con})`);
      assert.ok(a.segundos > 30 && a.segundos < 82, `${nombre}: dura ${a.segundos} s`);
      assert.ok(cual !== 'rato:hermano' || (a.sabe > 40 && a.falla < a.sabe * 0.1), `${nombre}: la cámara no sabe lo que van a hacer los que juegan (${a.falla} de ${a.sabe}: ${a.fallo})`);
      assert.ok(a.dibujos > 60 && a.dibujos <= 320, `${nombre}: ningún cuadro pasa de 320 dibujos (${a.dibujos}, a los ${a.cuando.toFixed(1)} s)`);
      assert.ok(a.tiron < 0.02, `${nombre}: la cámara da un tirón de ${a.tiron.toFixed(4)} a los ${a.donde.toFixed(1)} s`);
      assert.equal(a.pila, '', `${nombre}: hay alguien dentro de la fuente (${a.pila})`);
      assert.ok(a.gente > 1, `${nombre}: la cámara pasa a ${a.gente.toFixed(2)} m de ${a.quien}`);
      assert.ok(a.roce.m > 1, `${nombre}: la cámara pasa a ${a.roce.m.toFixed(2)} m de algo (${a.roce.que}, en ${a.roce.donde}) a los ${a.roce.s.toFixed(1)} s`);
      assert.ok(a.tabla > 1, `${nombre}: la cámara pasa a ${a.tabla.toFixed(2)} m del letrero, a los ${a.cuandoTabla.toFixed(1)} s`);
      assert.ok(a.partida < 0.3, `${nombre}: con la carta colgada, el letrero sale partido ${a.partida.toFixed(1)} s, hasta los ${a.cuandoParte.toFixed(1)}`);
      if (cual === 'rato:carta') assert.ok(a.llego, `${nombre}: el cartero no llegó al letrero con su carta`);
      assert.ok(!a.corte && !a.roce.corte, `${nombre}: se ve algo cortado por estar demasiado cerca (${a.corte || a.roce.corte})`);
      assert.ok(a.lleno <= 0.25, `${nombre}: ${a.llena}, llena ${Math.round(a.lleno * 100)} % del cuadro`);
      // (816) Si se va con alguien, se le ve la cara al menos dos de cada tres segundos, y nunca faltan más de cuatro seguidos.
      if (a.con.trim() && cual !== 'gato') assert.ok(a.ven / a.miran >= 0.66 && a.sinVer <= 4, `${nombre}: se le ve la cara el ${Math.round((a.ven / a.miran) * 100)} % del tiempo, y faltan ${a.sinVer.toFixed(1)} s seguidos, hasta los ${a.cuandoVer.toFixed(1)}: ${a.linea}`);
      assert.ok(a.sinCara <= 3, `${nombre}: ${a.sinCara.toFixed(1)} s seguidos sin una cara entera, hasta los ${a.cuandoCara.toFixed(1)}`);
      assert.ok(a.tapada <= 1, `${nombre}: le tapan la cara ${a.tapada.toFixed(1)} s seguidos, hasta los ${a.cuandoTapa.toFixed(1)} (${a.quienTapa})`);
      assert.ok(a.sinEl <= 1, `${nombre}: ${a.sinEl.toFixed(1)} s seguidos sin ver al gato, hasta los ${a.cuandoEl.toFixed(1)}`);
      console.log(`${nombre}: ${a.segundos.toFixed(1)} s, hasta ${a.dibujos} dibujos a los ${a.cuando.toFixed(1)} s, el mayor tirón ${a.tiron.toFixed(4)} a los ${a.donde.toFixed(1)} s; lo más cerca, ${a.quien} (${a.gente.toFixed(2)} m) y ${a.roce.que ? `${a.roce.que} en ${a.roce.donde} (${a.roce.m.toFixed(2)} m, a los ${a.roce.s.toFixed(1)} s)` : 'ninguna cosa a menos de 1.2 m'}; quien más llena, ${a.llena || 'nadie'} (${Math.round(a.lleno * 100)} %); sin cara entera, ${a.sinCara.toFixed(1)} s; tapada, ${a.tapada.toFixed(1)} s${cual === 'gato' ? `; sin verlo, ${a.sinEl.toFixed(1)} s` : ''}`);
    }
    // Cada quien, a lo suyo.
    for (let i = 0; i < 12 && (await p.evaluate(QUEDAN)).length; i++) await pasan(p, 5);
    assert.deepEqual(await p.evaluate(QUEDAN), [], `${nombre}: ${corta ? 'tras la compra' : 'al acabar'}, no han vuelto`);
  }
  assert.deepEqual(errores, [], `${nombre}: errores en la página`);
  await cerrar();
}
try {
  const [parte, de] = (process.env.PARTE ?? '1/1').split('/').map(Number), van = TOMAS.filter(([c], i) => (!process.env.TOMA || c.startsWith(process.env.TOMA)) && i % de === parte - 1), malas = [];
  for (let i = 0; i < van.length; i += 3) for (const r of await Promise.allSettled(van.slice(i, i + 3).map(una))) if (r.status === 'rejected') malas.push(r.reason?.message ?? r.reason);
  assert.deepEqual(malas, []);
  console.log(`tomas_tele, ${mundo}: bien`);
} finally { await b.close(); s.parar(); }
