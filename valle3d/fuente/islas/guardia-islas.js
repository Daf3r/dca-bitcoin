// La guardia se pide después de pintar la portada. El lugar de cada
// oficio lo fija su apoyo del barco, incluso cuando la hamaca se mece.
import * as T from 'three';
import { embarca } from './guiones-mundo.js';
import { barcoDe } from './ladera.js';
import { atiende } from './oficios-de-mar.js';
import { relevos } from './relevos.js';
import { enTierra, lecciones } from './lecciones.js';
import { vecinosDeMonte } from './vecinos-de-monte.js';
import { reciben } from './visitas-del-puerto.js';
import { oso } from './osos.js';
import { PUESTOS } from './puestos.js';
import { enSuPuesto, encuadraPuesto } from './primeros-planos.js';
import { OFICIOS } from './ropa-de-mar.js';
import { entre } from './tres-lugares.js';
import { paso } from './util.js';
import { juntos } from './vecindad-junta.js';
export { visten } from './ropa-de-mar.js';

// [primera guardia, relevo, segundos que tarda en llegarles la señal]
const RUTA = {
  ulises: [5, 21.94, 0], jiro: [5, 22, 2.2], lucho: [5.78, 21.98, 4.6],
  marina: [5.86, 21.75, 6.7], santi: [5.58, 21.9, 9], tobi: [6.1, 20.62, 11.2],
  ferran: [6.88, 20.88, 13.6], zeno: [6.72, 21, 16], bruno: [7.2, 21.62, 18.1], runa: [6.92, 21.8, 20.4],
};
function tripulante([q, nombre, oficio], i) {
  const puesto = PUESTOS.find(p => p.oficio === oficio), fase = i * 1.43;
  const s = oso(q, { alto: puesto.talla, fase });
  s.obj.name = nombre;
  s.obj.visible = false;
  const [entra, sale, demora] = RUTA[q];
  return Object.assign(s, { nombre, puesto, fase, entra, sale, demora, k: 0, cara: new T.Vector3() });
}

function referencias(escena, ellos) {
  const barco = barcoDe(escena), casco = barco?.grupo ?? escena.getObjectByName('Islas del cielo');
  if (!casco) return;
  const pieza = nombre => casco.getObjectByName(nombre);
  // Cuatro taburetes se llaman «plato». En una entrada diferida la
  // identidad de los objetos también puede ser distinta. La posición de
  // montaje distingue los apoyos fijos y los móviles tienen nombre único.
  const anclas = new Map();
  for (const p of PUESTOS) {
    const i = barco?.puestos.findIndex(q => q.x === p.x && q.y === p.y && q.z === p.z);
    const nombre = p.rincon + ' · ' + p.mano;
    const base = barco?.anclas[i] ?? (p.pivote ? pieza(nombre) : casco.children.find(o =>
      o.name === nombre && o.position.x === p.x && o.position.y === p.y && o.position.z === p.z));
    if (base) anclas.set(p, base);
  }
  for (const s of ellos) s.ancla = anclas.get(s.puesto);
  return { anclas, semana: barco?.semana, columpio: pieza('columpio'), rueda: pieza('rueda'), tubo: pieza('catalejo'), hoja: pieza('página del cuento') };
}

// El mismo dibujo de piel, contorno y sombra para todos los de una talla.
// El grosor de la línea se conserva también al acercar la cámara. El grupo
// solo reúne mallas. Cada brazo, cara y objeto sigue con sus propios huesos.
function porTalla(grupo, gente) {
  const tallas = new Map();
  for (const s of gente) {
    if (!tallas.has(s.alto)) tallas.set(s.alto, { lote: juntos(grupo, s.alto / 100), actores: [] });
    tallas.get(s.alto).actores.push(s);
  }
  for (const { lote, actores } of tallas.values()) lote.arma(actores);
  return ojo => {
    for (const { lote, actores } of tallas.values()) {
      for (const s of actores) if (s.obj.visible) s.talla.copy(s.obj.scale);
      lote.pon(actores, ojo);
    }
  };
}

export function guardianes() {
  const grupo = new T.Group(), ellos = OFICIOS.map(tripulante);
  grupo.name = 'Tripulación de las Islas';
  const monte = vecinosDeMonte();
  grupo.add(...ellos.map(s => s.obj), monte.grupo);
  const deCasa = [...ellos, ...monte.ellos], punto = new T.Vector3();
  const coloca = porTalla(grupo, deCasa);
  let proa, anterior, desfase, compra = -99, hoy, fecha;
  const visitas = reciben(grupo), cambio = () => { guardia.nuevo = true; };
  const descanso = relevos(grupo, cambio);
  const visita = lecciones(grupo, ellos, cambio, coloca);
  const guardia = {
    grupo, ellos, visita, monte: monte.ellos, visitantes: visitas.gente,
    retratos: () => ellos.filter(enSuPuesto).map(s => ({ id: s.quien, nombre: s.nombre, oficio: s.puesto.oficio })),
    primerPlano: (...a) => encuadraPuesto(ellos, ...a),
    // Cada uno conserva su nombre aunque cambie de puesto. En el relevo
    // no se pulsa a quien ya entró ni a quien queda detrás de la cámara.
    alToque(cam) {
      if (!grupo.visible || !grupo.parent) return [];
      return deCasa.concat(visitas.gente).filter(s => {
        if (!s.obj.visible || s.obj.scale.y < .005 * s.alto) return false;
        const z = punto.copy(s.obj.position).project(cam).z;
        return z >= -1 && z <= 1;
      });
    },
    mueve(t, op) {
      const { h, dia } = op;
      if (!grupo.parent) return;
      if (!proa) {
        embarca(grupo.parent, this);
        proa = referencias(grupo.parent, ellos);
      }
      // La hora puede estar fijada en el Libro. Se sigue el reloj del
      // motor entre cambios, sin inventar una segunda hora de salida.
      if (h !== anterior) {
        if (anterior == null || Math.abs(h * 3600 - t - desfase) > .5) desfase = h * 3600 - t;
        anterior = h;
      }
      const seg = t + desfase, lluvia = dia.tiempo?.lluvia || 0;
      const noche = h < 6 || h >= 18, aviso = seg % 39, ritmo = Math.sin(seg * 7.2);
      const saludo = Math.max(entre(.1, .7, 2.7, 3.5, t - compra), dia.meta ? entre(.2, .9, 3.1, 3.8, seg % 7) : 0);
      if (monte.mueve(t, op, saludo)) guardia.nuevo = true;
      if (!fecha || hoy !== dia.hoy) {
        hoy = dia.hoy;
        fecha = Math.floor(Date.parse((hoy ?? '2027-01-01') + 'T12:00:00Z') / 864e5);
      }
      const libre = !dia.circense && !dia.meta && !dia.santo && lluvia < .7 && h >= 7.75 && h < 17.5;
      const ahora = { ojo: op.ojo, seg, noche, aviso, ritmo, saludo, lluvia, t, h, dia: fecha, libre, ratos: dia.hermanos?.ratos };
      const vecino = visitas.deDia(t, dia, ahora, cambio);
      ahora.visita = vecino?.quien;
      descanso.prepara();
      visita.prepara(ahora, vecino);
      for (const s of ellos) {
        if (enTierra(s, ahora)) continue;
        const fuera = lluvia >= .85 && !['santi', 'runa', 'marina'].includes(s.quien);
        const k = fuera ? 0 : paso(0, 2.5, (h - s.entra) * 3600) * paso(0, 2.5, (s.sale - h) * 3600);
        s.k = k;
        s.obj.visible = k > 0;
        if (s.obj.visible) {
          s.obj.scale.setScalar(k * s.alto / 100);
          if (!descanso.ocupa(s, t, proa ?? {}, ahora)) atiende(s, t, proa ?? {}, ahora);
        }
      }
      coloca(op.ojo);
    },
    caras: () => [...ellos, ...visitas.gente].filter(s => s.obj.visible).map(s => s.huesos[2].localToWorld(s.cara.set(0, 21, 20))).concat(monte.caras()),
    compra(t) { compra = t; },
  };
  return guardia;
}
