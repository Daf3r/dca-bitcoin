// Señal a la vista. El guía levanta una forma, el resto la elige en su
// caja y Puppy da la campanada. Si hay cena, guardan su caja.
import * as T from 'three';
import { TOMA as V } from './gestos.js';
import { agacha, APLAUDE, CINCO, FILA, juego } from './juegos-base.js';
import { pieza } from './juegos-cosas.js';
import { capas, entre, pisoAbajo } from './tres-lugares.js';
import { cajonDe, LUGAR } from './senales-sitios.js';
import { paso } from './util.js';

const TURNOS = [6.4, 25.3, 44.2], FIN = 65;
const ORDEN = { guia: 0, chiquitin: 1, camisita: 2, peque: 3, peluche: 4 };
const CAMBIO = { peque: 'camisita', camisita: 'peque' };
const ALZA = { en: [52, 64, 22], dedos: [.1, .42, .92], palma: [-1, .14, -.08], polo: [55, 38, 0] };
const TOMA = { en: [23, 25, 32], dedos: [-.23, .05, 1], palma: [-1, .17, -.26], polo: [38, 22, 1] };

// Segunda ronda, cambian de caja. Uno rodea el grupo por detrás. El otro
// espera a que le dejen sitio, así no cruzan los pies ni pisan las tablas.
function turno(q, i) {
  const t = TURNOS[i], a = t + ORDEN[q] * (i === 2 ? .97 : 1.59);
  return [a, t + 10.65 - ORDEN[q] * .09];
}
function papel(q) {
  const [x, z, r] = LUGAR[q], otro = LUGAR[CAMBIO[q]];
  const anda = [[.9, q === 'chiquitin' ? 4.96 : 4.66, [x, z]], [58.5, 63.6, FILA[q]]], mira = [[4.32, r], [63.34, FILA[q][2]]];
  if (otro) {
    const via = q === 'peque' ? [-.15, 105.17] : [-.15, 100.54];
    const cruce = q === 'peque' ? 1.05 : 0;
    anda.splice(1, 0, [18.28 + cruce, 24.14, via, otro], [37.19 + cruce, 43.13, via, [x, z]]);
    mira.splice(1, 0, [23.3, otro[2]], [42.42, r]);
  }
  const hace = TURNOS.flatMap((t, i) => {
    const [a, b] = turno(q, i);
    const mira = q === 'guia' || q === 'chiquitin' ? -.42 : .41;
    return [
      ...agacha(a), [TOMA, a - .9, a + .93, 1, 1], [ALZA, a + .43, b - .25, 1, 1],
      ['gira', t - .6, a + .5, .74 * mira], ['gira', a + .82, b - .65, mira],
      [V.abre, a + .8, b - .6, .6, 0], ['baila', t + 6.7, t + 9.1],
      ['brinca', t + 7.1 + .17 * ORDEN[q], i === 2 ? 3 : 2],
      ...agacha(b), [TOMA, b - .75, b + .68, 1, 1],
    ];
  });
  hace.push([APLAUDE, 55.87, 58.17], ['baila', 56, 58.11]);
  return [q, { anda, mira, hace }];
}
const ronda = juego(FIN, Object.fromEntries(Object.keys(LUGAR).map(papel)));
// Empiezan con la misma mano que levantaron tras tomar aire, la bajan
// al primer aviso y entonces salen caminando hacia sus cajones.
function senales(q, u, resto) {
  const h = ronda.hace(q, u, resto);
  if (u >= 0 && u < .78) {
    const i = CINCO.indexOf(q), k = 1 - paso(0, .78, u);
    h.manos = [capas([V.sube, k * .8 * (i % 2)]), capas([V.sube, k * (i ? .7 : 1)])];
  }
  return h;
}
export const PROPIO = { senales: { ...ronda, hace: senales } };

function cajon(m) {
  m.bloque(.94, .12, .45, '#78412b', { y: .065, r: .025 });
  for (const l of [-1, 1]) {
    m.bloque(.95, .32, .07, '#bd7742', { y: .188, z: l * .23, r: .025 })
      .bloque(.08, .36, .47, '#965436', { x: l * .45, y: .18, r: .02 })
      .bloque(.085, .36, .55, '#284955', { x: l * .31, y: .18, r: .025 })
      .esfera(.037, '#f3c564', { x: l * .31, y: .24, z: .27, n: 6 });
  }
}

// Las figuras se reconocen por el perfil incluso a contraluz.
function senal(m, i) {
  const aro = '#f6ce67', azul = '#1387a1', hilo = '#fff1dc';
  m.cil(.043, .055, .55, '#764431', { y: .085, n: 7 }).cil(.052, .05, .088, aro, { y: .16, n: 8 });
  if (!i) {
    const p = [[0,.22,.04],[.33,.83,.04],[-.33,.83,.04]];
    m.pon(new T.ExtrudeGeometry(new T.Shape(p.map(([x, y]) => new T.Vector2(x, y))), { depth: .065, bevelEnabled: false }), '#de5038', { z: -.033 });
    m.tubo([...p, p[0]], .037, hilo, { n: 5, tramos: 3 });
  } else if (i === 1) {
    m.pon(new T.TorusGeometry(.291, .084, 8, 21), azul, { y: .57 });
    for (const l of [-1, 1]) m.cil(.091, .091, .108, hilo, { x: l * .29, y: .57, n: 8 });
  } else if (i === 2) {
    for (const l of [-1, 1]) m.bloque(.14, .79, .073, l > 0 ? aro : '#de7a34', { y: .565, z: l * .045, rz: l * .79, r: .025 });
    m.esfera(.082, azul, { y: .565, z: .088, n: 9 });
  } else {
    m.torno([[.045, .38], [.17, .31], [.23, .06], [.29, .02], [.21, .04], [.16, .26], [.055, .31]], aro, { y: -.7, n: 15 });
    m.cil(.048, .058, .28, '#69432b', { y: -.26, n: 7 })
      .esfera(.086, '#885236', { y: -.707, n: 8 })
      .cil(.245, .26, .068, azul, { y: -.605, n: 14 });
  }
}

function equipo() {
  const que = [], puestos = Object.keys(LUGAR).map(q => {
    const r = LUGAR[q][2], cajita = pieza(cajon);
    const [a, b] = cajonDe(LUGAR[q]);
    const y = pisoAbajo(a, b), perro = q === 'peluche';
    cajita.position.set(a, y, b);
    cajita.rotation.y = r;
    const formas = Array.from({ length: perro ? 1 : 3 }, (_, i) => pieza(m => senal(m, perro ? 3 : i)));
    que.push(cajita, ...formas);
    return { q, cajita, formas, a, y, b, r, perro };
  });
  const mano = new T.Vector3();
  return { que, mueve(u, { palma, quien, hay }) {
    for (const { q, cajita, formas, a, y, b, r, perro } of puestos) {
      const aqui = !perro || (quien(q)?.obj.visible && quien(q).obj.position.z > 101 && quien(q).obj.position.x < 0 && quien(q).obj.position.x > -7);
      cajita.visible = aqui;
      cajita.scale.setScalar(hay);
      const ronda = +(u > 18) + +(u > 37), cual = ronda === 1 && CAMBIO[q] || q;
      const [t, f] = turno(cual, ronda);
      const alza = aqui ? entre(t - .32, t + .32, f - .32, f + .32, u) : 0;
      if (alza) palma(cual, 1, TOMA).getWorldPosition(mano);
      formas.forEach((o, i) => {
        const k = perro || ronda === i ? alza : 0;
        o.visible = aqui;
        o.position.set(a + (perro ? 0 : i - 1) * .25, y + (perro ? .72 : .23) * hay, b);
        if (k) o.position.lerp(mano, k);
        o.scale.setScalar(hay * ((perro ? .58 : .32) * (1 - k) + k));
        o.rotation.set(0, r, perro ? .24 * k * Math.sin(u * 11) : -k * (.43 + .1 * Math.sin(u * 4)));
      });
    }
  } };
}
export const SUYAS = { senales: equipo };
