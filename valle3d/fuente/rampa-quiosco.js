// El quiosco del Reino se abre hacia la plaza. Los otros dos tienen el
// acceso de los oseznos por el callejón. El perfil de la madera se comparte
// con la pisada en los dos sentidos.
import * as T from 'three';
import { ajustaAltura, otrasPiezas, suelasDe } from './suelas.js';
import { tope } from './util.js';

const X = -44.2, Z = 96.6, REJA = 1.50, BORDE = (2.15 + 0.36) * Math.cos(Math.PI / 8), MITAD = 0.95;

export function rampaDelQuiosco(alto, largo, terreno = null) {
  const signo = terreno ? -1 : 1, fin = BORDE + largo;
  const borde = Z + signo * BORDE, pie = Z + signo * fin;
  const vecinos = terreno ? ['osezna', 'osezno'] : ['heraldo', 'osezno', 'osezna'];
  let bajo;
  const arranque = (piso) => terreno ? (bajo ??= terreno(X, pie)) - piso : 0;
  const pendiente = (z, inicio) => inicio + (alto - inicio) * tope((fin - z) / largo);
  function altura(z, piso) {
    if (terreno && z < pie) return terreno(X, z);
    return piso + pendiente(signo * (z - Z), arranque(piso));
  }

  function pon(m, piso) {
    const a = arranque(piso);
    const g = new T.BoxGeometry(2 * MITAD, 1, largo, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = BORDE + largo / 2 + signo * p.getZ(i);
      p.setXYZ(i, p.getX(i), p.getY(i) > 0 ? pendiente(z, a) : a - 0.04, signo * z);
    }
    g.computeVertexNormals();
    m.pon(g, '#e8cfa0', { ry: -Math.PI / 8 });
  }
  // El barandal que daba al callejón acompaña ahora la subida. Los dos
  // balaustres de los extremos se fijan al suelo, fuera de la tabla.
  function pasamanos(m, piso) {
    const a = arranque(piso), h = alto - a, L = Math.hypot(largo, h), rx = -Math.atan2(h, largo);
    m.en({ ry: -Math.PI / 8 }, () => {
      m.en({ x: -REJA, y: a + h / 2, z: -BORDE - largo / 2 }, () => {
        m.caja(0.1, 0.1, L, '#fffaf0', { y: 0.87, rx }).caja(0.07, 0.07, L, '#fffaf0', { y: 0.24, rx });
        for (let i = -2; i <= 2; i++) {
          const k = i * 0.24, pilar = Math.abs(i) === 2, altoPoste = (k + 0.5) * h + 0.94;
          m.caja(0.055, pilar ? altoPoste : 0.62, 0.055, '#fffaf0', { z: k * largo, y: k * h + (pilar ? 0.87 - altoPoste / 2 : 0.55) });
        }
      });
    });
  }

  function libre(x, y, z, a) {
    const u = Math.abs(x), v = Math.abs(z);
    if (Math.max(u, v, (u + v) * Math.SQRT1_2) <= BORDE) return y - alto;
    if (u <= MITAD && z >= BORDE && z <= fin) return y - pendiente(z, a);
    return terreno ? Infinity : y;
  }
  function cantos({ ahora: p, aristas }, piso, inicio) {
    let d = Infinity;
    for (let i = 0; i < aristas.length; i += 2) {
      const j = aristas[i], k = aristas[i + 1];
      const z = signo * (p[j + 2] - Z), w = signo * (p[k + 2] - Z);
      if ((z < BORDE && w < BORDE) || (z > fin && w > fin)) continue;
      const x = p[j] - X, y = p[j + 1] - piso, dx = p[k] - p[j], dy = p[k + 1] - p[j + 1], dz = w - z;
      const s = (BORDE - z) / dz;
      if (s > 0 && s < 1 && Math.abs(x + dx * s) <= MITAD) d = Math.min(d, y + dy * s - alto);
      const t = ((x + dx / 2 < 0 ? -MITAD : MITAD) - x) / dx, pie = z + dz * t;
      if (t > 0 && t < 1 && pie >= BORDE && pie <= fin) d = Math.min(d, y + dy * t - pendiente(pie, inicio));
    }
    return d;
  }
  function asientaPie(pie, forma, piso, inicio, tela) {
    const { puntos: a, ahora: p } = forma;
    pie.updateWorldMatrix(true, false);
    const m = pie.matrixWorld.elements;
    let d = Math.min(tela, 0.0002), z0 = Infinity, z1 = -Infinity, x0 = Infinity, x1 = -Infinity;
    for (let i = 0; i < a.length; i += 3) {
      const x = a[i], y = a[i + 1], z = a[i + 2];
      const u = (p[i] = m[0] * x + m[4] * y + m[8] * z + m[12]) - X;
      const h = (p[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]) - piso;
      const w = signo * ((p[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]) - Z);
      d = Math.min(d, libre(u, h, w, inicio));
      z0 = Math.min(z0, w); z1 = Math.max(z1, w);
      x0 = Math.min(x0, u); x1 = Math.max(x1, u);
    }
    // Si cruza el quiebre de la pendiente o uno de sus costados, puede
    // tocar antes una arista de la suela que sus dos extremos.
    const lado = x0 < -MITAD ? -MITAD : MITAD;
    if (z1 > BORDE && z0 < fin && (z0 < BORDE || (x0 < lado && x1 > lado))) d = Math.min(d, cantos(forma, piso, inicio));
    // Solo se levanta la cadera. La otra pierna mantiene la fase de su paso y el cuerpo su estatura.
    if (d < 0.0002) ajustaAltura(pie.parent, 0.0002 - d);
  }
  function asienta(de, piso) {
    for (const quien of vecinos) {
      const s = de[quien], o = s?.obj;
      if (!o?.visible || Math.hypot(o.position.x - X, o.position.z - Z) >= 7) continue;
      if (terreno && (o.position.z > Z || o.position.z < pie - 1 || Math.abs(o.position.x - X) > 2.15)) continue;
      const par = suelasDe(o);
      if (!par) continue;
      const [izq, der] = par, a = arranque(piso);
      const [i, j, tela] = terreno && o.position.z < borde + 1.15
        ? otrasPiezas(s, p => libre(p.x - X, p.y - piso, signo * (p.z - Z), a), m => cantos(m, piso, a))
        : [Infinity, Infinity, Infinity];
      if (tela < 0.0002) ajustaAltura(s.huesos[1], 0.0002 - tela);
      asientaPie(s.huesos[13], izq, piso, a, i);
      asientaPie(s.huesos[14], der, piso, a, j);
    }
  }
  return { borde, pie, pon, pasamanos, altura, asienta, huella: [X - REJA - 0.05, X + MITAD, Math.min(pie, borde), Math.max(pie, borde)] };
}
