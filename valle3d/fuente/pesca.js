// (606) Un minuto de pesca con el pescador, desde su muelle. Las reglas están en la app (app/static/pesca.js: `partida`): aquí corre con el reloj del
// valle y se ve lo que dice. Todo lo que se mueve sale de la fase en que va y de los segundos que lleva; lo que cambia de una fase a otra se
// acerca poco a poco, para que ni las manos ni la boya den saltos.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { AGARRE, TOMA as V } from './gestos.js';
import { CUBETA, MUELLE } from './laguna.js';
import { escala, LARGO, NADA, PECES } from './peces.js';
import { AGUA } from './terreno.js';
import { mezcla, Modelo, paso, tope } from './util.js';
import { chapuzon, ondas } from './verano.js';

const { sin, cos, PI, max, min, atan2, abs } = Math, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** Desde dónde se mira: de medio lado, con la caña de perfil y nada delante de su cara. */
export const MIRA_PESCA = { p: [31.4, 4.9, 106.2], o: [38.55, 2.0, 97.2], fov: 32 };
/** Dónde está la boya cuando cae: `lado`, de 0 a 1. */
const CAE = (lado) => [37.5 + 1.5 * lado, 99.05 + 0.25 * sin(PI * lado)];
/** Lo que mide la caña desde la mano, en medidas de oso, y el hilo que cuelga cuando no está en el agua, en metros. La bota se enseña con menos: más abajo le quedaba delante de la cara al gato. (819) */
const LARGA = 84, CUELGA = 1.15, ENSENA = 1.5, ALZA = 0.55;

/** La mano derecha en la caña, con la caña apuntando a `s`: los dedos la rodean y la palma mira hacia adentro. */
function empuna(en, s, polo) {
  const S = new T.Vector3(...s).normalize(), P = new T.Vector3(-1, 0, 0).addScaledVector(S, S.x).normalize(), D = new T.Vector3().crossVectors(S, P);
  return { en, dedos: D.toArray(), palma: P.toArray(), polo, s: S, g: new T.Vector3(...en).addScaledVector(D, AGARRE[1]).addScaledVector(P, AGARRE[2]) };
}
/** La izquierda en el mismo palo, `q` más abajo. Las posturas se escriben con x hacia fuera: en la izquierda va cambiada de signo. */
function acompana({ s, g }, q, polo) {
  const P = new T.Vector3(1, 0, 0).addScaledVector(s, -s.x).normalize(), D = new T.Vector3().crossVectors(P, s), W = g.clone().addScaledVector(s, -q).addScaledVector(D, -AGARRE[1]).addScaledVector(P, -AGARRE[2]);
  return { en: [-W.x, W.y, W.z], dedos: [-D.x, D.y, D.z], palma: [-P.x, P.y, P.z], polo };
}
/** Cuánto se voltea para dejar lo pescado: no del todo, y la caña hace el resto. */
const VOLTEA = 0.75, ALTO = 3.55 / 100;
/** La postura con que la punta de la caña queda encima de [x, z] cuando ya se volteó. */
function sobre([x, z]) {
  const en = [32, 24, 30], dx = (x - MUELLE.x) / ALTO, dz = (z - (MUELLE.z - 0.1)) / ALTO, a = dx * cos(VOLTEA) - dz * sin(VOLTEA) - en[0], b = dx * sin(VOLTEA) + dz * cos(VOLTEA) - en[2] - 5, l = LARGA * 0.98;
  return empuna(en, [a / l, Math.sqrt(max(0.05, 1 - (a * a + b * b) / (l * l))), b / l], [44, 26, 0]);
}
const REPOSO = empuna([21, 37, 29], [0.14, 0.6, 0.79], [40, 24, 0]);
const DERECHA = {
  atras: empuna([37, 64, 8], [0.5, 0.82, -0.28], [48, 40, -8]),
  lanza: empuna([22, 49, 35], [0.02, 0.24, 0.97], [42, 34, 4]),
  jala: empuna([19, 47, 29], [0.2, 0.94, 0.3], [42, 28, 0]),
  baja: sobre(CUBETA),
  lejos: sobre([CUBETA[0] + 1.2, CUBETA[1] - 0.1]),
};
/** La izquierda en el mango, en cada postura de la derecha. */
const JUNTO = Object.fromEntries(['jala', 'baja', 'lejos'].map((k) => [k, acompana(DERECHA[k], 10, [34, 22, 4])])), JUNTO_REPOSO = acompana(REPOSO, 10, [34, 20, 4]);
/** Un brazo en alto, separado de la cara y del ala del sombrero. */
const VIVA = { en: [47, 59, 12], dedos: [0.45, 0.88, 0.12], palma: [-0.3, 0, 0.95], polo: [46, 32, -2] };

/** La caña: el mango de corcho en la mano, el carrete y los aros por donde pasa el hilo. Se dobla vértice a vértice. */
function cana() {
  const m = new Modelo();
  m.cil(2.1, 2.3, 17, '#d9a86a', { y: -2.5, n: 14 }).cil(2.5, 2.5, 1.6, '#4a5560', { y: 6.6, n: 14 }).cil(2.6, 2.4, 1.8, '#4a5560', { y: -11.6, n: 14 });
  m.tubo([[0, 6, 0], [0, 28, 0], [0, 56, 0], [0, LARGA, 0]], (t) => 1.5 - 1.02 * t, '#8a5230', { n: 9, tramos: 34 });
  m.cil(3.3, 3.3, 3, '#4a5560', { x: 0, y: 11.5, z: 4.6, rz: PI / 2, n: 18 }).cil(1.1, 1.1, 4.4, '#e8eef2', { y: 11.5, z: 4.6, rz: PI / 2, n: 12 }).cil(0.8, 0.8, 4, '#4a5560', { y: 11.5, z: 2.4, rx: PI / 2, n: 8 });
  for (const y of [26, 44, 60, 73, LARGA]) m.pon(new T.TorusGeometry(1.35 - y * 0.006, 0.3, 6, 14).rotateX(PI / 2), '#c9ced2', { y, z: 1.6 });
  const G = arma(m), g = G.children[0].geometry, p = g.attributes.position, base = p.array.slice();
  p.setUsage(T.DynamicDrawUsage);
  /** Cuánto se dobla en la punta y hacia dónde (x, z), en medidas de oso. */
  G.userData.dobla = (bx, bz) => {
    const b2 = (bx * bx + bz * bz) / LARGA;
    for (let i = 0; i < base.length; i += 3) { const t = tope(base[i + 1] / LARGA), k = t ** 2.1; p.array[i] = base[i] + bx * k; p.array[i + 1] = base[i + 1] - b2 * 0.62 * t ** 3; p.array[i + 2] = base[i + 2] + bz * k; }
    p.needsUpdate = true;
  };
  G.userData.punta = (bx, bz, a) => a.set(bx, LARGA - ((bx * bx + bz * bz) / LARGA) * 0.62, bz + 1.6);
  G.traverse((h) => { h.frustumCulled = false; });
  return G;
}
/** La boya, roja y blanca, con su palito: el origen, en la línea del agua. */
const boya = () => {
  const m = new Modelo();
  m.pon(new T.SphereGeometry(0.125, 22, 16), (_x, y) => (y > 0 ? '#e23b2e' : '#fff8ea'), {}).cil(0.018, 0.018, 0.2, '#fff8ea', { y: 0.2, n: 8 }).esfera(0.032, '#e23b2e', { y: 0.31, n: 10 }).cil(0.127, 0.127, 0.018, '#22323f', { y: 0, n: 22 });
  return arma(m);
};
/** El hilo: un cordón fino que se vuelve a tender en cada cuadro entre la punta de la caña, la boya y lo que cuelgue. */
function hilo(n = 18) {
  const K = 5, p = new Float32Array((n + 1) * K * 3), ix = [], g = new T.BufferGeometry(), A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), X = new T.Vector3(), Z = new T.Vector3();
  for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + ((j + 1) % K); ix.push(a, b, a + K, b, b + K, a + K); }
  g.setAttribute('position', new T.BufferAttribute(p, 3).setUsage(T.DynamicDrawUsage));
  g.setIndex(ix);
  const o = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: 0.85, side: T.DoubleSide }));
  o.frustumCulled = false;
  /** De `a` a `b`, y colgando `cae` metros a la mitad. */
  o.userData.tiende = (a, b, cae, grueso = 0.012) => {
    D.copy(b).sub(a).normalize();
    X.set(D.z, 0, -D.x);
    if (X.lengthSq() < 1e-4) X.set(1, 0, 0);
    X.normalize();
    Z.crossVectors(D, X);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      A.copy(a).lerp(b, u);
      A.y -= cae * 4 * u * (1 - u);
      for (let j = 0; j < K; j++) { const w = (j / K) * 2 * PI; B.copy(A).addScaledVector(X, cos(w) * grueso).addScaledVector(Z, sin(w) * grueso); B.toArray(p, (i * K + j) * 3); }
    }
    g.attributes.position.needsUpdate = true;
  };
  return o;
}
/** La sombra del pez bajo el agua: se acerca, tantea y se va. */
function sombraDePez() {
  const f = new T.Shape();
  f.moveTo(0, 0.5);
  f.bezierCurveTo(0.2, 0.36, 0.22, 0.02, 0.05, -0.3);
  f.lineTo(0.2, -0.52); f.quadraticCurveTo(0, -0.42, -0.2, -0.52); f.lineTo(-0.05, -0.3);
  f.bezierCurveTo(-0.22, 0.02, -0.2, 0.36, 0, 0.5);
  const o = new T.Mesh(new T.ShapeGeometry(f, 14).rotateX(-PI / 2).rotateY(PI), new T.MeshBasicMaterial({ color: '#0b3c50', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
  o.renderOrder = 7;
  return o;
}

/** Cuándo brinca cada uno de vuelta al agua: uno tras otro, y dos iguales, nunca a la vez (es el mismo modelo). */
function enFila(ids) {
  const libre = {};
  let t0 = 0.28;
  return ids.map((id, i) => { t0 = max(t0 + 0.42, libre[id] ?? 0); libre[id] = t0 + 0.75; return { id, t0, x: 40.2 + ((i * 0.37) % 1) * 2.1 }; });
}

/** @param {{ osos: { todos: any[] } }} de */
export function pesca({ osos }) {
  const G = new T.Group(), P = new T.Vector3(), B = new T.Vector3(), H = new T.Vector3(), Q = new T.Vector3(), tip = new T.Vector3(), ancla = new T.Vector3(), inv = new T.Matrix4();
  let s = null, vara, boy, linea, bajo, sombra, chof, agua, chap, cubo, juego = null, sale = 0, ry0 = 0, doblo = [0, 0], antes = '', carga = 0, desde = new T.Vector3(), piso = [], salto = [], lado = 0.5, recien = false;
  /** Cuánto pesa cada postura ahora mismo; se acerca a lo que pide la fase. */
  const w = { mano: 0, atras: 0, lanza: 0, jala: 0, baja: 0, lejos: 0, dos: 0, otra: 0 }, rapidez = {}, hechas = new Map(), cuerpo = { gira: 0, baja: 0, cielo: 0, mece: 0, vuelve: 0 };
  /** Se acerca a `meta` arrancando y frenando suave; `o` es la velocidad con que lo hace. */
  const sigue = (de, k, meta, o, dt) => { const e = Math.exp(-o * dt), y = de[k] - meta, v = rapidez[k] ?? 0, q = (v + o * y) * dt; rapidez[k] = (v - o * q) * e; de[k] = meta + (y + q) * e; };
  const giro = { y: 0 };
  let otra = VIVA;
  G.visible = false;
  const pez = (id) => { if (!hechas.has(id)) { const o = arma(PECES[id]()); o.traverse((h) => { h.frustumCulled = false; }); enCapa(o); o.visible = false; G.add(o); hechas.set(id, o); } return hechas.get(id); };
  function prepara() {
    s = osos.todos.find((x) => x.quien === 'pescador');
    vara = cana();
    vara.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), REPOSO.s);
    s.da(1, vara, REPOSO);
    [boy, linea, bajo, sombra, chof, agua, chap, cubo] = [boya(), hilo(), hilo(4), sombraDePez(), chapuzon(), ondas(2), chapuzon(), chapuzon()];
    for (const o of [boy, linea, bajo, sombra, chof, agua, chap, cubo]) { enCapa(o); G.add(o); }
    chap.scale.setScalar(0.5);
    cubo.scale.setScalar(0.24);
    cubo.position.set(CUBETA[0], MUELLE.y + 0.5, CUBETA[1]);
  }
  /** Lo que pide cada fase, de 0 a 1: la postura de las manos, el giro del cuerpo y la cabeza. */
  function pide(f, u, t) {
    const o = { atras: 0, lanza: 0, jala: 0, baja: 0, lejos: 0, dos: 1, otra: 0, gira: 0, bajaC: 0.18, cielo: 0, mece: 0.2 * sin(t * 0.9), vuelta: 0 }, bota = !NADA(juego?.pieza ?? '');
    if (f === 'lista') return { ...o, bajaC: 0.05, dos: 0.85 };
    if (f === 'lanza') return { ...o, dos: 0, atras: entre(u, 0, 0.36, 0.42, 0.56), lanza: entre(u, 0.42, 0.56, 0.85, 1.2), cielo: 0.25 * entre(u, 0, 0.3, 0.5, 0.7) };
    if (f === 'espera') return { ...o, bajaC: 0.2 + 0.06 * sin(t * 0.7) };
    if (f === 'tantea') return { ...o, bajaC: 0.38, mece: 0, jala: 0.12 };
    if (f === 'muerde') return { ...o, bajaC: 0.3, jala: 0.3 + 0.1 * sin(t * 17), mece: 0.5 * sin(t * 15) };
    if (f === 'escapa') return { ...o, bajaC: 0.5, dos: 0.4 };
    if (f === 'vacio') return { ...o, jala: entre(u, 0, 0.22, 0.7, 1.2), dos: 0, otra: entre(u, 0.25, 0.5, 0.85, 1.2), bajaC: 0.15, gira: 0.28 * sin(u * 9) * entre(u, 0.3, 0.45, 0.8, 1.1) };
    if (f === 'sale') {
      const da = entre(u, 2.35, 2.9, 3.62, 4.2), luce = entre(u, 0.95, 1.25, 2.1, 2.4);
      return { ...o, jala: 1, otra: luce, vuelta: da, baja: (bota ? 0 : 1) * entre(u, 2.4, 2.95, 3.7, 4.3), lejos: (bota ? 1 : 0) * entre(u, 2.4, 2.95, 3.7, 4.3), gira: (bota ? 0.2 + 0.2 * sin(u * 8) : 0.16) * luce, bajaC: bota ? 0.32 * luce : 0.3 * da, cielo: bota ? 0 : 0.3 * luce, mece: (bota ? 0 : 0.9 * sin(u * 8)) * luce };
    }
    return { ...o, dos: 0, otra: juego?.saco.some(NADA) ? entre(u, 0.2, 0.6, 5.2, 5.8) * (0.86 + 0.14 * sin(t * 9)) : entre(u, 0.2, 0.6, 1.8, 2.4), gira: -0.35 * entre(u, 0.4, 1, 5, 5.6), mece: 0.6 * sin(t * 4) * entre(u, 0.4, 0.8, 5, 5.6) };
  }
  /** Lo que hace el pescador mientras se juega. */
  function hace(t) {
    const pasitos = abs(cuerpo.vuelve ?? 0);
    return {
      propio: true, anda: 0.55 * pasitos, zanco: t * 1.3, gira: cuerpo.gira, baja: cuerpo.baja, cielo: cuerpo.cielo, mece: cuerpo.mece,
      manos: [
        { capas: [[JUNTO_REPOSO, w.mano * w.dos], [JUNTO.jala, w.jala * w.dos], [JUNTO.baja, w.baja * w.dos], [JUNTO.lejos, w.lejos * w.dos], [otra, w.otra]] },
        { capas: [[REPOSO, w.mano], [DERECHA.atras, w.atras], [DERECHA.lanza, w.lanza], [DERECHA.jala, w.jala], [DERECHA.baja, w.baja], [DERECHA.lejos, w.lejos]] },
      ],
    };
  }
  /** Dónde se quedan las botas en el muelle: junto a la cubeta, en pareja. */
  const alMuelle = (id) => [CUBETA[0] + (id === 'bota' ? 1.02 : 1.4), CUBETA[1] - (id === 'bota' ? 0.02 : 0.2)];
  return {
    grupo: G,
    get activa() { return Boolean(juego); },
    get libre() { const q = s ?? osos.todos.find((x) => x.quien === 'pescador'); return Boolean(q.obj.visible && !q.fiesta); },
    get juego() { return juego; },
    /** Empieza la partida `j` (app/static/pesca.js) o, sin nada, la deja. */
    pon(j) {
      if (!s && j) prepara();
      if (!s) return;
      if (j && !juego && !sale) { ry0 = giro.y = s.obj.rotation.y; s.guarda(true); s.suple = hace; }
      if (!j && juego) sale = 0.6;
      if (j) { sale = 0; for (const o of hechas.values()) { o.visible = false; o.userData.va = null; } piso = []; salto = []; antes = ''; }
      juego = j;
      G.visible = vara.visible = Boolean(j || sale);
    },
    toca: () => Boolean(juego?.toca()),
    /** Antes de mover a los osos: corre la partida y se acerca la postura. */
    mueve(t, dt) {
      if (!juego && !sale) return;
      if (!this.libre) { juego = null; sale = 1e-6; } // lo llamaron a otra cosa: suelta la caña y va
      if (!juego) {
        sale = max(0, sale - dt);
        if (!sale) { G.visible = vara.visible = false; s.suple = null; s.guarda(false); s.obj.rotation.y = ry0; for (const o of [w, cuerpo, rapidez]) for (const k in o) o[k] = 0; return; }
      } else juego.pasa(dt);
      const f = juego?.fase ?? 'lista', u = juego?.u ?? 0, q = pide(f, u, t), va = f === 'lanza' && u > 0.36 ? 30 : 15;
      sigue(w, 'mano', juego ? 1 : 0, 12, dt);
      for (const k of ['atras', 'lanza', 'jala', 'baja', 'lejos', 'dos', 'otra']) sigue(w, k, juego ? q[k] : 0, va, dt);
      if (q.otra > 0.01) otra = (f === 'sale' && !NADA(juego.pieza)) || f === 'vacio' || (f === 'fin' && !juego.saco.some(NADA)) ? V.abre : VIVA;
      for (const [k, v] of [['gira', q.gira], ['baja', q.bajaC], ['cielo', q.cielo], ['mece', q.mece]]) sigue(cuerpo, k, juego ? v : 0, 12, dt);
      // El cuerpo mira a donde tira y, con lo pescado, a la cubeta: se voltea dando pasitos.
      if (juego && f === 'lanza') lado = juego.lado;
      const [cx, cz] = CAE(lado), al = juego ? mezcla(atan2(cx - s.obj.position.x, cz - s.obj.position.z), VOLTEA, q.vuelta) : ry0, era = giro.y;
      sigue(giro, 'y', al, q.vuelta || !juego ? 13 : 8, dt);
      sigue(cuerpo, 'vuelve', tope(abs(giro.y - era) / max(dt, 1e-3) / 1.6), 14, dt);
      s.obj.rotation.y = giro.y;
    },
    /** Después de moverlos: la punta de la caña dice por dónde va el hilo. */
    remata(t, dt) {
      if (!G.visible) return;
      const f = juego?.fase ?? 'lista', u = juego?.u ?? 0;
      vara.updateWorldMatrix(true, false);
      // Al empezar, la boya ya cuelga de la punta, y la sigue mientras él levanta la caña.
      if (!antes) { vara.userData.punta(doblo[0], doblo[1], tip).applyMatrix4(vara.matrixWorld); B.copy(tip).setY(tip.y - CUELGA); }
      if (f !== antes) { desde.copy(B); recien = !antes; antes = f; if (f === 'fin') salto = enFila(juego.saco.filter(NADA).slice(-9)); }
      const peso = f === 'muerde' ? 13 + 3 * sin(t * 21) : f === 'sale' ? (u < 3.5 ? mezcla(juego.pieza === 'guapote' ? 34 : 25, juego.pieza === 'guapote' ? 15 : 7, paso(0.25, 1.1, u)) : 0) : f === 'lanza' ? -15 * entre(u, 0.42, 0.5, 0.54, 0.7) + 5 * entre(u, 0.1, 0.3, 0.38, 0.44) : f === 'tantea' ? 2 + 2.5 * this.pica : 1.2;
      // Hacia dónde tira el hilo, visto desde la caña.
      vara.userData.punta(doblo[0], doblo[1], tip).applyMatrix4(vara.matrixWorld);
      inv.copy(vara.matrixWorld).invert();
      Q.copy(B).setY(B.y - 0.6).applyMatrix4(inv).sub(P.copy(tip).applyMatrix4(inv));
      const d = Math.hypot(Q.x, Q.z) || 1, k = min(1, dt * 16);
      carga += (peso - carga) * k;
      doblo = [doblo[0] + ((Q.x / d) * carga - doblo[0]) * k, doblo[1] + ((Q.z / d) * carga - doblo[1]) * k];
      vara.userData.dobla(...doblo);
      vara.userData.punta(doblo[0], doblo[1], tip).applyMatrix4(vara.matrixWorld);

      const [cx, cz] = CAE(juego?.lado ?? lado), ola = 0.03 * sin(t * 2.1), enAgua = ['espera', 'tantea', 'muerde', 'escapa'].includes(f);
      /** Colgada de la punta, meciéndose. */
      const cuelga = (l, v = 1) => H.set(tip.x + 0.1 * v * sin(t * 2.3) * l, tip.y - l, tip.z + 0.07 * v * sin(t * 1.9 + 1) * l);
      let cae = 0, toca = 0;
      if (f === 'lista') B.copy(desde).lerp(cuelga(CUELGA), recien ? 1 : paso(0, 0.5, u));
      else if (f === 'lanza') {
        if (u < 0.54) { B.lerp(cuelga(CUELGA * (1 - 0.35 * paso(0, 0.4, u)), 0), min(1, dt * 14)); desde.copy(B); } else {
          const v = tope((u - 0.54) / 0.4);
          B.set(mezcla(desde.x, cx, v), mezcla(desde.y, AGUA, v ** 1.6) + 1.5 * sin(PI * v) * (1 - v * 0.4), mezcla(desde.z, cz, v));
          if (v === 1) B.y = AGUA - 0.12 * sin(PI * tope((u - 0.94) / 0.3));
          cae = 0.5 * v;
        }
        toca = u - 0.92;
      } else if (enAgua) {
        const tras = f === 'espera' ? 0 : f === 'tantea' ? -0.085 * this.pica : f === 'muerde' ? -0.62 * paso(0, 0.16, u) - 0.05 * sin(t * 19) : -0.62 * (1 - paso(0, 0.18, u)) + 0.16 * sin(PI * tope(u / 0.5));
        B.set(cx + (f === 'muerde' ? 0.3 * sin(t * 6) * paso(0.1, 0.4, u) : 0), AGUA + tras + (f === 'muerde' ? 0 : ola), cz + (f === 'muerde' ? 0.12 * sin(t * 4.3) * paso(0.1, 0.4, u) : 0));
        cae = f === 'muerde' ? 0.03 : 0.5 - 0.25 * this.pica * Number(f === 'tantea');
        if (f === 'espera') toca = u + 0.08;
      } else if (f === 'sale') {
        const vuelve = paso(3.6, 4.1, u), va = paso(2.95, 3.5, u), l = mezcla(mezcla(NADA(juego.pieza) ? ENSENA : ALZA, NADA(juego.pieza) ? 3.05 : 2.75, va), CUELGA, vuelve), v = paso(0.12, 0.95, u);
        cuelga(l, 0.4 + 2.2 * (1 - paso(0.9, 2, u)));
        // Lo último lo hace el tino: primero queda encima y luego baja, justo encima de la cubeta o de su sitio en las tablas.
        const [bx, bz] = NADA(juego.pieza) ? CUBETA : alMuelle(juego.pieza), tino = paso(2.45, 3.0, u) * (1 - vuelve);
        H.x += (bx - H.x) * tino;
        H.z += (bz - H.z) * tino;
        B.copy(desde).lerp(H, v);
        B.y += 0.35 * sin(PI * v);
      } else { const v = paso(0.05, 0.75, u); B.copy(desde).lerp(cuelga(CUELGA, 1 + (1 - v) * 2), v); }
      boy.position.copy(B);
      boy.rotation.set(0.12 * sin(t * 1.7) * Number(enAgua), 0, enAgua ? 0.14 * sin(t * 2.3) : 0.1 * sin(t * 2.6));
      if (f === 'muerde') boy.rotation.z = 0.7;
      boy.visible = f !== 'muerde' || u < 0.14;
      linea.userData.tiende(tip, ancla.copy(B).setY(B.y + (enAgua ? 0.3 : 0.32)), cae);

      // Lo que viene en el anzuelo: medio metro abajo de la boya, de cara a quien mira.
      const id = f === 'sale' ? juego.pieza : '', de = id && pez(id), bajoB = 0.34;
      bajo.visible = Boolean(id && u < 3.62);
      if (id) {
        const suelta = 3.55, k0 = escala(id, { guapote: 1.95, cangrejo: 1.2, bagre: 1.75, plateada: 1.1, bota: 1.05, otrabota: 1.05, camaron: 0.9 }[id] ?? 1.5), nada = NADA(id), hacia = atan2(MIRA_PESCA.p[0] - B.x, MIRA_PESCA.p[2] - B.z), dentro = paso(suelta - 0.3, suelta, u);
        const inquieto = nada ? 1 - 0.55 * paso(1, 2.4, u) : 0.12;
        P.set(B.x, B.y - bajoB, B.z);
        de.visible = u > 0.06 && (u < suelta || !nada);
        if (nada) { de.position.copy(P); de.scale.setScalar(mezcla(k0, 0.34, dentro)); }
        else {
          const [x, z] = alMuelle(id), pisa = MUELLE.y + LARGO[id] * k0 + 0.0, v = paso(suelta - 0.35, suelta - 0.05, u);
          de.position.set(mezcla(P.x, x, v), mezcla(P.y, pisa, v), mezcla(P.z, z, v));
          de.scale.setScalar(k0);
        }
        de.rotation.set(0, hacia + inquieto * (0.5 * sin(t * 3.1) + 0.28 * sin(t * 11)) + (nada ? 0 : 0.6 * sin(t * 1.7) * (1 - paso(2.8, 3.3, u))), inquieto * 0.2 * sin(t * 12.5), 'YXZ');
        if (bajo.visible) bajo.userData.tiende(B, de.position, 0);
        if (!nada && u > suelta && !piso.includes(id)) piso.push(id);
      }
      for (const [k0, o] of hechas) if (k0 !== id && !piso.includes(k0) && !salto.some((x) => x.id === k0)) o.visible = false;

      // Al acabar, todos vuelven al agua: brincan de la cubeta, uno tras otro.
      let ultimo = null;
      if (f === 'fin') for (const [k0, o] of hechas) if (!piso.includes(k0)) o.visible = false;
      if (f === 'fin') for (const x of salto) {
        const v = (u - x.t0) / 0.72, o = pez(x.id);
        if (v > 0) ultimo = x;
        if (v <= 0 || v >= 1) continue;
        o.visible = true;
        const gira = mezcla(-0.35, 2.6, v), k0 = escala(x.id, 1.05) * paso(0, 0.18, v), z = mezcla(CUBETA[1], 98.7, v), y = mezcla(MUELLE.y + 1.1, AGUA - 0.2, v) + 2.1 * 4 * v * (1 - v) * 0.62;
        o.scale.setScalar(k0);
        // De cabeza al agua: gira alrededor de su mitad.
        o.rotation.set(gira, 0.5, 0, 'YXZ');
        o.position.set(mezcla(CUBETA[0], x.x, v), y + cos(gira) * 0.45, z + sin(gira) * 0.45);
      }
      // El agua: la salpicada del lance, la de lo que sale y las de los que vuelven.
      const enCaida = f === 'fin' && ultimo ? u - ultimo.t0 - 0.68 : -1;
      chof.position.set(f === 'fin' && ultimo ? ultimo.x : cx, AGUA + 0.03, f === 'fin' ? 98.7 : cz);
      chof.scale.setScalar(f === 'sale' ? 0.62 : 0.4);
      chof.userData.cae(f === 'sale' ? u - 0.1 : f === 'muerde' ? u - 0.02 : enCaida);
      chap.position.set(cx, AGUA + 0.03, cz);
      chap.scale.setScalar(0.3);
      chap.userData.cae(f === 'lanza' || f === 'espera' ? toca : -1);
      cubo.userData.cae(f === 'sale' && NADA(juego.pieza) ? u - 3.5 : -1);
      agua.userData.pon(0, cx, cz, enAgua && f !== 'muerde' ? 0.22 + ((t * 0.32) % 1) * 0.5 : 0);
      agua.userData.pon(1, cx, cz, f === 'tantea' ? 0.2 + 0.55 * this.pica : 0);

      // La sombra del pez: llega de lado, ronda, tantea y, si se asusta, se va.
      const a = PI * (1.12 + 0.76 * (juego?.llega ?? 0.5)), dura = juego?.dura || 1, huye = f === 'escapa' || (f === 'vacio' && u < 1);
      const r = f === 'espera' ? mezcla(3.4, 0.75, paso(0.1, 1, u / dura)) : f === 'tantea' ? 0.75 - 0.42 * this.pica : f === 'muerde' ? 0.2 : huye ? 0.4 + 3.4 * paso(0, 0.9, u) : 0, giro = a + (huye ? 0.5 : 0) + 0.18 * sin(t * 1.3);
      sombra.visible = r > 0;
      if (sombra.visible) {
        sombra.position.set(cx + cos(giro) * r, AGUA + 0.02, cz + sin(giro) * r);
        sombra.rotation.y = -giro + (huye ? PI / 2 : -PI / 2) + 0.16 * sin(t * 9);
        sombra.scale.set(1.5 + 0.12 * sin(t * 9), 1, 1.7);
        sombra.material.opacity = 0.42 * (f === 'espera' ? paso(0, 0.35, u / dura) : huye ? 1 - paso(0.35, 0.9, u) : 1);
      }
    },
    /** Cuánto se hunde la boya con cada mordisquito, de 0 a 1. */
    get pica() { const v = juego?.fase === 'tantea' ? juego.u / 0.62 : 0; return v % 1 < 0.55 ? sin(PI * ((v % 1) / 0.55)) : 0; },
  };
}
