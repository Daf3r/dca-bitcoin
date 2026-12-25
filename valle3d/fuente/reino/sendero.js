// (651) El camino del reino, de losa en losa: se enciende hasta donde va «Tú». Lo que se mueve o se prende lo sabe cada pieza por su número (`hueso`).
import * as T from 'three';
import { roca } from './camino.js';
import { ARO, CANTO, piedra, tallada } from './canteria.js';
import { RUIDO } from './materiales.js';
import { altura, camino, largos, lejosDelCamino } from './terreno.js';
import { mezcla, Modelo, paso, semilla } from './util.js';
// ── El camino de las montañas nuevas (bocetos). Se cose al final de camino.js, junto con camino-comun.js. ──
// Lo que se enciende son las propias losas: cada una lleva en `hueso` a cuántos metros de la salida está, y el material (MECE) la prende cuando «Tú» pasó por ahí.
// hueso: de 0 a 1, cuánto se mece · -1.01-L, el muro · -(1000+s), una losa · -(2000+s), las juntas · -(3000+s), arena · de 10 en adelante, una tabla de puente (10·(1+2s) + 5·lo que se mece).
export const LOSA = (s) => -(1000 + s), JUNTA = (s) => -(2000 + s), ARENA = (s) => -(3000 + s), TABLA = (s) => 10 * (1 + Math.round(s * 2));
/** Cada nodo con sus dos orillas: en las vueltas, el camino se ensancha por fuera. `orilla(i, l)`, metros del centro al borde de ese lado. */
const ORILLAS = (() => {
  const N = camino.length, T = (i) => camino[Math.max(0, Math.min(N - 1, i))], crudo = camino.map((c, i) => {
    const a = T(i - 2), b = T(i + 2), d = Math.hypot(b.p.x - a.p.x, b.p.z - a.p.z) || 1, dx = b.t.x - a.t.x, dz = b.t.z - a.t.z, q = Math.hypot(dx, dz) / d, dentro = Math.sign(dx * c.w.x + dz * c.w.z);
    return [q, dentro];
  });
  return camino.map((c, i) => { let e = 0, k = 0, n = 0; for (let j = -4; j <= 4; j++) { const [q, s] = crudo[Math.max(0, Math.min(N - 1, i + j))]; e += Math.min(0.5, Math.max(0, q - 0.1) * 1.7) * -s; k += q; n++; } const an = 1.04 * (c.a ?? 1); return { [-1]: an + Math.max(0, -e / n), 1: an + Math.max(0, e / n), curva: k / n }; });
})();
const orilla = (i, l) => ORILLAS[i][l];
/** Cuánto sube en ese sitio, promediado con sus vecinos: así las losas pasan a escalones poco a poco. */
const cuestaDe = (i, de, a) => { const n = camino[Math.min(a, i + 2)], b = camino[Math.max(de, i - 2)]; return (n.p.y - b.p.y) / (Math.hypot(n.p.x - b.p.x, n.p.z - b.p.z) || 1); };
/**
 * El camino. `P`: { cama, losa: [tonos], grada: [tonos], muro: [tonos], canto: { tonos, cubre (de 0 a 1, cuánto borde lleva piedra), alto }, nieve (de qué altura para arriba hay
 * nieve en las orillas), mata: [tonos] (hierba entre las piedras del borde), musgo: [tonos], tablas: [cada, largo] (tramos de tablones), arena: true }.
 */
export function empedrado(P, M) {
  const m = new Modelo(), az = semilla(77), ligera = m.detalle < 1;
  m.detalle = 0.5;
  /** El tono de una pieza: hacia arriba, cada vez más nevadas. */
  // Arriba la piedra sigue tibia, para que se lea sobre la nieve y la peña; solo una que otra losa queda nevada.
  const tonoDe = (l, y) => (P.nieve && az() < paso(P.nieve - 3, P.nieve + 9, y) * 0.14 ? ['#f2f6f8', '#e4ecf0', '#fbfdfe'] : l)[Math.floor(az() * 3)] ?? l[0];
  const dan = (n, x, l, y = 0) => { const c = camino[n]; return { x: c.p.x + c.w.x * x * l, y: c.p.y + c.k * x * l + y, z: c.p.z + c.w.z * x * l }; };
  /** Una cinta de `de` a `a` con las secciones que diga `f(i)`: [[lado, metros, altura]…]. `h(i)`: su dato. */
  const faja = (de, a, f, h, color) => {
    const pos = [], ix = [], hu = [], n = f(de).length;
    for (let i = de; i <= a; i++) { for (const [l, x, y] of f(i)) { const q = dan(i, x, l, y); pos.push(q.x, q.y, q.z); hu.push(h(i)); } if (i < a) for (let j = 0; j < n - 1; j++) { const k = (i - de) * n + j; ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); } }
    let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
    if (g.attributes.normal.getY(Math.floor(n / 2)) < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); }
    m.pon(g, color); m.partes.at(-1).attributes.hueso.array.set(hu);
  };
  for (const [de, a] of tramosDe(undefined)) {
    // Las juntas: la cama donde se asientan las losas. Encendida, la luz sale por ahí.
    if (P.arena) faja(de, a, (i) => [-1, -0.62, -0.25, 0.25, 0.62, 1].map((u) => [Math.sign(u), orilla(i, Math.sign(u)) * Math.abs(u), 0.05 + 0.1 * (1 - u * u) + (az() - 0.5) * 0.03]), (i) => ARENA(largos[i]), P.cama);
    else {
      const hunde = (i) => -Math.min(0.08, Math.max(0, cuestaDe(i, de, a) - 0.12) * 0.4); // bajo los escalones, la cama se esconde
      faja(de, a, (i) => [[-1, orilla(i, -1) - 0.09, hunde(i)], [1, orilla(i, 1) - 0.09, hunde(i)]], (i) => JUNTA(largos[i]), P.cama);
      // El bordillo: una franja angosta de piedra, que no se enciende y le dibuja la orilla a la luz.
      // Donde hay nieve, la nieve se apoya en él: más ancho, más alto y blanco, y el camino se sigue con la vista hasta arriba.
      const nv = (i) => (P.nieve ? paso(P.nieve - 7, P.nieve - 2, camino[i].p.y) : 0);
      for (const l of [-1, 1]) faja(de, a, (i) => { const q = nv(i), A = orilla(i, l) + 0.05 + q * 0.07, B = orilla(i, l) - 0.13 - q * (0.16 + 0.06 * Math.sin(i * 1.3 + l) * Math.sin(i * 0.47)), h = 0.05 + q * 0.13; return l < 0 ? [[-1, A, h - q * 0.1], [-1, B, h]] : [[1, B, h], [1, A, h - q * 0.1]]; }, () => 0, (_x, y, _z, n) => { const b = P.nieve && y > P.nieve - 4.5 ? ['#f4f8fa', '#e8eff3', '#fdfefe'] : (P.bordillo ?? P.muro); return b[Math.floor(n / 4) % b.length]; });
    }
    for (let i = de; i <= a; i++) {
      const c = camino[i], n = camino[Math.min(a, i + 1)], cu = cuestaDe(i, de, a), s = largos[i], ry = Math.atan2(c.t.x, c.t.z), wl = orilla(i, -1), wr = orilla(i, 1), medio = (wl + wr) / 2 - (P.canto?.cubre && !P.arena ? 0.1 : 0), cen = (wr - wl) / 2, dl = Math.max(0.3, Math.hypot(n.p.x - c.p.x, n.p.z - c.p.z)), abre = 1 + ORILLAS[i].curva * medio * 0.8, nieva = c.p.y > (P.nieve ?? 99), rz = -Math.atan(c.k); // la calzada va ladeada, como la ladera
      const tablon = P.tablas && s % P.tablas[0] < P.tablas[1] && cu < 0.5 && ORILLAS[i].curva < 0.13;
      if (P.arena && cu < 0.5) continue;
      if (cu > 0.56) {
        // Escalones enteros, cada uno de 40 cm.
        const k = Math.max(1, Math.round((n.p.y - c.p.y) / 0.4));
        for (let j = 0; j < k; j++) { const t = j / k, en = { x: mezcla(c.p.x, n.p.x, t) + c.w.x * cen, y: mezcla(c.p.y, n.p.y, t) + c.k * cen, z: mezcla(c.p.z, n.p.z, t) + c.w.z * cen };
          m.hueso = LOSA(s + t * dl + (az() - 0.5) * 0.2); m.pon(piedra(medio * 2 - 0.04 - az() * 0.1, 0.62, Math.max(0.8, (dl / k) * abre + 0.12), 0.06, false, true), tonoDe(P.grada, en.y), { ...en, y: en.y - 0.26, ry: ry + (az() - 0.5) * 0.04, rz });
          // La zanca: un canto claro a cada lado de la escalera, para que se siga con la vista hasta arriba.
          if (P.zanca) for (const l of [-1, 1]) { m.hueso = 0; m.bloque(0.3, 0.72, Math.max(0.62, (dl / k) * abre + 0.04), P.zanca[Math.floor(az() * P.zanca.length)], { x: en.x + c.w.x * (medio - 0.02) * l, y: en.y + c.k * medio * l - 0.02 + az() * 0.05, z: en.z + c.w.z * (medio - 0.02) * l, ry: ry + (az() - 0.5) * 0.08, r: 0.08 }); }
          m.hueso = 0; if (nieva) for (const l of [-1, 1]) if (az() < 0.7) m.bloque(medio * (0.22 + az() * 0.26), 0.12, 0.78, '#f7fbff', { x: en.x + c.w.x * medio * 0.84 * l, y: en.y + c.k * medio * 0.84 * l + 0.15, z: en.z + c.w.z * medio * 0.84 * l, ry, rz, r: 0.06 }); }
        continue;
      }
      const llana = cu < 0.2; // en lo de en medio, cada fila es un escalón bajo y a nivel: la transición
      if (tablon) { // tablones atravesados, con sus dos troncos a los lados
        for (let j = 0; j < 2; j++) { const t = j / 2; m.hueso = LOSA(s + t * dl); m.bloque(medio * 2 + 0.12 + az() * 0.16, 0.16, dl * 0.46 * abre, ['#c08a54', '#a8733f', '#cf9d66'][Math.floor(az() * 3)], { x: mezcla(c.p.x, n.p.x, t) + c.w.x * cen, y: mezcla(c.p.y, n.p.y, t) + c.k * cen + 0.08, z: mezcla(c.p.z, n.p.z, t) + c.w.z * cen, ry: ry + (az() - 0.5) * 0.05, rx: -Math.atan(cu), rz, r: 0.03 }); }
        continue;
      }
      if (P.rodaja) { // rodajas de tronco: una grande y una chica por fila, que se turnan de lado
        const g = medio * (0.60 + az() * 0.05), h = medio * 2 - g * 2 - 0.02, l = i % 2 ? 1 : -1;
        for (const [r, u] of [[g, -l * (medio - g)], [h / 2 * 0.98, l * (medio - h / 2)]]) { const e = { x: c.p.x + c.w.x * (u + cen), y: c.p.y + c.k * (u + cen) - (llana ? 0.03 : 0.1), z: c.p.z + c.w.z * (u + cen), ry: az() * 6, sz: Math.min(1, (dl * abre * 1.02) / (r * 2)) || 1 };
          m.hueso = LOSA(s + (az() - 0.5) * 0.7); m.cil(r, r * 1.04, 0.26, P.rodaja[Math.floor(az() * P.rodaja.length)], { ...e, n: 14 }).cil(r * 0.87, r * 0.87, 0.05, tonoDe(P.losa, 0), { ...e, y: e.y + 0.14, n: 14 }).cil(r * 0.42, r * 0.42, 0.03, P.rodaja[2], { ...e, y: e.y + 0.165, n: 12 }).cil(r * 0.32, r * 0.32, 0.03, P.losa[0], { ...e, y: e.y + 0.18, n: 12 }); }
        continue;
      }
      // Dos o tres losas por fila, de anchos distintos y corridas de una fila a otra.
      const tres = az() < 0.34, cortes = tres ? [-1, -0.36 + (az() - 0.5) * 0.2, 0.34 + (az() - 0.5) * 0.2, 1] : [-1, (i % 2 ? 0.2 : -0.2) + (az() - 0.5) * 0.3, 1];
      for (let j = 0; j < cortes.length - 1; j++) {
        const w = (cortes[j + 1] - cortes[j]) * medio - 0.1, u = cen + ((cortes[j] + cortes[j + 1]) / 2) * medio;
        m.hueso = LOSA(s + (az() - 0.5) * 0.9);
        m.pon(piedra(w, llana ? 0.24 : 0.5, dl * abre * (llana ? 0.86 + az() * 0.06 : 1.06), 0.05, false, true), tonoDe(P.losa, c.p.y), { x: c.p.x + c.w.x * u, y: c.p.y + c.k * u + (llana ? -0.04 : -0.18) + az() * 0.03, z: c.p.z + c.w.z * u, ry: ry + (az() - 0.5) * 0.09, rx: llana ? -Math.atan(cu) : 0, rz });
      }
    }
    m.hueso = 0;
    if (ligera) continue; // en el teléfono, sin las piedras sueltas ni la hierba de la orilla: miden un punto
    // El canto: piedras de todos los tamaños, unas juntas y otras no, con tramos sin ninguna. Van apoyadas en el borde del muro.
    const K = { tonos: P.losa, cubre: 0.55, alto: 0.2, ...P.canto };
    for (const l of [-1, 1]) {
      let hay = az() < K.cubre, queda = 1 + az() * 4;
      for (let i = de + 1; i < a; ) {
        const c = camino[i], largo = 1 + (az() < 0.35 ? 1 : 0), w = orilla(i, l), s0 = 0.55 + az() * 0.75;
        if ((queda -= largo) <= 0) { hay = !hay; queda = hay ? 2 + az() * 7 * K.cubre : 1 + az() * 7 * (1 - K.cubre); }
        if (hay && cuestaDe(i, de, a) < 0.56 && !(P.tablas && largos[i] % P.tablas[0] < P.tablas[1] + 0.6 && ORILLAS[i].curva < 0.13)) { const q = dan(i, w - 0.06, l, 0); m.pon(CANTO[(i * 3 + l + 4) % 4], K.tonos[Math.floor(az() * K.tonos.length)], { ...q, y: q.y + K.alto * s0 * 0.45, sx: 0.15 + 0.09 * s0, sy: K.alto * (0.55 + 0.6 * s0), sz: (0.24 + 0.17 * az()) * largo, ry: Math.atan2(c.t.x, c.t.z) + (az() - 0.5) * 0.3 }); }
        i += largo;
      }
      // Alrededor: hierba en mechones donde hay prado, alguna piedra caída, y arriba, nada.
      for (let i = de + 1; i < a; i++) {
        const c = camino[i], q = orilla(i, l) + 0.2 + az() * 0.75, x = c.p.x + c.w.x * q * l, z = c.p.z + c.w.z * q * l, h = altura(x, z), al = h - c.p.y;
        if (al < -1.3 || al > 1.2 || lejosDelCamino(x, z) < orilla(i, l) + 0.08) continue;
        if (Math.max(Math.abs(altura(x + 0.45, z) - h), Math.abs(altura(x, z + 0.45) - h)) > 0.34) continue; // solo donde se puede posar
        if (c.p.y > (P.nieve ?? 99)) continue; // arriba ya hay nieve: no hace falta nada suelto
        if (P.mata && h < (P.hastaMata ?? 19) && az() < 0.62) { const t = P.mata[Math.floor(az() * P.mata.length)], k = 0.6 + az() * 0.7; for (let j = 0; j < 4; j++) { const b = az() * ARO, e = 0.36 + az() * 0.3; m.cil(0.055 * k, 0.008, e * k, t, { abierto: true, x: x + Math.cos(b) * 0.09 * k, y: h + e * 0.4 * k, z: z + Math.sin(b) * 0.09 * k, rx: Math.sin(b) * 0.42, rz: -Math.cos(b) * 0.42, n: 3 }); } }
        else if (az() < 0.16) m.pon(CANTO[(i + 1) % 4], K.tonos[Math.floor(az() * K.tonos.length)], { x, y: h, z, s: 0.14 + az() * 0.24, ry: az() * 6 });
        if (P.musgo && az() < 0.3) { const p = dan(i, orilla(i, l) - 0.12 - az() * 0.3, l, 0.1); m.esfera(1, P.musgo[Math.floor(az() * P.musgo.length)], { ...p, sx: 0.16 + az() * 0.2, sy: 0.09, sz: 0.2 + az() * 0.24, ry: az() * 3, n: 20 }); }
        if (P.concha && az() < 0.34) { const p = dan(i, orilla(i, l) * (0.35 + az() * 0.6), l, 0.12); m.pon(tallada(new T.ConeGeometry(0.17, 0.12, 7, 1)), P.concha[Math.floor(az() * P.concha.length)], { ...p, ry: az() * 6, rx: (az() - 0.5) * 0.5, s: 0.7 + az() * 0.8 }); }
      }
    }
  }
  // El muro que sostiene la calzada donde la ladera se cae: una pared entera que baja hasta meterse en el suelo. Las hiladas las pinta el material (MECE):
  // ninguna piedra puede quedar suelta ni en el aire.
  for (const [de, a] of tramosDe(undefined)) for (const l of [-1, 1]) {
    const pos = [], ix = [], hu = [];
    let L = 0;
    for (let i = de; i <= a; i++) {
      const c = camino[i], q = orilla(i, l) + 0.05, x = c.p.x + c.w.x * q * l, z = c.p.z + c.w.z * q * l, y = c.p.y + c.k * q * l + 0.06;
      // Si la ladera baja suave, llega hasta el suelo. Si ahí empieza un paredón, se mete en la peña: nunca cuelga por delante.
      const cae = y - Math.min(altura(x + c.w.x * 0.3 * l, z + c.w.z * 0.3 * l), altura(x + c.w.x * 0.75 * l, z + c.w.z * 0.75 * l)), f = paso(1.3, 2.6, cae), h = mezcla(Math.max(0.05, cae) + 0.5, 1.5, f), sale = mezcla(0.14, -0.75, f);
      if (i > de) L += Math.hypot(x - pos.at(-6), z - pos.at(-4));
      pos.push(x, y, z, x + c.w.x * sale * l, y - h, z + c.w.z * sale * l); hu.push(P.muroPie ? 0 : -1.01 - L, P.muroPie ? 0 : -1.01 - L);
      if (i < a) { const k = (i - de) * 2; ix.push(...(l > 0 ? [k, k + 2, k + 1, k + 1, k + 2, k + 3] : [k, k + 1, k + 2, k + 1, k + 3, k + 2])); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
    m.pon(g, P.muroPie ? (_x, _y, _z, n) => (n % 2 ? P.muroPie : P.muro[0]) : P.muro[0]);
    m.partes.at(-1).attributes.hueso.array.set(hu);
  }
  // Donde termina: unas piedras de paso, asentadas en el suelo, hasta la puerta. `P.fin`: cuántas.
  for (let k = 0; k < (P.fin ?? 0); k++) {
    const e = camino.at(-1), d = 0.55 + k * 0.92, x = e.p.x + e.t.x * d + (az() - 0.5) * 0.3, z = e.p.z + e.t.z * d, g = 1.15 - k * 0.14, y = Math.max(altura(x, z), (altura(x + 0.5, z) + altura(x - 0.5, z) + altura(x, z + 0.5) + altura(x, z - 0.5)) / 4);
    m.hueso = LOSA(largos.at(-1) + d); m.pon(roca(k + 3), P.losa[k % P.losa.length], { x, y: y - 0.12, z, sx: g, sy: 0.34, sz: g * 0.62, ry: Math.atan2(e.t.x, e.t.z) + (az() - 0.5) * 0.5 });
  }
  m.hueso = 0;
  M.partes.push(...m.partes);
}
// Cada pieza lleva en `hueso` cuánto la mece el viento o qué parte del camino es (arriba). Todo sale del reloj.
/** El material de los refugios y del camino. Cuando nieva arriba, también se blanquea lo de encima de las piezas. */
export const MECE = {
  cabezaV: 'attribute float hueso; uniform float uTu; varying float vHueso, vPiso, vPrende;',
  vertice: `vHueso = hueso; float hu = hueso < 0. ? 0. : hueso; vPiso = -1.;
    if (hueso > 9.) { float k = floor(hueso/10.); hu = (hueso - k*10.)/5.; vPiso = (k - 1.)*.5; vHueso = -1000.; }
    else if (hueso < -999.) vPiso = mod(-hueso, 1000.);
    // Lo que «Tú» ya anduvo. Las dos o tres losas de adelante quedan a medio encender.
    vPrende = vPiso < 0. ? 0. : clamp((uTu + 6.4 - vPiso)/4.4, 0., 1.);
    transformed.x += hu*.42*sin(uTiempo*1.05 + position.z*.22 + position.x*.05); transformed.z += hu*.24*sin(uTiempo*.83 + position.x*.31); transformed.y += hu*.10*sin(uTiempo*1.6 + position.x*.55 + position.z*.5);`,
  cabeza: `uniform float uNevada, uTu; varying float vHueso, vPiso, vPrende; ${RUIDO}`,
  color: `bool esLosa = vHueso < -999. && vHueso > -1999., esJunta = vHueso < -1999. && vHueso > -2999., esArena = vHueso < -2999.;
    float cerca = exp(-max(uTu - vPiso, 0.)/17.), llama = vPrende*(vPrende < 1. ? .75 : mix(.70, 1., cerca)), ola = vPrende*exp(-pow((fract(vPiso*.011 - uTiempo*.045) - .5)*13., 2.));
    if (vHueso < -1.005 && vHueso > -999. && nm.y < .6) { // el muro del camino: hiladas a nivel, trabadas
      float fi = floor(vMundo.y/.46), u = (-vHueso - 1.)/1.2 + .5*mod(fi, 2.), az1 = fract(sin(dot(vec2(floor(u), fi), vec2(12.9, 78.2)))*43758.5), fx = fract(u), fy = fract(vMundo.y/.46);
      diffuseColor.rgb *= mix(.60, .80 + .30*az1, smoothstep(.0, .05, fx)*smoothstep(1., .95, fx)*smoothstep(.0, .12, fy)*smoothstep(1., .90, fy)); }
    if (esArena) { float o = sin(vPiso*5.2 + ruido(vMundo.xz*.9)*4.)*.5 + .5, g = ruido(vMundo.xz*9.); diffuseColor.rgb *= .84 + .16*o + .08*g; }
    if (esJunta) diffuseColor.rgb *= .62;
    if (esLosa) diffuseColor.rgb *= .94 + .12*ruido(vMundo.xz*3.1 + vMundo.y);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.84,.90,1.), uNevada*smoothstep(.35,.7,nm.y)*smoothstep(25.,32.,vMundo.y)*(vHueso < -.5 ? .55 : 1.));
    // La piedra tibia: dorada por dentro, y más clara en su centro que en su canto.
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.80,.33,.07), vec3(1.,.56,.17), smoothstep(.10, .62, diffuseColor.g)), llama*(esJunta ? .3 : mix(.66, .88, smoothstep(.12, .4, diffuseColor.g))));`,
  brillo: `if (vHueso < -.5) outgoingLight = mix(outgoingLight, outgoingLight*1.35 + vec3(.050,.066,.105), uNoche*(1. - llama)); // de noche, lo que falta guarda la luz de la luna
    if (llama > .001) {
      float canto = smoothstep(.80, .30, nm.y);
      vec3 sale = esJunta ? vec3(1.,.50,.09)*1.35 : mix(vec3(1.,.44,.09)*mix(.24, .62, uNoche), vec3(1.,.42,.06)*.75, canto);
      sale += vec3(.42,.27,.10)*ola;
      outgoingLight = mix(outgoingLight, sale, esJunta ? llama*.92 : 0.) + (esJunta ? vec3(0.) : sale*llama*mix(.62, 1.15, uNoche));
    }`,
};
/** Los tramos del camino de una clase ('puente', 'tunel' o nada): [desde, hasta]. */
export const tramosDe = (que) => { const r = []; camino.forEach((c, i) => { if (c.que !== que) return; const u = r.at(-1); if (u && u[1] === i - 1) u[1] = i; else r.push([i, i]); }); return r.filter(([a, b]) => b > a); };
/** Cuánto sube el camino en ese punto. */
const sube = (c, i) => { const n = camino[Math.min(camino.length - 1, i + 1)], b = camino[Math.max(0, i - 1)]; return (n.p.y - b.p.y) / (Math.hypot(n.p.x - b.p.x, n.p.z - b.p.z) || 1); };
/** Un punto de un tramo, de 0 a 1, con `l` metros a un lado y `y` hacia arriba. */
const enTramo = ([a, b], t, l = 0, y = 0) => { const f = a + (b - a) * t, i = Math.min(b - 1, Math.floor(f)), p = camino[i].p.clone().lerp(camino[i + 1].p, f - i), w = camino[i].w; return [p.x + w.x * l, p.y + y, p.z + w.z * l]; };
const largoDe = ([a, b]) => { let s = 0; for (let i = a; i < b; i++) s += camino[i].p.distanceTo(camino[i + 1].p); return s; };
/** El camino cavado en la roca: losas que se encienden, su bordillo, y del lado de afuera una baranda de postes y cuerda. Desde `grada` de pendiente (unos 22°) son gradas de verdad: cada losa a nivel, con su contrahuella. */
export function andador(m, tr, { losa, borde, poste = '#6e4026', cuerda = '#ecd9a8', cada = 2.7, medio = 1.02, grada = 0.42, canto = 0.2, alza = 0.12, juntas = null, salvo = null }) {
  const az = semilla(29 + tr[0]), [a, b] = tr, L = largoDe(tr), n = Math.round(L / (juntas ? (m.detalle < 1 ? 1.5 : 1) : m.detalle < 1 ? 1.08 : 0.72)), ej = (t) => camino[Math.min(b, Math.round(mezcla(a, b, t)))];
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = ej(t), ry = Math.atan2(q.t.x, q.t.z), cu = sube(q, Math.round(mezcla(a, b, t))), [x, y, z] = enTramo(tr, t, 0, 0.14); if (salvo && Math.hypot(x - salvo[0], z - salvo[1]) < salvo[2]) continue;
    const es = Math.abs(cu) > grada, rx = es ? 0 : -Math.atan(cu), gira = (az() - 0.5) * 0.06, al = es ? 0.36 + Math.abs(cu) * 0.6 : 0.36;
    m.hueso = LOSA(mezcla(largos[a], largos[b], t));
    if (juntas && !es) { // Losas de verdad, trabadas: tres por hilera (dos en la versión ligera), pegadas, con la junta cambiada de una a otra, y debajo su cama.
      const P = m.detalle < 1 ? (i % 2 ? [0, 0.42, 1] : [0, 0.6, 1]) : i % 2 ? [0, 0.3, 0.68, 1] : [0, 0.4, 0.72, 1], d = L / n; for (let k = 1; k < P.length; k++) { const u = medio * (P[k] + P[k - 1] - 1), w = 2 * medio * (P[k] - P[k - 1]); m.pon(piedra(Math.round((w - 0.05) * 100) / 100, 0.3, Math.round((d - 0.04) * 100) / 100, 0.04, false, true), losa[Math.floor(az() * losa.length)], { x: x + u * Math.cos(ry), y: y + alza - 0.15 + (az() - 0.5) * 0.03, z: z - u * Math.sin(ry), ry, rx }); }
      m.hueso = 0; m.caja(medio * 2 + 0.1, 0.1, d * 1.3, juntas, { x, y: y + alza - 0.12, z, ry, rx });
    } else m.pon(piedra(medio * 2, Math.round(al * 10) / 10, es ? 0.78 : m.detalle < 1 ? 1 : 0.66, es ? 0.035 : 0.06, false, true), losa[Math.floor(az() * losa.length)], { x, y: y + alza - Math.round(al * 10) / 20, z, ry: ry + (es ? 0 : gira), rx });
    m.hueso = 0; if (juntas || i % 2 === 0 || es) for (const l of [-1, 1]) { const [u, v, w] = enTramo(tr, t, (medio + 0.16) * l, canto); m.pon(piedra(0.34, 0.62, juntas && !es ? Math.round(L / n * 97) / 100 : es ? 0.7 : m.detalle < 1 ? 2.1 : 1.4, 0.08, false, true), borde[(i + l + 6) % borde.length], { x: u, y: v, z: w, ry, rx }); }
  }
  if (!poste) return;
  // La baranda va por fuera: del lado que mira al valle.
  const k = Math.max(1, Math.round(L / cada)); let P = [];
  for (let i = 0; i <= k; i++) { const q = ej(i / k), l = q.w.z >= 0 ? 1 : -1, p = enTramo(tr, i / k, l * (medio + 0.22), 0); m.cil(0.1, 0.12, 1.3, poste, { x: p[0], y: p[1] + 0.72, z: p[2], n: 5, abierto: true }); if (P.length && Math.hypot(P.at(-1)[0] - p[0], P.at(-1)[2] - p[2]) > cada * 1.7) { if (P.length > 2) m.tubo(P, 0.06, cuerda, { n: 3, tramos: P.length * 2, tapas: false }); P = []; } P.push([p[0], p[1] + 1.2, p[2]]); }
  if (P.length > 1) m.tubo(P, 0.06, cuerda, { n: 3, tramos: P.length * 2, tapas: false });
}
