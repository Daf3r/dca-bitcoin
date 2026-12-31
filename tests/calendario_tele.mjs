// (684) El letrero de la tele en todo el año: en cada rato distinto del calendario se pone en el claro que le toca, y no le tapa el cuerpo a ningún oso ni lo que haya sacado
// la fiesta (la fogata, la carpa, la manta de las Gemínidas). Si no cabe en ninguno, no se planta. En los tres mapas y sin pintar un píxel.
//   node tests/calendario_tele.mjs            · MUNDO=reino, para uno solo
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const UNO = process.env.MUNDO, DICE = process.env.DICE;
delete process.env.MUNDO; // el mapa se pide como lo pide una persona
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
const s = await servidor('hoy'), b = await chromium.launch();

async function recorre(/** @type {string} */ mundo) {
  const { p, cerrar } = await pagina(b, s.url, { width: 390, height: 844, hora: 10, config: { tresd: '3d' } });
  p.setDefaultTimeout(170_000);
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  await p.goto(`${s.url}/?mundo=${mundo}`);
  await p.waitForSelector('html[data-tresd]', { state: 'attached' });
  const r = await p.evaluate(async (/** @type {string} */ conDiez) => {
    const W = /** @type {any} */ (window), pide = (/** @type {string} */ q) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${q}`)) ?? '';
    const { otroDia } = await import(pide('dia-3d.js')), V = await import(W.libroEfectos.moduloDelValle(pide('paisaje-3d.js')));
    /** @type {any} */ let a;
    const l = document.createElement('canvas'), v = await V.montar(l, { gl: W.sinTarjeta(l), caja: () => [1920, 1080], hora: 'dia', vista: 'portada', t: 0, fijo: true, dia: {}, alArmar: (/** @type {any} */ x) => { a = x; } });
    v.tele.pon(true);
    let t = 0;
    const anda = (/** @type {number} */ s, dt = 0.25) => { for (let i = 0; i < s / dt; i++) { t += dt; v.cuadro({ t, dt, ver: false }); } };
    anda(5);
    // Los diez de cada mapa llegan en su propio archivo: sin ellos, aquí se mediría la plaza de siempre. (665, 720)
    if (conDiez) for (let i = 0; i < 400 && !v.tele.gente.some((/** @type {any} */ o) => o.quien === conDiez); i++) { await new Promise((y) => { setTimeout(y, 25); }); anda(0.25); if (i === 1) v.ponDia({ hora: 10, deUna: true }); }
    const P = a.cam.position.constructor, en = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { const q = new P(x, y, z).project(a.cam); return [(q.x + 1) * 960, (1 - q.y) * 540]; };
    // Cada rato distinto del año, una vez: lo que hay en la plaza, la Navidad, el circo, las Gemínidas y si hay función o se arma la carpa.
    // En esos dos, además, un miércoles, un sábado y un domingo enteros, y uno de Navidad: ahí los ratos cambian con la hora.
    const ENTEROS = new Set(['2026-12-28', '2027-02-03', '2027-02-06', '2027-02-07']);
    /** @type {Map<string, [string, number]>} */
    const ratos = new Map();
    for (let d = Date.UTC(2026, 11, 26); d < Date.UTC(2027, 11, 26); d += 864e5) for (let h = 5; h < 22; h += 0.5) {
      const f = new Date(d).toISOString().slice(0, 10), o = otroDia(f, h), k = [o.turno, o.navidad, o.circense, o.geminidas, o.cohetes, o.visita?.anden, o.temporada?.faena, conDiez && ENTEROS.has(f) && h].join('|');
      if (!ratos.has(k)) ratos.set(k, [f, h]);
    }
    /** @type {string[]} */ const tapados = [];
    /** @type {string[]} */ const estorba = [];
    /** @type {Record<string, number>} */ const van = {};
    for (const [f, h] of ratos.values()) {
      v.ponDia({ ...otroDia(f, h), deUna: true });
      anda(12);
      const claro = v.tele.claro;
      van[claro ?? 'cielo'] = (van[claro ?? 'cielo'] ?? 0) + 1;
      v.tele.letrero.ve(claro, true);
      const peor = new Map();
      for (let i = 0; i < 10; i++) {
        anda(3);
        const c = v.tele.letrero.puesto && v.tele.letrero.caja();
        if (!c) break;
        const [x0, y0] = en(c[0].x + 1.2, c[1].y, c[0].z), [x1, y1] = en(c[1].x, c[0].y, c[0].z);
        for (const o of v.tele.gente) {
          if (!o.obj.visible || o.quien === 'tu' || o.quien === 'farolero') continue; // el farolero pasa andando por su lado: lo mira tele_3d
          const q = o.obj.position, [x, y] = en(q.x, q.y, q.z), alto = y - en(q.x, q.y + o.alto, q.z)[1], an = alto * 0.3, w = Math.min(x1, x + an) - Math.max(x0, x - an), z = Math.min(y1, y) - Math.max(y0, y - alto);
          if (w > 0 && z > 0) peor.set(o.quien, Math.max(peor.get(o.quien) ?? 0, (w * z) / (2 * an * alto)));
        }
      }
      // Donde el letrero queda delante del claro de los animales, ellos esperan a otro día.
      if (claro && v.visitas.cedido !== (claro !== 'a')) estorba.push(`${f} ${h} h, claro ${claro}`);
      for (const [q, k] of peor) if (k > 0.12) tapados.push(`${q} al ${Math.round(k * 100)} % (${v.momento ?? 'sin turno'}, ${f} ${h} h, claro ${claro})`);
    }
    return { ratos: ratos.size, van, tapados, estorba, diez: v.tele.gente.some((/** @type {any} */ o) => o.quien === conDiez) };
  }, { remiendo: 'armadura', reino: 'juglar', tortuga: 'coquera' }[mundo] ?? '');
  if (DICE) console.log(JSON.stringify(r));
  if (!['valle', 'islas'].includes(mundo)) cumple(r.diez, /* (901) en las islas, los diez viven arriba, en su isla */ `${mundo}: con los diez en la plaza`);
  cumple(!r.tapados.length, `${mundo}: ${r.ratos} ratos del año, ${JSON.stringify(r.van)}; ${r.tapados.length ? `tapa a ${r.tapados.slice(0, 6).join('; ')}` : 'el letrero no le tapa el cuerpo a nadie'}`);
  cumple(!r.estorba.length, `${mundo}: los animales no se quedan detrás del letrero${r.estorba.length ? `: ${r.estorba.slice(0, 4).join('; ')}` : ''}`);
  cumple(Boolean(r.van.a && r.van.b && r.van.c), `${mundo}: usa sus tres claros`);
  await cerrar();
}
const t0 = Date.now();
await Promise.all((UNO ? [UNO] : ['valle', 'reino', 'remiendo', 'tortuga', 'islas']).map(recorre));
await b.close();
s.parar?.();
console.log(mal ? `calendario_tele: ${mal} mal` : `calendario_tele: bien (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
process.exit(mal ? 1 : 0);
