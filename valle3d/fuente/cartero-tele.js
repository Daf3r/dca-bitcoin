// (683) El cartero de la tele: una vez por hora trae la última compra. Sale de donde lo tenga su guion, cruza el prado, pasa la cinta de un sobre lacrado por el perno del
// letrero (letrero-tele.js), saluda y lee la tabla. Se va de tres cuartos por delante de la plaza hasta salir por la izquierda y vuelve a entrar por ese lado: así no da la espalda ni
// le tapa la cara a nadie. Cuándo toca lo dice la app (tv-letrero.js); aquí, si puede ir y cómo va.
import * as T from 'three';
import { conGente, entre, gira, mapa, paseo, ruta, suelo } from './camina.js';
import { PERNO } from './letrero-tele.js';
import { mate } from './materiales.js';
import { LACRE } from './piel-letrero.js';
import { Modelo, mezcla, paso } from './util.js';

const { exp, hypot, max, PI, sin } = Math;
/** Lo que mide el sobre, lo que sube la cinta de la que cuelga, y por dónde le cuelga la patita: al andar, delante del pecho; al colgarlo, a un lado. */
const SOBRE = [1.36, 0.94], CINTA = 0.36, LLEVA = { en: [18, 26, 37], dedos: [-0.15, 0.25, 0.95], palma: [0, 1, 0.1], polo: [36, 20, 6] }, CUELGA = { en: [45, 38, 23], dedos: [0.45, 0.2, 0.85], palma: [0, 1, 0.05], polo: [40, 24, 0] };
/** A cuánto anda; los segundos que tarda en colgarla, en irse y en voltearse antes del primer paso; los que piensa por dónde vuelve; y hacia dónde se queda, de cara a quien mira. */
const VEL = 2.1, COLGAR = 1.35, SE_QUEDA = 9, VUELVE = 1.05, PIENSA = 1, DE_CARA = 0.34;
/** Por dónde deja la plaza y por dónde pasa por delante de ella; fuera de la pantalla, a la izquierda, da la vuelta y se para un momento a ver a dónde vuelve. */
const PUERTA = [-16.3, 104.9], PRADO = [[-14.7, 106.5], [-14.2, 110], [-14.1, 114.5], [-13.9, 118.6]], ENTRA = [-64, 107], FRENTE = [[-17.5, 126.2], [-29, 123.4], [-46, 122.4], [-61, 120], [-68, 114], ENTRA];
/** En manos: los dos huesos de los que cuelga lo que lleve. */
const MANOS = [11, 12];

/** Un sobre de papel con sus dobleces, la solapa y el lacre. */
function sobre([w, h]) {
  const m = new Modelo(), pico = (a, y0, y1) => new T.Shape().moveTo(-a, y0).lineTo(a, y0).lineTo(0, y1);
  m.bloque(w, h, 0.1, LACRE.borde, { r: 0.05 }).bloque(w - 0.13, h - 0.13, 0.13, '#fff6e2', { r: 0.03 });
  for (const l of [-1, 1]) m.bloque(0.62, 0.035, 0.02, '#dcc6a0', { x: l * w * 0.27, y: -h * 0.2, z: 0.065, rz: l * -0.62, r: 0.01 });
  m.placa(pico(w / 2 - 0.06, h / 2 - 0.06, -h * 0.17), 0.03, '#a9835c', { z: 0.06 }).placa(pico(w / 2 - 0.16, h / 2 - 0.06, -h * 0.06), 0.04, '#ffedc8', { z: 0.065 });
  m.cil(0.17, 0.17, 0.06, LACRE.sello, { y: -h * 0.1, z: 0.12, rx: PI / 2, n: 16 }).cil(0.1, 0.1, 0.07, LACRE.sello2, { y: -h * 0.1, z: 0.125, rx: PI / 2, n: 14 });
  return m;
}
/** La cinta: sale de las dos esquinas del sobre y se junta arriba, en el perno. Aquí el cero es la orilla de arriba del sobre. */
function cinta(m, y = 0) {
  const a = SOBRE[0] * 0.33, l = hypot(a, CINTA + 0.06);
  for (const s of [-1, 1]) m.bloque(0.085, l + 0.04, 0.03, LACRE.cinta, { x: (s * a) / 2, y: y + (CINTA - 0.06) / 2, z: -0.02, rz: s * Math.atan2(a, CINTA + 0.06), r: 0.012 });
  return m;
}

/** @param {{ osos: any, letrero: any, estorbos: () => number[][], otros: (u: number) => { x: number, z: number, r: number }[], quietos: () => boolean }} valle `estorbos`: lo que la escena haya sacado a la
 * plaza; `otros`, dónde estarán en ese segundo los animales y los vecinos del barrio; `quietos`, si nadie va de una escena a otra */
export function carteroTele({ osos, letrero, estorbos, otros, quietos }) {
  const s = osos.todos.find((q) => q.quien === 'cartero'), ancla = new T.Object3D(), mano = new T.Vector3(), papel = mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*uFaroles*.35;' }), forma = sobre(SOBRE).geometria(), entera = cinta(sobre(SOBRE), SOBRE[1] / 2).geometria();
  // La que trae y la que ya estaba: cuelga la de hoy encima y se queda una sola.
  const [carta, colgada] = [forma, entera.translate(0, -CINTA - SOBRE[1] / 2, 0)].map((q) => { const c = new T.Mesh(q, papel); c.castShadow = true; c.visible = false; letrero.grupo.add(c); return c; });
  // En la mano, la cinta le cae por detrás; al llegar al perno se levanta y entra.
  const lazo = new T.Mesh(cinta(new Modelo()).geometria(), papel);
  lazo.position.set(0, SOBRE[1] / 2, 0);
  carta.add(lazo);
  s.da(1, ancla, LLEVA);
  /** @type {any} */
  let v = null, t = 0, colgo = -99;
  const G = [PERNO[0], PERNO[1] - CINTA - SOBRE[1] / 2, PERNO[2]], sitio = () => [s.obj.position.x, s.obj.position.z];
  /** Por donde pisa: al bajar de la plaza, el escalón se reparte en un par de pasos. */
  const piso = (x, z, ry) => { const a = 0.45 * sin(ry), b = 0.45 * Math.cos(ry); return (suelo(x - a, z - b) + suelo(x - a / 2, z - b / 2) + suelo(x, z) + suelo(x + a / 2, z + b / 2) + suelo(x + a, z + b)) / 5; };
  const pasoAPaso = ([x, z, ry, d, k]) => { s.obj.position.set(x, piso(x, z, ry), z); s.obj.rotation.set(0, ry, 0); return { anda: k, zanco: d / 2 }; };
  /** Pregunta por un segundo que aún no llega: los mueve su guion, se apunta dónde quedan y se dejan como estaban. */
  function asoma(quienes, pregunta) {
    const antes = quienes.map((q) => [q, q.obj.position.clone(), q.obj.rotation.clone()]), r = pregunta();
    for (const [q, p, o] of antes) { q.hace(t, q); q.obj.position.copy(p); q.obj.rotation.copy(o); }
    return r;
  }
  /** ¿Está comprando? Entonces termina primero. */
  const trata = () => asoma([s], () => s.hace(t, s)?.trata);
  const loSuyo = (u) => asoma([s], () => { s.hace(u, s); return sitio(); });
  /** Los que están en la plaza, menos él; y dónde estará cada uno en ese segundo, con lo que hay que dejarle. */
  const ellos = () => osos.todos.filter((q) => q !== s && q.obj.visible && q.obj.position.y < 3 && q.obj.position.x < -8);
  const estaran = (u) => { const l = ellos(); return asoma(l, () => l.map((q) => { q.hace(u, q); return [q.obj.position.x, q.obj.position.z, 2.3]; })); };
  /** ¿Llega por ese camino, saliendo en el segundo `u0`, sin toparse con nadie? Mira dónde estará cada quien cuando él pase. A quien ya tiene al lado al salir, o al llegar, no lo cuenta por eso. */
  const libre = (camino, u0) => {
    const l = ellos();
    return asoma(l, () => {
      const hay = l.map((q) => Math.min(2.15, ...[0, camino.dura].map((w) => { q.hace(u0 + w, q); const [x, z] = camino.donde(w); return hypot(q.obj.position.x - x, q.obj.position.z - z) - 0.12; })));
      for (let w = 0.8; w < camino.dura - 0.8; w += 0.35) {
        const [x, z] = camino.donde(w);
        if (x > -8 || z > 119) continue;
        if (l.some((q, i) => { q.hace(u0 + w, q); return hypot(q.obj.position.x - x, q.obj.position.z - z) < hay[i]; })) return false;
        if (otros(u0 + w).some((o) => hypot(o.x - x, o.z - z) < o.r)) return false;
      }
      return true;
    });
  };
  const guarda = (k) => { s.trae = k; s.suelta(v.suyo * k); for (const i of MANOS) for (const o of s.huesos[i].children) if (o.isGroup && o !== ancla.parent && o !== s.suelto) o.scale.setScalar(max(1e-4, k)); };

  function sale(alColgar) {
    const q = letrero.en;
    if (v || !q || q.claro === 'b' || !s.obj.visible || s.suple || !quietos() || s.obj.position.x > -14 || s.obj.position.y > 2.5 || trata()) return false;
    const S = [q.x + PERNO[0] - 1.86, q.z + 0.05], ida = paseo([...ruta(conGente(mapa(estorbos()), estaran(t + 4)), sitio(), PUERTA), ...PRADO, S], VEL), llega = t + 0.7 + ida.dura, cuelga = llega + COLGAR, va = cuelga + SE_QUEDA;
    if (!libre(ida, t + 0.7)) return false; // en un momento se quitan
    v = { T0: t, S, ida, llega, cuelga, va, alColgar, frente: paseo([S, ...FRENTE], VEL), vuelta: null, suyo: s.suelto.scale.x, lleva: 0 };
    v.fuera = v.piensa = va + VUELVE + v.frente.dura;
    v.fin = Infinity;
    // El globero le dice adiós al pasar, si está en la plaza y tiene la patita libre: es algo que ya hace en su guion.
    const g = osos.todos.find((o) => o.quien === 'globero');
    if (g?.obj.visible && !g.suple && g.obj.position.z > 94 && g.obj.position.x < -14 && g.hace(t, g)?.brazo) {
      const A = va + VUELVE + 3, B = A + 3.4;
      v.adios = [A, B];
      g.suple = (u, o) => {
        const h = o.hace(u, o), k = paso(A - 0.6, A, u) * (1 - paso(B, B + 0.8, u));
        if (u > B + 0.9) g.suple = null;
        return { ...h, saluda: max(h.saluda ?? 0, k), gira: mezcla(h.gira ?? 0, 0.38, k), mece: (h.mece ?? 0) * (1 - k) + 0.6 * k * sin(u * 2.4) };
      };
    }
    s.suple = visita;
    return true;
  }
  /** Ya no se ve: mira si puede volver ya, a donde lo tenga su guion cuando llegue, sin toparse con nadie. Si no, lo piensa otro poco: fuera de la pantalla no hay prisa. */
  function regresa(u) {
    if (u < v.piensa) return;
    v.piensa = u + 0.4;
    const yaEsMucho = u > v.fuera + 45;
    if (!quietos() && !yaEsMucho) return;
    let dura = 14, camino;
    for (let k = 0; k < 2; k++) {
      camino = paseo(ruta(conGente(mapa(estorbos()), estaran(u + PIENSA + dura * 0.6)), ENTRA, loSuyo(u + PIENSA + dura + 2)), VEL);
      if (!k) dura = camino.dura;
    }
    const fin = u + PIENSA + dura + 2, entra = fin - 0.9 - camino.dura; // llega, y ahí se acomoda
    if (yaEsMucho || (entra >= u + PIENSA && libre(camino, entra))) Object.assign(v, { vuelta: camino, entra: max(entra, u + 0.1), fin: max(entra, u + 0.1) + camino.dura + 0.9 });
  }
  function visita(u) {
    const h0 = s.hace(u, s), p0 = s.obj.position.clone(), r0 = s.obj.rotation.y, saca = paso(v.T0 + 0.1, v.T0 + 0.9, u), k1 = paso(v.llega + 0.15, v.cuelga - 0.15, u), k2 = paso(v.cuelga + 0.1, v.cuelga + 0.9, u), suyo = 1 - saca + (v.vuelta ? paso(v.fin - 0.8, v.fin, u) : 0); // mientras no sepa cuándo vuelve, `fin` no tiene fin
    v.lleva = u < v.cuelga ? saca : 0;
    guarda(suyo);
    if (u >= v.fin) { guarda(1); s.suple = null; v = null; return h0; }
    let h, va = 1;
    const carga = { capas: [[LLEVA, saca * (1 - k2)], [CUELGA, k1 * (1 - k2)]] };
    if (u < v.llega) {
      h = { ...pasoAPaso(v.ida.en(u - v.T0 - 0.7)), manos: [null, carga] };
      va = paso(v.T0, v.T0 + 1.15, u); // se voltea sin prisa mientras da los primeros pasos
    } else if (u < v.va) {
      // La cuelga, la suelta, voltea a quien mira y saluda; y se queda leyendo la tabla.
      const w = u - v.cuelga, mira = paso(v.llega - 0.1, v.llega + 0.6, u) * (1 - paso(0.7, 1.5, w)), hola = paso(1.5, 2, w) * (1 - paso(4.6, 5.2, w)), lee = paso(5.3, 6.1, w) * (1 - paso(7.6, 8.4, w)), cara = paso(v.llega - 0.1, v.llega + 0.6, u);
      s.obj.position.set(v.S[0], piso(...v.S, v.ida.en(v.ida.dura)[2]), v.S[1]);
      s.obj.rotation.set(0, mezcla(v.ida.en(v.ida.dura)[2], DE_CARA, cara) * (1 - 0.6 * hola) + 0.3 * lee, 0);
      h = { manos: [null, k2 < 1 ? carga : null], gira: 0.42 * mira + 0.5 * lee, baja: 0.12 * mira, cielo: 0.12 * hola, saluda: hola, brazo: -1, mece: 0.35 * sin(u * 1.7) * (1 - mira) };
    } else {
      if (u >= v.fuera && !v.vuelta) regresa(u);
      const w = u - v.va, k = paso(0, 1.25, w), hola = v.adios ? paso(v.adios[0] + 0.5, v.adios[0] + 1, u) * (1 - paso(v.adios[1] - 0.6, v.adios[1], u)) : 0;
      h = { ...pasoAPaso(v.vuelta ? v.vuelta.en(u - v.entra) : v.frente.en(w - VUELVE)), manos: [null, null] };
      // Mientras pasa por delante va de tres cuartos: el cuerpo un poco y la cara más, hacia quien mira.
      const p = s.obj.position, deLado = p.z > 116 ? paso(-62, -50, p.x) : 0;
      s.obj.rotation.y += 0.42 * deLado;
      if (k < 1) s.obj.rotation.y = gira(DE_CARA, s.obj.rotation.y, k);
      if (v.vuelta && u < v.entra) { const g = paso(v.entra - PIENSA, v.entra - 0.05, u); s.obj.rotation.y = gira(v.frente.en(v.frente.dura)[2], s.obj.rotation.y, g); h.anda = 1.4 * g * (1 - g); h.zanco += 0.5 * g; }
      h.gira = 0.6 * paso(0.2, 1.2, w) * deLado;
      if (hola) h.baja = 0.85 * hola * sin((u - v.adios[0]) * 3.4) ** 2; // contesta con la cabeza: de lado, la patita en alto le quedaría delante de la nariz
    }
    if (u > v.fin - 1.3) va = 1 - paso(v.fin - 1.3, v.fin, u);
    if (va < 1) { const p = s.obj.position, r = s.obj.rotation.y; p.lerpVectors(p0, p.clone(), va); const sale = u < v.llega, l = sale ? 'ladoA' : 'ladoB'; v[l] ??= Math.sign(sale ? gira(0, r - r0, 1) : gira(0, r0 - r, 1)) || 1; s.obj.rotation.y = sale ? gira(r0, r, va, v[l]) : gira(r, r0, 1 - va, v[l]); h = entre(h0, h, va); } // siempre por el mismo lado
    if (u >= v.cuelga && !v.colgo) { v.colgo = true; colgo = v.cuelga; v.alColgar?.(); }
    return h;
  }
  return {
    sale,
    /** ¿Anda por delante de la plaza? Hasta que se pierde de vista, la cámara no se va a otro lado. */
    get aLaVista() { return Boolean(v && !v.vuelta); },
    /** Los segundos de esta visita: cuándo sale, llega, cuelga, se va y acaba. Lo usan las pruebas. */
    get horas() { return v && { sale: v.T0, llega: v.llega, cuelga: v.cuelga, va: v.va, fuera: v.fuera, fin: v.fin, vuelve: Boolean(v.vuelta) }; },
    /** Dónde está el sobre, y dónde la patita que lo sostiene. Lo usan las pruebas. */
    sobre: () => carta.position.clone().add(letrero.grupo.position),
    patita: (p) => ancla.getWorldPosition(p),
    /** Después de mover a los osos: el sobre va con la patita, o se queda en su perno. */
    mueve(ahora) {
      t = ahora;
      const viene = v && !v.colgo, g = letrero.grupo.position;
      if (v && !s.obj.visible) { s.suple = null; guarda(1); v = null; } // su guion se lo llevó
      carta.visible = Boolean(viene && v?.lleva > 0.01);
      if (carta.visible) {
        ancla.getWorldPosition(mano).sub(g);
        const k = paso(v.cuelga - 0.6, v.cuelga, t), ry = s.obj.rotation.y;
        carta.position.set(mezcla(mano.x, G[0], k), mezcla(mano.y + SOBRE[1] / 2 - 0.06, G[1], k), mezcla(mano.z, G[2], k) + 0.07 * sin(PI * k));
        carta.rotation.set(0, 0.3 * sin(ry) * (1 - k), 0.05 * sin(t * 6) * (t < v.llega ? 1 : 0) * (1 - k));
        carta.scale.setScalar(max(1e-4, v.lleva));
        lazo.rotation.x = -2.75 * (1 - paso(v.cuelga - 1.15, v.cuelga - 0.35, t));
      }
      if (colgo > 0) {
        const w = t - colgo;
        colgada.visible = true;
        colgada.position.set(...PERNO);
        colgada.rotation.z = w < 6 && w > 0 ? 0.1 * exp(-w * 1.5) * sin(w * 7) : 0;
      }
    },
    /** Se sale de la tele: lo deja en lo suyo y descuelga la carta. */
    quita() {
      if (v) { guarda(1); s.suple = null; v = null; }
      carta.visible = colgada.visible = false;
      colgo = -99;
    },
  };
}
