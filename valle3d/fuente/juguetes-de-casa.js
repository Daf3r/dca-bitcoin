// (777) El molino canta, la panadera amasa y la veleta sigue el último paso de las aves.
import * as T from 'three';
import { marimba, obrador, veleta } from './moldes-del-pueblo.js';
import { mecanismo, montaPiezas, PI, tau, taller } from './moldes-de-casa.js';
import { TALLER_ORILLA } from './mundo.js';
import { arranca, paso } from './util.js';

const NOTAS = ['Do', 'Re', 'Mi', 'Sol', 'La'];

// La altura la decide el contorno real de la leva en el plano YZ. Por cada
// vértice, Y cos(a) + Z sen(a) = −.025 en la cara de abajo del seguidor.
// El más alto fija el apoyo. En reposo, la lámina de madera para el mazo.
export function asiento(perfil, angulo) {
  const c = Math.cos(angulo), s = Math.sin(angulo);
  let a = 0;
  for (const p of perfil) {
    const y = p.y * c - p.z * s - .118;
    if (y <= -.025) continue;
    const z = p.y * s + p.z * c + .23;
    a = Math.min(a, -Math.atan2(y, z) - Math.asin(.025 / Math.hypot(y, z)));
  }
  return a;
}

function molino({ materia, nota, suena }) {
  const molde = marimba(), eje = molde.getObjectByName('Eje X · rueda y cinco levas');
  const mazos = NOTAS.map((_, i) => molde.getObjectByName('Balancín ' + (i + 1)));
  const leva = eje.getObjectByName('Leva'), vertices = leva.geometry.attributes.position;
  leva.updateMatrix();
  const perfil = Array.from({ length: 10 }, (_, i) => new T.Vector3().fromBufferAttribute(vertices, i).applyMatrix4(leva.matrix));
  const { grupo, partes: [, rueda, ...brazos] } = montaPiezas(molde, [eje, ...mazos], materia);
  let tecla = 0;
  const toca = (k) => {
    nota.value = tecla = k;
    suena('marimba', k);
    return NOTAS[k - 1];
  };
  function ruedaYLevas(u, calma) {
    const giro = -tau * (.4 + (u === 1 ? 0 : arranca(u, .16, .16)));
    rueda.rotation.x = giro;
    for (let i = 0; i < 5; i++) {
      const anterior = brazos[i].rotation.x;
      const ahora = asiento(perfil, giro + tau * i / 5);
      brazos[i].rotation.x = ahora;
      if (u > 0 && !calma && anterior < 0 && ahora === 0) toca(i + 1);
    }
  }
  ruedaYLevas(0, false);
  const instrumento = mecanismo(grupo, 3.2,
    (k, calma) => k >= 1 && k <= 5 ? toca(k) : calma ? toca(tecla % 5 + 1) : '',
    ruedaYLevas, () => tecla ? NOTAS[tecla - 1] : 'Cinco jícaras junto al molino.');
  return { instrumento, notas: NOTAS,
    tecla(p) {
      const i = Math.round((p.x + .96) / .391);
      return p.z > -.41 && p.y > .4 && p.y < 1.82 && i >= 0 && i < 5 ? i + 1 : 0;
    },
  };
}

// Dos articulaciones comparten el mismo movimiento en ambos lados. La mano
// viaja con el asa mientras que hombro y codo giran sin estirar la manga.
function pan({ materia }) {
  const molde = obrador(), busca = (n) => molde.getObjectByName(n);
  const { root, pie, palo, bronce } = taller('Repisa de la panadería');
  pie('Tablero de pan', [.09, -.08, -.225], [3.2, .16, 1.93], 'nogal');
  for (const x of [-1.31, 1.43]) {
    palo('Brazo de la repisa', [x, -.72, -2.17], [x, -.121, .433], .075, bronce);
    palo('Tirante de la repisa', [x, -.098, -2.17], [x, -.098, -.858], .079, bronce);
  }
  molde.add(root);
  const hombros = new T.Group(), codos = new T.Group(), manos = new T.Group();
  for (const [pieza, nombre, y, z] of [[hombros, 'Hombros', 1.231, -.182], [codos, 'Codos', 1.266, .029], [manos, 'Las dos manos', 1.221, .331]]) {
    pieza.name = nombre;
    pieza.position.set(0, y, z);
    molde.add(pieza);
  }
  for (const brazo of [busca('Brazo izquierdo'), busca('Brazo derecho')]) {
    for (const p of [...brazo.children]) {
      (p.name === 'Antebrazo' ? codos : ['Dedito', 'Pulgar', 'Mitón'].includes(p.name) ? manos : hombros).attach(p);
    }
  }
  const { grupo, partes: [, manivela, cara, rodillo, manga, codo, palma] } = montaPiezas(molde, [
    busca('Manivela exterior · eje X'), busca('Cabeza · giro Y'), busca('Rodillo · eje X'), hombros, codos, manos,
  ], materia);
  const a = Math.hypot(.035, .211), b = Math.hypot(.045, .302);
  const a0 = Math.atan2(.035, .211), b0 = Math.atan2(-.045, .302);
  let amasado = false;
  const instrumento = mecanismo(grupo, 2.8, () => { amasado = true; }, (u) => {
    const t = tau * paso(0, 1, u), v = .5 - .5 * Math.cos(2 * t);
    const z = -.062 * v, y = .046 * (Math.sqrt(1 - (z / .168) ** 2) - 1);
    const d = Math.hypot(.513 + z, -.01 + y);
    const A = Math.atan2(-.01 + y, .513 + z) + Math.acos((a * a + d * d - b * b) / (2 * a * d));
    const Y = a * Math.sin(A), Z = a * Math.cos(A), B = Math.atan2(-.01 + y - Y, .513 + z - Z);
    manga.rotation.x = a0 - A;
    codo.position.set(0, 1.231 + Y, -.182 + Z);
    codo.rotation.x = b0 - B;
    palma.position.set(0, 1.221 + y, .331 + z);
    rodillo.position.set(0, 1.164 + y, .36 + z);
    rodillo.rotation.x = z / .079;
    manivela.rotation.x = 2 * t;
    cara.rotation.x = .035 + .105 * v;
    cara.rotation.z = .06 * Math.sin(t);
  }, () => amasado ? 'El rodillo estira la masa entre las dos manos.' : 'En la panadería, la masa espera.');
  return { instrumento };
}

function aves({ materia }) {
  const molde = veleta();
  const { grupo, partes: [, flecha] } = montaPiezas(molde, [molde.getObjectByName('Flecha de paso · eje Y')], materia);
  let rumbo = 0, visto = false;
  const instrumento = mecanismo(grupo, 2.9, () => { visto = true; }, (u) => {
    flecha.rotation.y = rumbo + PI * paso(0, .37, Math.min(u, 1 - u));
  }, () => (visto ? 'En abril al norte, en octubre al sur. ' : '') + 'Último paso al ' + (rumbo ? 'norte.' : 'sur.'));
  return { instrumento, fecha(dia) {
    const mes = dia.hoy?.slice(5) ?? '';
    const pasan = dia.temporada?.azacuanes;
    rumbo = (pasan ? pasan === 'norte' : mes >= '04-01' && mes < '10-10') ? PI : 0;
    flecha.rotation.y = rumbo;
  } };
}

export const talleres = [
  { id: 'pan', titulo: 'Pan de juguete', tocar: 'Amasar', crea: pan, x: -34.88, z: 94.81, y: 1.945, s: .37, alto: 1.3, perfil: .18, eleva: 1.89, largo: 6.4 },
  { id: 'aves', titulo: 'Por dónde vuelven', tocar: 'Cambiar el rumbo', crea: aves, x: 17.28, z: 75.35, y: 12.514, s: .75, alto: 1.5, perfil: .36, eleva: .08 },
  { id: 'molino', titulo: 'El molino que toca', tocar: 'Mover la rueda', crea: molino, ...TALLER_ORILLA, y: -.045, giro: -.54, s: .887, alto: 1.25 },
];
