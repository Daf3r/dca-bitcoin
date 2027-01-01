// La guardia se pide después de pintar la portada. El lugar de cada
// oficio lo fija su apoyo del barco, incluso cuando la hamaca se mece.
import * as T from 'three';
import { embarca } from './guiones-mundo.js';
import { barcoDe } from './ladera.js';
import { hay } from './aparte.js';
import { atiende, toca } from './oficios-de-mar.js';
import { relevos, panecillo, LIBRO } from './relevos.js';
import { enTierra, lecciones, recuerdos } from './lecciones.js';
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
  const mazo = pieza('mazo'), pesas = [pieza('pesa de babor'), pieza('pesa de estribor')];
  const tubo = pieza('catalejo'), hoja = pieza('página del cuento'), atril = pieza('atril de lectura');
  // Vuelven al banco y a la tarima cuando la tripulación está en tierra,
  // comiendo o de relevo. No dejamos una pesa suspendida al cambiar la hora.
  const utiles = [[mazo, 'ferran'], [pesas[0], 'zeno'], [pesas[1], 'zeno'], [tubo, 'ulises'], [hoja, 'runa'], [atril, 'runa']];
  const deja = utiles.filter(([o]) => o).map(([o, quien]) => {
    const s = ellos.find(a => a.quien === quien);
    const p = o.position.clone(), q = o.quaternion.clone();
    return ausentes => {
      if (ausentes && enSuPuesto(s)) return;
      o.position.copy(p);
      o.quaternion.copy(q);
      o.scale.setScalar(1);
    };
  });
  return { anclas, semana: barco?.semana ?? mazo?.userData.semana, columpio: pieza('columpio'),
    rueda: pieza('rueda'), tubo, hoja, atril, mazo, pesas, descansa(ausentes) { for (const baja of deja) baja(ausentes); } };
}

// El mismo dibujo de piel, contorno y sombra para todos los de una talla.
// El grosor de la línea se conserva también al acercar la cámara. El grupo
// solo reúne mallas. Cada brazo, cara y objeto sigue con sus propios huesos.
function* porTalla(grupo, gente) {
  // Mantener juntas las figuras próximas permite dejar fuera del encuadre
  // un rincón entero. Cada índice cabe en dos bytes hasta los 65 535 vértices.
  const tallas=[];
  for(const s of [...gente].sort((a,b)=>(a.puesto?.x??0)-(b.puesto?.x??0))) {
    const n=s.obj.children.find(o=>o.isSkinnedMesh).geometry.attributes.position.count;
    let grupoDePie=tallas.find(g=>g.alto===s.alto && g.puntos+n<=65535);
    if(!grupoDePie) {
      grupoDePie={alto:s.alto,puntos:0,lote:juntos(grupo,s.alto/100),actores:[]};
      tallas.push(grupoDePie);
    }
    grupoDePie.actores.push(s);
    grupoDePie.puntos+=n;
  }
  for (const { lote, actores } of tallas) {
    lote.arma(actores);
    yield;
  }
  return ojo => {
    for (const { lote, actores } of tallas) {
      for (const s of actores) if (s.obj.visible) s.talla.copy(s.obj.scale);
      lote.pon(actores, ojo);
    }
  };
}

// (920) Se arma por turnos, un oso en cada uno y con un respiro entre medio. Los catorce de una vez detenían
// la página medio segundo. Mientras tanto no hay nadie; con todo quieto se hace de una.
export function guardianes() {
  const grupo = new T.Group(), nadie = () => [];
  grupo.name = 'Tripulación de las Islas';
  grupo.visible = false;
  let turno = -9;
  const guardia = {
    grupo, ellos: [], monte: [], visitantes: [], retratos: nadie, alToque: nadie, caras: nadie, primerPlano() {}, compra() {},
    entera() { while (!pasos.next().done); },
    mueve(t, op) {
      if (op.deUna) guardia.entera();
      else if (Math.abs(t - turno) < .07) return;
      else pasos.next();
      turno = t;
      if (guardia.visita) guardia.mueve(t, op); // ya es la de verdad
    },
  }, pasos = arma(guardia);
  return guardia;
}

function* arma(guardia) {
  const { grupo } = guardia, ellos = [];
  for (const [i, o] of OFICIOS.entries()) {
    ellos.push(tripulante(o, i));
    yield;
  }
  const monte = vecinosDeMonte();
  yield;
  grupo.add(...ellos.map(s => s.obj), monte.grupo);
  const deCasa = [...ellos, ...monte.ellos], punto = new T.Vector3();
  const coloca = yield* porTalla(grupo, deCasa);
  let proa, anterior, desfase, compra = -99, hoy, fecha, llego;
  const visitas = reciben(grupo), cambio = () => { guardia.nuevo = true; };
  const descanso = relevos(grupo, cambio);
  const visita = lecciones(grupo, ellos, cambio, ojo => {
    // La familia mueve al invitado después de los oficios. En una foto
    // de la lección tampoco puede quedar en el aire lo que llevaba.
    proa?.descansa(true);
    coloca(ojo);
  });
  Object.assign(guardia, {
    ellos, visita, monte: monte.ellos, visitantes: visitas.gente,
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
      guardia.segundo = seg;
      const noche = h < 6 || h >= 18, aviso = seg % 39, ritmo = Math.sin(seg * 7.2);
      const saludo = Math.max(entre(.1, .7, 2.7, 3.5, t - compra), dia.meta ? entre(.2, .9, 3.1, 3.8, seg % 7) : 0);
      // El archivo se baja después de pintar. Crecen uno tras otro en su
      // puesto, como en los relevos, en vez de aparecer de golpe.
      llego = op.deUna || t < llego ? t - 9 : llego ?? t;
      const entra = op.entra = i => paso(.12 * i, .12 * i + 1.3, t - llego);
      if (monte.mueve(t, op, saludo)) guardia.nuevo = true;
      if (!fecha || hoy !== dia.hoy) {
        hoy = dia.hoy;
        fecha = Math.floor(Date.parse((hoy ?? '2027-01-01') + 'T12:00:00Z') / 864e5);
      }
      const libre = !dia.circense && !dia.meta && !dia.santo && lluvia < .7 && h >= 7.75 && h < 17.5;
      const ahora = { ojo: op.ojo, seg, noche, aviso, ritmo, saludo, lluvia, t, h, dia: fecha, libre, entra, ratos: dia.hermanos?.ratos };
      // El puesto siempre se prepara antes que los hermanos. El mismo oso
      // puede bajarse después, cuando conocemos las patitas de este cuadro.
      guardia.pueblo ??= hay('los-diez')?.encuentros(guardia, proa, { toca, atiende, coloca, cambio, panecillo, recuerdos, LIBRO });
      guardia.pueblo?.reloj(t, dia);
      const vecino = visitas.deDia(t, dia, ahora, cambio);
      ahora.visita = vecino?.quien;
      descanso.prepara();
      proa?.descansa();
      visita.prepara(ahora, vecino);
      let espera = false;
      for (const [i, s] of ellos.entries()) {
        if (enTierra(s, ahora)) continue;
        const fuera = lluvia >= .85 && !['santi', 'runa', 'marina'].includes(s.quien);
        const k = fuera ? 0 : entra(i) * paso(0, 2.5, (h - s.entra) * 3600) * paso(0, 2.5, (s.sale - h) * 3600);
        s.k = k;
        s.obj.visible = k > 0;
        if (s.obj.visible) {
          s.obj.scale.setScalar(k * s.alto / 100);
          if (descanso.ocupa(s, t, proa ?? {}, ahora)) continue;
          if (guardia.pueblo?.reserva(s, ahora)) espera = true;
          else atiende(s, t, proa ?? {}, ahora);
        }
      }
      // Si se comparte la tarea, la familia completa este lote en el
      // mismo cuadro. Los huesos se copian una sola vez, tras el contacto.
      if (!espera) coloca(op.ojo);
    },
    caras: () => [...ellos, ...visitas.gente].filter(s => s.obj.visible).map(s => s.huesos[2].localToWorld(s.cara.set(0, 21, 20))).concat(monte.caras()),
    compra(t) { compra = t; },
  });
  grupo.traverse(o => { o.layers.mask = grupo.layers.mask; }); // sin reflejo en el agua, como pide montar.js
  guardia.nuevo = grupo.visible = true;
}
