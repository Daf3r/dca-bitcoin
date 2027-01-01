// (766) Los cinco juntos (los tres hermanos, el más chico y Puppy), contado sin dibujar nada, día por día y en los tres mapas: a qué juegan, que nadie se tope con nadie de camino, cuánto se ve a Puppy y cuánto rato
// andan o juegan. Todo sale de la fecha y la hora, así que se cuenta igual que se ve.
//   node tests/los_cinco_juntos.mjs     MUNDO=tortuga, solo en la montaña tortuga (830), que en el CI va aparte
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { VAN_LOS_CINCO } from '../app/static/arriba-3d.js';
import { semanaDelCirco } from '../app/static/en-el-pueblo.js';

const MAPAS = process.env.MUNDO === undefined ? ['', 'reino', 'remiendo'] : [process.env.MUNDO], H = 3600, NOMBRE = (/** @type {string} */ m) => m || 'valle', TRES = ['guia', 'camisita', 'chiquitin'];
const ok = (/** @type {string} */ que) => console.log(`ok   ${que}`), hora = (/** @type {number} */ x) => new Date(x * 1000).toISOString().slice(11, 19);
/** @type {any} */
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const /** @type {any} */ ctx = { localStorage: { getItem: () => null }, document: { documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} }, querySelectorAll: () => [], addEventListener() {} }, console };
ctx.window = ctx;
vm.runInNewContext(readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
const C = ctx.libroCielo, { build } = await import('../valle3d/mundos.mjs'), { momentoEn } = await import('../app/static/fechas-3d.js'), { conEllos, EN_LA_PLAZA_LOS_CINCO: PLAZA, JUEGOS, ratosDe } = await import('../app/static/hermanos-3d.js');
/** Las piezas de un mapa. @param {string} mundo @returns {Promise<any>} */
const piezas = async (mundo) => {
  process.env.MUNDO = mundo; // mundos.mjs lo lee al empezar
  const { outputFiles } = await build({
    stdin: { contents: "export { vida } from './vida.js'; export { FIJOS } from './camina.js'; export { vecinosEn } from './plaza-lugares.js'; export { CLAROS, visitas as claro } from './visitas.js'; export { PALO, RAMAS } from './prado.js'; export { Vector3 } from 'three'; export { SUELO } from './peluche-paso.js'; export { tres } from './tres.js'; export { compania, visten } from './peluche.js'; export { llegan } from './osos.js'; export { planDelDia } from './tres-plan.js'; export { conCirco, conPortal, PLANO, RATOS } from './tres-lugares.js'; export { R, SITIO } from './juntos-lugares.js'; export { SITIOS } from './juegos.js'; export { planDe } from './peque-dia.js'; export { juegos } from './los-juegos.js'; export { donde } from './tres-plan.js'; export { vegetacion } from './vegetacion.js'; export { enJuego, L, REVISA, sumaPlaza, va } from './juegos.js'; export { ACTOS } from './en-la-plaza.js'; export { TALA, TALA_CIRCO } from './tres-lugares.js'; export * from './posa.js';", resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) },
    write: false, bundle: true, format: 'esm', target: 'es2022', platform: 'node', logLevel: 'error', nodePaths: [fileURLToPath(new URL('../valle3d/node_modules', import.meta.url))],
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
};
/** (941) En la plaza sí se tocan, a propósito: el guía lo carga, el más chico se le duerme en la pierna o lo abraza, y el chiquitín lo seca. Los demás, como en los juegos. @type {Record<string, string[]>} */
const ABRAZOS = { arrullo: ['guia peluche', 'guia peque'], patita: ['peque peluche'], tina: ['peluche chiquitin'] };
/** Cuatro semanas desde que Puppy va con ellos (con el portal, hasta el 6 de enero, y la semana del circo), un día de cada diez del resto del año y el diciembre que sigue, un día sí y otro no. */
const dia = (/** @type {number} */ k) => new Date(Date.UTC(2026, 11, 27 + k)).toISOString().slice(0, 10), MES = Array.from({ length: 28 }, (_, k) => dia(k)), DIAS = [...MES, ...Array.from({ length: 33 }, (_, k) => dia(35 + 10 * k)), ...Array.from({ length: 14 }, (_, k) => dia(339 + 2 * k))];
assert.ok(DIAS.filter(semanaDelCirco).length === 7 && DIAS.filter((f) => f.slice(5, 7) === '12').length > 14, 'faltan los días del circo o los del portal');

for (const mapa of MAPAS) {
  const P = await piezas(mapa), n = NOMBRE(mapa);
  P.juegos();
  // (941) Lo que hacen en la plaza se cuenta y se revisa igual que un juego. En el reino, en el remendado y en las islas todavía no salen: lo dice el calendario, no los sitios.
  const SALEN = new Set(DIAS.flatMap((f) => ratosDe(C, f, {}, mapa).map(([r]) => r))), EN_PLAZA = PLAZA.filter((/** @type {string} */ j) => SALEN.has(j));
  assert.equal(EN_PLAZA.length, ['', 'tortuga'].includes(mapa) ? PLAZA.length : 0, `${n}: en la plaza solo tiene ${EN_PLAZA}`);
  if (EN_PLAZA.length) P.sumaPlaza(P.ACTOS);
  const DEL_PRADO = JUEGOS.filter((/** @type {string} */ j) => P.REVISA.JUEGOS[j]), SUYOS = [...DEL_PRADO, ...EN_PLAZA];
  assert.equal(DEL_PRADO.length, JUEGOS.length - 4, `${n}: solo tiene ${DEL_PRADO}`); // los otros cuatro son los propios de los otros mapas
  // ── Los juegos ── cada quien llega caminando al punto donde empieza: si no coinciden, brincaría.
  for (const j of SUYOS) {
    const S = P.SITIOS(j);
    for (const q of TRES) { const [x, z, r] = P.RATOS[j].estan[q], [x1, z1, r1] = S[q]; assert.ok(Math.hypot(x - x1, z - z1) < 0.02 && Math.cos(r - r1) > 0.999, `${n}, ${j}: ${q} no llega a donde empieza el juego`); }
    for (const q of ['peluche', 'peque']) assert.ok(Math.hypot(P.R[j].estan[q][0] - S[q][0], P.R[j].estan[q][1] - S[q][1]) < 0.02 && P.SITIO[j].en[q], `${n}, ${j}: ${q} no llega a donde empieza el juego`);
  }
  // ── Mientras juegan ── nadie se le encima a nadie: a cuánto quedan, en cuerpos (1 es tocarse). No cuentan el que va en las manos del guía ni los que van de la mano.
  let junto = [9, ''], carga = [0, ''];
  for (const j of SUYOS) for (let u = 0; u < P.REVISA.JUEGOS[j].T; u += 0.1) {
    const Q = Object.entries(P.REVISA.JUEGOS[j].va).map(([q, v]) => /** @type {const} */ ([q, { ...v.en(u), ...P.REVISA.JUEGOS[j].cambia?.(q, u, v.en(u)) }]));
    Q.forEach(([a, p], i) => { for (const [b, e] of Q.slice(i + 1)) { const d = Math.hypot(p.x - e.x, p.z - e.z) / (0.3 * (P.L[a] + P.L[b])); if (d < junto[0] && !ABRAZOS[j]?.some((x) => x === `${a} ${b}` || x === `${b} ${a}`) && !(j === 'hombros' && [a, b].includes('peque') && (a === 'guia' || b === 'camisita' || a === 'camisita' || b === 'guia'))) junto = [d, `${a} y ${b}, ${j}, segundo ${u.toFixed(1)}`]; } });
  }
  // Los gestos: de antes de empezar a después de acabar, ninguno falla ni manda a una patita a ningún lado, y nunca pesan de más.
  for (const j of SUYOS) for (const q of Object.keys(P.L)) for (let u = -2, t = P.REVISA.JUEGOS[j].T; u < t + 3; u += 0.23) {
    const h = P.REVISA.JUEGOS[j].hace(q, u, 5), n = Object.values(h).filter((x) => typeof x === 'number');
    assert.ok(n.every(Number.isFinite), `${n}, ${j}: ${q} hace algo que no es un número en el segundo ${u.toFixed(1)}`);
    for (const m of h.manos ?? []) { const k = (m?.capas ?? []).reduce((/** @type {number} */ s, /** @type {[any, number]} */ [p, w]) => { assert.ok((Array.isArray(p) ? p[0]?.en && p[1]?.en && Number.isFinite(p[2]) : p?.en) && Number.isFinite(w), `${j}: una patita de ${q} sin sitio en el segundo ${u.toFixed(1)}`); return s + w; }, 0); if (k > carga[0]) carga = [k, `${q}, ${j}, segundo ${u.toFixed(1)}`]; }
  }
  assert.ok(Number(carga[0]) < 1.5, `${n}: a una patita le mandan dos cosas a la vez (${Number(carga[0]).toFixed(2)}): ${carga[1]}`);
  assert.ok(Number(junto[0]) > 1.08, `${n}: jugando se rozan (${Number(junto[0]).toFixed(2)}): ${junto[1]}`);
  ok(`${n}: jugando, lo más cerca que pasan es a ${Number(junto[0]).toFixed(2)} cuerpos (${junto[1]})`);
  // ── Por dónde pisan ── ni un árbol, ni una mata, ni una piedra. Cada planta: [x, z, lo que ocupa, a cuánto le pasan, quién].
  const { troncos, bajos } = P.vegetacion(1).userData, quitada = (/** @type {number} */ x, /** @type {number} */ z) => [...P.TALA, ...(P.FUERA ?? [])].some(([a, b, r = 0.12]) => Math.hypot(x - a, z - b) < r);
  const /** @type {any[]} */ plantas = [...troncos.map((/** @type {any} */ t) => [t[0], t[2], 0.3, 9, '']), ...bajos.filter((/** @type {any} */ b) => b[3]).map((/** @type {any} */ b) => [b[0], b[2], 0.7 * b[3], 9, ''])].filter(([x, z]) => !quitada(x, z)), vistos = new Set();
  const pisa = (/** @type {number} */ x, /** @type {number} */ z, /** @type {string} */ q, /** @type {string} */ que) => { for (const p of plantas) { if (Math.abs(p[0] - x) > 3 || Math.abs(p[1] - z) > 3 || (P.conCirco() && P.TALA_CIRCO.some((/** @type {number[]} */ [a, b, r]) => Math.hypot(p[0] - a, p[1] - b) < r))) continue; const d = Math.hypot(p[0] - x, p[1] - z) - p[2] - 0.3 * P.L[q]; if (d < p[3]) { p[3] = d; p[4] = `${q}, ${que}`; } } };
  const nuevo = (/** @type {string} */ c) => !vistos.has(c) && vistos.add(c);
  for (const j of SUYOS) for (const q of Object.keys(P.L)) for (let u = 0, t = P.REVISA.JUEGOS[j].T; u < t; u += 0.1) { const e = P.REVISA.JUEGOS[j].va[q].en(u); pisa(e.x, e.z, q, j); }
  /** (941) El pueblo, mientras están en lo suyo en la plaza: quien se corre a verlos y quien sigue en su puesto; con el portal, el globero no está, y ahí no se pisa. Cuánto mide cada quien, y las cosas de la plaza (las bancas y el perro). */
  const PUEBLO = { panadera: [-33.4, 97.6, 3.55], abuela: [-38.8, 97.9, 3.19], globero: [-25.9, 101.2, 3.55], maestra: [-21.7, 100.2, 3.41], musico: [-52.4, 101.2, 3.55], cartero: [0, 0, 3.55], osezna: [0, 0, 2.56], osezno: [0, 0, 2.66] }, CASI = 0.15;
  const quienEsta = (/** @type {string} */ r, /** @type {string} */ f) => { const l = P.vecinosEn(r, f); return Object.entries(PUEBLO).flatMap(([q, [x, z, alto]]) => (q === 'globero' && C.navidad(f) ? [] : [[q, l[q]?.[0] ?? x, l[q]?.[1] ?? z, 0.3 * alto]])).concat(P.FIJOS.filter((/** @type {number[]} */ e) => e.length === 3 && e[1] > 98 && e[0] > -43).map((/** @type {number[]} */ [x, z, r2]) => ['una cosa', x, z, r2 - CASI]), C.navidad(f) ? [['el portal', -23.6, 107.6, 1.9 - CASI]] : []); };
  let conAlguien = [9, ''], cruzan = 0;
  let juegan = 0, visto = 0, peor = [99, ''], roce = [0, ''], cruce = [9, ''], anda = 0, dias = 0, sentados = [0, ''], hueco = [0, ''], quietos = [1, ''], corriendo = 0, seVa = 0;
  for (const f of DIAS) {
    const ratos = ratosDe(C, f, {}, mapa), hoy = ratos.map(([r]) => r).filter((r) => SUYOS.includes(r));
    assert.equal(new Set(hoy).size, hoy.length, `${n}, ${f}: repiten un juego: ${hoy}`);
    // (941) Los dos ratos con Puppy ocupan el lugar de un solo juego: juntos cuentan uno, para que los días de seguido sean los de siempre.
    const cuantos = hoy.filter((r) => r !== 'arrullo').length;
    if (hoy.length) juegan++;
    // Como lo pide el valle (dia-3d.js: `hermanos`): con la carpa en el prado o el portal en la plaza se camina por otro lado. (Con «Tú» en la cumbre y a medio camino.)
    P.conCirco(semanaDelCirco(f)); P.conPortal(C.navidad(f));
    const plan = P.planDelDia(ratos, 160), k = P.planDe(plan, 0);
    for (const x of [k, P.planDe(P.planDelDia(ratos, 60), 0), P.planDe(plan, 9.2 * H)]) assert.ok(x.dias, `${n}, ${f}: a Puppy y al más chico les falta un camino`);
    const pup = k.dias[0];
    for (const d of k.dias) for (const g of d) if (g.w?.falta > roce[0]) roce = [g.w.falta, `${d.q}, el ${f} a las ${hora(g.t0)}`];
    /** Dónde anda uno de los dos: de camino o en su sitio; jugando ya se contó. */
    const suyo = (/** @type {any} */ d, /** @type {number} */ s) => { const g = d.find((/** @type {any} */ x) => s >= x.t0 && s < x.t1), r = g?.r; if (g?.w) return g.w.en(s); const { c0, dura } = plan.ratos[r] ?? {}; return !r || (SUYOS.includes(r) && s > c0 + 1 && s < c0 + dura - 1.5) ? null : P.R[r].estan[d.q]; };
    for (const v of plan.viajes) if (nuevo(`${v[3]} ${v[2]} ${C.navidad(f)} ${JSON.stringify(v[4])}`)) for (let s = v[0] - (EN_PLAZA.includes(v[3]) ? 9 : 1); s < v[1] + 30; s += 0.2) {
      const Q = [...TRES.flatMap((q) => { const { d } = P.donde(plan, q, s); return d?.x === undefined || d.y > 25 ? [] : [[q, d.x, d.z]]; }), ...k.dias.flatMap((/** @type {any} */ d) => { const e = suyo(d, s); return e ? [[d.q, e[0], e[1]]] : []; })];
      for (const [q, x, z] of Q) if (TRES.includes(q)) pisa(x, z, q, `de ${v[3]} a ${v[2]}`);
      for (const [r, si] of /** @type {[string, boolean][]} */ ([[v[2], true], [v[3], s < v[1]]])) if (si && EN_PLAZA.includes(r)) for (const [o, a, b, ancho] of quienEsta(r, f)) for (const [q, x, z] of Q) { const d = Math.hypot(x - a, z - b) - ancho - 0.3 * P.L[q]; cruzan++; if (d < conAlguien[0]) conAlguien = [d, `${q} y ${o}, de ${v[3]} a ${v[2]}, el ${f} a las ${hora(s)}`]; }
      Q.forEach(([q, x, z], i) => { for (const [o, a, b] of Q.slice(i + 1)) { const n = Math.hypot(x - a, z - b) / (0.3 * (P.L[q] + P.L[o])); if (n < cruce[0]) cruce = [n, `${q} y ${o}, de ${v[3]} a ${v[2]}, el ${f} a las ${hora(s)}`]; } });
    }
    for (const d of k.dias) for (const g of d) if (g.w && nuevo(`${d.q} ${g.t0 | 0} ${g.w.largo}`)) for (let s = g.t0; s < g.t1; s += 0.25) { const e = g.w.en(s); if (e) pisa(e[0], e[1], d.q, `el ${f} a las ${hora(s)}`); }
    // ── Puppy ── con ellos, arriba en el tablado, sirviendo la mesa o la cena, o en la plaza cocinando: de 4:30 a 22:00 nunca falta más de dos minutos, y nunca hay dos. (768)
    const almuerzo = plan.ratos.comen, cena = plan.ratos.cenan, [fuego, apaga] = plan.fogon.map((/** @type {number} */ x) => x * H), en = (/** @type {any} */ x, /** @type {number} */ s) => Boolean(x && s > x.c0 && s < x.c0 + x.dura);
    for (let h = 16.5; h < 19.4; h += 1 / 12) assert.equal(conEllos(momentoEn(C, f, h + 0.001), ratos, h + 0.001, mapa) === 'cocina', h * H + 4 > fuego && h * H + 4 < apaga, `${n}, ${f}: su plan no sabe que a las ${hora(h * H)} ${fuego ? 'cocina' : 'no cocina'}`);
    let ve = 0, va = 0;
    for (let s = 4.5 * H, falta = s; s <= 22 * H; s += 10) {
      const g = pup.some((/** @type {any} */ x) => s >= x.t0 && s < x.t1), otros = [s > fuego && s < apaga, en(almuerzo, s), en(cena, s)].filter(Boolean).length;
      assert.ok(Number(g) + otros < 2, `${n}, ${f}: a las ${hora(s)} hay dos Puppys`);
      if (g || otros) { falta = s; if (s >= 7 * H && s % 60 < 10) ve++; } else if (s - falta > hueco[0]) hueco = [s - falta, `${f} a las ${hora(falta)}`];
    }
    // Si se va a cocinar con el juego empezado (en el remendado), los demás siguen corriendo y él no se le atraviesa a ninguno.
    for (const g of pup) for (const j of g.w ? hoy : []) { const { c0, dura } = plan.ratos[j]; if (g.t0 > c0 + 60 && g.t1 < c0 + dura - 60) for (let s = g.t0; s < g.t1; s += 0.2) { const e = g.w.en(s); if (e) for (const q of [...TRES, 'peque']) { const o = P.va(j, q, s - c0, dura, k.llegan[j]), d = Math.hypot(e[0] - o.x, e[1] - o.z) / (0.3 * (P.L.peluche + P.L[q])); if (d < cruce[0]) cruce = [d, `peluche y ${q}, al irse de ${j}, el ${f} a las ${hora(s)}`]; seVa++; } } }
    // ── Juegan de verdad ── a cada juego del día llegan los cinco, también al que va pegado a otro: si falta alguien, los demás se quedan esperándolo en la ronda. Aquí `juega` dice si a esa hora de verdad andan en una vuelta, o tomando aire entre dos; el descanso del final no cuenta. (768)
    for (const j of hoy) { const { dura } = plan.ratos[j]; assert.ok(k.llegan[j] < 60, `${n}, ${f}: a ${j} no llegan los cinco (${k.llegan[j]})`); assert.ok(k.dias[1].some((/** @type {any} */ g) => g.r === j) && pup.some((/** @type {any} */ g) => g.r === j), `${n}, ${f}: en ${j} falta Puppy o el más chico`); let v = 0; for (let c = 0; c < dura; c++) { const { u } = P.enJuego(j, c, dura, k.llegan[j]); if (u > 0 && u < P.REVISA.JUEGOS[j].T) v++; } if (v / dura < quietos[0]) quietos = [v / dura, `${j}, el ${f}`]; }
    let corren = 0;
    // Lo que dice el cartel de la cumbre: a esos ratos van los cinco. Al almuerzo, Puppy va con la charola, por su cuenta.
    for (const j of VAN_LOS_CINCO) if (plan.ratos[j]) for (const u of [0.1, 0.5, 0.9]) { const { c0, dura } = plan.ratos[j], x = c0 + dura * u, de = (/** @type {any} */ d) => d.find((/** @type {any} */ g) => x >= g.t0 && x < g.t1); assert.ok((j === 'comen' || de(pup)?.r === j) && (j === 'comen' ? de(k.dias[1])?.en === 'mesa' : de(k.dias[1])?.r === j), `${n}, ${f}: el cartel dice que a ${j} van los cinco, y a las ${hora(x)} falta alguien`); }
    const juega = (/** @type {number} */ s) => hoy.some((j) => { const { c0, dura } = plan.ratos[j], c = s - c0; if (c < 0 || c >= dura) return false; const { u, resto } = P.enJuego(j, c, dura, k.llegan[j]), { T } = P.REVISA.JUEGOS[j]; if (u > 0 && u < T) corren++; return u > 0 && (u < T || resto < 30); });
    for (let s = 7 * H; s < 18 * H; s += 10) if (plan.viajes.some((/** @type {any} */ v) => s >= v[0] && s < v[1]) || juega(s)) va += 1 / 6;
    if (cuantos >= 6) corriendo += corren / 6 / 660;
    // ── Sentados o parados ── ni media hora seguida, salvo el almuerzo y la siesta. Se cuenta hasta las 17:30, que ya atardece, y desde las 8: antes, si «Tú» va muy cerca de la cumbre, no caben a su lado y lo saludan de pie desde su nieve.
    if (cuantos >= 6) {
      dias++; anda += va / 660;
      for (let s = 8 * H, desde = s; s <= 17.5 * H; s += 30) {
        // Cuenta el viaje que cae entre una mirada y otra: los de la plaza duran de 8 a 20 segundos. (941)
        if (s === 17.5 * H || plan.viajes.some((/** @type {any} */ v) => v[0] < s + 30 && v[1] > s) || juega(s) || ['comen', 'siesta'].some((j) => plan.ratos[j] && s >= plan.ratos[j].c0 && s < plan.ratos[j].c0 + plan.ratos[j].dura)) desde = s;
        else if ((s - desde) / 60 > Number(sentados[0])) sentados = [(s - desde) / 60, `${f} a las ${hora(desde)}`];
      }
    }
    if (!MES.includes(f)) continue;
    visto += ve / 900 / MES.length;
    if (ve / 60 < peor[0]) peor = [ve / 60, f];
  }
  assert.ok(juegan > DIAS.length / 3, `${n}: solo juegan ${juegan} de ${DIAS.length} días`);
  ok(`${n}: juegan ${juegan} de ${DIAS.length} días, nunca dos veces a lo mismo, y cada quien llega andando a donde empieza`);
  // A cuánto quedan de no tener su aire: menos de medio metro no es tocarse (lo mide con los de verdad los_tres_hermanos).
  // Los cinco, de un rato a otro: de camino y mientras esperan (a 0.97 están, sentados, en el muelle).
  assert.ok(cruce[0] > 0.95, `${n}: se enciman, a ${Number(cruce[0]).toFixed(2)} cuerpos: ${cruce[1]}`);
  assert.ok(roce[0] < 0.5, `${n}: de camino les faltan ${Number(roce[0]).toFixed(2)} m de aire (${roce[1]})`);
  assert.ok(!EN_PLAZA.length || (cruzan > 1000 && Number(conAlguien[0]) > -0.02), `${n}: al llegar a la plaza o al irse se meten en alguien: ${(-100 * Number(conAlguien[0])).toFixed(0)} cm, ${conAlguien[1]}`);
  assert.ok(mapa !== 'remiendo' || seVa > 0, 'en el remendado, Puppy ya no se va a cocinar a media tarde');
  ok(`${n}: de un rato a otro nadie se topa con nadie`);
  const enMedio = plantas.filter((p) => p[3] < -0.1).map((p) => `[${p[0].toFixed(2)}, ${p[1].toFixed(2)}] (${p[4]})`);
  assert.equal(enMedio.length, 0, `${n}: atraviesan una planta o una piedra: ${enMedio.join('; ')}`);
  ok(`${n}: ni caminando ni jugando atraviesan una planta`);
  assert.ok(visto >= 0.8 && Number(peor[0]) >= 9, `${n}: a Puppy se le ve ${(visto * 100).toFixed(0)} % del día y, el que menos, ${Number(peor[0]).toFixed(1)} h (${peor[1]})`);
  ok(`${n}: de 7 a 22, a Puppy se le ve ${(visto * 100).toFixed(0)} % del tiempo; el día que menos, ${Number(peor[0]).toFixed(1)} h (${peor[1]})`);
  assert.ok(Number(quietos[0]) > 0.6, `${n}: en un juego solo corren el ${(Number(quietos[0]) * 100).toFixed(0)} % del tiempo (${quietos[1]})`);
  ok(`${n}: en cada juego están los cinco, también cuando va uno detrás de otro, y corren al menos el ${(Number(quietos[0]) * 100).toFixed(0)} % del tiempo (${quietos[1]})`);
  assert.ok(Number(hueco[0]) <= 120, `${n}: Puppy no se ve por ${hueco[0]} segundos, el ${hueco[1]}`);
  ok(`${n}: de 4:30 a 22:00, lo más que Puppy falta de la vista son ${hueco[0]} segundos (el ${hueco[1]}), y nunca hay dos`);
  assert.ok(dias > 9 && anda / dias >= 0.5 && Number(sentados[0]) <= 25.5, `${n}: los ${dias} días que juegan de seguido, de 7 a 18 andan o juegan el ${((anda / dias) * 100).toFixed(1)} % del tiempo, y lo más que se quedan quietos son ${Number(sentados[0]).toFixed(1)} minutos (el ${sentados[1]})`);
  ok(`${n}: los ${dias} días que juegan de seguido, de 7 a 18 andan o juegan el ${((anda / dias) * 100).toFixed(0)} % del tiempo, con lo que toman aire entre una vuelta y otra (corriendo, el ${((corriendo / dias) * 100).toFixed(0)} %); lo más que se quedan quietos, ${Number(sentados[0]).toFixed(0)} minutos (el ${sentados[1]})`);
  // ── El palo seco ── se movió para que no les tapara la cara; en los tres encuadres, donde se posan los pájaros tiene que haber rama.
  const claro = P.claro(P.vida(), { barca: new P.Vector3() }), punto = new P.Vector3();
  for (const [cual, alto, circo] of /** @type {const} */ ([['ancho', false, false], ['circo', false, true], ['alto', true, false]])) {
    claro.ponLugar(alto, circo);
    const [cx, , e] = P.CLAROS[cual], [px] = P.PALO[cual], hay = claro.grupo.children.filter((/** @type {any} */ o) => o.isMesh && o.visible && o.userData.raso);
    for (const [a] of P.RAMAS) {
      let cerca = 9;
      for (const o of hay) { o.updateMatrixWorld(); const v = o.geometry.attributes.position; for (let i = 0; i < v.count; i++) { punto.fromBufferAttribute(v, i).applyMatrix4(o.matrixWorld); if (punto.y - o.position.y > 1.6 * e) cerca = Math.min(cerca, Math.abs(punto.x - cx - (px + a) * e)); } }
      assert.ok(cerca < 0.4, `${n}, ${cual}: los pájaros se posan a ${cerca.toFixed(1)} m de la rama`);
    }
  }
  ok(`${n}: el palo seco está donde se posan los pájaros, también la semana del circo`);
  // ── Las Gemínidas ── los tres bajan a la manta y ellos dos se quedan arriba, despiertos y mirando el cielo. Con sus cuerpos de verdad: el plan ya decía que estaban, y no se les veía. (768)
  P.llegan(P.visten);
  for (const [f, de, a] of /** @type {[string, number, number][]} */ ([['2026-12-13', 18.9, 22], ['2026-12-14', 0, 4.9], ['2026-12-14', 18.9, 22], ['2027-12-13', 18.9, 22]])) {
    const her = P.tres({ viejos: () => [], vecino: () => null }), dos = P.compania();
    her.suma(dos, 'compania'); her.suma(P.juegos(her.visitas), 'juegos');
    her.pon({ f, ratos: ratosDe(C, f, {}, mapa), circo: semanaDelCirco(f), portal: C.navidad(f) });
    let noche = 0;
    for (let x = de * H; x < a * H; x += 5) {
      const gem = Boolean(C.geminidas(f, x / H));
      her.mueve(x, { s: x, tu: 160, cede: gem, estrellas: gem, deUna: false, mira: [0, 0], quieto: false, ojo: new P.Vector3(0, 40, 90) });
      const estan = dos.todos.filter((/** @type {any} */ o) => o.obj.visible && dos.grupo.visible).map((/** @type {any} */ o) => o.quien).sort().join(), [p1, k1] = dos.todos;
      assert.equal(estan, 'peluche,peque', `${n}: la noche de las Gemínidas, el ${f} a las ${hora(x)}, solo se ve a «${estan}»`);
      if (!gem) continue;
      noche++;
      assert.equal(her.activo, false, `${n}: a esa hora los tres están en la manta`);
      const arriba = [p1, k1].every((o) => Math.abs(o.obj.position.y - P.SUELO) < 1.5 && Math.abs(o.obj.rotation.z) < 0.3), alza = [p1, k1].map((o) => o.suave.cielo ?? 0), cierra = [p1, k1].map((o) => o.suave.duerme ?? 0);
      if (noche > 3) assert.ok(arriba && Math.min(...alza) > 0.2 && Math.max(...cierra) < 0.2, `${n}: el ${f} a las ${hora(x)} no están despiertos en su tablado mirando el cielo (${[arriba, alza.map((v) => v.toFixed(2)), cierra.map((v) => v.toFixed(2))]})`);
    }
    assert.ok(noche > 2000, `${n}: el ${f} no hubo Gemínidas`);
  }
  ok(`${n}: la noche de las Gemínidas, los dos se quedan despiertos en su tablado mirando el cielo`);
  // ── La bufanda que presta ── en Navidad el chiquitín ya trae una puesta: presta esa y no se ve con dos; al acabar la tiene otra vez. Los demás días es la suya. (941)
  if (EN_PLAZA.includes('arrullo')) {
    for (const [f, navidad] of /** @type {[string, boolean][]} */ ([['2026-12-15', true], ['2027-01-20', false]])) {
      const her = P.tres({ viejos: () => [], vecino: () => null }), ratos = ratosDe(C, f, {}, mapa), plan = P.planDelDia(ratos, 160), { c0, dura } = plan.ratos.arrullo;
      her.suma(P.compania(), 'compania'); her.suma(P.juegos(her.visitas), 'juegos');
      her.pon({ f, ratos, circo: semanaDelCirco(f), portal: navidad });
      her.abriga(navidad);
      const lleva = (/** @type {number} */ x) => {
        her.mueve(x, { s: x, tu: 160, cede: false, estrellas: false, deUna: false, mira: [0, 0], quieto: false, ojo: new P.Vector3(0, 40, 90) });
        let puestas = 0, presta = 0;
        her.grupo.traverseVisible((/** @type {any} */ o) => { if (o.userData.prenda === 'bufanda' && o.children.some((/** @type {any} */ h) => h.layers.mask)) puestas++; if (o.isMesh && !o.isSkinnedMesh && o.geometry.attributes.position.count === 990) presta++; });
        return `${puestas} ${presta}`;
      };
      // Puestas con la ropa (la del de la camisita, siempre) y prestada.
      assert.equal([c0 - 4, c0 + 20, c0 + 60, c0 + dura - 20, c0 + dura + 3].map(lleva).join(), navidad ? '2 0,1 1,1 1,1 1,2 0' : '0 0,0 1,0 1,0 1,0 0', `${n}: el ${f}, las bufandas que se ven antes, durante y después de prestarla`);
    }
    ok(`${n}: en Navidad el chiquitín presta la bufanda que trae puesta, y nunca lleva dos`);
  }
  // ── Un camino sin salida ── no tumba el valle: ellos dos se quedan arriba y los tres siguen.
  const avisa = console.warn, plan = P.planDelDia(ratosDe(C, '2027-01-19', {}, mapa), 160);
  let dijo = '';
  console.warn = (e) => { dijo = String(e); };
  P.PLANO.CAMINOS.splice(0);
  const solo = P.planDe(plan, 0);
  console.warn = avisa;
  assert.ok(/No hay camino/.test(dijo) && !solo.dias && solo.l.length > 2, `${n}: sin camino, ${dijo || 'no se quejó'}`);
  ok(`${n}: si les falta un camino, se quedan los dos en su tablado y los tres siguen en lo suyo`);
  // ── Va aparte ── lo de los juegos no llega con la portada.
  const lee = (/** @type {string} */ x) => readFileSync(new URL(`../app/static/${x}${mapa && `-${mapa}`}.js`, import.meta.url), 'utf8'), suyo = lee('valle-3d-los-juegos');
  assert.ok(suyo.length < (mapa === 'tortuga' ? 54_000 : 52_000) /* (833) trae dos ratos más de Puppy: la poza y las tortuguitas */ && suyo.includes('#fff1dc') && !lee('valle-3d-peluche').includes("name='juegos'"), `${n}: los juegos pesan ${suyo.length} bytes`);
  ok(`${n}: los juegos van aparte y pesan ${(suyo.length / 1000).toFixed(0)} KB`);
}
console.log('OK los cinco juntos');
