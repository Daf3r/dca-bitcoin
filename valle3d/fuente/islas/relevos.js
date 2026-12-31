// De dos en dos y por turnos. El timonel y el cocinero quedan de guardia.
// En la mesa, el patio y la biblioteca se usan los asientos del barco.
// El mismo oso puede bajar a dar su lección sin dejar otro en cubierta.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { toca } from './oficios-de-mar.js';
import { PISO } from './pueblo.js';
import { PUESTOS } from './puestos.js';
import { capas, entre } from './tres-lugares.js';
import { Modelo, paso } from './util.js';

const { cos, sin } = Math;
const TURNO = ['ferran', 'marina', 'lucho', 'zeno', 'bruno', 'tobi', 'runa', 'ulises'];
const banco = nombre => PUESTOS.find(p => p.mano === nombre);
const [A, B, C, D] = PUESTOS.filter(p => p.mano === 'plato');
const SILLAS = [[banco('jarra'), A, C, banco('panera')], [banco('jarra'), B, D, banco('panera')]];
const MESA = { en: [23, 42.5, 24], dedos: [-.15, .04, .92], palma: [-.87, -.29, -.1], polo: [36, 25, -1] };
const TOMA = { en: [21, 43.5, 35], dedos: [-.51, .04, .92], palma: [-.2, .92, -.16], polo: [37, 21, 3] };
// Altura del guante en el molde y apoyo por unidad de pan, medidos
// desde el agarre. La pezuña y el guante de Ferran tienen perfiles distintos.
const GUANTE = {
  ferran: [3.4, .177], marina: [.5, .189], lucho: [1.2, .148], zeno: [0, .213],
  bruno: [.34, .21], tobi: [0, .14], runa: [.42, .192], ulises: [-.49, .2],
};
const CABOS = { en: [33, 43, 1], dedos: [-.08, .98, -.12], palma: [-.97, -.13, .19], polo: [37, 28, -9] };
const CORREO = { rincon: 'correo', x: -40.82, y: PISO, z: 111.25, ry: 1.05 };
export const LIBRO = { en: [18, 30, 34], dedos: [-.38, .25, .89], palma: [-.99, .04, -.08], polo: [36, 26, 2] };
const punto = new T.Vector3();

export function panecillo(de) {
  const m = new Modelo();
  m.esfera(.165, ['#a7572d', '#f9d991'], { sx: 1.32, sy: .86, n: 12, de });
  for (const l of [-1, 0, 1]) {
    const x = l * .084, y = .145 - .016 * Math.abs(l);
    m.tubo([[x - .035, y - .039, .093], [x, y, 0], [x + .035, y - .039, -.093]], .013, '#f8e0ac', { n: 4, tramos: 5, de });
  }
  return enCapa(arma(m));
}

function comen(s, t, { seg, saludo }, silla, pan) {
  // Quien ocupa una cabecera recoge las botas al pasar la bandeja.
  if (silla === 0 || silla === 3) s.obj.position.x += (silla === 0 ? -1 : 1) * .106;
  const c = (seg + 20 - silla * 2.92) % 20;
  const levanta = entre(.75, 1.61, 7.3, 8.24, c);
  const bocado = Math.max(entre(2, 2.78, 3.49, 4.24, c), entre(5, 5.76, 6.1, 6.83, c));
  const platica = entre(9.12, 10.14, 13.9, 14.85, c), escucha = entre(14.4, 15, 18.9, 19.77, c);
  const lado = silla % 2 ? -1 : 1;
  s.anima(t, {
    asienta: 1, patalea: .23 * platica, saluda: saludo, brazo: -1, aparta: .44,
    mece: .18 * platica * sin(c * 4.6), ladea: .09 * lado * escucha,
    baja: .29 * levanta - .11 * bocado + .12 * escucha * (1 + sin(c * 3.9)),
    gira: lado * (.55 * platica - .41 * escucha) + .1 * sin(c * 1.57),
    manos: [capas([MESA, 1 - platica], [V.abre, .65 * platica]), capas([TOMA, 1 - platica], [MESA, platica])],
  });
  const k = entre(.63, 1.12, 7.8, 8.37, c);
  if (!k) return;
  const o = pan(silla);
  const mano = s.bocado ??= s.da(1, new T.Object3D(), TOMA);
  const e = s.obj.scale.x, [guante, base] = GUANTE[s.quien];
  const queda = k * s.k * (1 - .24 * paso(3.36, 3.71, c) - .25 * paso(5.99, 6.36, c));
  const alza = guante * e + base * queda;
  mano.getWorldPosition(o.position);
  o.position.y += alza;
  // Acerca el pan al hocico que gira sin despegarlo de la mano.
  // La muñeca sigue debajo del bocado, incluso cuando queda la mitad.
  if (bocado) {
    const torso = s.huesos[1], brazo = s.anima.brazos[1];
    const labio = s.huesos[2].localToWorld(punto.set(1.6, 8.3, 32.2 + .165 * queda / e));
    const ajuste = torso.worldToLocal(labio).sub(torso.worldToLocal(o.position));
    brazo.meta.addScaledVector(ajuste, bocado);
    brazo.polo.y += 9 * bocado;
    s.anima.llega(brazo);
    mano.getWorldPosition(o.position);
    o.position.y += alza;
  }
  o.rotation.y = s.obj.rotation.y;
  o.scale.setScalar(queda);
  o.visible = true;
}

function escuchan(s, t, { hoja, seg, saludo }) {
  const c = (seg + s.fase * .4) % 20;
  const sorprende = entre(1.4, 2.25, 4.77, 5.65, c), lee = paso(.3, 1.84, hoja?.rotation.z ?? 0);
  s.anima(t, {
    asienta: 1, patalea: .14 + .24 * sorprende,
    gira: -.63 + .19 * lee + .13 * sin(t * .92), ladea: .063 * cos(c),
    baja: .21 * (1 - lee), cielo: .17 * sorprende,
    manos: [0, 1].map(() => capas([V.panza, .64], [V.boca, .87 * sorprende], [V.abre, saludo])),
  });
}

function patio(s, t, { seg, saludo }, columpio) {
  const angulo = columpio?.rotation.x ?? 0;
  if (s.actual.pivote) {
    // Se sienta un poco adelantado, con el borde del gorro ante los dos
    // cabos. El pivote es el de la tabla, también cuando amaina el viento.
    s.obj.translateZ(.45);
    s.obj.rotateY(-.1);
    s.obj.translateX(-.046);
    s.obj.translateY(.08); // el peso descansa en el cojín, por encima de la duela
    s.anima(t, {
      asienta: 1, patalea: .38 + .7 * Math.abs(angulo),
      cielo: .05 * (1 + sin(seg)), mece: .08 * sin(t * 1.23),
      gira: .04 + .08 * sin(.6 * t) + .03 * saludo, manos: [CABOS, CABOS],
    });
    // Al apoyarse en los cabos inclina el tronco. El gorro y las puntas
    // de las astas quedan por delante aun en el extremo de cada vuelo.
    s.huesos[1].rotation.x += .21;
    if (columpio) for (const l of [-1, 1]) {
      columpio.localToWorld(punto.set(.93 * l, -4.42, -.024 * l));
      toca(s, +(l > 0), punto, [0, .99, -.07], [-l, .01, .05], 1, 2.54);
    }
  } else {
    const c = seg % 14, alza = entre(.42, 1.18, 3.41, 4.29, c);
    const palma = entre(5.43, 6.17, 10.13, 10.73, c);
    s.obj.rotateY(-.44);
    s.anima(t, {
      gira: -.83 + .29 * angulo, cielo: .21 + .34 * Math.abs(angulo),
      mece: .36 * palma * sin(seg * 4.1), saluda: Math.max(alza, saludo), brazo: -1,
      manos: [0, 1].map(() => capas([[V.junta, V.abre, .17 + .14 * sin(seg * 9.4)], palma])),
    });
  }
}

// En el correo el chiquitín y el pequeño piden que les aúpen. Runa
// responde levantando la mano al tercer salto y consulta el libro al bajar.
// La carta del cartero se queda con el de la camisita hasta la librería.
function saludaRuna(s, t, c, saludo) {
  const u = (c + 2) % 11;
  const hola = entre(2.65, 3.38, 5.68, 6.38, u), mira = entre(6.73, 7.41, 9.24, 10.1, u);
  s.suelta(1);
  s.anima(t, {
    gira: .63 - .67 * mira + .14 * sin(t), baja: .38 * mira,
    cielo: .11 * hola, mece: .21 * sin(t * 2.1), ladea: .047 * mira,
    saluda: Math.max(hola, saludo), brazo: 1, aparta: .37,
    manos: [LIBRO, capas([V.panza, mira])],
  });
}

// De mañana y por la noche se intercambian los bancos. Los días libres
// tienen también un turno en el columpio antes de bajar a la plaza.
function sitio(q, { seg, dia, visita, lluvia, libre, ratos }) {
  const h = seg / 3600;
  if (lluvia >= .65) return;
  if (q === 'runa' && libre && h >= 11 && h < 12) {
    const correo = ratos?.find(([r]) => r === 'cartero');
    if (correo) return { a: correo[1] * 3600 + 35, b: correo[2] * 3600 - 22, p: CORREO };
  }
  const fin = (dia + 4) % 7 === 6 || (dia + 4) % 7 === 0;
  if ((h >= 12.49 && h < 13.51) || (h >= 18.19 && h < 19.52)) {
    const cena = +(h >= 18), lado = (dia + cena) % 2, i = TURNO.indexOf(q);
    if (i < 0) return;
    const j = i % 4, turno = (+(i > 3) + lado) % 2;
    const a = (cena ? 18.2 : 12.5) * 3600 + turno * (cena ? 2352 : 1800) + j * 1.7;
    return { a, b: a + (cena ? 2112 : 1758), p: SILLAS[turno][j], silla: j };
  }
  if (h > 13.53 && h < 14.47 && (q === 'tobi' || (q === 'marina' && visita !== 'dalia'))) {
    return { a: 13.55 * 3600 + (q === 'marina' ? 2.3 : 0), b: 14.43 * 3600, p: banco(q === 'tobi' ? 'atlas' : 'lámina') };
  }
  if (!(q === 'tobi' || (q === 'lucho' && visita !== 'nilo'))) return;
  const manana = fin && h > 7.3 && h < 8.05;
  if (manana || (h >= 16 && h < 17.62)) {
    return { a: (manana ? 7.35 : 16.03) * 3600 + (q === 'lucho' ? 3 : 0), b: (manana ? 8.03 : 17.56) * 3600, p: banco(q === 'tobi' ? 'cuerdas' : 'duela') };
  }
}

export function relevos(grupo, cambia) {
  const panes = [];
  const pan = i => {
    if (!panes[i]) {
      panes[i] = panecillo();
      grupo.add(panes[i]);
      cambia();
    }
    return panes[i];
  };
  return {
    prepara() { for (const o of panes) if (o) o.visible = false; },
    ocupa(s, t, barco, ahora) {
      s.actual = s.puesto;
      const junto = sitio(s.quien, ahora);
      if (!junto || ahora.seg < junto.a || ahora.seg > junto.b) return false;
      const { a, b, p, silla } = junto;
      const llega = Math.min(ahora.seg - a, b - ahora.seg), esta = llega > 1.53;
      const k = esta ? paso(1.53, 2.71, llega) : 1 - paso(0, 1.07, llega);
      s.k *= k;
      s.obj.scale.multiplyScalar(k);
      s.obj.visible = s.k > 0;
      if (!esta || !s.obj.visible) return !s.obj.visible;
      s.suelta(0);
      s.actual = p;
      const base = barco.anclas?.get(p);
      if (base) {
        base.getWorldPosition(s.obj.position);
        base.getWorldQuaternion(s.obj.quaternion);
      } else {
        s.obj.position.set(p.x, p.y, p.z);
        s.obj.rotation.set(0, p.ry, 0);
      }
      if (p.postura === 'sentado') s.obj.translateY(.05);
      if (silla !== undefined) comen(s, t, ahora, silla, pan);
      else if (p === CORREO) saludaRuna(s, t, ahora.seg - a + 35, ahora.saludo);
      else if (p.rincon === 'biblioteca') escuchan(s, t, { ...ahora, hoja: barco.hoja });
      else patio(s, t, ahora, barco.columpio);
      return true;
    },
  };
}
