// Las luces del pueblo tienen dueño: el farolero sube de la barra de abajo cuando oscurece y prende los faroles uno por uno; las ventanas se
// encienden y se apagan de una en una (la última, la de la maestra) y el horno de la panadera arranca de madrugada. A qué hora toca cada cosa
// lo dice fechas-3d.js (`luces`); aquí solo se ve.
import * as T from 'three';
import { halos } from './camino.js';
import { conGente, gira, mapa, paseo, ruta, suelo } from './camina.js';
import { TOMA } from './gestos.js';
import { LAMPARAS, mate, U } from './materiales.js';
import { PISO } from './pueblo.js';
import { altura } from './terreno.js';
import { mezcla, paso, tope } from './util.js';

/** Los faroles en el orden de la ronda, de derecha a izquierda: cuál de `LAMPARAS` es, dónde está y dónde se para él: antes de llegar, para alzar la luz de cara a quien mira. */
const RONDA = [[5, -19.2, 105.4, -17.9, 106.2], [3, -22.4, 97.3, -20.7, 97.7], [2, -29.1, 95.6, -26.8, 97.4], [1, -36.9, 95.7, -36.1, 97.7], [0, -47.6, 95.6, -47.6, 97.7], [4, -58.4, 107.5, -56.9, 108.3]];
/** Dónde está cada farol de la plaza, [x, z]: son tan delgados que desde arriba casi no dejan huella, y de cerca parten la pantalla en dos (actos.js). */
export const POSTES = RONDA.map(([, x, z]) => [x, z]);
/** Por dónde sube y por dónde vuelve: el prado de delante, que tapa la barra de abajo. En la tele ahí está el letrero: pasa por su izquierda. (680) */
const ABAJO = [[-6, 127], [-8.5, 120], [-13.4, 113]], EN_LA_TELE = [[-13.9, 127], [-13.7, 119], [-14, 113.5]], VEL = 2.5, PARA = 2.5, SUBE = 0.95;
/** Al caminar lleva el farolito bajo, para que el brazo no le tape la cara; con alguien al lado, se lo arrima al pecho. Solo lo alza para prender. */
const LLEVA = { ...TOMA.vara, en: [31, 45, 23], dedos: [0.1, 0.12, 1] }, RECOGE = { ...TOMA.vara, en: [18, 43, 31], dedos: [-0.35, 0.1, 0.95] };
/** Los segundos que mira por delante para ceder el paso. */
const SEGUNDOS = [0.3, 0.7, 1.1, 1.6, 2.1, 2.6, 3.1, 3.7, 4.3, 5, 5.7, 6.4, 7.1];
/** Lo que le estorba a su camino cada quien que esté parado: que quepan dos cabezas. */
const HOLGURA = 2.1;
/** La vuelta que corren los oseznos alrededor de la fuente (vida.js): el centro y los dos radios. */
const FUENTE = [-45.7, 104.2, 4.7, 4.1], enRonda = (x, z) => Math.abs(Math.hypot((x - FUENTE[0]) / FUENTE[2], (z - FUENTE[1]) / FUENTE[3]) - 1) < 0.15;
const TODO = { faroles: 1, ventanas: 1, maestra: 1, horno: 0 };
/** (533) Los segundos desde que prendió el último farol la noche sin luz: la plaza lo celebra (guiones.js). */
export const RECIEN = { t: 99 };
/** La corriente cuando se va: parpadea dos veces y se apaga. */
const SE_VA = (t) => (t < 0.12 ? 1 : t < 0.3 ? 0.15 : t < 0.62 ? 0.9 : t < 0.74 ? 0.1 : t < 1.05 ? 0.55 : 0);

/** @param {any} osos el pueblo (vida.js) @param {() => number[][]} estorbos lo que haya en la plaza */
export function luces(osos, estorbos = () => []) {
  const G = new T.Group(), alcance = RONDA.map(([i]) => LAMPARAS[i].w), prende = RONDA.map(() => 1), P = U.uPueblo.value, humo = chimeneas();
  // Su luz, que no depende de si el farol de al lado está encendido.
  const luz = halos([[0, 0, 0, 1.5]], '#ffb648', 0.62);
  luz.visible = false;
  let quien = null, va = null, t = 0, brio = 1, espera = 0, arrima = 0, giro = 0, vGiro = 0, dtGiro = 0, nace = false, hoy = { ...TODO }, hecha = false, corte = false, tCorte = 99, hay = 1, vivo = false;
  // Los del kiosco y la calle de atrás no los prende nadie: van con la corriente. El del kiosco le sirve al farolero de luz en lo oscuro.
  const FIJAS = [6, 7].map((i) => LAMPARAS[i].clone());
  G.add(humo, luz);
  const abajo = (s) => s !== quien && s.obj.visible && s.obj.position.y < 4 && s.obj.position.x < -8, donde = new Map();
  const traza = () => {
    const ahi = osos.todos.filter(abajo).map((s) => [s.obj.position.x, s.obj.position.z]), corren = ahi.some(([x, z]) => enRonda(x, z));
    const vuelta = corren ? Array.from({ length: 14 }, (_, i) => [FUENTE[0] + FUENTE[2] * Math.cos(i * 0.449), FUENTE[1] + FUENTE[3] * Math.sin(i * 0.449)]) : [];
    const M = conGente(mapa([...estorbos(), ...ahi.filter(([x, z]) => !enRonda(x, z)).map(([x, z]) => [x, z, HOLGURA])]), vuelta), tramos = [], baja = U.uTele.value ? EN_LA_TELE : ABAJO;
    let de = null;
    RONDA.forEach(([, , , x, z], i) => { const a = [x, z]; tramos.push(paseo(i ? ruta(M, de, a) : [...baja, ...ruta(M, [-16.8, 109.5], a)], VEL)); de = a; });
    tramos.push(paseo([...ruta(M, de, [-16.8, 110.5]), ...[...baja].reverse()], VEL));
    return tramos;
  };
  const dura = () => va.reduce((s, p) => s + p.dura, 0) + RONDA.length * PARA;
  /** Dónde va en el segundo `s` de su ronda: [tramo, segundo del tramo, segundo de la parada o −1]. */
  const lugar = (s) => {
    for (let i = 0; i < va.length; i++) {
      if (s < va[i].dura) return [i, s, -1];
      s -= va[i].dura;
      if (i < RONDA.length) { if (s < PARA) return [i, va[i].dura, s]; s -= PARA; }
    }
    return [va.length - 1, va[va.length - 1].dura, -1];
  };
  const pinta = () => {
    RONDA.forEach(([i], k) => { LAMPARAS[i].w = alcance[k] * prende[k]; U.uFarol.value[k] = prende[k]; });
    P.set(hoy.ventanas * hay, hoy.maestra * hay, hoy.horno, 1 - hay);
  };
  /** Se voltea con calma hacia `r`: coge impulso y frena, siempre dando la cara, y a medio giro no cambia de lado. `foto`, el giro en una foto. (546) */
  const voltea = (r, foto) => {
    if (dtGiro) {
      const corta = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI)), lado = Math.abs(vGiro) > 0.4 ? Math.sign(vGiro) : corta(giro) > 0 ? -1 : 1;
      let d = corta(r - giro);
      if (d * lado < -2.2) d += lado * 2 * Math.PI;
      vGiro += tope(d * 50 - vGiro * 14.2, -42, 42) * dtGiro;
      giro += vGiro * dtGiro;
    } else { giro = foto; vGiro = 0; }
    quien.obj.rotation.y = giro;
  };
  /** Lo que hacen las patitas y el cuerpo en el segundo `s`. */
  const hace = (s) => {
    const [i, u, w] = lugar(s), [x, z, rumbo, d, anda] = va[i].en(u), o = quien.obj;
    const lleva = { capas: [[LLEVA, 1], [RECOGE, arrima]] };
    // El bordillo de la plaza se sube en un paso, no de un cuadro al siguiente.
    const y = [-0.24, -0.12, 0, 0.12, 0.24].reduce((m, k) => { const q = va[i].donde(tope(u + k, 0, va[i].dura)); return m + suelo(q[0], q[1]) / 5; }, 0);
    o.position.set(x, y, z);
    if (w < 0) {
      // Al llegar y al salir se va volteando sin dejar de andar.
      const antes = i ? mira(i - 1) : rumbo, k = i ? paso(0, 0.8, u) : 1;
      voltea(rumbo, gira(antes, rumbo, k));
      return { anda: Math.max(anda, i ? 0.4 * (1 - k) : 0) * brio, zanco: d / 2, manos: [null, lleva] };
    }
    const llega = va[i].en(va[i].dura)[2], k = paso(0, 0.6, w), alza = paso(0.35, SUBE, w) * (1 - paso(1.7, 2.3, w));
    voltea(mira(i), gira(llega, mira(i), k));
    return { anda: 0.4 * 4 * k * (1 - k), zanco: d / 2 + k * 0.5, manos: [null, { capas: [...lleva.capas, [TOMA.enciende, alza]] }], cielo: 0.55 * alza };
  };
  /** Hacia dónde mira en cada farol: al farol, pero sin dar la espalda. */
  const mira = (i) => { const [, fx, fz, x, z] = RONDA[i], a = Math.atan2(fx - x, fz - z); return tope(a, -1.35, 1.35); };
  return {
    grupo: G,
    /** El kiosco y la calle cambian de dueño en Navidad. Guarda los dos sitios antes del próximo corte. */
    fijas() { FIJAS.forEach((l, i) => l.copy(LAMPARAS[6 + i])); },
    /** ¿Anda por la plaza? */
    get fuera() { return Boolean(va); },
    /** Lo que toca ahora (`luces` de fechas-3d.js); `deUna`, sin paseos. `ronda`, en una foto: el segundo en que va. `aguarda`: la tele cuenta algo en la plaza, y él sale cuando acabe. */
    mueve(dt, reloj, pide, { deUna = false, puede = true, avisa, animales = [], prendidos = null, aguarda = false } = {}) {
      const m = { ...TODO, ...pide }, noche = U.uFaroles.value > 0.05, antes = corte;
      corte = Boolean(m.apagon);
      // También hay que ponerlas al saltar al último cuadro de la vuelta de la corriente.
      const ajusta = corte || antes || tCorte < 6;
      tCorte = deUna || !vivo ? 99 : corte !== antes ? 0 : tCorte + dt;
      vivo = true;
      // Se va de golpe; vuelve poco a poco, casa por casa.
      hay = corte ? SE_VA(tCorte) : paso(0, 5, tCorte);
      for (const k of ['ventanas', 'maestra', 'horno']) hoy[k] = deUna || (k === 'maestra' && m.clic) ? m[k] : hoy[k] + tope(m[k] - hoy[k], -dt / 6, dt / 6);
      // Si ya es de noche cuando se abre, los faroles están puestos. Si está oscureciendo, sale él.
      if (prendidos) quien ??= osos.suma('farolero', { alto: 3.2 });
      if (m.ronda !== undefined && !va) { quien ??= osos.suma('farolero', { alto: 3.2 }); va = traza(); }
      if (m.ronda !== undefined) t = m.ronda;
      else if (va && (!puede || deUna)) { va = null; quien.obj.visible = false; hecha = true; avisa?.(false); }
      else if (!va && m.sale && puede && !deUna && !hecha && !aguarda) {
        if ((espera += dt) > (corte ? 6 : 3.5)) {
          quien ??= osos.suma('farolero', { alto: 3.2 });
          va = traza();
          t = 0; brio = 1; nace = true; avisa?.(true);
        }
      } else if (va) {
        // Cede el paso: mira por dónde irá en los próximos segundos y por dónde irán los que andan. Si se topan, espera, salvo que ahí parado estorbe más. (546)
        const [i, u] = lugar(t + 0.7), p = va[i].donde(u), mio = SEGUNDOS.map((k) => { const [j, w] = lugar(t + k); return [k, ...va[j].donde(w)]; });
        let sigue = 9, queda = 9;
        const topa = osos.todos.filter((s) => {
          if (!abajo(s)) return false;
          // De los que dan su paseo de siempre se sabe por dónde irán.
          const pasea = s.casa?.hace?.donde, hoy = pasea?.(reloj), aire = 0.31 * (s.alto + quien.alto);
          if (hoy && Math.hypot(hoy.x - s.obj.position.x, hoy.z - s.obj.position.z) < 0.2) {
            for (const [k, px, pz] of mio) { const q = pasea(reloj + k); sigue = Math.min(sigue, Math.hypot(q.x - px, q.z - pz) - aire); queda = Math.min(queda, Math.hypot(q.x - p[0], q.z - p[1]) - aire); }
            return false;
          }
          const { x, z } = s.obj.position, a = donde.get(s) ?? [x, z, 99], vx = (x - a[0]) / dt, vz = (z - a[1]) / dt, corre = Math.hypot(vx, vz), quieto = corre > 0.4 ? 0 : a[2] + dt;
          donde.set(s, [x, z, quieto]);
          if (quieto > 6) return false; // está en su sitio: el camino ya lo rodea
          const g = Math.atan2((z - FUENTE[1]) / FUENTE[3], (x - FUENTE[0]) / FUENTE[2]), da = enRonda(x, z) ? Math.sign((x - FUENTE[0]) * vz - (z - FUENTE[1]) * vx) * corre / 4.4 : 0;
          return mio.some(([k, px, pz]) => k < 3.2 && (da ? Math.hypot(FUENTE[0] + FUENTE[2] * Math.cos(g + da * k) - px, FUENTE[1] + FUENTE[3] * Math.sin(g + da * k) - pz) : Math.hypot(x + vx * k - px, z + vz * k - pz)) < 2.45);
        }).length > 0 || (sigue < 0 && queda > sigue) || animales.some((a) => a.anda > 0.2 && Math.hypot(a.x - p[0], a.z - p[1]) < 1.5);
        espera = topa ? espera + dt : 0;
        // Se para y arranca en medio segundo, y parado no se queda con un pie en el aire.
        brio += tope((!topa || espera > 14 ? 1 : 0) - brio, -dt / 0.45, dt / 0.45);
        t += dt * brio;
        if (t >= dura()) { va = null; quien.obj.visible = false; hecha = true; avisa?.(false); }
      }
      if (!m.sale && m.ronda === undefined && !va) { hecha = false; espera = 0; }
      if (va) {
        quien.obj.visible = true;
        // Quien pasa a su lado puede aparecer o irse de un cuadro al otro: el farolito se arrima poco a poco.
        const [pi, pu] = lugar(t), [px, pz] = va[pi].donde(pu), cerca = osos.todos.reduce((m, q) => (abajo(q) ? Math.min(m, Math.hypot(q.obj.position.x - px, q.obj.position.z - pz)) : m), 9), quiere = 1 - paso(2.7, 3.7, cerca);
        arrima = m.ronda !== undefined ? quiere : arrima + tope(quiere - arrima, -dt * 2.5, dt * 2.5);
        dtGiro = m.ronda !== undefined || nace ? 0 : dt;
        nace = false;
        quien.hace = () => hace(t);
        let s = 0;
        RONDA.forEach((_, k) => { s += va[k].dura; prende[k] = paso(s + SUBE - 0.1, s + SUBE + 0.7, t); s += PARA; });
      } else if (prendidos) { // (666) los prende alguien de la plaza, uno por uno
        RONDA.forEach((_, k) => { prende[k] = prendidos[k]; });
        hecha = true;
      } else RONDA.forEach((_, k) => { const v = corte && !hecha ? (deUna ? (m.apagon * 6.5 > k + 0.5 ? 1 : 0) : Math.min(prende[k], hay)) : m.faroles && (hecha || !m.sale || !puede || deUna) ? 1 : 0; prende[k] = deUna || (corte && !hecha) || !noche ? v : prende[k] + tope(v - prende[k], -dt / 2, dt / 2); });
      const conEllos = Boolean(prendidos && quien?.obj.visible);
      luz.visible = Boolean(va) || conEllos;
      if (va || conEllos) { quien.suelto.getWorldPosition(luz.position); luz.position.y -= quien.alto * 0.24; }
      RECIEN.t = 99;
      if (corte && va) { let s = 0; for (let k = 0; k < RONDA.length; k++) { s += va[k].dura; if (t > s + SUBE) RECIEN.t = t - s - SUBE; s += PARA; } }
      if (ajusta) {
        FIJAS.forEach((l, i) => { LAMPARAS[6 + i].copy(l).w = Math.max(0.01, l.w * hay); });
        if (corte && va) LAMPARAS[6].set(luz.position.x, luz.position.y, luz.position.z, 7.5);
      }
      humo.mueve(reloj, hoy.horno, m.humo ?? 0);
      pinta();
    },
    /** Cuánto dura una ronda, para el estudio. */
    get dura() { return va ? dura() : 0; },
  };
}

/** Las chimeneas: la primera es la de la panadera; las otras, las cocinas de atrás. [x, y, z, tamaño] */
const CHIMENEAS = [[-31.4, PISO + 6.25, 90.9, 1], [-51.2, altura(-52.6, 64.6) + 5.95, 63.9, 1.1], [-28.1, altura(-29.4, 66.2) + 5.95, 65.4, 1.1], [-72.7, altura(-74, 88) + 5.95, 87, 1.1]];
function chimeneas() {
  const N = 16, n = N * CHIMENEAS.length, M = new T.Matrix4(), m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), mate({ vertexColors: false, color: '#ffffff', transparent: true, opacity: 0.86 }, { brillo: 'vec3 hu = mix(vec3(.93,.93,.94), vec3(.34,.40,.60), smoothstep(.5, 1., uNoche))*mix(vec3(1.), vec3(1.,.82,.78), 4.*uNoche*(1. - uNoche)); outgoingLight = mix(outgoingLight, hu, .72);' }), n);
  m.frustumCulled = false;
  m.layers.set(1);
  return Object.assign(m, {
    mueve(t, horno, otras) {
      m.visible = horno > 0.02 || otras > 0.02;
      if (!m.visible) return;
      CHIMENEAS.forEach(([x, y, z, e], c) => {
        const cuanto = c ? otras : horno;
        for (let i = 0; i < N; i++) {
          // Cada copo sube despacio, se inclina con la brisa, crece y se deshace.
          const u = (((t / 9.5 + i / N + c * 0.137) % 1) + 1) % 1, r = cuanto * e * mezcla(0.17, 0.62, Math.sqrt(u)) * paso(0, 0.08, u) * (1 - paso(0.55, 1, u)), lado = Math.sin(i * 12.9 + c) * 0.5;
          if (r < 0.01) m.setMatrixAt(c * N + i, M.makeScale(0, 0, 0));
          else m.setMatrixAt(c * N + i, M.makeScale(r, r * 0.9, r).setPosition(x + u * u * 2.3 + (lado + Math.sin(u * 7 + i)) * 0.28 * u, y + u * 4.4, z + lado * 0.4 * u));
        }
      });
      m.instanceMatrix.needsUpdate = true;
    },
  });
}
