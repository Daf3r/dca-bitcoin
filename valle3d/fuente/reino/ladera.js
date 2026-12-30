// (651) Lo que se levanta en el reino: los campamentos son tres puertas, y el camino, las murallas y las casas van con la peña en una sola malla. Toma el lugar de ../ladera.js.
import * as T from 'three';
import { banderas, NARANJA, repisa } from './camino.js';
import { capital, corona, libreria } from './capital.js';
import { arbol, caserio, cuadraUno, cuentaDeNuevo, mercado, patio } from './casas.js';
import { campo, halosDelCampo } from './campo.js';
import { caraBola, pinito } from './canteria.js';
import { caras, RETONO, vecinos } from './gente.js';
import { mate } from './materiales.js';
import { apoyos, balcon, contrafuerte, gargolas, muralla, plazoleta } from './murallas.js';
import { pena } from './pena.js';
import { guardia, puertaDos, puertaTres, puertaUno } from './puertas.js';
import { empedrado } from './sendero.js';
import { cerro, cuerpo, en, obra, PENAS, PUERTAS, TERRAPLEN } from './forma.js';
import { altoDe, ANCLAS, arco, dovelas, lejosDe, LIGERA, P, PIEDRAS, S, todos, torre, vacia } from './taller.js';
import { camino, largos, PARADAS, rellanos } from './terreno.js';
import { MECE } from './losas.js';
import { andador, LOSA, tramosDe } from './tramos.js';
import { mezcla, Modelo, semilla, tope } from './util.js';

import { cauce, SALE_AGUA } from './cascada.js';

export { rio } from './cascada.js';
export { caras };

/** (656) Las dos gradas de la puerta grande: del sendero del prado a las losas de la calle, que van más altas (mundo.js: `PISA`). Debajo de la primera losa quedaba un hueco. */
function gradas(m) {
  const [a] = tramosDe('rama')[0], { p, t } = camino[a], L = Math.hypot(t.x, t.z), ry = Math.atan2(t.x, t.z), pon = (w, h, d, atras, alto, c) => m.bloque(w, h, d, c, { x: p.x - (t.x / L) * atras, y: p.y + alto - h / 2, z: p.z - (t.z / L) * atras, ry, r: 0.05 });
  m.hueso = 0; pon(4.1, 0.7, 0.5, 0.18, 0.2, '#c7b897');
  for (const [n, w, alto] of [[0, 3.9, 0.3], [1, 3.3, 0.2]]) { const atras = 0.62 + n * 0.5; m.hueso = LOSA(largos[a] - atras); pon(w, 0.6, 0.54, atras, alto, ['#e7dcc4', '#d8cbb0'][n]); }
  m.hueso = 0;
}
/** Todo lo que se levanta: lo del camino va a `m`; lo demás, al taller. */
function levanta(m) {
  cuentaDeNuevo();
  ANCLAS.caras.push(...caras());
  const az = semilla(17); for (const t of tramosDe('rama')) andador(m, t, { losa: ['#d8cbb0', '#c7b897', '#e7dcc4'], borde: ['#f6edd8', '#e2d3b2', '#fbf4e4'], poste: null, medio: 1.78, canto: 0.12, alza: 0.24, juntas: '#9c8d70', salvo: [TERRAPLEN[0], TERRAPLEN[1], 4] });
  gradas(m);
  plazoleta(m, { x: TERRAPLEN[0], y: rellanos.torre.y + 0.14, z: TERRAPLEN[1], r: 4.05 }, PARADAS[2], ['#d8cbb0', '#c7b897', '#e7dcc4']);
  balcon(rellanos.osos);
  guardia(); puertaUno(PUERTAS[0]); puertaDos(PUERTAS[1]); puertaTres(PUERTAS[2]);
  muralla(0, 163, 131, { baja: 4.4 }); muralla(0, 112, 67.6, { baja: 4.4 }); muralla(0, 60, 47, { baja: 0.4 }); muralla(0, 47, 22, { baja: 4.8 }); muralla(0, 22, -8, { baja: 0.4 }); muralla(1, 166, 129); muralla(1, 108, 68, { baja: 2.4 }); muralla(1, 68, 44, { baja: 0.4 }); muralla(1, 44, 20);
  // Donde la peña ya defiende, solo un antepecho. Y el arco por donde sale el agua del reino.
  { const [x, z] = en(0, SALE_AGUA, 0.2), y = PENAS[0].piso(x), [a, b] = en(0, SALE_AGUA, -1), ry = Math.atan2(a - x, b - z); todos({ x, y, z, ry }, () => { S.pon(arco(6.2, 1.5, 3, -0.7, 1.9, -5.1), PIEDRAS[1]).bloque(6.6, 0.36, 2.2, '#f6edd8', { y: 1.5, r: 0.06 }).caja(3.2, 4.4, 0.1, '#232b38', { y: -2.6, z: -0.5 }); for (const l of [-1, 1]) S.bloque(1, 6.6, 2.4, PIEDRAS[0], { x: l * 2.9, y: -1.8, z: 0.2, r: 0.1 }); dovelas(3, -0.7, 0.98); }); } muralla(2, 178, 146, { baja: 3 });
  for (const [k, g, h, r, e = -0.5] of [[0, 148, 5.4, 2], [0, 92, -0.7, 2.1, -1.5], [0, 50, 1.7, 2.1, -1.5], [0, 3, 5.4, 2.1], [1, 58, 1, 1, -0.5]]) { const [x, z] = en(k, g, e), y = PENAS[k].piso(x), u = x - PENAS[k].cx, w = z - PENAS[k].cz, L = Math.hypot(u, w) / (r * 1.3); let q = y - 5.4; while (q > y - 15 && cuerpo(x + u / L, q, z + w / L) > 0) q -= 0.5; torre(x, z, q - 0.6, y + h, r, { ancha: k ? 1.05 : 1.3, luces: h > 3 ? 1 : 0, tono: k + g, techo: g === 148 || g === 3 ? 3.8 : 0, mira: Math.atan2(x - PENAS[k].cx, z - PENAS[k].cz) }); }
  for (const [k, g, b] of [[0, 104, 4.6], [0, 98, 4.6], [0, 77.5, 4.6], [0, 41, 5], [0, 33, 5], [1, 100, 4.4], [1, 88, 5], [1, 76, 4.6], [1, 34, 4.4]]) contrafuerte(k, g, b);
  apoyos(); gargolas(); cauce();
  ANCLAS.puntas.push([PUERTAS[0][0] - 4.75, 24.9, PUERTAS[0][1]], [PUERTAS[0][0] + 4.75, 24.9, PUERTAS[0][1]], [1.2, 50.4, -8.6], ...[148, 3].map((g) => { const [x, z] = en(0, g, -0.5); return [x, PENAS[0].piso(en(0, g)[0]) + 11.2, z]; }));
  torre(-17.6, 9.2, 14, 30.2, 1.5, { luces: 1, tono: 2 }); // aquí va la bandera del millón, pegada a su puerta
  retono(RETONO);
  caserio(); cuadraUno(); capital(); libreria(); patio(); mercado(); campo(m);
  arbol(-8.8, 27.3, 3.4, 1.3, ['#2f6f3a', '#7dbb55'], az); { const [x, z] = en(0, 115.5, 8); arbol(x, PENAS[0].piso(x), z, 1, ['#2f6f3a', '#7dbb55'], az); } { const [x, z] = en(1, 48, 7); arbol(x, PENAS[1].piso(x), z, 0.9, ['#2f6f3a', '#8cc45c'], az); }
  for (const [k, g, e, s] of [[0, 70, 8, 1.35], [0, 66, 9.4, 1.1], [0, 74, 9.8, 1.2], [0, 48, 9.6, 1.2], [1, 52, 7.4, 1.2], [1, 47.5, 8.6, 1.4], [1, 26, 7.4, 1]]) { const [x, z] = en(k, g, e); if (lejosDe(x, PENAS[k].piso(x), z, 2.6)) pinito(m, x, PENAS[k].piso(x) - 0.2, z, s, az); }
  az(); // (868) el del pino que quedaba en el aire, detrás de la muralla
  // El bosque de los riscos: ralo, y donde no estorba.
  for (let i = 0, puestos = 0, N = LIGERA() ? 1000 : 1350; i < N; i++) { const x = mezcla(-30, 82, az()), z = mezcla(-46, 26, az()), y = cerro(x, z); if (y < 12.4 || az() < (y - 18) / 24 || obra(x, y, z) < 1.5 || !lejosDe(x, y, z, 3.2, 8) || PENAS.some((t) => { const p = t.piso(x); return Math.hypot((x - t.cx) / t.rx, (z - t.cz) / t.rz) < 1.02 && y < p + 2; }) || Object.values(rellanos).some((c) => Math.hypot(c.x - x, c.z - z) < 7 && Math.abs(c.y - y) < 9)) continue; const h = altoDe(x, z, y); if (h == null) continue; const s = mezcla(1.25, 0.8, tope((h - 12) / 24)) * mezcla(0.8, 1.2, az()); if (cuerpo(x, h - 1.1, z) > 0 || cuerpo(x, h + 1.5, z) < 0) { az(); continue; } /* ni en un filo, donde no hay dónde echar raíz, ni dentro de la peña */ pinito(m, x, h - 0.2, z, s, az, h > 32); if (z > -6 && h < 34 && puestos++ % 6 === 0 && ANCLAS.pinos.length < 14) ANCLAS.pinos.push([x, h - 0.2, z, s]); }
}

/** El retoño del árbol del arco, en su maceta: tres ramitas, dos ya con flor. */
function retono([x, y, z]) {
  P.en({ x, y, z, ry: 0.5 }, () => {
    P.cil(0.27, 0.2, 0.36, '#c4694a', { y: 0.18, n: 14 }).cil(0.3, 0.3, 0.09, '#a9543a', { y: 0.36, n: 14 }).cil(0.25, 0.25, 0.04, '#4a3226', { y: 0.395, n: 12 });
    P.tubo([[0, 0.38, 0], [0.02, 0.5, 0.01], [-0.01, 0.62, 0]], 0.028, '#6d4a30', { n: 6, tramos: 5 }).tubo([[0.01, 0.48, 0], [0.09, 0.56, 0.03], [0.14, 0.6, 0.04]], 0.018, '#6d4a30', { n: 5, tramos: 3 }).tubo([[0, 0.5, 0], [-0.1, 0.56, -0.02], [-0.15, 0.58, -0.02]], 0.018, '#6d4a30', { n: 5, tramos: 3 });
    [[-0.01, 0.68, 0, 0.115, 1], [0.16, 0.63, 0.04, 0.09, 0], [-0.17, 0.61, -0.02, 0.085, 2]].forEach(([a, b, c, r, i]) => { P.pon(caraBola(r, i), [['#d9689b', '#ffc6df'], ['#c9558c', '#ffb0d2'], ['#3f7f3f', '#8cc45c']][i], { x: a, y: b, z: c, sy: 0.82 }); });
  });
}

const LOSAS = {
  cama: '#8d8a86', losa: ['#d8cbb0', '#c7b897', '#e7dcc4'], grada: ['#d3c5a7', '#c2b290'], muro: ['#aba797', '#96968c', '#c2bba6', '#84867f'], bordillo: ['#f6edd8', '#e6d8b8'],
  canto: { tonos: ['#f6edd8', '#e2d3b2', '#cbbb98'], cubre: 0.6, alto: 0.24, sin: [44, 97] }, fin: 3, mata: ['#4f9a48', '#77b356', '#3d8547'], hastaMata: 60,
};
const ZOCALO = ['#c7b897', '#96968c', '#84867f'];
/** Los campamentos del reino, con sus banderas, y el camino de losas. Arma también lo que lleva la peña: se llama antes que `caminoEncendido`. */
export function refugios() {
  vacia();
  const m = new Modelo(), b = [], ha = [], c = rellanos.cabana, t = rellanos.torre;
  // 100k: la puerta grande y su casa de guardia.
  repisa(m, c, 5.7, 3.9, ZOCALO);
  b.push([c.x + 3.9, c.y, c.z - 0.9, 7, 1.25, NARANJA]);
  ha.push([c.x + 0.3, c.y + 1.6, c.z + 2, 4.6]);
  // 1M: el arco del árbol; su bandera, en la torre de al lado.
  repisa(m, t, 3.7, 2.7, ZOCALO);
  b.push([-17.6, 30.5, 9.2, 8.5, 1.25, NARANJA]); // nace en el piso de la torre: antes, medio metro más arriba
  ha.push([t.x, t.y + 3.9, t.z + 1.2, 4]);
  // La cumbre: la corona.
  corona(b, ha, rellanos.cumbre);
  ha.push(...halosDelCampo());
  levanta(m);
  empedrado(LOSAS, m);
  const malla = new T.Mesh(m.geometria(), mate({}, MECE));
  malla.castShadow = malla.receiveShadow = true;
  malla.layers.set(1); // como lo demás pequeño, no se repite en el espejo del agua; la peña y las murallas, sí
  return { malla, vidrio: new T.Group(), halos: ha, banderas: banderas(b, { luz: true, giroTorre: -5 }) }; // las ventanas van en la peña
}
/** Lo que se enciende con «Tú»: aquí, la peña entera con sus murallas, sus casas y quienes viven en ellas. */
export function caminoEncendido() {
  const G = new T.Group();
  return G.add(pena(), vecinos());
}
