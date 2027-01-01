// (905) La loma entre la plaza y la laguna. Lo que el puerto fue dejando ahí: un barandal de cabo que sube con el camino de la escuela, el ancla
// de un barco viejo, dos boyas y los cristales que cayeron de las islas, con sus brotes. Todo queda fuera de la milpa, de la pista del circo y de por donde se camina.
import { Euler, Vector3 } from 'three';
import { ambos, deZ } from './astillero.js';
import { cristal } from './casco.js';
import { rollo } from './enseres-barco.js';
import { semilla } from './forma.js';
import { BRONCE, CORAL, CREMA, HIERRO, M, NOGAL, ROBLE, SOGA, TURQ } from './paleta.js';
import { altura } from './terreno.js';

const en = (x, z, h = 0) => [x, altura(x, z) + h, z];
/** Los postes, por la izquierda de quien sube. */
const PASO = [[6.1, 92.7], [7.9, 90.5], [9.8, 88.5], [11.3, 86.3], [12.2, 83.9]];
const ANCLA = [19.3, 92.1], LADEO = [-0.22, 0.5, 0.42], ARGOLLA = 3.1, BOYAS = [[19.5, 95.3, 0.5, CORAL, -0.3], [4.1, 96.4, 0.42, TURQ, 0.34]];
const CAIDOS = [[0.5, 92.2, 1.15, 5], [17.1, 90.1, 0.7, 3], [21, 89.6, 0.62, 3]];

function barandal(m) {
  let antes = null;
  for (const [i, [x, z]] of PASO.entries()) {
    const pie = en(x, z, -0.3), alto = en(x + 0.05 * (i % 2 ? 1 : -1), z, 1.12);
    m.palo(pie, alto, [0.15, 0.125], i % 2 ? ROBLE : NOGAL, M.madera, 8);
    m.cilindro([alto[0], alto[1] + 0.03, alto[2]], [0.16, 0.12], 0.1, CREMA, M.pintura, 8);
    for (const h of [0.2, 0.29]) m.aro([alto[0], alto[1] - h, alto[2]], 0.145, 0.045, SOGA, M.cuerda, deZ, 9, 4);
    if (antes) {
      const q = [alto[0], alto[1] - 0.24, alto[2]], c = (u) => antes.map((v, j) => v + (q[j] - v) * u - (j === 1 ? 1.5 * u * (1 - u) : 0));
      m.curva([antes, c(0.25), c(0.5), c(0.75), q], 0.055, SOGA, M.cuerda, 5, 8);
    }
    antes = [alto[0], alto[1] - 0.24, alto[2]];
  }
  rollo(m, en(6.75, 91.55), 0.34);
}

/** Clavada de una uña y ladeada, como quedó al arrastrarla: la caña al aire, el cepo de madera y el cabo que todavía baja hasta su boya. */
function anclaVieja(m) {
  const [x, y, z] = en(...ANCLA, -0.36);
  m.en([x, y, z], LADEO, () => {
    m.palo([0, -0.3, 0], [0, ARGOLLA - 0.17, 0], [0.17, 0.12], HIERRO, M.hierro, 8);
    m.palo([0, 2.42, -0.95], [0, 2.42, 0.95], 0.11, NOGAL, M.madera, 7);
    for (const s of ambos) {
      m.bola([0, 2.42, s * 0.95], 0.145, BRONCE, M.laton, 7);
      m.curva([[0, -0.22, 0], [s * 0.6, -0.06, 0], [s * 1.08, 0.32, 0], [s * 1.28, 0.88, 0]], 0.135, HIERRO, M.hierro, 7, 9);
      m.talla([s * 1.26, 0.84, -0.12], [[-0.34, -0.1], [0.05 * s, 0.52], [0.34, -0.1], [0, -0.2]], 0.22, HIERRO, M.hierro);
    }
    m.aro([0, ARGOLLA, 0], 0.22, 0.06, BRONCE, M.laton, null, 12, 5);
  });
}

function boya(m, [x, z, r, c, ladea]) {
  m.en(en(x, z, r * 0.72), [0.2, x, ladea], () => {
    m.bola([0, 0, 0], r, c, M.pintura, 13);
    m.cilindro([0, 0, 0], r * 1.015, r * 0.34, CREMA, M.pintura, 14);
    m.cilindro([0, r * 0.98, 0], [r * 0.3, r * 0.2], r * 0.24, NOGAL, M.madera, 8);
    m.aro([0, r * 1.26, 0], r * 0.2, r * 0.06, BRONCE, M.laton, null, 9, 4);
  });
}

export function loma(m) {
  const az = semilla(905);
  barandal(m);
  anclaVieja(m);
  for (const b of BOYAS) boya(m, b);
  // El cabo del ancla sale de su argolla, baja al pasto y llega a la boya.
  const [x, y, z] = en(...ANCLA, -0.36), { x: a, y: b, z: c } = new Vector3(0, ARGOLLA + 0.16, 0).applyEuler(new Euler(...LADEO));
  m.curva([[x + a, y + b, z + c], [x + a - 0.12, y + b * 0.45, z + c + 0.42], en(18.2, 93.4, 0.06), en(19.1, 94.1, 0.05), en(19, 94.7, 0.06), en(19.42, 95.1, 0.42)], 0.055, SOGA, M.cuerda, 5, 20);
  for (const [x, z, s, n] of CAIDOS) for (let i = 0; i < n; i++) {
    const a = i * 2.4 + x, d = i ? s * (0.5 + 0.35 * az()) : 0, u = x + d * Math.cos(a), v = z + d * Math.sin(a), k = s * (i ? 0.4 + 0.35 * az() : 1);
    // Cayeron de punta: la parte ancha queda enterrada y lo que asoma mira hacia fuera.
    cristal(m, en(u, v, 0.1), 0.34 * k, 1.75 * k, [Math.PI + (i ? 0.42 * Math.sin(a) : 0.1), 0, i ? 0.42 * Math.cos(a) : -0.08], ['#56c6e2', '#a3b4eb', '#b08cf0'][i % 3]);
    m.bola(en(u + 0.34 * s * Math.cos(a + 1), v + 0.34 * s * Math.sin(a + 1), 0.01), [0.28 * s, 0.2 * s, 0.24 * s], i % 2 ? '#a39a8c' : '#c4b8a4', M.roca, 6, [az(), a, 0]);
  }
}

/** Las matas, la hierba y las flores que crecen alrededor de cada cosa. Van en los lotes del bosque: no cuestan otra pasada. */
export function verdor({ matas, hierbas, flores }) {
  const az = semilla(906), pone = (l, x, z, s, c, h = 0.04) => l.push([x, altura(x, z) - h, z, s, c]);
  for (const [x, z, s, i] of [[2.7, 91.2, 1.05, 0], [3.9, 90.6, 0.8, 2], [5.7, 88.6, 1.15, 1], [3.6, 87.2, 0.75, 0], [8, 86.4, 0.95, 2], [9.7, 84.9, 0.7, 1], [18.5, 89.4, 1.05, 1], [20.6, 91, 0.85, 0], [16, 89.2, 0.7, 2], [21.2, 87.6, 0.95, 2], [-1.4, 90.6, 0.8, 1]])
    pone(matas, x, z, s, ['#689f56', '#4f8f5e', '#8fb653'][i], 0.1);
  for (const [x, z, r, n] of [[0.5, 92.2, 1.5, 16], [19.3, 92.1, 1.3, 12], [6.1, 92.7, 0.6, 6], [9.8, 88.5, 0.6, 5], [12.2, 83.9, 0.6, 5], [4.1, 96.4, 1.05, 6], [19.5, 95.3, 1.15, 6], [21, 89.6, 0.9, 7], [17.1, 90.1, 0.9, 7]])
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + az(), d = r * (0.62 + 0.55 * az()), u = x + d * Math.cos(a), v = z + d * Math.sin(a);
      if (i % 3) pone(hierbas, u, v, 0.8 + 0.6 * az(), i % 2 ? '#6aa552' : '#94ba58');
      else pone(flores, u, v, 1.1 + 0.6 * az(), ['#cbb6ed', '#ffe28c', '#f7a18a', '#fff2ce'][(i / 3 + n) % 4 | 0], 0.02);
    }
}
