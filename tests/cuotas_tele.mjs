// (807) Un día de tele en el valle de verdad, sin pintar un píxel: a qué se le va el tiempo a la cámara. Los hermanos salen a jugar, los vecinos se juntan y se separan, y la regla de la tele
// (director-tele.js) escoge segundo a segundo, con lo que el valle dice que pasa (valle3d/fuente/actos.js). Y un vecino que hoy no existe: aparece haciendo algo y la tele va a verlo sin que nadie le diga cómo se llama.
//   node tests/cuotas_tele.mjs        · MUNDO=valle, MUNDO=reino o MUNDO=remiendo, uno solo; DIA=1, el día entero y al lado la regla de antes (DIA=30, media hora de cada hora); FECHA=2026-12-10; NUEVO=1, solo el vecino nuevo; DICE=1, plano por plano
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const ENTERO = Boolean(process.env.DIA), MUNDOS = process.env.MUNDO ? [process.env.MUNDO.replace('valle', '')] : ['', 'reino', 'remiendo', 'tortuga', 'islas'], FECHA = process.env.FECHA ?? '2026-11-18';
delete process.env.MUNDO; // el mapa se pide como lo pide una persona
/** De qué hora a qué hora, en minutos de tele por tramo. */
const TRAMOS = process.env.NUEVO ? [] : ENTERO ? Array.from({ length: 19 }, (_, i) => [5 + i, Number(process.env.DIA) > 1 ? Number(process.env.DIA) : 60]) : [[8.05, 21], [10, 21], [15.4, 21]];
const s = await servidor('hoy'), b = await chromium.launch();
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
const pone = (/** @type {Record<string, number>} */ q) => Object.entries(q).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${Math.round(n * 100)}`).join(' · ');
const reparte = (/** @type {any[]} */ l, /** @type {string} */ de) => { const r = /** @type {Record<string, number>} */ ({}), t = l.reduce((a, q) => a + q.dura, 0); for (const q of l) r[q[de]] = (r[q[de]] ?? 0) + q.dura / t; return r; };
try {
  await Promise.all(MUNDOS.map(async (mundo) => {
    const n = mundo || 'valle', { p } = await pagina(b, s.url, { width: 390, height: 844, hora: '10', config: { tresd: '3d' } });
    p.setDefaultTimeout(1_600_000);
    p.on('pageerror', (e) => { mal++; console.error(n, e.message); });
    await p.addInitScript(sinTarjeta); await p.addInitScript(appSinTarjeta);
    await p.goto(`${s.url}/${mundo ? `?mundo=${mundo}` : ''}`); await p.waitForSelector('html[data-tresd]', { state: 'attached' });
    const sale = await p.evaluate(async ({ TRAMOS, FECHA, ENTERO }) => {
      const w = /** @type {any} */ (window), pide = (/** @type {string} */ k) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${k}`)) ?? '';
      const DIA3D = pide('dia-3d.js'), { otroDia } = await import(DIA3D), modulo = w.libroEfectos.moduloDelValle(pide('paisaje-3d.js')), V = await import(modulo), { planoDeTele } = await import(DIA3D.replace('dia-3d', 'director-tele')), { planoSiguiente } = await import(DIA3D.replace('dia-3d', 'director-camara'));
      let a = /** @type {any} */ (null), seg = 10 * 3600, t = 0;
      const l = document.createElement('canvas'), v = await V.montar(l, { gl: w.sinTarjeta(l), caja: () => [1920, 1080], hora: 'dia', vista: 'portada', t: 0, fijo: true, foto: false, altitud: 0.5, doce: () => seg, dia: otroDia(FECHA, 10), alArmar: (/** @type {any} */ q) => { a = q; } });
      v.tele.pon(true); v.cuadro({ t: 1, dt: 0.1, ver: false });
      for (let i = 0; i < 200 && !v.tele.mirones; i++) { v.tele.actos(); await new Promise((f) => setTimeout(f, 50)); }
      // Para repartir el tiempo basta medio segundo; al vecino nuevo se le mira tan seguido como en la tele.
      let PASO = 0.5;
      const anda = () => { seg += PASO; t += PASO; v.cuadro({ t, dt: PASO, ver: false }); };
      // Quienes viven solo en un mundo se bajan aparte, con el valle ya andando: se les espera antes de contar.
      for (let i = 0; i < 80; i++) { anda(); await new Promise((f) => setTimeout(f, 60)); }
      const PARTE = /** @type {Record<string, string>} */ ({ portada: 'casa', plaza: 'plaza', tres: 'hermanos', cumbre: 'hermanos' });
      // El mejor plano de cada grupo se busca por partes, un poco en cada cuadro (tapado.js: aRatos). Aquí el reloj corre sin cuadros: se le dan los sesenta que habría en ese segundo.
      const cuadros = async () => { for (let i = 0; i < 60 && v.tele.ratos.length; i++) { for (const f of v.tele.ratos.splice(0)) f(); await null; await null; await null; } };
      /** Un rato de tele desde esa hora: lo que se vio con la regla de ahora y lo que se veía con la de antes. */
      const rato = async (/** @type {number} */ h0, /** @type {number} */ min, /** @type {(seg: number) => void} */ cada = () => {}) => {
        seg = h0 * 3600;
        const vistos = /** @type {any[]} */ ([{ id: 'casa', parte: 'casa', lugar: 'portada', desde: 0, hasta: Infinity }]), viejos = /** @type {any[]} */ ([{ lugar: 'portada', desde: 0, hasta: Infinity }]);
        // A quién parte el borde de la pantalla, de los que se fue a ver y de los que solo estaban ahí; con el vuelo ya terminado.
        const borde = { mira: 0, suyos: 0, otros: 0 }, corta = (/** @type {any} */ q) => { const x = q.cara.clone().project(a.cam), w = (0.4 * q.alto) / (q.cara.distanceTo(a.cam.position) * Math.tan((a.cam.fov * Math.PI) / 360) * a.cam.aspect); return x.z < 1 && Math.abs(Math.abs(x.x) - 1) < w && Math.abs(x.y) < 1; };
        const luego = /** @type {Record<string, number>} */ ({});
        let toca = 45, tocaba = 120, antes = ['portada'], momento = '', quieto = 0;
        v.ve('portada', 0);
        for (let i = 0; i < min * 60; i++) {
          const h = (seg / 3600) % 24, hoy = otroDia(FECHA, h);
          if (i % 60 === 0) { v.ponDia({ ...hoy, deUna: i === 0 }); momento = v.momento; }
          for (let k = 0; k < 1 / PASO; k++) anda();
          cada(i);
          await cuadros();
          const { tren, falta, cohetes } = v.suena, q = v.hermanos, d = { h, momento, tren, falta, cohetes: cohetes > 0.05 ? cohetes : 0, milpa: hoy.temporada?.milpa, faena: hoy.temporada?.faena, azacuanes: hoy.temporada?.azacuanes, lluvia: hoy.tiempo?.lluvia, arco: hoy.tiempo?.arco, orilla: v.hayOrilla, estrellas: v.suena.estrellas, tres: Boolean(q?.fuera && !q.van), cena: q?.cena, pesca: Boolean(v.suena.pesca) };
          const este = v.tele.acto, p = planoDeTele({ ...d, actos: v.tele.actos().filter((/** @type {any} */ x) => !(luego[x.rato] > i)), este, lejos: v.tele.lejos }, { vistos: vistos.slice(-60), ahora: i, toca });
          // Que lo que se mira se mueva: un oso que hace algo, no un rótulo.
          if (este?.quienes && i - vistos.at(-1).desde > 5) { borde.mira++; if (este.quienes.some(corta)) borde.suyos++; if (v.tele.mirones.gente.some((/** @type {any} */ x) => !este.quienes.includes(x) && x.cara.distanceTo(a.cam.position) < 55 && corta(x))) borde.otros++; }
          if (este?.viveza > 0.2) quieto = 0; else if (este) quieto++;
          // (810) Un rato con uno de la familia: el camino se busca al ir, y si no se le ve bien, no se va.
          const con = p?.acto?.rato;
          let suyo = /** @type {any} */ (null);
          if (con) { let ya = false; v.tele.rato(con, 0, true).then((/** @type {any} */ x) => { suyo = x; ya = true; }); for (let k = 0; k < 900 && !ya; k++) { for (const f of v.tele.ratos.splice(0)) f(); await null; await null; } if (suyo) Object.assign(p, { id: suyo.id, acto: suyo, segundos: suyo.dura }); else luego[con] = i + 150; }
          if (p && (!con || suyo)) {
            Object.assign(vistos.at(-1), { hasta: i, quieto });
            vistos.push({ id: p.id, parte: p.parte, lugar: p.lugar, clase: p.acto?.clase, desde: i, hasta: Infinity });
            toca = p.segundos;
            quieto = 0;
            if (p.acto && !p.acto.lugar) v.tele.mira(p.acto, p.calma, p.segundos); else v.ve(p.lugar, p.calma);
          }
          const aqui = viejos.at(-1).lugar, lleva = i - viejos.at(-1).desde, x = aqui === 'portada' && lleva < 60 ? null : planoSiguiente(d, { antes, lleva, toca: tocaba });
          if (x) { viejos.at(-1).hasta = i; antes = [...antes.slice(-20), x.lugar]; viejos.push({ lugar: x.lugar, desde: i, hasta: Infinity }); tocaba = x.lugar === 'portada' ? 120 : x.segundos; }
        }
        const cierra = (/** @type {any[]} */ l) => l.map((x) => ({ ...x, dura: Math.min(x.hasta, min * 60) - x.desde }));
        return { h: h0, momento, borde, ahora: cierra(vistos), antes: cierra(viejos).map((x) => ({ ...x, parte: PARTE[x.lugar] ?? 'otros' })) };
      };
      const t0 = performance.now(), tramos = [];
      for (const [h, min] of TRAMOS) tramos.push(await rato(h, min));
      // El que aún no existe: un oso cualquiera, en el prado, moviendo las manos. Llega a los dos minutos y se va a los nueve.
      let nuevo = null;
      if (!ENTERO) {
        PASO = 0.25;
        const s = a.oso('panadera', { alto: 3.4 });
        s.quien = 'recien-llegado';
        s.obj.position.set(-2, 0.4, 104);
        s.obj.visible = false;
        a.e.add(s.obj);
        nuevo = await rato(14.2, 14, (i) => {
          s.obj.visible = i > 120 && i < 540;
          for (const h of [11, 12]) s.huesos[h].parent.rotation.x = Math.sin(t * 3.1 + h) * 0.9;
        });
        a.e.remove(s.obj);
      }
      return { tramos, nuevo, tardo: Math.round((performance.now() - t0) / 1000) };
    }, { TRAMOS, FECHA, ENTERO });
    await p.close();
    const { tramos, nuevo } = sale, dia = tramos.filter((x) => x.h >= 7 && x.h < 19), todo = (/** @type {any[]} */ l, /** @type {'ahora' | 'antes'} */ k) => l.flatMap((x) => x[k]);
    if (process.env.DICE || ENTERO) for (const x of tramos) { console.log(`${n} ${String(x.h).padStart(5)} ${x.momento.padEnd(10)} ahora: ${pone(reparte(x.ahora, 'parte'))}`); if (ENTERO) console.log(`${' '.repeat(n.length + 18)}antes: ${pone(reparte(x.antes, 'parte'))}`); if (process.env.DICE) console.log('   ', x.ahora.map((/** @type {any} */ q) => `${q.id} ${q.dura}`).join(' → ')); }
    if (process.env.DICE && nuevo) console.log(n, 'el nuevo', nuevo.ahora.map((/** @type {any} */ q) => `${q.id} ${q.desde}`).join(' → '));
    if (!process.env.NUEVO) {
      const q = reparte(todo(dia, 'ahora'), 'parte'), q0 = reparte(todo(dia, 'antes'), 'parte');
      console.log(`${n}, de día · antes: ${pone(q0)} · ahora: ${pone(q)} (${sale.tardo} s)`);
      if (ENTERO) { console.log(`${n}, por lugar · antes: ${pone(reparte(todo(tramos, 'antes'), 'lugar'))}\n${n}, por lugar · ahora: ${pone(reparte(todo(tramos, 'ahora'), 'lugar'))}`); return; }
      cumple(q.casa > 0.22 && q.casa < 0.38, `${n}: la portada, un tercio del tiempo: ${Math.round(q.casa * 100)} %`);
      cumple((q.hermanos ?? 0) >= 0.25 && q.hermanos <= 0.36, `${n}: los hermanos y Puppy, donde anden: ${Math.round((q.hermanos ?? 0) * 100)} %`);
      // (816) Mientras la cámara pasea no hay ningún dato a la vista: se vuelve seguido.
      let sin = 0, peor = 0;
      for (const x of tramos) { sin = 0; for (const y of x.ahora) { sin = y.parte === 'casa' ? 0 : sin + y.dura; peor = Math.max(peor, sin); } }
      cumple(peor <= 90, `${n}: lo más que está sin volver a la portada: ${peor} s`);
      cumple((q.plaza ?? 0) > 0.15 && q.plaza < 0.36, `${n}: la plaza y sus vecinos: ${Math.round((q.plaza ?? 0) * 100)} %`);
    }
    const orilla = [...tramos, ...(nuevo ? [nuevo] : [])].reduce((r, x) => ({ mira: r.mira + x.borde.mira, suyos: r.suyos + x.borde.suyos, otros: r.otros + x.borde.otros }), { mira: 0, suyos: 0, otros: 0 });
    cumple(orilla.suyos <= orilla.mira * 0.01 && orilla.otros < orilla.mira * 0.2, `${n}: de ${orilla.mira} s mirando a un grupo, el borde parte a uno de los suyos ${orilla.suyos} s y a otro que pasa ${orilla.otros} s`);
    const l = todo(tramos, 'ahora'), cortos = l.filter((x, i) => x.dura < 10 && i % 60 && x.hasta < Infinity);
    cumple(!cortos.length, `${n}: ningún plano parpadea${cortos.length ? `: ${cortos.map((x) => `${x.id} ${x.dura}`).join(', ')}` : ''}`);
    const van = nuevo?.ahora.filter((/** @type {any} */ x) => x.id.includes('recien-llegado')) ?? [];
    cumple(van.length > 0 && van[0].desde > 120 && van[0].desde < 480 && van.every((/** @type {any} */ x) => x.hasta < 560), `${n}: llega un vecino nuevo y la tele va a verlo sin saber su nombre: ${van.map((/** @type {any} */ x) => `${x.id}, del segundo ${x.desde} al ${x.hasta}`).join(' · ') || 'no fue'}`);
  }));
} finally { await b.close(); s.parar(); }
if (mal) { console.error(`${mal} fallo(s)`); process.exit(1); }
console.log('807 · Un día de tele: la cámara va a donde pasan las cosas');
process.exit(0);
