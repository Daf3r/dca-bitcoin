// (779) Una figura de madera por mes. El público ve la pista, el ensayo y la
// función con la misma caja del mes. En la reposición cambian los intérpretes
// o el vecino que da la entrada. Los gestos siguen el mecanismo, no otro reloj.
import { retablo } from './funciones.js';
import { TOMA as V } from './gestos.js';
import { PISO } from './pueblo.js';
import { paso } from './util.js';
import { publico } from './paseos-de-plaza.js';
import { saludoDeMeta } from './de-dos.js';

const { sin, cos, PI, max } = Math;
const PAPELES = [
  ['panadera', 'cartero'],
  ['maestra', 'osezna'],
  ['abuela', 'osezno'],
  ['pescador', 'osezno'],
  ['abuela', 'osezna'],
  ['maestra', 'cartero'],
  ['osezna', 'osezno'],
  ['musico', 'osezna'],
  ['osezno', 'maestra'],
  ['cartero', 'osezna'],
  ['tallador', 'osezno'],
  ['panadera', 'cartero'],
];
const baja = { en: [26, 24, 11], dedos: [0.24, -0.93, 0.25], palma: [-0.45, -0.2, -0.86], polo: [30, 26, 0] };
const pulso = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

// En los mecanismos con carro, la cuerda tiene que volver a recogerse antes
// de la siguiente salida. Un instante de reposo en ambos topes evita un salto.
export function tiempoDelTeatro(t, mes, fase) {
  if (fase === 0) return 0.158 * (1 - cos((PI * t) / 4));
  const dura = fase === 1 ? 12 : 8,
    vuelve = mes === 7 || mes === 12;
  const ciclo = dura + (vuelve ? 5 : 0),
    v = ((t % ciclo) + ciclo) % ciclo;
  if (v > dura) return 1 - paso(dura + 0.45, ciclo - 0.28, v);
  const u = v / dura;
  return fase === 1 ? u + 0.068 * sin(4 * PI * u) : u;
}

// Los caracoles retroceden sobre su guía para la vuelta siguiente. Sus
// animadores aplauden una sola vez, al cruzar la meta hacia delante.
function recoge(t, fase) {
  const ida = fase === 1 ? 12 : 8;
  return fase > 0 && t % (ida + 5) > ida;
}

function acompana(mes, j, otra, fase, x, z) {
  const lado = j ? -1 : 1,
    turno = otra ? 1 - j : j,
    ry = lado * 0.68;
  return [
    x,
    z,
    ry,
    (t, s) => {
      const u = tiempoDelTeatro(t, mes, fase),
        v = u - 0.082 * turno;
      const mira = pulso(u, 0.08, 0.27, 0.73, 0.97),
        abre = pulso(v, 0.12, 0.29, 0.61, 0.81);
      const ritmo = sin(PI * 8 * v) * abre;
      let alza = V.recibe,
        fuerza = abre,
        afuera = baja,
        otraMano = 0;
      const h = { propio: true, gira: lado * (0.15 + 0.41 * mira), mece: 0.16 * ritmo, cielo: 0.1 * mira };
      s.obj.position.set(x, PISO, z);
      s.obj.rotation.y = ry;
      switch (mes) {
        case 1: // La señal de silencio y la cola de dos puntas.
        case 12:
          alza = j ? V.sube : V.boca;
          fuerza = j ? pulso(v, 0.29, 0.47, 0.75, 0.9) : pulso(v, 0.02, 0.16, 0.46, 0.7);
          afuera = j ? V.sube : otra ? V.boca : V.panza;
          otraMano = j ? fuerza : abre;
          h.cielo = 0.45 * mira;
          if (mes === 12) h.baja = 0.59 * pulso(v, 0.69, 0.81, 0.87, 0.96);
          break;
        case 2:
          alza = afuera = V.alas;
          fuerza = otraMano = abre * (0.78 + 0.22 * cos(10 * PI * v));
          h.cielo = 0.48 * abre;
          break;
        case 3: {
          const peso = cos(PI * 5.1 * u) * (1 - paso(0.3, 0.864, u)) + paso(0.89, 1, u);
          alza = afuera = V.alas;
          otraMano = fuerza = mira;
          h.ladea = lado * 0.18 * peso * mira;
          h.baja = (0.21 + 0.23 * peso) * mira;
          break;
        }
        case 4: {
          // Dos pasos de lado y la pinza.
          const dos = paso(0.08, 0.25, v) + paso(0.31, 0.48, v) - paso(0.55, 0.7, v) - paso(0.77, 0.915, v);
          s.obj.position.x -= lado * 0.31 * dos;
          h.anda = sin(PI * dos) ** 2 * 0.66;
          h.zanco = dos * 0.54;
          alza = V.brindis;
          fuerza = pulso(v, 0.32, 0.51, 0.73, 0.87);
          h.mece = 0.31 * ritmo;
          break;
        }
        case 5:
          alza = j ? V.caja : V.recibe;
          afuera = j ? V.agarra : V.alas;
          otraMano = j ? abre : pulso(u, 0.51, 0.68, 0.81, 0.94);
          h.baja = (j ? 0.86 : 0.51) * pulso(v, 0.07, 0.26, 0.44, 0.71);
          h.ladea = lado * 0.13 * abre;
          break;
        case 6:
          alza = afuera = V.enfoca;
          fuerza = otraMano = abre;
          h.gira = lado * (0.12 + 0.32 * cos(2 * PI * u));
          h.cielo = 0.34 * mira;
          break;
        case 7:
          alza = V.recibe;
          fuerza = pulso(u, 0.15, 0.34, 0.47, 0.63);
          s.obj.rotation.y = lado * 0.308;
          h.gira = lado * 0.17 + 0.44 * (u - 0.5);
          h.baja = 0.39 * mira;
          afuera = V.sube;
          otraMano = recoge(t, fase) ? 0 : pulso(u, 0.58, 0.74, 0.81, 1);
          break;
        case 8: {
          const baile = pulso(v, 0.07, 0.19, 0.61, 0.77);
          h.zanco = 4 * v;
          h.anda = 0.51 * baile;
          h.mece = 0.92 * ritmo;
          h.baja = 0.98 * pulso(v, 0.67, 0.77, 0.81, 0.91);
          alza = afuera = V.alas;
          fuerza = otraMano = baile;
          if (turno === 1) s.obj.rotation.y += lado * 2 * PI * paso(0.21, 0.56, v);
          break;
        }
        case 9:
          alza = V.senala;
          fuerza = max(0.74 * pulso(v, 0.08, 0.16, 0.26, 0.31), pulso(u, 0.47, 0.6, 0.74, 0.87));
          afuera = V.boca;
          otraMano = turno ? pulso(v, 0.17, 0.28, 0.34, 0.44) : 0;
          h.gira = lado * (0.27 + 0.2 * ritmo);
          break;
        case 10: {
          const golpe = a => pulso(u, a, a + 0.028, a + 0.05, a + 0.1);
          alza = V.redoble;
          fuerza = turno ? golpe(0.29) : golpe(0.02) + golpe(0.15);
          afuera = V.boca;
          otraMano = pulso(v, 0.35, 0.44, 0.6, 0.76);
          h.baja = 0.5 * fuerza;
          h.cielo = 0.27 * otraMano;
          break;
        }
        case 11:
          alza = afuera = V.alas;
          otraMano = fuerza = mira * (0.68 + 0.32 * sin(8 * PI * u + turno * (1 - mira) * PI));
          h.ladea = lado * 0.13 * ritmo;
          break;
      }
      const dentro = [baja, alza, fuerza],
        fuera = [baja, afuera, otraMano];
      h.manos = j ? [dentro, fuera] : [fuera, dentro];
      return h;
    },
  ];
}

export function teatros({ pieza, invita, hoy, de }) {
  const cartel = {};
  for (let mes = 1; mes <= 12; mes++)
    cartel['retablo' + mes] = (dato = '') => {
      const [etapa, mundo] = dato.split('/').map(Number),
        fase = etapa % 3,
        otra = etapa >= 3;
      const elenco = [...PAPELES[mes - 1]];
      if (mes === 3 && otra) elenco[0] = 'panadera';
      if (mes === 11) {
        // Por la mañana el tallador ocupa la cabina amarilla.
        if (hoy().hora < 17.5) elenco[0] = 'maestra';
        else invita('tallador', { alto: 3.48 });
      }
      const x = mes === 7 ? -31.67 : -33.04,
        z = 102.76;
      const estan = {};
      for (let j = 0; j < 2; j++) {
        const px = mes === 7 ? -37.88 + ((j ? 1 : -1) * 1.19 * de[elenco[j]].alto) / (j ? 2.68 : 2.66) : x + (j ? 4.93 : -4.93);
        estan[elenco[j]] = acompana(mes, j, otra, fase, px, z + 1.13);
      }
      let caja;
      return {
        alJuntarse: true,
        estan: publico(estan),
        saca() {
          caja = pieza(
            'teatro del mes ' + mes,
            () => {
              const { root, en } = retablo(mes, mundo || 0);
              root.userData.funcion = en;
              return root;
            },
            x,
            PISO,
            z
          );
          return [caja];
        },
        mueve(t) {
          caja.userData.funcion(tiempoDelTeatro(t, mes, fase));
        },
        remata:
          mes === 7
            ? t => {
                if (recoge(t, fase)) return;
                const u = tiempoDelTeatro(t, mes, fase);
                saludoDeMeta(de, -37.88, z + 1.13, pulso(u, 0.58, 0.77, 0.81, 1));
              }
            : undefined,
      };
    };
  return cartel;
}
