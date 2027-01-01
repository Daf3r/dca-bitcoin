// (819) «La manta en el telar», una toma de la tele (tomas-guion.js): del camino, con un farol por cada semana, a quien teje en la plaza una franja por cada semana; y de vuelta arriba, al farol de la de
// ahora. El telar (telar-tele.js) se pone cuando la cámara ya no mira la plaza y se quita cuando vuelve a dejar de mirarla: nadie lo ve aparecer. Aquí se busca quién teje y dónde cabe.
import * as T from 'three';
import { largo, telar, teje } from './telar-tele.js';
import { enLargo } from './terreno.js';
import { paso, tope } from './util.js';

const { abs, cos, hypot, max, min, sin, tan, PI } = Math, lejosDe = (/** @type {number} */ L) => min(1, L / 5), V = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => new T.Vector3(x, y, z), fijo = (/** @type {T.Vector3} */ p) => () => p;
/** Quién teje, por orden: la abuela y, si a esa hora anda en otra cosa, quien sepa de hilos o de paños; y si no, cualquier grande de la plaza con las patitas libres. El cartero y quien toca tienen lo suyo. */
const TEJEN = ['abuela', 'redera', 'vidriera', 'maestra', 'colmenera', 'panadera'], NO_TEJEN = ['cartero', 'musico', 'farolero', 'globero'];
/** Lo que tarda el vuelo de ida, y a los cuántos segundos de la toma ya tiene que estar tejiendo. */
const VUELO = 6, LISTA = 2.4, DURA = 44.8;
/** Medio ancho del telar con su canasta, y a qué distancia pasan los demás sin estorbar. */
const MEDIO = 1.6, AIRE = 1.5;

/** Desde dónde se mira, ya ahí: en qué segundo, a qué punto (hacia delante y hacia arriba), cuánto abarca, de qué lado y desde qué tan arriba; las de más lejos, con la vista más abierta, para no alejarse hasta donde ya hay faroles y adornos en medio. Para alguien de 3.2. Las patitas solas, menos de cuatro segundos: más es mucho rato sin verle la cara. */
const PLANO = [[5, 1.5, 1.3, 6.2, 0.24, 0.3, 42], [13, 0.7, 2, 3.3, 0.14, 0.1], [20, 0.7, 1.9, 3.1, -0.14, 0.12], [22.6, 1.1, 1.45, 2.1, -0.12, 0.1], [24.2, 0.8, 1.9, 3.5, -0.18, 0.16], [31, 1.5, 1.4, 5.4, -0.3, 0.46, 40], [37, 0.4, 1.75, 4.3, 0.1, 0.1], [40.8, 0.6, 1.9, 5.8, 0.05, 0.14, 42]];
/** Del lado `s`: las de lejos se pueden abrir más que las de cerca, que de perfil no se le ve la cara. */
const gira = (/** @type {number} */ alto, /** @type {number} */ g, /** @type {number} */ s) => g * (alto < 4 ? tope(s, -1, 1) : s);
/** A dónde va la cámara en una de ellas, del lado `s`. */
const ojoDe = (/** @type {number[]} */ [, dz, dy, alto, g, e, fov = 32], /** @type {number} */ s, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { const d = alto / 2 / tan((fov * PI) / 360); const a = gira(alto, g, s); return V(x + sin(a) * cos(e) * d, y + dy + sin(e) * d, z + dz + cos(a) * cos(e) * d); };

/** Dónde cabe: el sitio de quien teje, el telar y lo que se tiende por delante, sin nadie que pase por ahí mientras dura, tampoco entre el telar y la cámara. Los mejores primero. Un rato en cada cuadro. */
async function sitios(/** @type {any} */ q, /** @type {number} */ L, /** @type {any} */ { gente, tapa, visitas, v }) {
  const cuadro = () => new Promise((ya) => { v.alCuadro(ya); }), quietos = gente.filter((/** @type {any} */ w) => w !== q).map((/** @type {any} */ w) => [w.x, w.z]), l = [];
  /** Por dónde andará cada quien, segundo a segundo. @type {number[][]} */
  const pasan = [], porHora = /** @type {number[][][]} */ ([]);
  for (let u = 2; u < 62; u += 1) { porHora[u] = visitas.pasan(q.s, [v.reloj + u]); pasan.push(...porHora[u]); if (u % 3 === 0) await cuadro(); }
  for (let x = -57; x < -18.5; x += 1) {
    if (x % 4 === 0) await cuadro();
    if (v.apagado) return [];
    for (let z = 96; z < 105; z += 0.75) {
      const lejos = hypot(x - q.x, z - q.z);
      if (lejos > 17 || !visitas.cabe(x, z)) continue;
      const z0 = z + 0.9, z1 = z + L, entra = (/** @type {number[]} */ [a, b], /** @type {number} */ aire) => a > x - MEDIO - aire && a < x + MEDIO + 0.6 + aire && b > z - aire && b < z1 + aire;
      if ([...pasan, ...quietos].some((p) => entra(p, AIRE))) continue;
      let cabe = true;
      for (let b = z0; cabe && b < z1 + 0.3; b += 0.8) for (const a of [-MEDIO, 0, MEDIO + 0.5]) if (!visitas.enPlaza(x + a, b) || !visitas.cabe(x + a, b) || !tapa.libre(V(x + a, q.y + 1.1, b), 0.25)) { cabe = false; break; }
      if (!cabe) continue;
      // Por delante, entre el telar y quien mira: de cerca nadie pasa; más allá, los menos. Y que se le vea la cara desde ahí.
      const cruza = (/** @type {number} */ de, /** @type {number} */ a1, /** @type {number} */ m) => pasan.filter(([a, b]) => b > z + de && b < z + a1 && abs(a - x) < m).length, cerca = cruza(1, 8, 2.6), ve = tapa.ve(V(x, q.y + 3.4, z + 11), { ...q, x, z });
      if (cerca > 2) continue;
      // Ni nadie pegado a un lado o justo detrás, ahora ni mientras dura: de cerca se le mete en el cuadro y es la mitad de la escena.
      const junto = (/** @type {number[][]} */ l) => l.reduce((n, [a, b]) => max(n, b < z1 && b > z - 7 ? 5.4 - hypot(a - x, (b - z) * 0.8) : 0), 0), pegado = max(junto(quietos), ...[12, 20, 28, 36].map((u) => junto(porHora[u])));
      // Y si no hay de otra, la cámara se corre hacia el lado contrario: se le ve una orilla, y no medio cuadro.
      const alLado = [...quietos, ...[12, 20, 28, 36].flatMap((u) => porHora[u])].filter(([a, b]) => b < z1 && b > z - 5 && abs(a - x) < 4).map(([a]) => a - x).sort((a, b) => abs(a) - abs(b))[0] ?? 0, aparta = alLado && -Math.sign(alLado) * min(0.95, (4 - abs(alLado)) * 0.75);
      // De qué lado se pone la cámara: del que no la deje junto a un farol ni en el camino de nadie.
      const [lado, roza] = [1, -1, 0.4, -0.4, 1.8, -1.8].map((s) => [s, abs(abs(s) - 1) * 0.4 + PLANO.reduce((n, k, i) => {
        const p = ojoDe(k, s, x, q.y, z), sig = PLANO[i + 1];
        n += (tapa.entre(p, 1.5) ? 0 : 2.5) + (p.y < q.y + 4.4 && [0, 4, 8].some((de) => (porHora[Math.round(k[0]) + 6 + de] ?? []).some(([a, b]) => hypot(a - p.x, b - p.z) < 2.6)) ? 0.5 : 0);
        // Ni con un farol delante de ella o de su manta: al acercarse cruza el cuadro entero.
        for (const [b, c] of [[2.1, 0.5], [1.1, 1.3]]) if (!tapa.limpia(p, V(x, q.y + b, z + c))) n += 1;
        if (sig) for (const u of [0.25, 0.5, 0.75]) if (!tapa.entre(ojoDe([...k.slice(0, 6), k[6] ?? 32].map((w, j) => w + ((sig[j] ?? 32) - w) * u), s, x, q.y, z), 1.35)) n += 1.5;
        return n;
      }, 0)]).reduce((a, b) => (b[1] < a[1] ? b : a));
      l.push({ x, z, lado, aparta, mal: lejos * 0.35 + cerca * 2 + cruza(8, 15, 3.4) * 0.25 + pegado * 5 + (1 - ve) * 8 + roza });
    }
  }
  return l.sort((a, b) => a.mal - b.mal);
}

/** @param {any} h lo que sabe actos.js @returns {Promise<any>} */
export async function manta(h) {
  const { hermanos, v, visitas, tonos } = h, pueden = (/** @type {any[]} */ todos) => todos.filter((/** @type {any} */ w) => w.alto > 2.9 && !NO_TEJEN.includes(w.quien) && !hermanos.has(w.s) && visitas.puede(w.s));
  if (v.farolero) return null;
  // Quien acaba de llegar a su sitio tarda un momento en pararse: se le da.
  const pausa = async (/** @type {number} */ s) => { for (const de = v.reloj; v.reloj - de < s && !v.apagado; ) await new Promise((ya) => { v.alCuadro(ya); }); };
  let { gente } = h;
  const semanas = tonos?.length ? tonos : Array.from({ length: 30 }, (_, i) => [2, 0, 3, 1, 4, 0][i % 6]), L = largo(semanas.length);
  /** @type {{ x: number, z: number, lado: number, aparta: number, llega: number } | null} */
  let va = null;
  /** @type {any} */
  let q = null;
  const t0 = { llega: Infinity }, manos = { puesto: false, fin: false, visto: v.reloj, guarda: 0, corre: false };
  const gesto = (/** @type {number} */ u) => (manos.puesto && u > t0.llega ? conCalma(teje(u - t0.llega), paso(0, 0.9, u - t0.llega) * (1 - paso(0, 1, manos.guarda))) : {});
  // Las que tejen, primero; pero si a una el telar solo le cabe lejos o pegada a alguien, mejor otra.
  const turno = (/** @type {any} */ w) => { const i = TEJEN.indexOf(w.quien); return i < 0 ? TEJEN.length : i; };
  // Si justo ahora no le cabe a nadie, se le dan unos segundos a la plaza y se vuelve a buscar: siempre hay alguien cruzando.
  for (let vez = 0; vez < 4 && !va; vez++) {
    if (vez) await pausa(2.5);
    gente = h.hay();
    for (let k = 0; k < 5 && !pueden(gente).some((w) => w.anda < 0.2); k++) { await pausa(0.8); gente = h.hay(); }
    if (v.apagado) return null;
    const caben = /** @type {any[]} */ ([]);
    for (const w of pueden(gente).filter((w) => w.anda < 0.2).sort((a, b) => turno(a) - turno(b)).filter((w) => !(v.seVa(w.s) < 75)).slice(0, 4)) {
      for (const k of (await sitios(w, L, { ...h, gente })).slice(0, 3)) caben.push({ w, ...k, mal: k.mal + turno(w) });
      if (v.apagado) return null;
      if (caben.some((k) => k.mal < 2)) break; // ya no va a haber uno mucho mejor
    }
    for (const k of caben.sort((a, b) => a.mal - b.mal).slice(0, 6)) {
      await new Promise((ya) => { v.alCuadro(ya); });
      if (v.apagado) return null;
      if (!visitas.puede(k.w.s)) continue;
      for (const luego of [0.4, 2, 4]) {
        // De vuelta, el telar le estorba como cualquier mueble: lo rodea.
        const tarda = visitas.manda(k.w.s, [k.x, k.z], [k.x, k.z + 6], gesto, luego, { estorba: [[k.x - MEDIO, k.x + MEDIO + 0.6, k.z + 1, k.z + L]] });
        if (tarda !== null) { q = k.w; va = { ...k, llega: v.reloj + tarda + 1.1 }; break; }
      }
      if (va) break;
    }
  }
  if (!va) return null;
  const { x, z, lado, aparta } = va, y = q.y, llena = Boolean(q.s.huesos[0].userData.arte?.brazos?.some((/** @type {any} */ b) => b.llena)), t = telar(semanas), caja = new T.Box3(V(x - MEDIO - 0.3, y, z), V(x + MEDIO + 1, y + 2.2, z + L + 0.5)), F = new T.Frustum(), M = new T.Matrix4();
  t0.llega = max(va.llega, v.reloj + VUELO - 1);
  manos.visto = v.reloj;
  t.grupo.position.set(x, y, z);
  t.grupo.userData.deToma = true; // tapado.js
  t.grupo.scale.setScalar(q.alto / 3.2);
  v.compila(t.grupo.children.flatMap((/** @type {any} */ o) => (o.isMesh ? [o] : o.children)));
  const seVe = () => { v.cam.updateMatrixWorld(); return F.setFromProjectionMatrix(M.multiplyMatrices(v.cam.projectionMatrix, v.cam.matrixWorldInverse)).intersectsBox(caja); };
  // Lo cuida cada cuadro, aunque una compra corte la toma: se pone y se quita cuando nadie lo está viendo. Si al acabar sigue a la vista, se espera a que la cámara ande lejos y se guarda poco a poco.
  // Y hasta entonces quien teje no se mueve de ahí: su sitio de siempre puede quedar del otro lado, y salía atravesándolo.
  let antes = v.reloj;
  const cuida = () => {
    if (v.apagado) { t.quita(); return; }
    const u = v.reloj, du = tope(u - antes, 0, 0.1);
    antes = u;
    if (!manos.puesto) {
      if (manos.fin || u - manos.visto > 20) { t.quita(); return; } // se cortó antes de ponerlo
      if (manos.corre && !seVe()) { manos.puesto = true; v.e.add(t.grupo); if (llena) q.s.suelta(0); }
    } else if (manos.fin || u - manos.visto > 2) {
      const ve = seVe();
      if (ve && (manos.guarda || v.cam.position.distanceTo(t.grupo.position) > 45)) manos.guarda = min(1, manos.guarda + du / 0.9);
      if (!ve || manos.guarda === 1) { manos.guarda = 1; t.quita(); if (llena) q.s.suelta(1); return; }
      visitas.quedense();
      t.grupo.scale.setScalar((q.alto / 3.2) * (1 - paso(0, 1, manos.guarda)));
    }
    if (manos.puesto) t.mueve(u - t0.llega, 34);
    v.alCuadro(cuida);
  };
  v.alCuadro(cuida);
  const ella = { ...q, x, z, g: 0, anda: 0 }, sale = max(v.reloj + VUELO, t0.llega - LISTA), faroles = v.faroles.todos(), ultimo = faroles[faroles.length - 1], tu = enLargo(v.hoy).p;
  // Se empieza y se acaba mirando un farol del camino desde la misma plaza, con el telar fuera del cuadro; de ahí la cámara baja la vista hasta quien teje, sin volar por encima de ningún techo.
  const E = q.alto / 3.2, C = V(x, y + 1.9, z), LEJOS = 14, as = max(1.2, v.as), { tapa } = h;
  /** Desde su lado, hacia el farol `f`: lo que hay que correr la vista para que quede en medio (`k` = 1) o a mitad de camino entre ella y el farol (`k` = 0.5). */
  const hacia = (/** @type {any} */ f, /** @type {number} */ giro, /** @type {number} */ alza, /** @type {number} */ fov, k = 1) => {
    const p = V(C.x + sin(giro) * cos(alza) * LEJOS, C.y + sin(alza) * LEJOS, C.z + cos(giro) * cos(alza) * LEJOS), u = V(f.x - p.x, f.y + 1.1 - p.y, f.z - p.z), g = Math.atan2(u.x * cos(giro) - u.z * sin(giro), -u.x * sin(giro) - u.z * cos(giro)) * k, alto = 2 * LEJOS * tan((fov * PI) / 360), plano = LEJOS * cos(alza);
    const sube = Math.atan2(u.y, hypot(u.x, u.z)), baja = Math.atan2(y - 0.5 - p.y, plano), e = k === 1 ? sube : tope((sube + baja) / 2, baja + 0.2, baja + 0.3);
    return { p, sube1: sube, lado1: abs(g), como: { a: fijo(C), alto, fov, giro, alza, sube: (2 * (p.y + (tan(e) * plano) / cos(g) - C.y)) / alto, corre: (-2 * plano * tan(g)) / alto / as } };
  };
  const claros = [V(x, y + 2.2 * E, z + 0.5), V(x - 0.7, y + 1.2 * E, z + 1.2), V(x + 0.7, y + 1.2 * E, z + 1.2)];
  /** La mejor manera de verlo: sin nada en medio, sin una pared encima, con el telar debajo del cuadro y con el camino libre hasta la mirada `k`. */
  const mejor = async (/** @type {any[]} */ fs, /** @type {number} */ k) => {
    const otra = ojoDe(PLANO[k], lado, x, y, z);
    let m = { mal: Infinity, f: fs[0], giro: 0, alza: 0.2 };
    for (const [i, f] of fs.entries()) {
      await new Promise((ya) => { v.alCuadro(ya); });
      for (const giro of [0.2 * lado, -0.2 * lado, 0, 0.45, -0.45]) for (const alza of [0.12, 0.22, 0.34, 0.46]) {
        const { p, sube1, lado1 } = hacia(f, giro, alza, 13);
        let mal = i * 0.3 + abs(giro) + alza * 2 + (tapa.entre(p, 1.6) ? 0 : 9) + max(0, lado1 - 0.7) * 8 + max(0, 0.03 - sube1) * 40;
        for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 2.4]]) if (mal < m.mal && !tapa.llega(p, f.x + a, f.y + 1.1 + b, f.z, 1.6)) mal += a || b ? 2 : 6;
        for (let u = 0.15; u < 1 && mal < m.mal; u += 0.14) { const q1 = p.clone().lerp(otra, u); mal += (tapa.entre(q1, 1.4) ? 0 : 4) + (u > 0.5 && claros.some((x1) => !tapa.limpia(q1, x1)) ? 1 : 0); }
        if (mal < m.mal) m = { mal, f, giro, alza };
      }
    }
    return m;
  };
  const primero = await mejor([0.3, 0.45, 0.2, 0.6, 0.1, 0.75].map((k) => faroles[Math.round((faroles.length - 1) * k)]).filter(Boolean), 0), tuyo = await mejor([ultimo ?? { x: tu.x, y: tu.y, z: tu.z }], 7), lejos = lejosDe(L);
  // Por dónde andará cada quien mientras se mira: con eso se busca de qué lado ponerse. Solo los que se mueven.
  const sabe = new Map(), viene = (/** @type {number} */ s) => {
    const k = Math.round(s * 2);
    if (!sabe.has(k)) sabe.set(k, visitas.estaran(q.s, sale + k / 2).flatMap((/** @type {any} */ p) => { const w = gente.find((/** @type {any} */ g) => g.s === p.s); return w && hypot(w.x - p.x, w.z - p.z) > 0.5 ? [{ ...w, x: p.x, z: p.z }] : []; }));
    return sabe.get(k);
  };
  /** Una de las miradas de PLANO. */
  const de = (/** @type {number} */ i, /** @type {any} */ mas) => { const [t, dz, dy, alto, giro, alza, fov = 32] = PLANO[i]; return { t, fov, a: fijo(V(x + (alto < 4.5 ? aparta : 0), y + dy * E, z + dz * E)), alto: alto * E * (alto < 4 ? 1 - 0.07 * abs(aparta) : 1), giro: alto < 4 && aparta ? -Math.sign(aparta) * abs(giro) : gira(alto, giro, lado), alza, frente: alto < 4.5 ? 0.62 : 0.9, pared: true, libre: true, holgada: true, claros, ...mas }; };
  const miradas = [
    { t: 0, ...hacia(primero.f, primero.giro, primero.alza, 13).como, libre: true, aire: true },
    de(0, { alto: (5.2 + 1.2 * lejos) * E, corre: 0.06, ve: [ella] }),
    // La cara y las patitas: `detalle`, que no le pide que quepa entera; y las casas que quedan detrás no estorban (`pared`).
    de(1, { detalle: [ella], pega: 2.4 }),
    de(2, { detalle: [ella], pega: 2.4 }),
    de(3, { detalle: [ella], pega: 2.4 }),
    de(4, { detalle: [ella], pega: 2.4 }),
    de(5, { alto: (5 + 0.5 * lejos) * E, ve: [ella], pega: 2 }),
    de(6, { ve: [ella], pega: 2.4 }),
    de(7, { ve: [ella], pega: 2 }),
  ], conElla = [...miradas, de(7, { t: DURA, alto: 6.9 * E, alza: 0.24, giro: -0.16 * lado, ve: [ella], pega: 2 })];
  let aviso = false;
  return {
    dura: DURA, tope: 2.6, con: [q.quien], viene, en: () => { manos.corre = true; return sale - v.reloj; }, gente: gente.map((/** @type {any} */ w) => (w === q ? ella : w)),
    cada(/** @type {number} */ s) {
      manos.visto = v.reloj;
      if (s < DURA - 1) visitas.quedense(); else manos.fin = true;
      if (!aviso && s > DURA - 2.6 && ultimo) { aviso = true; v.faroles.aviva(ultimo.i, v.reloj, 2.4); }
    },
    // Y se abre, con el camino detrás: la vista sube hasta el farol de esta semana, el de la franja que se acaba de tejer, y se aviva. Si desde la plaza lo tapa un árbol o alguien, se acaba con ella y su manta.
    pasos: tuyo.mal < 6 ? [...miradas, { t: 43.5, ...hacia(tuyo.f, tuyo.giro, tuyo.alza, 38, 0.14).como, ve: [ella], pared: true, libre: true, holgada: true, fija: true }, { t: DURA, ...hacia(tuyo.f, tuyo.giro, tuyo.alza, 13).como, libre: true, aire: true }] : conElla,
    otros: tuyo.mal < 6 ? conElla : undefined,
  };
}
/** Empieza a tejer poco a poco. */
function conCalma(/** @type {any} */ h, /** @type {number} */ k) { return k >= 1 ? h : { ...h, baja: h.baja * k, gira: h.gira * k, mece: h.mece * k, manos: h.manos.map((/** @type {any} */ m) => ({ capas: [[m, k]] })) }; }
