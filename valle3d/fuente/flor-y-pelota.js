// (780) Una sola malla por objeto. El centro de la pelota y el punto
// por el que se toma el tallo coinciden con el origen de su malla.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { Modelo } from './util.js';

function forma() {
  const m = new Modelo();
  function agrega(g, tono, x, y, z, rz = 0, rx = 0, ry = 0) {
    g.rotateX(rx).rotateZ(rz).rotateY(ry);
    m.pon(g, tono, { x, y, z });
  }
  function oval(c, x, y, z, a, b, d, rz = 0, rx = 0, ry = 0) {
    agrega(new T.SphereGeometry(1, 12, 8).scale(a, b, d), c, x, y, z, rz, rx, ry);
  }
  return { agrega, oval, termina: () => enCapa(arma(m)) };
}
export function pelota() {
  const p = forma(),
    r = 0.295,
    colores = ['#ed533b', '#ffe1a3', '#0d8b93', '#fff6d6', '#ea5238', '#f3b738', '#0c9393', '#fff6d6'];
  for (let i = 0; i < 8; i++) p.agrega(new T.SphereGeometry(r, 9, 28, (i * Math.PI) / 4, Math.PI / 4), colores[i], 0, 0, 0, 0.95, 0.09, 0.04);
  for (let a of [-1, 1]) p.oval('#f5a12e', -0.235 * a, 0.167 * a, 0.006 * a, 0.067, 0.01, 0.067, 0.95, 0.09, 0.04);
  return p.termina();
}
export function flor() {
  const p = forma();
  p.agrega(new T.CylinderGeometry(0.033, 0.035, 1.23, 16), '#276647', 0, 0.348, 0);
  for (let i = 0; i < 11; i++) {
    const a = (i * 2 * Math.PI) / 11;
    p.oval(i % 2 ? '#fff1b4' : '#fff8db', -0.235 * Math.sin(a), 0.955 + 0.235 * Math.cos(a), 0.012, 0.095, 0.191, 0.059, a, 0.16);
  }
  p.oval('#da7722', 0, 0.954, 0.015, 0.179, 0.18, 0.131);
  p.oval('#ffb629', 0, 0.954, 0.062, 0.156, 0.157, 0.125);
  for (let i = 0; i < 11; i++)
    p.oval('#ffdb5f', 0.115 * Math.sin((i * 2 * Math.PI) / 11), 0.954 + 0.115 * Math.cos((i * 2 * Math.PI) / 11), 0.146, 0.022, 0.022, 0.021);
  for (let a of [-1, 1]) p.oval(a === 1 ? '#3ca467' : '#67b641', a * 0.128, 0.648 + a * 0.07, 0, 0.074, 0.197, 0.044, -a * 0.95, 0.1);
  p.oval('#2e7950', 0, 0.95, -0.054, 0.137, 0.137, 0.108);
  return p.termina();
}
