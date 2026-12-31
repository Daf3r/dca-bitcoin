// (778) Las idas y vueltas se consultan también desde el planificador de entradas y salidas.
// Por eso el paso y el saludo solo dependen del segundo, nunca del cuadro anterior.
import { paseo } from './camina.js';
import { PISO } from './pueblo.js';
import { paso } from './util.js';
import { CAMINATAS } from './caminatas.js';

const { sin, cos, atan2, PI, min, max, abs, sign } = Math;
const IDA = 26,
  corto = a => atan2(sin(a), cos(a));

// Quienes suelen cruzar la plaza se paran alrededor de la fuente.
// Las dos calles quedan libres también para las vueltas y el portal.
const BORDES = {
  cartero: [-42.02, 101.14, 1.12],
  osezna: [-42.48, 108.61, 1.88],
  osezno: [-48.39, 108.36, 1.5],
  globero: [-48.51, 99.45, 1.11],
  abuela: [-40.24, 96.31, 0.62],
  panadera: [-33.4, 97.12, 0.11],
  maestra: [-19.55, 100.29, -1.01],
};
// En el primer plano, nadie asoma la cabeza por detrás de la pareja o el retablo.
// Se reparten a ambos lados de la fuente y del puesto de fruta, mirando a la función.
const GRADAS = {
  ...BORDES,
  cartero: [-50.76, 103.71, 1.68],
  abuela: [-43.08, 100.38, 1.13],
  panadera: [-21.04, 103.35, -1.54],
};
export function publico(estan, alrededor = GRADAS) {
  for (const [q, lugar] of Object.entries(alrededor)) {
    estan[q] ??= [...lugar, t => ({ propio: true, gira: 0.19 * sin(t * 0.74 + lugar[0]), mece: 0.14 * sin(t * 1.45 + lugar[1]) }), { suyo: true }];
  }
  return estan;
}

// En Navidad se deja un corredor al pie del portal. La curva se comprime solo
// dentro de las últimas losas y se conserva el horario de cada cruce.
function recorrido([q, inicio, rumbo, pasos, saludos], portal, talla) {
  let donde = inicio,
    giro = rumbo,
    desde = -1,
    pies = 0;
  const etapas = pasos.map(([t, vel, ruta, fin], j) => {
    const tramo = paseo([donde, ...ruta], vel);
    const ya = t - min(0.98, t - desde - 0.015),
      llega = t + tramo.dura;
    const sale = llega + min(1.08, (pasos[j + 1]?.[0] ?? IDA + 1) - llega - 0.8);
    const a = tramo.en(0)[2],
      b = tramo.en(tramo.dura)[2],
      largo = 2 * (talla / 3.55) * Math.sqrt(vel / 2.3);
    const parte = { t, tramo, ya, llega, sale, giro, fin, a, b, largo, pies };
    pies += tramo.largo / largo + (0.5 * (abs(corto(a - giro)) + abs(corto(fin - b)))) / PI;
    donde = ruta.at(-1);
    giro = fin;
    desde = sale;
    return parte;
  });
  let ultimo = 0;
  function en(u, s) {
    ultimo = u;
    const reloj = ((u % (IDA * 2)) + IDA * 2) % (IDA * 2),
      vuelta = reloj > IDA,
      v = (vuelta ? IDA * 2 - reloj : reloj) - 1;
    const k = etapas.find(p => v < p.sale) ?? etapas.at(-1);
    const [x, z, por, d, anda] = k.tramo.en(v - k.t);
    const a = paso(k.ya, k.t, v),
      b = paso(k.llega, k.sale, v),
      lado = vuelta ? PI : 0;
    const entrada = corto(k.a + lado - k.giro),
      salida = corto(k.fin - k.b - lado);
    const ry = v < k.t ? k.giro + a * entrada : por + lado + b * salida;
    const gira = (4 * (a * (1 - a) * abs(entrada) + b * (1 - b) * abs(salida))) / PI;
    const zanco = k.pies + d / k.largo + (0.5 * (a * abs(corto(k.a - k.giro)) + b * abs(corto(k.fin - k.b)))) / PI;
    const portalX = portal ? x - max(0, x + 36) * 0.308 : x;
    s.obj.position.set(portalX, PISO, z);
    s.obj.rotation.y = ry;
    const h = {
      propio: true,
      anda: paso(0, 1, max(anda, 0.5 * gira)),
      zanco: vuelta ? 2 * pies - zanco : zanco,
      gira: 0.34 * sin(PI * a) * sign(entrada) + 0.28 * sin(PI * b) * sign(salida),
      mece: 0.3 * (1 - anda) * sin(v * 1.4 + k.pies * 0.6),
    };
    for (const [ini, fin, brazo] of saludos) {
      const saluda = paso(ini - 0.15, ini + 0.47, v) * (1 - paso(fin - 0.46, fin + 0.16, v));
      if (!saluda) continue;
      // Las dos manos de la panadera y de la maestra sostienen la canasta
      // o el libro. Saludan con la cabeza sin dejar caer lo que traen.
      if (q === 'panadera' || q === 'maestra') {
        h.baja = 0.54 * saluda;
        h.gira += 0.37 * brazo * saluda;
      } else {
        h.saluda = saluda;
        h.brazo = q === 'cartero' ? -1 : brazo;
        h.brio = 0.53;
        h.aparta = 0.5 * saluda;
      }
    }
    if (q === 'musico') {
      h.afina = paso(3.39, 4.19, v) * (1 - paso(6.01, 6.82, v));
      h.toca = h.afina > 0.02 ? 0 : 1;
    }
    return h;
  }
  // (815) Dónde estará dentro de `w` segundos: la cámara de la tele se aparta antes de que pase.
  en.luego = w => {
    const reloj = (((ultimo + w) % (IDA * 2)) + IDA * 2) % (IDA * 2),
      v = (reloj > IDA ? IDA * 2 - reloj : reloj) - 1,
      k = etapas.find(p => v < p.sale) ?? etapas.at(-1),
      [x, z] = k.tramo.en(v - k.t);
    return { x: portal ? x - max(0, x + 36) * 0.308 : x, z };
  };
  return [portal ? inicio[0] - max(0, inicio[0] + 36) * 0.308 : inicio[0], inicio[1], rumbo, en, { suyo: true }];
}
export function paseos(de) {
  const todos = {};
  for (const [nombre, actores] of Object.entries(CAMINATAS))
    todos[nombre] = (dato = '') => {
      const estan = {};
      for (const actor of actores) {
        const q = actor[0],
          papel = recorrido(actor, dato.endsWith('/portal'), de[q].alto);
        if (q === 'osezna' && nombre === 'calleViernes') {
          const anda = papel[3];
          papel[3] = (u, s) => {
            const t = IDA - abs((u % (2 * IDA)) - IDA) - 1;
            return { ...anda(u, s), cielo: 0.68 * paso(6.5, 8, t) * (1 - paso(11.94, 13.44, t)) };
          };
        }
        estan[q] = papel;
      }
      return { alJuntarse: true, estan: publico(estan, BORDES) };
    };
  return todos;
}
