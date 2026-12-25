// El valle en tres dimensiones: arma la escena, la ilumina, mueve la cámara y la pinta. La página la pone quien lo monta: la demostración
// (`principal.js`) o la app (`app/static/paisaje-3d.js`).
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { aGatas } from './a-gatas.js';
import { acampada, zetas } from './acampada.js';
import { agua, UA } from './agua.js';
import { ajuste, NIVELES } from './ajuste.js';
import { caminoEncendido, halos, refugios, rio } from './camino.js';
import { cielo, nubes, UC, UN } from './cielo.js';
import { companero, NOMBRES } from './companero.js';
import { detalles } from './detalle.js';
import { faroles as delSendero } from './faroles.js';
import { luces } from './luces.js';
import { clima } from './clima.js';
import { MIRADOR_CONCURSO } from './concurso.js';
import { MIRADOR_CINE } from './cine.js';
import { MIRADOR_CUENTOS } from './cuentos.js';
import { MIRADOR_PALMAS } from './palmas.js';
import { daLaHora, huellas, nevada, relojDeTorre, vaho } from './detalles.js';
import { F, HORIZONTE, OJO } from './encuadre.js';
import { cofreEnterrado, FUERA } from './cofre.js';
import { franja } from './franjas.js';
import { BASE, ESCUELA, letrasDeEscuela, PARED, PISO_E } from './escuela.js';
import { familia } from './familia.js';
import { LISTAS, mezclaHoras, luzDelPaso } from './horas.js';
import { incursion } from './incursion.js';
import { vidaDelAgua } from './laguna.js';
import { lejania } from './lejania.js';
import { MIRADOR_OBRA } from './cuadrilla.js';
import { MIRADOR } from './fogata.js';
import { fugaces, mirador } from './geminidas.js';
import { LAMPARAS, mate, U } from './materiales.js';
import { PISO, pueblo } from './pueblo.js';
import { MIRA_PESCA, pesca } from './pesca.js';
import { miraRockola, ROCKOLA, rockola } from './rockola.js';
import { rockolaCalla } from '../../app/static/rockola.js';
import { materialSuelo } from './suelo.js';
import { carpa, sitioParada } from './parada.js';
import { guardaSombras } from './sombras.js';
import { enElCable, ESTACION, teleferico } from './teleferico.js';
import { enCabina } from './en-cabina.js';
import { enGlobo } from './en-globo.js';
import { globo } from './globo.js';
import { temporada } from './temporada.js';
import { AGUA, altura, camino, enCamino, enLargo, largos, mallaTerreno, PARADAS, rellanos } from './terreno.js';
import { estacion, MIRADOR_ANDEN } from './forasteros.js';
import { MIRADOR_BARQUITOS } from './barquitos.js';
import { tren, viaducto } from './tren.js';
import { papelillos } from './enseres-ano.js';
import { cabeAnimal, DIARIO } from './guiones.js';
import { MOMENTO, momentos } from './momentos.js';
import { hayCirco } from './camina.js';
import { circo, MIRADOR_CIRCO } from './circo.js';
import { huerto, MIRADOR_HUERTO } from './huerto.js';
import { solar } from './obra.js';
import { ARBOL, cohetes, NACE, navidad } from './navidad.js';
import { calidad } from './osos.js';
import { acompana, chispas, PIE, salida } from './pelicula.js';
import { mezcla, Modelo, obra, olvida, paso, tope } from './util.js';
import { vegetacion } from './vegetacion.js';
import { vida } from './vida.js';
import { visitas } from './visitas.js';
import { letreros } from './letreros.js';

const reposo = matchMedia('(prefers-reduced-motion: reduce)');

/** Los momentos que sabe contar la plaza, por turno de la app: los del calendario y los de un día corriente. */
export const TURNOS = { ...MOMENTO, ...DIARIO };

/**
 * Monta el valle en un lienzo. Quien lo llama pone la página: el tamaño (`caja`), los rótulos y los controles.
 * @param {HTMLCanvasElement} lienzo
 * @param {{ caja: () => [number, number], hilo?: () => Worker, entero?: boolean, hora?: string, vista?: string, t?: number, foto?: boolean, fijo?: boolean, ver?: number[], gl?: WebGL2RenderingContext,
 *   margen?: () => [number, number], pie?: () => number, marcas?: number[], letreros?: { a: number, cifra: string, dia: string, rango: number }[], parada?: number, altitud?: number, campos?: number, nivel?: number, semanas?: number[], companero?: string, alAjustar?: (nivel: number) => void, alPintar?: () => void, alCambiar?: () => void, alPerder?: () => void }} op
 */
export async function montar(lienzo, op) {
  const FOTO = Boolean(op.foto), { alPintar, alCambiar, alPerder } = op;
  const espera = () => new Promise((f) => (FOTO ? f() : requestAnimationFrame(() => setTimeout(f, 0))));
  // En un teléfono o una tableta está todo, pero cuesta menos: menos cortes en lo redondo, sombras y reflejo más espaciados y treinta cuadros
  // por segundo parejos; y el bosque va por franjas, para no dibujar lo que cae fuera de la pantalla. Un iPhone se quedaba en quince.
  const LIGERO = op.ligero ?? (!FOTO && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900);
  if (LIGERO) { obra.detalle = 0.6; calidad.detalle = 0.5; }
  const r = new T.WebGLRenderer({ canvas: lienzo, context: op.gl, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = T.CustomToneMapping;
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  r.shadowMap.autoUpdate = false;
  r.info.autoReset = false;
  await espera();
  const e = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 4, 4200);
  /** Lo pequeño no hace falta en el espejo del agua. */
  const sinEspejo = (...l) => l.forEach((o) => o.traverse((h) => { if (!h.isLight) h.layers.set(1); }));
  const tiempo = clima();
  e.add(cielo(), nubes(), tiempo);
  const suelo = new T.Mesh(mallaTerreno(), materialSuelo());
  suelo.castShadow = suelo.receiveShadow = true;
  const ref = refugios(), enc = caminoEncendido(), linternas = delSendero(), ri = rio();
  e.add(suelo, lejania(), enc, linternas, ri, ref.malla, ref.vidrio, ref.banderas, halos(ref.halos, '#ffb04a', 0.6));
  await espera();
  const veg = vegetacion(LIGERO ? 5 : 3);
  e.add(veg);
  await espera();
  const pue = pueblo(), aula = letrasDeEscuela(), cofre = cofreEnterrado(PISO);
  e.add(pue, aula.malla, cofre.grupo);
  await espera();
  const via = viaducto(), tr = tren(), lag = vidaDelAgua(), osos = vida(), gente = familia(osos, pue.userData.casas);
  e.add(via, tr, lag, osos.grupo, halos([via.userData.farol, ...via.userData.focos], '#ffb04a', 0.6));
  await espera();
  const altoPunto = { value: 900 }, rel0 = relojDeTorre(), nev = nevada(altoPunto, Object.fromEntries(osos.todos.map((s) => [s.quien, s]))), vah = vaho(osos.todos), hue = huellas(camino);
  // (511) Quien sube con «Tú», (512) la acampada de la noche en que se llega a una meta y sus zetas.
  const yo = osos.todos.find((s) => s.quien === 'tu'), compa = companero(yo), zzz = zetas();
  sinEspejo(nev, vah, hue, compa.grupo);
  const roc = rockola(); // (601)
  sinEspejo(roc.grupo);
  const pes = pesca({ osos }); // (606)
  e.add(rel0, nev, vah, hue, compa.grupo, zzz, roc.grupo, pes.grupo);
  const vis = visitas(osos, lag.userData), tel = teleferico(), epo = temporada(), bib = solar(), hue2 = huerto(), cir = circo(), est = estacion(), delMuelle = osos.todos.find((s) => s.quien === 'pescador').obj;
  e.add(vis.grupo, tel, epo.grupo, bib.grupo, hue2.grupo, cir.grupo, est.grupo);
  const gat = aGatas({ osos, vis, estorbos: () => mom?.estorbos ?? [], seVe: (p) => { v3.set(...p).project(cam); return v3.z < 1 && Math.abs(v3.x) < 1.06 && Math.abs(v3.y) < 1.1; } }); // (560)
  e.add(gat.grupo);
  op.alArmar?.({ e, osos, r, cam }); // el estudio de las fotos (postales.mjs) añade aquí lo suyo
  const cabi = enCabina({ tel, arboles: veg.userData.troncos, alPoner: sinEspejo }); // (561)
  const glo = globo({ alPoner: sinEspejo }), eng = enGlobo({ glo, arboles: veg.userData.troncos, cumbre: rellanos.cumbre }); // (562)
  e.add(glo.grupo);
  /** Quién va en la cabina amarilla. Con alguien subido no se cambia de vecino. */
  const vecino = (q) => { if (cabi.fase === 'no') sinEspejo(...(tel.userData.lleva(q) ?? [])); };
  vecino('tallador');
  sinEspejo(pue, osos.grupo, gat.grupo, tel, ref.vidrio, ...veg.userData.menudo);
  const lago = agua(16, 16);
  e.add(lago);
  cam.layers.enable(1);
  lago.getReflectionCamera(cam).layers.set(0);
  [[-47.6, 4.5, 95.6, 13], [-36.9, 4.5, 95.7, 13], [-29.1, 4.5, 95.6, 13], [-22.4, 4.5, 97.3, 13], [-55.6, 4.5, 107.5, 13], [-19.2, 4.5, 105.4, 12], [-44.2, 3.3, 96.6, 9], [-36.9, 4.5, 70, 14],
    ...['cabana', 'torre', 'cumbre'].map((k) => [rellanos[k].x, rellanos[k].y + 2.6, rellanos[k].z + 2.6, 9]), via.userData.farol.map((v, i) => (i === 3 ? 10 : v)), lag.userData.farol, ...osos.faroles].forEach((l, i) => LAMPARAS[i].set(...l));

  const faroles = luces(osos, () => mom?.estorbos ?? []);
  e.add(faroles.grupo);
  const FAROL_DEL_TREN = LAMPARAS[11].clone(), LAMPARA6 = LAMPARAS[6].toArray(), LAMPARA7 = LAMPARAS[7].toArray();

  // ── «Tú»: hasta dónde llega lo recorrido ──
  const luzTu = LAMPARAS[15], campos = Math.min(3, Math.max(1, op.campos ?? 3));
  let altitud = op.altitud ?? 0.7, tu = enCamino(altitud, campos), sube = null;
  let avisos = null, deAvisos = '';
  /** (489) Los letreros de las etapas que se pasaron: a qué altitud, la cifra y el día. */
  function ponLetreros(lista = []) {
    const de = JSON.stringify(lista);
    if (de === deAvisos) return;
    deAvisos = de;
    if (avisos) { e.remove(avisos.G); avisos.destruye(); }
    avisos = letreros(lista.map((q, i) => ({ ...q, i, s: enCamino(q.a, campos).s })), largos, veg.userData.troncos, tu);
    avisos.hasta(tu.s);
    e.add(avisos.G);
  }
  /** (509) Las semanas del libro, de la más vieja a la de ahora: 1 si hubo compra, 0 si no. Cada una tiene su farol, repartidas por lo subido. */
  let semanas = op.semanas;
  const reparte = () => linternas.reparte(semanas, enCamino(viaje?.a ?? sube?.a ?? altitud, campos).s);
  /** Enciende el camino hasta «Tú». Con `t`, los faroles que se prenden dan un destello. */
  function enciende(t) {
    U.uTu.value = tu.s;
    linternas.hasta(tu.s, t);
    avisos?.hasta(tu.s);
  }
  function ponTu(anda = 0) {
    enciende(anda > 0 ? reloj : undefined);
    osos.ponTu(tu, anda);
    luzTu.set(tu.p.x + 0.8, tu.p.y + 3.4, tu.p.z + 3.6, 7);
  }
  /** (510) La cámara baja con «Tú» y sube a su paso: de un campo a otro, por fases (`sigueViaje`). @type {any} */
  let viaje = null, pausado = false, destruido = false;
  let reloj = op.t || 0;
  reparte();
  ponTu();
  ponLetreros(op.letreros);
  // Una señal de piedra clara en cada etapa grande del camino.
  if (op.marcas?.length) {
    const m = new Modelo();
    for (const a of op.marcas) {
      const { p, t } = enCamino(a, campos), ry = Math.atan2(t.x, t.z);
      m.en({ x: p.x, y: p.y, z: p.z, ry }, () => {
        m.bloque(2.1, 0.12, 0.42, '#f7e7c2', { y: 0.2, r: 0.04 });
        for (const x of [-1.5, 1.5]) m.bloque(0.42, 1.15, 0.42, '#e9d7ae', { x, y: 0.5, r: 0.07 }).bloque(0.56, 0.18, 0.56, '#c98a3c', { x, y: 1.1, r: 0.05 });
      });
    }
    const marcas = new T.Mesh(m.geometria(), mate());
    marcas.castShadow = marcas.receiveShadow = true;
    e.add(marcas);
  }

  // (484) La película del ascenso. Quien la cuenta (app/static/pelicula-3d.js) dice hasta dónde va «Tú», qué hora es y qué toma toca; aquí se
  // llega poco a poco, para que ni el oso ni la cámara ni la luz den tirones. Las etapas y los campamentos se encienden cuando él pasa.
  /** @type {{ alto: number, luz: number | null, plaza: number, abre: number, deprisa?: boolean } | null} */
  let guia = null;
  let brio = 0; // a cuánto va «Tú», en metros por segundo
  const chi = chispas(altoPunto), iza = U.uIza.value, ETAPAS = (op.marcas ?? []).map((a) => enCamino(a, campos).s);
  e.add(chi);
  const tomaDe = ({ plaza, abre }) => {
    let t = acompana(tu.s, as);
    if (plaza > 0) t = entrePoses(t, salida(as, tu.s), plaza);
    return abre > 0 ? entrePoses(t, portada(), abre) : t;
  };
  /** Cuánto se acerca en un rato a lo que toca: `prisa`, por segundo. */
  const cerca1 = (dt, prisa) => (reposo.matches ? 1 : 1 - Math.exp(-dt * prisa));
  function subePelicula(dt, deUna = false) {
    const meta = Math.max(PIE, enCamino(guia.alto, campos).s), falta = meta - tu.s, desde = tu.s, corre = guia.deprisa || reposo.matches;
    if (deUna || (corre && reposo.matches)) { brio = 0; tu = enLargo(meta); }
    else {
      // Va andando: si una compra lo manda lejos, aprieta el paso, pero no vuela. Al mover el deslizador, sí llega enseguida.
      const tanto = corre ? 400 : mezcla(11, 5, guia.plaza); // en la plaza sale despacio
      brio += (tope(falta * (corre ? 6 : 2.4), -tanto, tanto) - brio) * (1 - Math.exp(-dt * (corre ? 20 : 7)));
      const s = tu.s + brio * dt;
      if (Math.abs(falta) < 0.02 || (s - meta) * falta > 0) { tu = enLargo(meta); brio = 0; } else tu = enLargo(s);
    }
    const v = Math.abs(brio), anda = paso(0.5, 3.5, v) * (1 - paso(18, 36, v));
    U.uTu.value = tu.s;
    linternas.hasta(tu.s, corre || deUna ? undefined : reloj);
    osos.ponTu(brio < -0.5 ? { ...tu, t: tu.t.clone().negate() } : tu, anda);
    luzTu.set(tu.p.x + 0.8, tu.p.y + 3.4, tu.p.z + 3.6, 7);
    if (anda > 0) pisadas(desde, tu.s, tu.s < desde);
    const pasa1 = (s) => !corre && !deUna && desde < s && tu.s >= s;
    for (const s of ETAPAS) if (pasa1(s)) chi.salta(enLargo(s).p, 1);
    izaBanderas(dt, deUna || corre, pasa1);
  }
  /** Cada bandera sube cuando «Tú» llega a su campamento, y con ella se encienden sus ventanas. Fuera de la película, todas arriba. */
  function izaBanderas(dt, deUna, pasa1 = () => false) {
    [['x', 'cabana'], ['y', 'torre']].forEach(([k, nombre], i) => {
      const s = PARADAS[i + 1] - 1, va = !guia || guia.abre > 0.5 || tu.s >= s ? 1 : 0;
      ponBandera(i, deUna ? va : iza[k] + Math.sign(va - iza[k]) * Math.min(dt / 1.6, Math.abs(va - iza[k])));
      if (pasa1(s)) chi.salta(v3.copy(rellanos[nombre]).setZ(rellanos[nombre].z + 2.4), 1.9);
    });
  }
  /** Cuánto ha subido la bandera de la cabaña (0) o la de la torre (1), y con ella su luz. */
  function ponBandera(i, v) {
    iza[i ? 'y' : 'x'] = v;
    LAMPARAS[8 + i].w = Math.max(0.01, 9 * v);
    ref.banderas.userData.pano.castShadow = iza.x === 1 && iza.y === 1;
  }
  /** Lleva la película a un punto; `deUna`, sin transición. `null`: se acabó, y todo vuelve a ser la portada. */
  function rueda(g, deUna = false) {
    cortaViaje();
    const empieza = !guia && g;
    guia = g;
    if (g) {
      if (empieza || deUna) { subePelicula(0, true); pose = tomaDe(g); if (g.luz !== null) actual = luzDelPaso(g.luz % 24); }
      if (g.luz !== null) pasa = g.luz % 24;
      else pasaElDia(null);
    } else {
      brio = 0;
      tu = enCamino(altitud, campos);
      ponTu();
      izaBanderas(0, true);
      chi.visible = false;
      pasaElDia(null);
      pose = vista(cual);
    }
    if (parada) parada.malla.visible = !g || g.abre > 0.3;
    luzParada.w = parada?.malla.visible ? 7 * parada.s : 0.01;
    pide();
  }

  // ── (510) La cámara te acompaña ──
  /** Lo que dura cada parte, en segundos: baja con «Tú», sube a su paso (según lo que haya que subir), lo celebra y vuelve a la portada. */
  const VIAJE = { baja: 1.7, llega: 1.5, vuelve: 1.7 }, PISA = 9;
  const sinPrisa = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
  /**
   * «Tú» baja unos pasos por lo ya subido y vuelve a subir hasta la altitud `a`, con la cámara a su lado; los faroles se prenden cuando pasa.
   * @returns {{ llega: Promise<void>, acaba: Promise<void>, salta: () => void } | null} `null` si ahora no se puede: entonces llega de una vez.
   */
  function viaja(a) {
    if (reposo.matches || FOTO || guia || libre || cual !== 'portada' || pausado || !viva) return null;
    cortaViaje();
    sube = null;
    const fin = enCamino(a, campos).s, desde = tu.s, bajo = Math.max(PIE, Math.min(desde, fin - PISA));
    viaje = { a, fin, desde, bajo, t: 0, fase: 'baja', pose, sube: tope((fin - bajo) / 2.9, 2.4, 4.6) };
    const llega = new Promise((f) => { viaje.llego = f; }), acaba = new Promise((f) => { viaje.acabo = f; }), este = viaje;
    reparte();
    pide();
    return { llega, acaba, salta: () => { if (viaje === este) saltaViaje(); } };
  }
  /** Quien toca la pantalla no espera: «Tú» ya llegó y la cámara vuelve. */
  function saltaViaje() {
    if (viaje.fase === 'vuelve') return;
    tu = enLargo(viaje.fin);
    altitud = viaje.a;
    ponTu();
    Object.assign(viaje, { fase: 'vuelve', t: 0, pose, corto: true });
    viaje.llego();
    pide();
  }
  /** Se acabó ya: alguien pide otra vista, otro día o el valle se para. */
  function cortaViaje() {
    if (!viaje) return;
    const v = viaje;
    altitud = v.a;
    tu = enCamino(altitud, campos);
    viaje = null;
    ponTu();
    pose = vista(cual);
    tP = 1;
    v.llego();
    v.acabo();
  }
  function sigueViaje(dt) {
    const v = viaje, pasa1 = (k) => { v.fase = k; v.t = 0; v.pose = pose; };
    v.t += dt;
    if (v.fase === 'baja') {
      const u = tope(v.t / VIAJE.baja), antes1 = tu.s;
      tu = enLargo(mezcla(v.desde, v.bajo, paso(0.08, 0.95, u)));
      enciende();
      osos.ponTu({ ...tu, t: tu.t.clone().negate() }, v.desde - v.bajo > 0.5 ? paso(0.05, 0.18, u) * (1 - paso(0.86, 0.97, u)) : 0);
      pisadas(antes1, tu.s, true);
      pose = entrePoses(v.pose, acompana(tu.s, as), sinPrisa(u));
      if (u === 1) pasa1('sube');
    } else if (v.fase === 'sube') {
      const u = tope(v.t / v.sube), antes1 = tu.s;
      // Arranca y frena; en medio, siempre al mismo paso.
      tu = enLargo(mezcla(v.bajo, v.fin, u < 0.12 ? (u * u) / 0.2112 : u > 0.88 ? 1 - ((1 - u) ** 2) / 0.2112 : (u - 0.06) / 0.88));
      ponTu(paso(0, 0.06, u) * (1 - paso(0.93, 1, u)));
      pisadas(antes1, tu.s, false);
      pose = entrePoses(pose, acompana(tu.s, as), cerca1(dt, 9));
      if (u === 1) {
        altitud = v.a;
        ponTu();
        yo.toque = reloj;
        compa.toca(reloj);
        chi.salta(tu.p, 1);
        linternas.aviva(semanas ? semanas.length - 1 : -1, reloj, 2.6);
        v.llego();
        pasa1('llega');
      }
    } else if (v.fase === 'llega') {
      const cerca = acompana(tu.s, as);
      cerca.fov *= 1 - 0.06 * paso(0, 1, v.t / VIAJE.llega);
      pose = entrePoses(pose, cerca, cerca1(dt, 9));
      if (v.t >= VIAJE.llega) pasa1('vuelve');
    } else {
      const u = tope(v.t / (v.corto ? 0.7 : VIAJE.vuelve));
      pose = entrePoses(v.pose, portada(), sinPrisa(u));
      if (u === 1) { viaje = null; if (faltaParada) { encuadra(0); cam.updateMatrixWorld(); plantaParada(); } v.acabo(); }
    }
  }

  // ── La próxima parada ──
  let faltaParada = false;
  /** @type {any} */
  let parada = null;
  let altoParada = op.parada;
  const luzParada = LAMPARAS[14];
  /** Cómo buscar un hueco para una carpa desde los metros `desde`, vista desde la portada de ahora: para cada tamaño, el mejor. `mas`: lo que tampoco debe pisar. */
  function buscaSitio(desde, mas = []) {
    const unidad = Math.abs(enPantalla(tu.p, 4, 0)[0] - enPantalla(tu.p)[0]) / 4;
    // Lo que no debe pisar, en la pantalla: el centro y medio ancho y medio alto en metros. «Tú» y su rótulo, los refugios, sus banderas y sus cifras.
    const cerca = [[enPantalla(tu.p, 0, 4.4), 3.6, 4.6], [enPantalla(tu.p, 6.2, 3.1), 2.2, 1], ...[['cabana', 0, 2, 4, 2.6], ['torre', 0, 3, 2.6, 3], ['cumbre', 0, 2, 4, 3], ['osos', 0, 2.4, 6, 3.6], ['cabana', 5.6, 6, 1.8, 1.4], ['torre', 4.4, 8, 1.8, 1.4], ['cumbre', -1, 6.6, 1.8, 1.4]].map(([k, a, b, w, h]) => [enPantalla(rellanos[k], a, b), w, h]),
      [proyecta('c100k'), 2.6, 0.9], [proyecta('c1M'), 1.8, 0.9], [enPantalla(ESTACION, 0, 3), 4.4, 5], [enPantalla(new T.Vector3(ESCUELA[0], PISO_E, ESCUELA[1]), 0, 3), 4.8, 3.8], [enPantalla(new T.Vector3(PARED[0], BASE, PARED[1]), 0, 1.7), 4, 2.4], ...mas];
    // Los árboles que quedan más cerca de la cámara: ninguno debe taparla.
    const copas = veg.userData.troncos.map(([x, y, z, t]) => {
      const p = new T.Vector3(x, y, z), [px, py] = enPantalla(p);
      return [px, py, py - enPantalla(p, 0, t * 4.4)[1], t * unidad * 0.9, p.distanceTo(cam.position)];
    }), rayo = new T.Vector3(), q = new T.Vector3();
    return (s) => sitioParada(desde, s, veg.userData.troncos, (x, y, z) => {
      const [px, py] = enPantalla(new T.Vector3(x, y, z), 0, 2);
      let c = px < 40 || px > an - 40 || py < (op.margen?.()[0] ?? 0) + 30 ? 60 : 0;
      const lejos = q.set(x, y, z).distanceTo(cam.position);
      for (const [a, b, h, w, d] of copas) if (d < lejos && Math.abs(a - px) < w + 1.7 * s * unidad && b > py - 1.5 * s * unidad && b - h < py + 1.2 * s * unidad) c += 5;
      // Por detrás, montaña: contra el cielo se vería postiza.
      for (const [alto, pena] of [[1.2, 14], [2.6, 9], [4.3, 5]]) {
        q.set(x, y + alto * s, z);
        rayo.copy(q).sub(cam.position).normalize();
        let k = 0;
        while (k < 26 && altura(q.x, q.z) < q.y) { q.addScaledVector(rayo, 2.4); k++; }
        if (k === 26) c += pena;
      }
      for (const [[a, b], w, h] of cerca) {
        const dx = w + 2.1 * s - Math.abs(px - a) / unidad, dy = h + 2.5 * s - Math.abs(py - b) / unidad;
        if (dx > 0 && dy > 0) c += 6 + 30 * Math.min(1, dx / w, dy / h);
      }
      return c;
    });
  }
  /** Planta la carpa donde quepa, vista desde la portada de ahora; si ya está ahí, no la toca. */
  function plantaParada() {
    // Con la cámara de paseo no se sabe qué taparía: se espera a que vuelva.
    faltaParada = Boolean(viaje);
    if (viaje) return;
    const base = as < 1 ? 1.3 : 1, desde = altoParada === undefined ? 0 : Math.max(enCamino(altoParada, campos).s, tu.s + 3), busca = buscaSitio(desde);
    // Arriba, donde la montaña es estrecha, cabe una más chica.
    let sitio = altoParada === undefined ? null : busca(base), s = base;
    const mi = rellanos.mirador, alli = enPantalla(mi, 0, 2);
    if (sitio?.c !== undefined || altoParada !== undefined) if (!(sitio?.c < 14) && as >= 1.2 && tu.p.y > mi.y - 9) { sitio = { c: 0, x: mi.x, y: mi.y + 0.1, z: mi.z, firme: true }; s = 0.94; }
    for (const k of [0.82, 0.68]) if (altoParada !== undefined && !(sitio?.c < 14)) {
      const otro = busca(base * k);
      if (otro && otro.c + 2 < (sitio?.c ?? 1e9)) { sitio = otro; s = base * k; }
    }
    if (parada && sitio && parada.s === s && parada.sitio.x === sitio.x && parada.sitio.z === sitio.z) return;
    if (parada) {
      e.remove(parada.malla);
      parada.malla.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    }
    parada = null;
    luzParada.set(0, -99, 0, 1);
    if (!sitio) return;
    const malla = carpa(sitio, s);
    e.add(malla);
    parada = { sitio, s, malla, p: new T.Vector3(sitio.x, sitio.y, sitio.z) };
    luzParada.set(sitio.x + 1.2 * s, sitio.y + 2 * s, sitio.z + 2.6 * s, 7 * s);
    espejo = 0;
    pide();
  }

  // ── (512) La noche en la parada ──
  const campamento = acampada(osos, () => {
    const base = as < 1 ? 1.3 : 1, busca = buscaSitio(Math.max(0, tu.s - 5), parada ? [[enPantalla(parada.p, 0, 2), 3.4 * parada.s, 3.6 * parada.s]] : []);
    let mejor = null;
    for (const k of [1, 0.82, 0.68]) { const sitio = busca(base * k); if (sitio && (!mejor || sitio.c + 3 < mejor.sitio.c)) mejor = { sitio, s: base * k }; if (mejor?.sitio.c < 14) break; }
    return mejor;
  }, (p, ancho, otros) => {
    const m = Math.abs(enPantalla(p, 4, 0)[0] - enPantalla(p)[0]) / 4, [x, y] = enPantalla(p, 0, 2.4);
    if (x < 3 * m || x > an - 3 * m) return false;
    // Ni encima de otro (`w`, lo que ocupa a cada lado, en metros), ni metido en un refugio.
    return !otros.some(({ p: q, w }) => { const [a, b] = enPantalla(q, 0, 2.4); return Math.abs(a - x) < (ancho + w) * m && Math.abs(b - y) < (ancho + w + 0.4) * m; }) && !['cabana', 'torre'].some((k) => { const [a, b] = enPantalla(rellanos[k], 0, 2.4); return Math.abs(a - x) < 5 * m && Math.abs(b - y) < 4.6 * m; });
  });
  e.add(campamento.grupo);
  let acampa = '';
  // ── (532) Las Gemínidas ──
  const cieloAbierto = mirador(osos), lluviaE = fugaces();
  let gem = 0, desfase = 0, ultimo = null;
  /** Los segundos de la hora, para que todos vean la misma estrella: los del reloj de la app, sin los saltitos de preguntarlo cada poco. */
  const segundo = () => (((reloj + desfase) % 3600) + 3600) % 3600;
  e.add(cieloAbierto.grupo, lluviaE);

  // ── La época: se arma la primera vez que hace falta; el resto del año no pesa ──
  let dia = {}, nav = null, mom = null, cielos = null, petalos = null;
  const fiesta = { value: 0 }, ancho = { value: new T.Vector2(-165, 130) };
  /**
   * Lo que toca hoy: `cohetes`, de 0 a 1, entra poco a poco; `turno`, el momento del pueblo (cielo.js); `tren` y `reyes`, lo que dura días;
   * `tiempo`, la lluvia, el viento y lo demás de clima.js; `luna`, su fase (0 nueva, 0.5 llena);
   * `gato`, dónde se escondió hoy (gato.js); `fauna`, la visita del claro; `animal`, el que marca la hora en la plaza, y `teleferico`, si viaja.
   * @param {{ gato?: string, fauna?: string, animal?: string, teleferico?: boolean, navidad?: boolean, regalos?: boolean, cohetes?: boolean | number, turno?: string, tren?: boolean, reyes?: number | null }} d
   */
  const ajustaNav = () => {
    altoPunto.value = r.domElement.height / 2;
    for (const a of [...(nav?.puntos ?? []), ...(cielos ? [cielos.userData.alto] : []), ...(mom ? mom.alto : [])]) a.value = r.domElement.height / 2;
    // En vertical se mira hacia la derecha del lago: los cohetes se abren ahí.
    for (const a of [nav?.ancho, cielos && ancho]) a?.value.set(...(as < 1 ? [20, 170] : [-165, 130]));
  };
  /** Qué toca en la plaza: la fiesta de una meta manda; luego lo del calendario, y si es un día cualquiera, lo del precio. */
  /** Los momentos que ya llenan la plaza: esos días los faroles se encienden sin ronda. */
  const EN_GRANDE = new Set(['meta', 'posada', 'cena', 'misa', 'doce', 'finde', 'desfile', 'farolitos', 'ahuachapan', 'antorcha', 'calabiuza', 'velitas', 'boda', 'aniversario', 'cine', 'baile', 'plaza', 'musicos', 'fotografo', 'retrato', 'fogata', 'inaugura', 'heroe']);
  /** Los momentos que se van de la plaza a otro sitio, y desde dónde se miran. */
  const AFUERA = { fogata: MIRADOR, obra: MIRADOR_OBRA, inaugura: MIRADOR_OBRA, cosecha: MIRADOR_HUERTO, siembra: MIRADOR_HUERTO, carpa: MIRADOR_CIRCO, ensayo: MIRADOR_CIRCO, funcion: MIRADOR_CIRCO, anden: MIRADOR_ANDEN, barquitos: MIRADOR_BARQUITOS, concurso: MIRADOR_CONCURSO, palmas: MIRADOR_PALMAS, cuentos: MIRADOR_CUENTOS, cine: MIRADOR_CINE,
    mide: () => ({ p: [14.7, 12.1, 100], o: [14.3, 8.6, 77], fov: 24 }), pinta: () => ({ p: [22.6, 11.8, 93.5], o: [23.1, 8.4, 71], fov: 23 }),
    pizarra: () => (as < 1 ? { p: [-35.8, 6.4, 120], o: [-35.8, 2.7, 101], fov: 18 } : { p: [-36.1, 6.4, 122], o: [-36.3, 2.7, 101], fov: 28 }), capsula: () => (as < 1 ? { p: [-37.2, 9.4, 134], o: [-37, 2.3, 99.5], fov: 16.4 } : { p: [-37.4, 6, 117.5], o: [-37.2, 2.5, 99], fov: 33 }) };
  const loSuyo = (d) => (d.meta ? 'meta' : MOMENTO[d.turno] && (d.navidad || !['posada'].includes(MOMENTO[d.turno])) ? MOMENTO[d.turno] : d.animo || DIARIO[d.turno] || '');
  /** Mientras suena la rockola se baila, si lo que toca cede el paso. */
  const momentoDe = (d) => { const m = loSuyo(d); return roc.id && d === dia && !rockolaCalla({ momento: m, h: 12, lluvia: d.tiempo?.lluvia }) ? 'rockola' : m; };
  /** De qué sitio se va y a cuál: la canción de la rockola también cuenta. */
  const mirador1 = (m) => (m === 'rockola' ? miraRockola(roc.id, as < 1) : AFUERA[m]), afuera = (m) => { const v = mirador1(m); return typeof v === 'function' ? v() : v; };
  let miraba; // desde dónde se mira la plaza ahora: entre dos canciones también puede cambiar
  function ponDia(d, antes = momentoDe(dia)) {
    const antesPlata = dia.plata;
    dia = { ...dia, ...d };
    if (dia.navidad && !nav) {
      nav = navidad(veg.userData.pinos);
      ajustaNav();
      e.add(nav);
    }
    // (570, 571) Los oseznos, de la talla que tienen ese día; en la escuela, sus rayitas y el mural de este año.
    osos.crecen(dia.hoy ?? '2026-12-24');
    aula.pon(dia.hoy ?? '2026-12-24', dia.hora ?? 12, dia.vinieron);
    veg.userData.florece(dia.flor);
    osos.vistelo(dia.traje);
    gente.pon(dia.familia);
    // En febrero el viento trae pétalos hasta la plaza.
    if (dia.flor === 'maquilishuat' && !petalos) { petalos = papelillos({ value: 0.13 }, ['#ff9ccb', '#ffc4de', '#ff86bb'], true); sinEspejo(petalos); e.add(petalos); }
    if (petalos) petalos.visible = dia.flor === 'maquilishuat' && !dia.tiempo?.lluvia;
    const momento = momentoDe(dia);
    cofre.pon(dia.capsula, momento === 'capsula');
    if ((momento || dia.navidad) && !mom) {
      mom = momentos(osos, FOTO, op.doce ?? ((t) => (dia.doce ?? (dia.turno === 'f31-doce' ? 45 : -600)) + t), () => ({ hoy: dia.hoy ?? '2026-12-24', hora: dia.hora ?? 12, pizarra: dia.pizarra, capsula: dia.capsula }));
      sinEspejo(mom.grupo);
      e.add(mom.grupo);
      mom.mueve(reloj); // (601) que sepa la hora: si no, al primer momento llegaban todos de golpe
      ajustaNav();
    }
    if (mom) {
      mom.pon(momento, d.apie ? false : d.deUna || FOTO || !cuadro || reposo.matches, dia.meta || (/^(retrato|concurso)$/.test(momento) ? String(dia.anio ?? '') : momento === 'rockola' ? roc.id : momento === 'cumple' ? dia.sopla ?? '' : momento === 'obra' ? String(dia.obra ?? 0) : momento === 'cuentos' ? String(dia.cuento ?? 0) : momento === 'apagon' ? (dia.trasCuento ? 'cuento' : '') : momento === 'cine' ? dia.peli ?? '' : /^(cosecha|reparte)$/.test(momento) ? String(dia.huerto?.mes ?? 2) : dia.visita && /^(clases|pupusas|fresca)$/.test(momento) ? 'visita' : ''), dia.navidad); // `apie`: también en una foto (los videos)
      mom.ponDias(dia.navidad ? dia : {});
    }
    // Si se está mirando la plaza y el pueblo se va a otro lado (al prado, a la obra, a la escuela) o vuelve, la cámara lo sigue.
    const va = mirador1(momento), venia = miraba;
    miraba = va;
    if (va !== venia && (cual === 'plaza' || cual === 'historia') && !libre && cuadro && !FOTO) ve(cual, 2.2);
    if (nav) {
      nav.visible = Boolean(dia.navidad);
      nav.regalos.visible = Boolean(dia.regalos);
      if (FOTO) nav.fuerza.value = Number(dia.cohetes ?? 0);
      nav.doce.visible = Boolean(dia.cohetes) || nav.fuerza.value > 0;
      osos.festeja(Boolean(dia.navidad && dia.cohetes));
      LAMPARAS[7].set(...(dia.navidad ? [ARBOL[0] - 0.6, 4.6, ARBOL[2] + 4, 12] : LAMPARA7));
      LAMPARAS[6].set(...(dia.navidad ? [NACE[0] + 0.1, 2.2, NACE[1] + 1.2, 6] : LAMPARA6));
    }
    // La fiesta de una meta trae sus cohetes: se preparan la primera vez.
    if (dia.meta && !cielos) {
      cielos = cohetes(fiesta, ancho);
      cielos.visible = false;
      e.add(cielos);
      ajustaNav();
    }
    if (!dia.meta && !dia.navidad) osos.festeja(false);
    osos.abriga(Boolean(dia.navidad));
    tiempo.pon(dia.tiempo, FOTO || !cuadro);
    // Las mañanas de faena, quien pesca está en la milpa.
    if (epo.enFaena) delMuelle.visible = true;
    epo.pon(dia.temporada);
    if (epo.enFaena) delMuelle.visible = false;
    if (bib.pon(dia.obra)) sinEspejo(bib.grupo);
    if (hue2.pon(dia.huerto)) sinEspejo(hue2.grupo);
    if (cir.pon(dia.circo)) sinEspejo(cir.grupo);
    hayCirco(Boolean(dia.circo));
    if (dia.luna !== undefined) UC.uFase.value = dia.luna;
    if (FOTO || !cuadro) U.uSeca.value = dia.seca ?? 0;
    if (FOTO && d.huellas !== undefined) pisadas(enCamino(d.huellas, campos).s, tu.s, false, -20);
    if (FOTO || !cuadro || antesPlata !== dia.plata) alumbra();
    vis.ponLugar(undefined, Boolean(dia.circense));
    vis.pon({ fauna: dia.fauna, animal: cabeAnimal(momento, dia.animal) ? dia.animal : '', solos: !momento || momento === 'sombra', venada: dia.venada, gato: dia.gato, andan: dia.andan }, FOTO || !cuadro, FOTO || reposo.matches);
    pide();
  }

  const sol = new T.DirectionalLight('#fff', 3), cen = new T.HemisphereLight('#fff', '#888', 1), rel = new T.DirectionalLight('#fff', 0.4);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(LIGERO ? 2048 : 4096);
  Object.assign(sol.shadow.camera, { left: -125, right: 125, top: 95, bottom: -75, near: 10, far: 520 });
  sol.shadow.normalBias = 0.3;
  sol.shadow.bias = -0.0004;
  sol.shadow.radius = 2.4;
  sol.target.position.set(0, 5, 45);
  rel.position.set(-0.7, 0.35, 0.6);
  e.add(sol, sol.target, cen, rel);
  // (490) Lo que no cambia no se vuelve a dibujar en las sombras, y lo que no cabe en un punto de la pantalla no se dibuja.
  const sombras = FOTO || op.entero ? null : guardaSombras(r, sol), fino = FOTO || op.entero ? null : detalles(e, cam, op.hilo);

  // ── La hora ──
  function ilumina(h) {
    h.cielo.forEach((c, i) => UC[`c${i}`].value.copy(c));
    UC.uAstro.value.copy(h.astro); UC.uHalo.value.copy(h.halo); UC.uHaloF.value = h.haloF; UC.uAstroR.value = h.astroR; UC.uEstrellas.value = h.estrellas; UC.uLuna.value = paso(0.6, 0.85, h.noche);
    UN.uNube.value.copy(h.nube); UN.uNubeS.value.copy(h.nubeS);
    for (const [k, v] of [['uAgua', 'agua'], ['uAguaBaja', 'aguaBaja'], ['uBrillo', 'brillo'], ['uRio', 'rio'], ['uRioBajo', 'rioBajo'], ['uEspuma', 'espuma']]) UA[k].value.copy(h[v]);
    sol.color.copy(h.luz); sol.intensity = h.luzF; sol.position.copy(sol.target.position).addScaledVector(h.luzDe, 260);
    cen.color.copy(h.cenit); cen.groundColor.copy(h.suelo); cen.intensity = h.cenitF; rel.color.copy(h.relleno); rel.intensity = h.rellenoF;
    U.uNiebla.value.copy(h.niebla); U.uNieblaSol.value.copy(h.nieblaSol); U.uNieblaD.value = h.nieblaD; U.uSolVista.value.copy(h.astroEn); U.uNoche.value = h.noche; U.uFaroles.value = h.faroles; U.uLuz.value.copy(h.luz); U.uLuzDe.value.copy(h.luzDe); U.uTinte.value.copy(h.tinte);
  }
  let pasa = null; // la hora de «Un día en medio minuto», o null
  let hora = LISTAS[op.hora] ? op.hora : 'tarde', deHora = null, aHora = null, tHora = 1, actual = LISTAS[hora];
  /** La hora con el tiempo encima: con lluvia, la luz es otra. */
  const alumbra = () => {
    let l = actual;
    // (531) Con luna llena la noche se pone de plata; el astro y la dirección de la luz siguen siendo los de la hora.
    const plata = paso(0.6, 1, l.noche) * (dia.plata ?? 0) * (1 - tiempo.hoy.gris);
    if (plata > 0.004) l = { ...mezclaHoras(l, LISTAS.luna, plata), astroEn: l.astroEn, luzDe: l.luzDe };
    UA.uPlata.value = plata;
    ilumina(tiempo.hoy.gris > 0.004 ? mezclaHoras(l, LISTAS.lluvia, paso(0, 1, tiempo.hoy.gris) * 0.88) : l);
  };
  alumbra();
  function cambiaHora(k) {
    if (k === hora || !LISTAS[k]) return;
    if (pasa !== null) { hora = k; alCambiar?.(); return; }
    deHora = mezclaHoras(actual, actual, 0);
    aHora = LISTAS[k];
    hora = k;
    tHora = 0;
    alCambiar?.();
    pide();
  }

  /** (501) La noche de la incursión: se arma la primera vez que alguien la activa. */
  let mundos = null;
  /** En un cuadro de pie van por la cámara de la portada; en uno ancho, en su sitio fijo. */
  function colocaMundos() {
    if (!mundos) return;
    if (as >= 1.07) { mundos.coloca(null); return; }
    const v = portada(), q = new T.PerspectiveCamera(v.fov, as);
    q.position.copy(v.p);
    q.lookAt(v.o);
    q.updateMatrixWorld();
    const c = new T.Vector3(cu.x, cu.y, cu.z).project(q), cx = (c.x + 1) / 2, cy = (1 - c.y) / 2;
    mundos.coloca((x, y, d, cumbre = false) => new T.Vector3((cumbre ? cx + x : x) * 2 - 1, 1 - (cumbre ? cy + y : y) * 2, 0.5).unproject(q).sub(q.position).setLength(d).add(q.position));
  }
  function ponIncursion(si) {
    if (si && !mundos) { mundos = incursion(); colocaMundos(); mundos.grupo.visible = false; e.add(mundos.grupo); }
    if (!mundos || mundos.grupo.visible === si) return;
    mundos.grupo.visible = si;
    espejo = 0;
    pide();
  }

  /** (472) La luz de una hora cualquiera: con llamadas seguidas, el sol cruza el cielo y el pueblo va más deprisa. `null`: vuelve a la hora que toca. */
  function pasaElDia(h) {
    if (h !== null) pasa = h;
    else if (pasa !== null) { pasa = null; deHora = actual; aHora = LISTAS[hora]; tHora = 0; }
    pide();
  }

  /**
   * (476) Una foto de lo que se ve dentro de un marco, del tamaño que se pida y sin los letreros de la página. Todo ocurre en el mismo cuadro: en
   * la pantalla no se nota.
   * @param {number} ancho @param {number} alto @param {[number, number, number, number]} marco izquierda, arriba, ancho y alto, en puntos de la pantalla
   * @returns {Promise<Blob | null>}
   */
  const retrata = (ancho, alto, marco) => enGrande(ancho, alto, marco, (c) => new Promise((f) => c.toBlob(f, 'image/jpeg', 0.95)));
  /** El lienzo a otro tamaño, para un trozo de pantalla de `w` × `h`. */
  function alTamano(ancho, alto, w, h) {
    r.setPixelRatio(1);
    r.setSize(ancho, alto, false);
    tiempo.mide(w, h, alto / h);
    altoPunto.value = alto / 2;
    lago.getRenderTarget().setSize(Math.min(2048, ancho), Math.min(2048, alto));
  }
  /** (602) Mientras se graba, el valle no se pinta solo: lo mueve la grabación. */
  let graba = false;
  /**
   * Un video de lo que se ve dentro de un marco: `cuadros` pasos iguales, sin mirar el reloj, y la cámara se acerca apenas. `toma` recibe el
   * lienzo recién pintado; si devuelve `false`, se deja a medias. Dice si llegó al final.
   * @param {{ ancho: number, alto: number, marco: [number, number, number, number], cuadros?: number, por?: number, acerca?: number }} op
   * @param {(lienzo: HTMLCanvasElement, i: number) => any} toma
   */
  async function rodaje({ ancho, alto, marco: [x, y, w, h], cuadros = 300, por = 30, acerca = 0.06 }, toma) {
    const estaba = helado, dt = 1 / por, medio = [an, al - pie];
    graba = true;
    helado = false;
    try {
      alTamano(ancho, alto, w, h);
      for (let i = 0; i < cuadros; i++) {
        const u = i / Math.max(1, cuadros - 1), k = 1 - acerca * u * u * (3 - 2 * u);
        reloj += dt;
        cuadro++;
        if (tiempo.va(dt)) alumbra();
        mueve(dt);
        cam.setViewOffset(...medio, x + (w * (1 - k)) / 2, y + (h * (1 - k)) / 2, w * k, h * k);
        espejo = 0;
        r.shadowMap.needsUpdate = true;
        r.info.reset();
        r.render(e, cam);
        fino?.mira(alto, true);
        if ((await toma(r.domElement, i)) === false || destruido) return false;
      }
      return true;
    } finally {
      graba = false;
      helado = estaba;
      if (!destruido) { mide(); antes = 0; pide(); }
    }
  }
  /** Pinta un cuadro de otro tamaño, se lo da a `toma` y deja todo como estaba. */
  function enGrande(ancho, alto, [x, y, w, h], toma) {
    alTamano(ancho, alto, w, h);
    cam.setViewOffset(an, al - pie, x, y, w, h);
    espejo = 0;
    r.shadowMap.needsUpdate = true;
    r.render(e, cam);
    const foto = toma(r.domElement);
    mide();
    r.shadowMap.needsUpdate = true;
    r.render(e, cam);
    return foto;
  }

  /**
   * (486) El valle otro día, desde el mismo sitio: todo cambia de una vez, se copia el cuadro en `papel` y en la pantalla no se nota.
   * @param {CanvasRenderingContext2D} papel del tamaño que se quiera; ocupa toda la pantalla de `caja`
   * @param {{ dia: object, alto: number, hoy?: boolean }} op lo mismo que `ponDia`, y hasta dónde iba «Tú»: con 0 está al pie y el camino, apagado
   */
  function postal(papel, { dia: d, alto, hoy = false }) {
    otroDia(d, alto ? enCamino(alto, campos) : enLargo(PIE), hoy);
    const { width, height } = papel.canvas;
    enGrande(width, height, [0, 0, an, al], (c) => papel.drawImage(c, 0, 0));
  }
  /**
   * (603) La foto de un día: la plaza desde el sitio de siempre, a la hora `h` y con el reloj del valle en `t`. La misma fecha da siempre la misma
   * foto. Ocupa todo el papel, tenga la forma que tenga. Con `sigue`, la que ya está puesta unos instantes después: así la foto se mueve (604).
   * @param {CanvasRenderingContext2D} papel @param {{ dia: object, alto: number, h: number, t: number, sigue?: number }} op `sigue`, los segundos desde el cuadro anterior
   */
  function fotoDelDia(papel, { dia: d, alto, h, t, sigue = 0 }) {
    const { width, height } = papel.canvas, ve = al - pie, ancho = (ve * width) / height, luzDe = actual, relojDe = reloj, pasaDe = pasa;
    pasa = horaDelDia = h;
    actual = luzDelPaso(h);
    const yo = osos.todos.find((x) => x.quien === 'tu')?.obj, estaba = yo?.visible;
    if (avisos) avisos.G.visible = false; // los letreros llevan cifras
    if (yo) yo.visible = false; // en el sendero va a otra escala: desde la plaza parecería un gigante
    if (!sigue) {
      reloj = t - 12; // que lleven un rato en lo suyo
      otroDia(d, enCamino(alto, campos), false);
    }
    reloj = t;
    cam.position.set(...FOTOGRAFO.p);
    cam.fov = FOTOGRAFO.fov;
    cam.updateProjectionMatrix();
    cam.lookAt(...FOTOGRAFO.o);
    mueve(sigue);
    tiempo.va(sigue || 99);
    alumbra();
    if (!sigue) alTamano(width, height, ancho, ve);
    cam.setViewOffset(an, ve, (an - ancho) / 2, 0, ancho, ve);
    espejo = 0;
    r.shadowMap.needsUpdate = true;
    r.render(e, cam);
    if (!sigue) {
      fino?.mira(height, true);
      r.shadowMap.needsUpdate = true;
      r.render(e, cam);
    }
    papel.drawImage(r.domElement, 0, 0);
    if (avisos) avisos.G.visible = true;
    if (yo) yo.visible = estaba;
    horaDelDia = null;
    pasa = pasaDe;
    actual = luzDe;
    reloj = relojDe;
  }
  /** Pone un día entero de golpe: la gente en su sitio, el tiempo, la nieve, «Tú» y las banderas que ya estaban. */
  function otroDia(d, donde, hoy) {
    cuadro = 0; // como en el primer cuadro: nada llega andando
    cortaViaje();
    if (sube) { altitud = sube.a; sube = null; }
    ponDia({ ...d, deUna: true });
    tu = donde;
    ponTu();
    [1, 2].forEach((i) => ponBandera(i - 1, hoy || tu.s >= PARADAS[i] - 1 ? 1 : 0));
    if (parada) parada.malla.visible = hoy;
    luzParada.w = parada && hoy ? 7 * parada.s : 0.01;
    hue.visible = hoy; // las huellas son de ahora
    encuadra(0);
    mueve(0);
  }
  /** Se acabaron las postales: vuelve a ser hoy. */
  const alHoy = (d) => { mide(); alumbra(); otroDia(d, enCamino(altitud, campos), true); pide(); };

  /** La hora de la foto que se está tomando. @type {number | null} */
  let horaDelDia = null;
  /** Dónde pone su cámara el fotógrafo del pueblo: siempre en el mismo sitio, para que al pasar las hojas se vea cambiar el valle. */
  const FOTOGRAFO = { p: [-35, 9.4, 131], o: [-36.4, 5, 100], fov: 35 };

  // ── La cámara ──
  let an = 1, al = 1, as = 1, pie = 0; // `pie`: lo que tapa la barra de abajo; el encuadre se hace con lo de encima y el prado sigue por detrás
  const grados = (t) => (2 * Math.atan(t) * 180) / Math.PI;
  // En vertical se mira desde el otro lado de la plaza, más alto: el pueblo queda al pie de la montaña y cabe todo.
  const ALTO = { p: new T.Vector3(-102, 45, 200), pie: new T.Vector3(-31, 0, 113), mira: new T.Vector3(-5, 0, 45), ancho: 0.187 };
  function erguida() {
    const { p, pie: plaza, mira, ancho } = ALTO, elev = (q) => Math.atan2(q.y - p.y, Math.hypot(q.x - p.x, q.z - p.z)), cima = elev(cu.clone().setY(cu.y + 6.5)), suelo = elev(plaza);
    // La cima, justo debajo del saldo; la plaza, sobre el borde. De ahí salen la inclinación y la abertura.
    const ve = al - pie, [techo, base] = op.margen?.() ?? [ve * 0.2, ve * 0.1], a = 1 - (2 * Math.min(techo, ve * 0.55)) / ve, b = -1 + (2 * base) / ve;
    let t = (cima + suelo) / 2, k = 1;
    for (let i = 0, de = suelo, hasta = cima; i < 40; i++) {
      t = (de + hasta) / 2;
      k = (Math.tan(cima - t) - Math.tan(suelo - t)) / (a - b);
      // Si la cima cae más arriba de su sitio, se mira más alto.
      if (Math.tan(cima - t) / k > a) de = t;
      else hasta = t;
    }
    if (k * as < ancho) {
      k = ancho / as;
      t = cima - Math.atan(a * k);
    }
    const g = Math.atan2(mira.x - p.x, mira.z - p.z);
    return { p: p.clone(), o: p.clone().add(new T.Vector3(Math.sin(g) * Math.cos(t), Math.sin(t), Math.cos(g) * Math.cos(t)).multiplyScalar(170)), fov: grados(k), aire: 1 };
  }
  function portada() {
    // A lo ancho, el encuadre de la app.
    const H = as >= 1.6 ? Math.max(1710 / as, 890) : 1069 * (1.6 / as) ** 0.35, cy = 872 + Math.max(0, H - 1069) * 0.42 - H / 2;
    const ancha = { p: OJO.clone(), o: new T.Vector3((-85 / F) * 170, OJO.y + ((HORIZONTE - cy) / F) * 170, 50), fov: grados(H / 2 / F), aire: 1 }, v = paso(1.3, 0.85, as);
    if (!v) return ancha;
    const alta = erguida();
    return v === 1 ? alta : { p: ancha.p.lerp(alta.p, v), o: ancha.o.lerp(alta.o, v), fov: mezcla(ancha.fov, alta.fov, v), aire: 1 };
  }
  const cu = rellanos.cumbre;
  let cualAviso = 0;
  const VISTAS = {
    // (532) La noche de las Gemínidas los tres están en el prado: se mira por encima de ellos, hacia el cielo.
    get cumbre() {
      if (!cieloAbierto.abajo) return { p: [cu.x - 3.5, cu.y - 0.4, 50], o: [cu.x + 0.6, cu.y - 2, 8], fov: 28 };
      const [x, z, , g] = cieloAbierto.sitio, en = (a, b) => [x + a * Math.cos(g) + b * Math.sin(g), z + b * Math.cos(g) - a * Math.sin(g)], [px, pz] = en(-1.2, 16.5), [ox, oz] = en(0.4, -14);
      return { p: [px, altura(x, z) + 3.1, pz], o: [ox, altura(x, z) + 5.6, oz], fov: 38 };
    },
    get tu() { const { x, y, z } = tu.p; return { p: [x - 8, y + 9, z + 32], o: [x - 1, y + 3.7, z], fov: 27 }; },
    // Un letrero de cerca, desde donde ningún árbol lo tape.
    get letrero() {
      const q = avisos.sitios[cualAviso], o = [q.x, q.y + 2.3, q.z];
      // De lejos si se puede; si «Tú» está justo delante, la cámara se mete entre los dos.
      const lados = [15, 9, 6].flatMap((lejos) => [-0.35, 0.3, -0.65, 0.6, 0, -0.95, 0.9, -1.25, 1.2].map((g) => {
        const x = q.x + Math.sin(g) * lejos, z = q.z + Math.cos(g) * lejos, y = Math.max(q.y + 2.6 + lejos * 0.107, altura(x, z) + 2);
        let c = Math.abs(g) + Math.max(0, y - q.y - 6) * 0.4 + (15 - lejos) * 0.25;
        // Los árboles, los otros letreros y «Tú»: [x, base, z, medio ancho, alto, cuánto estorba].
        const delante = [...veg.userData.troncos.map(([a, b, d, t]) => [a, b, d, t * 0.9, t * 4.4, 3]), ...avisos.sitios.slice(0, avisos.van).filter((s) => s !== q).map((s) => [s.x, s.y, s.z, 1.2, 3.2, 3]), [tu.p.x, tu.p.y, tu.p.z, 2.2, 5, 9]];
        for (const [a, b, d, medio, talla, peso] of delante) {
          const k = ((a - q.x) * Math.sin(g) + (d - q.z) * Math.cos(g)) / lejos, alto = mezcla(q.y + 2.3, y, k);
          const tapa = 1.5 * (1 - k * 0.7) + medio - Math.abs((a - q.x) * Math.cos(g) - (d - q.z) * Math.sin(g));
          if (k > 0.03 && k < 1 + 1.5 / lejos && b + talla > alto - 1.4 && tapa > 0) c += peso * Math.min(1, tapa / 1.2);
        }
        return { c, p: [x, y, z], fov: grados(3.6 / lejos) };
      }));
      return { ...lados.reduce((a, b) => (b.c < a.c ? b : a)), o };
    },
    // Los viernes por la noche el pueblo está en el prado, y otros días en la obra o en la escuela: la vista de la plaza se va con ellos.
    get plaza() { return afuera(momentoDe(dia)) ?? { p: [-35, 10.5, 133], o: [-37.2, 3.1, 100], fov: 34 }; },
    milpa: { p: [10.4, 5.4, 122], o: [12.6, 2.1, 97], fov: 32 },
    // (570) La escuela y su mural, a la altura de los ojos de quien llega.
    escuela: { p: [20, 12.3, 100], o: [19.2, 9.1, 77], fov: 24 },
    laguna: { p: [33, 8.2, 121], o: [36.6, 1.5, 95], fov: 36 },
    pesca: MIRA_PESCA,
    tren: { p: [-70, 15, 70], o: [-60, 6.3, 30], fov: 40 },
    // (483) Una franja muy ancha y baja: la plaza a la izquierda y, hasta donde quepa, el sendero, el río y el muelle.
    get franja() { const d = Math.max(0, 7.4 - as) * 7; return { p: [-2 - d, 9, 190], o: [-d, 7.5, 0], fov: 11 }; },
  };
  const vista = (k) => {
    if (VIVAS[k]) return VIVAS[k].pose;
    const v = VISTAS[k];
    if (!v) return franja(k, { an, al, pie, franja: op.franja?.() || al }, tu.p, afuera(momentoDe(dia))) ?? portada(); // (563)
    const ancho = Math.max(1, (k === 'plaza' || k === 'tren' || k === 'escuela' ? 1.5 : 1.05) / as);
    const p = new T.Vector3(...v.p), o = new T.Vector3(...v.o), fov = Math.min(75, grados(Math.tan((v.fov * Math.PI) / 360) * ancho));
    // En vertical sobra alto: se sube la mirada para que haya más cielo (ahí va el cartel) y menos prado.
    if (as < 1) o.y += p.distanceTo(o) * 2 * Math.tan((fov * Math.PI) / 360) * 0.13;
    return { p, o, fov, aire: 0.3 };
  };
  /** Las vistas que se mueven solas: la cámara va con alguien. `empieza` y `acaba` los llama `ve`. */
  const VIVAS = { gato: gat, teleferico: cabi, globo: eng };
  let nadan = 0;
  let cual = VISTAS[op.vista] && !VIVAS[op.vista] ? op.vista : 'portada', pose = vista(cual), deP = null, aP = null, tP = 1, dura = 1, libre = false;
  const raton = new T.Vector2(), suave = new T.Vector2(), ctl = new OrbitControls(cam, lienzo);
  // Mientras la cámara es fija, el dedo mueve la página.
  lienzo.style.touchAction = 'pan-y';
  Object.assign(ctl, { enabled: false, enableDamping: true, dampingFactor: 0.07, minPolarAngle: 0.72, maxPolarAngle: 1.53, minAzimuthAngle: -0.95, maxAzimuthAngle: 0.95, minDistance: 14, maxDistance: 175, zoomSpeed: 0.7, rotateSpeed: 0.55, panSpeed: 0.7, screenSpacePanning: false, zoomToCursor: true });
  ctl.addEventListener('change', () => pide());
  /** Vuela a otra vista. `calma`: cuántas veces más despacio. */
  function ve(k, calma = 1) {
    cortaViaje();
    if (libre) {
      libre = ctl.enabled = false;
      lienzo.style.touchAction = 'pan-y';
      pose = { p: cam.position.clone(), o: ctl.target.clone(), fov: cam.fov, aire: 0 };
    }
    // (561) De la cabina se sale mientras ella sigue andando; por qué ventana, lo escoge ella según a dónde se va y lo que se tarda.
    const otra = cual !== k, sale = otra && tP === 1 && VIVAS[cual]?.pose.boca ? VIVAS[cual].pose : pose, tarda = (p) => (reposo.matches ? 0.01 : (1.1 + Math.min(1.1, sale.p.distanceTo(p) / 120)) * calma);
    const alSalir = otra && VIVAS[cual]?.acaba(vista(k).p, tarda(vista(k).p)), alEntrar = VIVAS[k]?.empieza(reloj, sale.p, tarda(vista(k).p));
    cual = k;
    vira = null;
    deP = sale;
    aP = vista(k);
    dura = Math.max(tarda(aP.p), alSalir || 0, alEntrar || 0);
    tP = 0;
    alCambiar?.();
    pide();
  }
  function suelta() {
    if (libre) return ve('portada');
    cortaViaje();
    libre = ctl.enabled = true;
    lienzo.style.touchAction = 'none';
    tP = 1;
    ctl.target.copy(pose.o);
    if (cual === 'portada') {
      // Desde la portada se gira alrededor de la falda, no de un punto en el aire.
      const d = pose.o.clone().sub(cam.position).normalize();
      ctl.target.copy(cam.position).addScaledVector(d, 172);
      if (as < 1) ctl.maxDistance = 230;
    }
    ctl.update();
    alCambiar?.();
    pide();
  }
  /** La cámara, a pasos (con el teclado): cuánto gira a cada lado y cuánto se acerca. */
  function gira(lado, sube, acerca = 1) {
    if (!libre) suelta();
    const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), entre = (v, a, b) => Math.min(b, Math.max(a, v));
    s.theta = entre(s.theta + lado, ctl.minAzimuthAngle, ctl.maxAzimuthAngle);
    s.phi = entre(s.phi + sube, ctl.minPolarAngle, ctl.maxPolarAngle);
    s.radius = entre(s.radius * acerca, ctl.minDistance, ctl.maxDistance);
    cam.position.setFromSpherical(s).add(ctl.target);
    cam.lookAt(ctl.target);
    ctl.update();
    pide();
  }
  const LIM = new T.Box3(new T.Vector3(-85, 0, 10), new T.Vector3(75, 52, 118));
  /** Cuánto se gira, siempre por el lado por el que se empezó: aunque la mirada de llegada se siga moviendo, no cambia de lado a medio vuelo. */
  let vira = null;
  const porAqui = (d) => { vira = vira === null ? Math.atan2(Math.sin(d), Math.cos(d)) : d + 2 * Math.PI * Math.round((vira - d) / (2 * Math.PI)); return vira; };
  /** Entre dos encuadres. */
  function entrePoses(a, b, k) {
    const p = a.p.clone().lerp(b.p, k);
    // (561) En la cabina se entra y se sale por la ventana: la curva llega derecho a ella por `boca`.
    if (a.boca || b.boca) {
      const q = 1 - k, x = v5.copy(a.p), y = v6.copy(b.p);
      if (a.boca) x.add(a.boca);
      if (b.boca) y.add(b.boca);
      p.copy(a.p).multiplyScalar(q ** 3).addScaledVector(x, 3 * q * q * k).addScaledVector(y, 3 * q * k * k).addScaledVector(b.p, k ** 3);
    }
    // (560) Donde se aterriza entre la gente se baja al final, y de ahí se sale para arriba: así no se cruza por en medio de nadie.
    const n = Math.min(24, Math.max(6, Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z) * 0.4));
    if (b.posa) p.y = mezcla(a.p.y, b.p.y, k ** n);
    if (a.posa) p.y = mezcla(a.p.y, b.p.y, 1 - (1 - k) ** n);
    let o = a.o.clone().lerp(b.o, k);
    // (562) Y la mirada gira pareja de un lado al otro, a lo largo de todo el vuelo: con el punto de mira en línea recta, al pasarle cerca daba un latigazo.
    if (a.boca || b.boca) {
      const t = k < 0.5 ? Math.cbrt(k / 4) : 1 - Math.cbrt((1 - k) * 2) / 2, da = v5.copy(a.o).sub(a.p), db = v6.copy(b.o).sub(b.p), la = da.length(), lb = db.length(), hacia = (d) => [Math.atan2(d.x, d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))];
      const [ya, pa] = hacia(da), [yb, pb] = hacia(db), s = paso(0, 1, t), y = ya + porAqui(yb - ya) * s, c = mezcla(pa, pb, s);
      o = new T.Vector3(Math.sin(y) * Math.cos(c), Math.sin(c), Math.cos(y) * Math.cos(c)).multiplyScalar(mezcla(la, lb, s)).add(p);
    }
    return { p, o, fov: mezcla(a.fov, b.fov, k), aire: mezcla(a.aire, b.aire, k), cerca: mezcla(a.cerca ?? 4, b.cerca ?? 4, k), pisa: mezcla(a.pisa ?? 1.5, b.pisa ?? 1.5, k), posa: k > 0.99 && b.posa };
  }
  /** `real`: lo que de verdad pasó desde el cuadro anterior; en un aparato lento, `dt` se queda corto. */
  function encuadra(dt, real = dt) {
    if (libre) {
      ctl.target.clamp(LIM.min, LIM.max);
      ctl.update(dt);
      const y = altura(cam.position.x, cam.position.z) + 2.2;
      if (cam.position.y < y) {
        cam.position.y = y;
        cam.lookAt(ctl.target);
      }
      return;
    }
    if (viaje) sigueViaje(real);
    else if (guia) pose = entrePoses(pose, tomaDe(guia), cerca1(real, guia.deprisa ? 4.5 : 2.6));
    else if (tP < 1 || VIVAS[cual]) {
      if (VIVAS[cual]) aP = vista(cual);
      tP = Math.min(1, tP + dt / dura);
      pose = entrePoses(deP, aP, tP < 0.5 ? 4 * tP ** 3 : 1 - (-2 * tP + 2) ** 3 / 2);
    }
    const m = reposo.matches ? 0 : 1, a = 1 - Math.exp(-dt * 3.2);
    suave.lerp(raton, a);
    // Un vaivén mínimo, para que el volumen se note sin tocar nada.
    const vx = (suave.x * 5.2 + Math.sin(reloj * 0.16) * 0.9) * pose.aire * m, vy = (-suave.y * 1.7 + Math.sin(reloj * 0.11) * 0.25) * pose.aire * m;
    cam.position.set(pose.p.x + vx, Math.max(pose.p.y + vy, altura(pose.p.x + vx, pose.p.z) + (pose.pisa ?? 1.5)), pose.p.z);
    if (cam.fov !== pose.fov || cam.near !== (pose.cerca ?? 4)) {
      cam.fov = pose.fov;
      cam.near = pose.cerca ?? 4;
      cam.updateProjectionMatrix();
    }
    cam.lookAt(pose.o);
  }

  // ── Dónde cae cada cosa en la pantalla ──
  const v3 = new T.Vector3(), v4 = new T.Vector3(), v5 = new T.Vector3(), v6 = new T.Vector3(), lado = new T.Vector3();
  /** [punto del mundo, metros a la derecha de la pantalla, metros hacia arriba] */
  const ANCLAS = { c100k: [rellanos.cabana, -3.3, 2.6], c1M: [rellanos.torre, -2.9, 4.3], cima: [rellanos.cumbre, -4.4, 5.4], get tu() { return [campamento.dentro ? campamento.techo : null, 3.7, campamento.dentro ? 1.4 : 3.1]; }, b100k: [rellanos.cabana, 1.2, 2.4], b1M: [rellanos.torre, 0, 3], bcima: [rellanos.cumbre, 0, 3], get punto() { return [campamento.dentro ? campamento.techo : null, 0, 0]; } };
  const enPantalla = (p, dx = 0, dy = 0) => {
    v3.copy(p).addScaledVector(lado.setFromMatrixColumn(cam.matrixWorld, 0), dx);
    v3.y += dy;
    v3.project(cam);
    return [(v3.x * 0.5 + 0.5) * an, (0.5 - v3.y * 0.5) * al];
  };
  const proyecta = (k) => {
    const [p, dx, dy] = ANCLAS[k];
    return enPantalla(p ?? tu.p, dx, dy);
  };
  /** La caja que ocupa un sitio: la plaza, la laguna o el claro de la visita. */
  const CAJAS = { osos: [-1, 1].flatMap((s) => [0.4, 5.4].map((h) => rellanos.osos.clone().add(new T.Vector3(4.6 * s, h, 0)).toArray())), estacion: [-1, 1].flatMap((s) => [ESTACION.clone().add(new T.Vector3(4.6 * s, 0, 2)).toArray(), ESTACION.clone().add(new T.Vector3(2.4 * s, 7.4, 2)).toArray()]), plaza: [[-60, 0.4, 112], [-19, 0.4, 112], [-60, 8, 95], [-19, 6, 95]], laguna: [[24, 0, 92], [54, 0, 92], [30, 0, 104], [50, 0, 106]] };
  /** La caja de un oso en la pantalla, esté donde esté. */
  const cajaDe = (s) => { const p = s.obj.position, m = s.alto; return [...enPantalla(p, -m * 0.4, m), ...enPantalla(p, m * 0.4, 0)]; };
  const caja = (k) => {
    if (k === 'visita' && vis.cedido) return null; // (532) el claro es de otros por un rato
    const q = (k === 'visita' ? vis.esquinas : k === 'claro' ? vis.claro : CAJAS[k]).map((c) => enPantalla(new T.Vector3(...c))), xs = q.map((c) => c[0]), ys = q.map((c) => c[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };

  // ── Tamaño y calidad ──
  const ritmo = ajuste({ nivel: op.fijo ? 0 : op.nivel, ligero: LIGERO }), CALIDAD = NIVELES[LIGERO ? 'telefono' : 'pc'];
  /** El lienzo con los puntos que tocan en este nivel, sin mover nada más. */
  function nitidez() {
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (an * al))) * CALIDAD[ritmo.nivel][0];
    fino?.afloja(CALIDAD[ritmo.nivel][2]);
    r.setPixelRatio(dpr);
    r.setSize(an, al, false);
    tiempo.mide(an, al, dpr);
    ajustaNav();
  }
  function mide() {
    if (graba) return; // al acabar se vuelve a medir
    [an, al] = op.caja();
    pie = op.pie?.() ?? 0;
    as = an / (al - pie);
    glo.corto = as >= 1.3 && ((op.margen?.()[0] ?? 34) - 34) / al > 0.37; // (562) el saldo queda a media pantalla: el globo no pasa por detrás
    vis.ponLugar(as < 1.07);
    colocaMundos();
    nitidez();
    lago.getRenderTarget().setSize(Math.round(Math.min(1280, an * 0.55)), Math.round(Math.min(1280, al * 0.55)));
    cam.setViewOffset(an, al - pie, 0, 0, an, al);
    if (guia) pose = tomaDe(guia);
    else if (!libre) {
      if (tP < 1) aP = vista(cual);
      else pose = vista(cual);
      if (cual === 'portada' && tP >= 1 && !viaje) {
        encuadra(0);
        cam.updateMatrixWorld();
        plantaParada();
      }
    }
    espejo = 0;
    pide();
  }
  let conAhorro = true, espejo = 0, cuadro = 0, repica = 0, horaFoto = op.aguja ?? 10.17, pregunta = 0, hAhora = 10.17, inv = {};
  const frio = { nevada: 0, nieva: 0, frio: 0 };
  /** La hora del reloj de la torre: la de la app o, sin ella, la de El Salvador. En una foto, una que vaya con su luz. */
  const laHora = () => horaDelDia ?? (FOTO ? horaFoto : guia && pasa !== null ? pasa : op.doce ? (op.doce() / 3600 + 24) % 24 : globalThis.libroCielo?.hora?.() ?? (((Date.now() / 3.6e6 - 6) % 24) + 24) % 24);
  /** La hora y lo que toca con el frío (fechas-3d.js: `invierno`), dos veces por segundo; lo demás se acerca poco a poco. */
  function elFrio(dt, deUna) {
    if (FOTO || deUna || pasa !== null || (pregunta -= dt) <= 0) {
      pregunta = 0.5; hAhora = laHora();
      inv = (typeof dia.invierno === 'function' ? dia.invierno() : dia.invierno) ?? {};
      acampa = viaje || sube || guia || ((cual !== 'portada' || libre || tP < 1) && !campamento.fase) ? '' : (typeof dia.acampa === 'function' ? dia.acampa() : dia.acampa) ?? '';
      if (!FOTO && op.doce) { const s = op.doce(); if (s !== ultimo && Math.abs(s - reloj - desfase) > 0.4) desfase = s - reloj; ultimo = s; }
      tiempo.amanece(inv.neblina ?? dia.tiempo?.neblina ?? 0);
      tiempo.acerca(inv.frente ?? dia.tiempo?.frente);
    }
    for (const k in frio) { const v = inv[k] ?? 0; frio[k] = FOTO || deUna ? v : frio[k] + Math.sign(v - frio[k]) * Math.min(dt / 8, Math.abs(v - frio[k])); }
    return hAhora;
  }
  const refleja = lago.onBeforeRender;
  lago.onBeforeRender = (...a) => {
    if (espejo <= 0) refleja.apply(lago, a);
  };

  // ── El bucle ──
  let tAntes = 1, antes = 0, pedido = false, viva = !document.hidden, ventana = 0, n60 = 0, fps = 0, estreno = 5, otroNivel = false;
  /** (478) La ventanita que tiene el lienzo: sus cuadros y su reloj son los de ella. @type {any} */
  let ventanita = null;
  const pide = () => {
    if (!pedido && !FOTO && viva && !graba) {
      pedido = true;
      // Si se pausa con un cuadro ya pedido, ese tampoco se pinta: al volver se pide otro.
      (ventanita ?? window).requestAnimationFrame((t) => { if (viva && !graba) pinta(t); else pedido = false; });
    }
  };
  /** Una huella por paso (2.1 metros), a un lado y al otro, por donde acaba de pasar «Tú». */
  const PASO_TU = 2.1;
  function pisadas(s0, s1, baja, t = reloj) {
    const a = Math.min(s0, s1), b = Math.max(s0, s1);
    for (let n = Math.ceil(a / PASO_TU); n * PASO_TU < b; n++) hue.pisa(enLargo(n * PASO_TU), n % 2 ? 1 : -1, t, baja ? -1 : 1);
  }
  /** Si el ratón se queda quieto encima de alguien, lo voltea a ver (vida.js: `mirado`). Una vez, hasta que se mueva a otro. */
  let quieto1 = 0, visto = null;
  const donde = new T.Vector2(9, 9);
  function miran(dt) {
    if (FOTO || donde.x > 1) return;
    quieto1 += dt;
    if (quieto1 < 0.7 || quieto1 - dt >= 0.7) return;
    const s = quien((donde.x + 1) * 0.5 * an, (1 - donde.y) * 0.5 * al, 10);
    if (s && (s !== visto || reloj - s.mirado > 14)) s.mirado = reloj;
    visto = s;
  }
  function mueve(dt = 0) {
    if (sube) {
      sube.t = Math.min(1, sube.t + dt / sube.dura);
      const u = sube.t, k = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
      altitud = mezcla(sube.de, sube.a, k);
      const desde = tu.s;
      tu = enCamino(altitud, campos);
      ponTu(paso(0, 0.08, u) * (1 - paso(0.92, 1, u)));
      pisadas(desde, tu.s, sube.a < sube.de);
      if (u === 1) sube = null;
    }
    U.uTiempo.value = reloj;
    // (530) El suelo cambia con la época; si se viaja a otro mes, en un par de segundos.
    const seca = (dia.seca ?? 0) - U.uSeca.value;
    if (seca) U.uSeca.value += Math.sign(seca) * Math.min(Math.abs(seca), reposo.matches ? 1 : dt * 0.5);
    const truenan = mom?.calla ? 0 : mom?.estalla ? 1 : Number(dia.cohetes ?? 0);
    if (nav && FOTO && (mom?.calla || mom?.estalla)) { nav.fuerza.value = truenan; nav.doce.visible = truenan > 0; }
    if (nav && !FOTO && nav.fuerza.value !== truenan) {
      // Los cohetes llegan y se van poco a poco.
      const f = nav.fuerza, meta = truenan;
      f.value = Math.abs(meta - f.value) < 0.02 ? meta : f.value + Math.sign(meta - f.value) * Math.min(dt * 1.4, Math.abs(meta - f.value));
      nav.doce.visible = f.value > 0;
    }
    if (mundos?.grupo.visible) mundos.mueve(reloj);
    // (543) El tren se para cuando trae visitas; `ini`, a qué segundo del día.
    const rato = dia.visita?.anden ? ((op.doce ? op.doce() : (dia.doce ?? dia.visita.ini) + reloj) - dia.visita.ini + 43200) % 86400 - 43200 : null, y = tr.userData.para(reloj, rato, FOTO || !cuadro);
    tr.userData.mueve(reloj);
    if (est.mueve(reloj, y, dia.visita?.anden === 'sale', tr.userData.vagon)) sinEspejo(est.grupo);
    nadan += (Number(Boolean(mom?.nada)) - nadan) * (FOTO || !cuadro ? 1 : Math.min(1, dt * 0.35));
    lag.userData.mueve(reloj, nadan, !/^(charcos|barquitos)$/.test(momentoDe(dia)));
    tel.userData.mueve(reloj, FOTO ? 0 : Math.max(dt, 1e-6), dia.teleferico !== false || cabi.dentro, FOTO ? reloj : segundo());
    if (typeof dia.teleferico === 'string') vecino(dia.teleferico);
    cabi.mueve(reloj, dt, { alto: as, raton: suave, deUna: reposo.matches });
    eng.mueve(reloj, dt, { hoy: dia.globo, doce: op.doce ? op.doce() : dia.globo?.s === undefined ? laHora() * 3600 : (dia.globo.sale ?? 0) + dia.globo.s, seg: segundo(), alto: as, raton: suave, deUna: reposo.matches, ojo: tP === 1 && cual !== 'portada' && !libre ? cam.position : null }); // (562)
    roc.mueve(reloj, dt);
    gat.mueve(reloj, dt, { alto: as, llueve: tiempo.hoy.lluvia, deUna: reposo.matches, vigila: cual !== 'portada' });
    vis.mueve(reloj, dt, tr.userData.va(reloj).falta, tiempo.hoy.lluvia);
    const h = elFrio(dt, !cuadro || reposo.matches);
    rel0.pon(h);
    tiempo.aves(reloj, dt, U.uNoche.value < 0.6 && !reposo.matches, { deUna: FOTO || !cuadro, lleva: FOTO ? dia.escampo : undefined });
    miran(dt);
    const deGolpe = FOTO || !cuadro || reposo.matches;
    campamento.mueve(reloj, dt, acampa, tu.s, deGolpe);
    // De camino a la meta o con la acampada, los tres están en otra cosa.
    const estrellas = (inv.geminidas ?? dia.geminidas ?? 0) > 0;
    gem += ((estrellas ? 1 - tiempo.hoy.gris : 0) - gem) * (deGolpe ? 1 : Math.min(1, dt * 0.8));
    lluviaE.mueve(segundo(), gem * paso(0.75, 1, U.uNoche.value), cam);
    cieloAbierto.mueve(reloj, dt, estrellas && !acampa && !campamento.abajo, { s: segundo(), yo: tu.s, alto: as < 1.07, deUna: deGolpe, va: FOTO ? dia.geminidas : 1 });
    vis.cede(as < 1.07 && cieloAbierto.abajo);
    if (!campamento.luz(luzTu)) luzTu.set(tu.p.x + 0.8, tu.p.y + 3.4, tu.p.z + 3.6, 7);
    zzz.mueve(reloj, campamento.dentro ? campamento.techo : null);
    linternas.mueve(reloj, dt);
    nev.mueve(reloj, frio.nevada, frio.nieva, Boolean(campamento.abajo || cieloAbierto.abajo || dia.meta || (dia.navidad && dia.cohetes)));
    vah.mueve(reloj, frio.frio, frio.nevada > 0.6 ? 1 : 0);
    faroles.mueve(dt, reloj, inv.luces, { deUna: FOTO || !cuadro || reposo.matches, puede: !mom?.deCamino && !EN_GRANDE.has(momentoDe(dia)) && !tiempo.hoy.lluvia, avisa: op.alFarolero, animales: Object.values(vis.mascotas(reloj)) });
    // (533) Con el pueblo a oscuras sale la Vía Láctea; al volver la luz se va despacio.
    const via = inv.luces?.apagon ? U.uNoche.value * (1 - tiempo.hoy.gris) : 0;
    UC.uVia.value = deGolpe ? via : UC.uVia.value + tope(via - UC.uVia.value, -dt / 5, dt / 5);
    epo.mueve(reloj, lag.userData.patos.lejos);
    if (mom) {
      mom.mueve(reloj);
      LAMPARAS[16].copy(mom.luz);
      if (cielos) {
        // En lo mejor de la fiesta, cohetes detrás de la montaña y la cumbre con los brazos arriba.
        fiesta.value += (mom.cohetes - fiesta.value) * (FOTO ? 1 : Math.min(1, dt * 1.6));
        cielos.visible = fiesta.value > 0.02;
        if (!dia.navidad) osos.festeja(mom.cohetes > 0.4);
      }
    }
    // La campana: la de la fiesta que toque o, si no hay, la de la hora en punto.
    const suena = mom?.campana ?? 0, da = !suena && !FOTO && pasa === null ? daLaHora(h % 1 > 0.9998 || h % 1 < 0.012 ? laHora() : h, dia.santo) : null;
    repica = FOTO ? suena : repica + (suena - repica) * Math.min(1, dt * 0.6);
    pue.userData.campana.rotation.x = mom?.golpe ?? da ?? repica * 0.62 * Math.sin(reloj * 3.1);
    pes.mueve(reloj, dt);
    osos.anima(reloj, [suave.x, suave.y], reposo.matches, cam.position);
    pes.remata(reloj, dt);
    compa.mueve(reloj, dt, { s: tu.s, h, carpa: campamento.carpa, dentro: campamento.dentro, saluda: yo.saluda ?? 0, deUna: deGolpe, acampa: Boolean(acampa) });
    mom?.remata(reloj);
    if (!cabi.luz(LAMPARAS[11])) LAMPARAS[11].copy(FAROL_DEL_TREN); // ese farol queda al otro lado de la montaña: desde la cabina no se ve
  }
  function pinta(ahora) {
    pedido = false;
    if (ahora < antes) antes = 0; // el reloj de los cuadros puede volver atrás (al pasar a la ventanita, que cuenta desde que se abrió): el valle no
    if ((LIGERO || ventanita) && antes && ahora - antes < 30) { pide(); return; }
    // Cambiar de tamaño borra el lienzo: se hace justo antes de pintar, y no se nota.
    if (otroNivel) { otroNivel = false; nitidez(); espejo = 0; }
    const real = antes ? (ahora - antes) / 1000 : 0.016, dt = Math.min(0.05, real), vive = helado ? 0 : pasa === null || guia ? dt : dt * 3;
    antes = ahora;
    const quieto = reposo.matches && !FOTO;
    if (!quieto) reloj += vive;
    const seguido = Math.min(0.25, real);
    if (guia && guia.luz !== null) actual = mezclaHoras(actual, luzDelPaso(pasa), cerca1(seguido, 6));
    else if (pasa !== null) actual = luzDelPaso(pasa);
    else if (tHora < 1) {
      tHora = Math.min(1, tHora + dt / (quieto ? 0.01 : 2.4));
      actual = mezclaHoras(deHora, aHora, paso(0, 1, tHora));
    }
    if (tiempo.va(quieto ? 99 : dt) || pasa !== null || tHora < 1 || tAntes < 1) alumbra();
    tAntes = tHora;
    if (guia) subePelicula(seguido);
    chi.va(dt);
    encuadra(dt, seguido);
    mueve(vive);
    if (VIVAS[cual]?.pose.boca || (tP < 1 && deP?.boca)) encuadra(0); // va dentro de algo que se acaba de mover
    // Rehacer las sombras y el espejo unas 45 veces por segundo basta: en un monitor de 240 Hz no hace falta en uno de cada dos cuadros.
    const cada = Math.max(CALIDAD[ritmo.nivel][1], conAhorro ? Math.round(fps / 45) : 0);
    cuadro++;
    // Las sombras y el espejo se turnan: nunca caen en el mismo cuadro.
    r.shadowMap.needsUpdate = quieto || cuadro % cada === 0;
    espejo = quieto || cuadro % (tP < 1 || guia || viaje ? Math.max(1, conAhorro ? Math.round(fps / 90) : 1) : cada) === 1 % cada ? 0 : 1;
    r.info.reset();
    r.render(e, cam);
    fino?.mira(al * r.getPixelRatio());
    alPintar?.();
    if (real < 0.5) {
      ventana += real;
      if (++n60 === 60) {
        fps = 60 / ventana;
        // La calidad se ajusta sola (ajuste.js). Los primeros segundos no cuentan: la página todavía se está abriendo.
        if (estreno > 0) estreno -= ventana;
        else if (!op.fijo && !guia && !viaje && !ventanita && !quieto && ritmo.mide(fps, ventana) !== null) {
          otroNivel = true;
          op.alAjustar?.(ritmo.nivel);
        }
        ventana = n60 = 0;
      }
    }
    if (!quieto || tHora < 1 || tP < 1 || sube) pide();
  }
  // Tocar un osito: saluda y dice quién es.
  const quien = (x, y, holgura = 0) => {
    let mejor = null, d0 = 1e9;
    for (const s of osos.todos) {
      if (!s.obj.visible) continue; // quien ya se fue a casa no se toca donde estuvo
      const c = osos.cabeza(s, 0.5), lejos = c.distanceTo(cam.position), rad = ((s.alto * 0.62) / lejos / Math.tan((cam.fov * Math.PI) / 360)) * ((al - pie) / 2) + 6 + holgura;
      v3.copy(c).project(cam);
      const d = Math.hypot((v3.x * 0.5 + 0.5) * an - x, (0.5 - v3.y * 0.5) * al - y);
      if (d < rad && lejos < d0) [mejor, d0] = [s, lejos];
    }
    return mejor;
  };
  const alVer = () => {
    viva = (Boolean(ventanita) || !document.hidden) && !pausado;
    antes = 0;
    pide();
  };
  // (476) El modo foto: nadie se mueve, pero la cámara y la luz sí.
  let helado = false;
  document.addEventListener('visibilitychange', alVer);
  const perdido = (ev) => {
    ev.preventDefault();
    viva = false;
    alPerder?.();
  };
  lienzo.addEventListener('webglcontextlost', perdido);
  reposo.addEventListener('change', pide);

  mide();
  compa.pon(op.companero);
  if (op.dia) ponDia(op.dia);
  alCambiar?.();
  if (FOTO) {
    encuadra(9);
    if (op.ver) {
      const v = op.ver;
      cam.position.set(...v.slice(0, 3));
      cam.lookAt(...v.slice(3, 6));
      cam.fov = v[6] || cam.fov;
      cam.updateProjectionMatrix();
    }
    mueve();
    r.shadowMap.needsUpdate = true;
    r.info.reset();
    r.render(e, cam);
    alPintar?.();
  } else {
    // (506) Primero la plaza: antes de enseñar el valle se prepara solo lo que se ve ahora. El resto (las visitas del claro, los trajes de otra hora,
    // los cohetes, la nieve…) era casi la mitad de la espera: se prepara después, con el valle ya en pantalla, unas pocas cosas por cuadro.
    const luego = [], prepara = (l) => r.compileAsync(/** @type {any} */ ({ traverse: (f) => l.forEach(f), traverseVisible() {} }), cam, e).catch(() => {}), ya = [];
    e.traverseVisible((o) => { ya.push(o); });
    const vistos = new Set(ya);
    e.traverse((o) => { if (/** @type {any} */ (o).material && !vistos.has(o)) luego.push(o); });
    await prepara(ya);
    pinta(performance.now());
    const sigue = () => {
      if (destruido || !luego.length) return;
      if (viva) prepara(luego.splice(0, 5));
      setTimeout(sigue, viva ? 60 : 1000);
    };
    setTimeout(sigue, 400);
  }
  olvida();
  return {
    ponLetreros(lista) { ponLetreros(lista); espejo = 0; pide(); },
    /** Los que se ven: dónde está cada uno y cuál es de la lista (`i`). */
    get letreros() { return avisos.sitios.slice(0, avisos.van); },
    /** Desde dónde se mira el letrero `i`. */
    poseLetrero(i) { cualAviso = i; return vista('letrero'); },
    /** La cámara va hasta el letrero `i`. */
    veLetrero(i, calma) { cualAviso = i; ve('letrero', calma); },
    mide, ve, suelta, gira, retrata, rodaje, postal, fotoDelDia, alHoy, rueda, cambiaHora, ponIncursion, pasaElDia, ponDia, proyecta, caja, quien, pide,
    /** El punto del camino de otra altitud, con el mismo desplazamiento que un ancla. */
    enAltitud: (a, dx = 0, dy = 0) => enPantalla(enCamino(a, campos).p, dx, dy),
    /** Un punto del cable del teleférico: 0 abajo, 1 arriba. */
    enCable: (u) => enPantalla(enElCable(u)),
    /** Otra parada: la carpa se muda. Sin altitud, se recoge. */
    ponParada(a) { if (a !== altoParada) { altoParada = a; plantaParada(); } },
    /** La caja de la carpa en la pantalla: [izquierda, arriba, derecha, abajo], o null. */
    cajaParada() {
      if (!parada) return null;
      const { p, s } = parada, [a, b] = enPantalla(p, -2.3 * s, 4.9 * s), [c, d] = enPantalla(p, 2.3 * s, -0.3 * s);
      return [a, b, c, d];
    },
    /** Dónde está la cabeza del osito que acaba de saludar. */
    cabezaDe: (nombre) => { if (nombre === 'El gato escondido') { const c = gat.cabeza ?? vis.oculto.cabeza; return c ? enPantalla(v4.copy(c), 0, 1.1) : undefined; } if (nombre === NOMBRES[compa.cual]) return compa.cabeza ? enPantalla(v4.copy(compa.cabeza), 0, 1.4) : undefined; if (nombre.startsWith('casa:')) { const q = gente.donde(nombre); return q && enPantalla(v4.set(q[0], q[1] + 1.3, q[2])); } const s = osos.todos.find((o) => o.nombre === nombre); return s?.obj.visible ? enPantalla(osos.cabeza(s, 1.12)) : undefined; },
    /** Lleva a «Tú» a otra altitud: andando en `ms`, o de una vez. */
    sube(a, ms = 0) {
      if (viaje?.a === a) return; // ya va para allá
      cortaViaje();
      if (ms > 0 && !reposo.matches) sube = { de: altitud, a, t: 0, dura: ms / 1000 };
      else {
        sube = null;
        altitud = a;
        tu = enCamino(a, campos);
      }
      reparte();
      if (!sube) ponTu();
      pide();
    },
    viaja,
    /** (509) Otra lista de semanas: 1 con compra, 0 sin ella. */
    ponSemanas(lista) { semanas = lista; reparte(); enciende(); pide(); },
    /** La semana (su lugar en la lista) del farol que está en (x, y), o -1. */
    farolEn(x, y, holgura = 14) {
      let mejor = -1, d0 = holgura;
      if (guia || viaje) return -1;
      for (const q of linternas.todos()) { const [a, b] = enPantalla(v4.set(q.x, q.y + linternas.vidrio, q.z)), d = Math.hypot(a - x, b - y); if (d < d0) [mejor, d0] = [q.i, d]; }
      return mejor;
    },
    /** Aviva un farol: un rato (`ms`) o mientras se mira. -1, ninguno. */
    avivaFarol(i, ms = 0) { linternas.aviva(i, reloj, ms / 1000); pide(); },
    puntaFarol(i) { const p = linternas.punta(i); return p && enPantalla(p); },
    /** (511) Quién sube con «Tú»: 'perro', 'gato', 'buho' o nadie. */
    ponCompanero(quien) { compa.pon(quien); pide(); },
    /** (512) Lo que hay armado esta noche, para los rótulos y las pruebas: la fase, cuántos bajaron y las cajas de los tres de la cumbre. */
    get acampada() { return { fase: campamento.fase, abajo: campamento.abajo, dentro: campamento.dentro, carpa: campamento.carpa }; },
    cajasOsos: () => (campamento.abajo ? osos.todos.filter((s) => ['guia', 'camisita', 'chiquitin'].includes(s.quien)).map(cajaDe) : [caja('osos')]),
    cajaTu: () => cajaDe(yo),
    cajaCampo() { const c = campamento.carpa; if (!c) return null; const p = v4.set(c.x, c.y, c.z).clone(); return [...enPantalla(p, -2.3 * c.s, 4.9 * c.s), ...enPantalla(p, 2.3 * c.s, -0.3 * c.s)]; },
    /** Dónde está cada vecino del pueblo que se ve: { quien: [x, y, z, hacia dónde mira] }. Lo usan las pruebas. */
    get sitios() { return Object.fromEntries(osos.todos.filter((s) => s.obj.visible && !['guia', 'camisita', 'chiquitin', 'tu'].includes(s.quien)).map((s) => [s.quien, [s.obj.position.x, s.obj.position.y, s.obj.position.z, s.obj.rotation.y]])); },
    /** Lo que pasaría en la plaza con ese turno. Con esto se arma la agenda de un día (viaje.js). */
    momentoDe: (turno, navidad) => momentoDe({ turno, navidad }),
    /** Lo que pasa en la plaza, o vacío si cada quien está en lo suyo. */
    get momento() { return momentoDe(dia); },
    /** (572) Lo que hoy dice la pizarra, para quien lo lea fuera del lienzo. */
    get renglones() { return dia.pizarra; },
    /** (573) Las cintas del cofre de la ceiba, si se ve. */
    get cofre() { return dia.capsula; },
    /** Lo que se oye y se ve pasar ahora mismo, para el altavoz y para quien mueve la cámara: si el músico toca, cuántos cohetes hay, por dónde va
     * el tren (y cuánto le falta para asomar) y si alguien pesca en el muelle. `t` es el reloj del valle: se para en pausa y no corre más que los cuadros. */
    get suena() {
      const ve = (q) => osos.todos.find((s) => s.quien === q && s.obj.visible), pesca = ve('pescador');
      return { t: reloj, ...(FOTO ? {} : { h: laHora() }), musica: Boolean(ve('musico')?.toca), cohetes: Math.max(nav?.fuerza.value ?? 0, fiesta.value), ...tr.userData.va(reloj), estrellas: cieloAbierto.abajo, clavados: mom?.clavados ?? -1, pesca: Boolean(pesca && (!pesca.fiesta || pesca.fiesta[4]?.casa)) };
    },
    get hora() { return hora; }, get vista() { return cual; }, get libre() { return libre; }, get enPortada() { return cual === 'portada' && !libre && tP >= 0.5 && !viaje; },
    get info() { return { fps, calls: r.info.render.calls, triangles: r.info.render.triangles, ancho: r.domElement.width, alto: r.domElement.height, nivel: ritmo.nivel }; },
    /** El ratón, de -1 a 1 en cada eje. */
    raton(x, y) { if (helado) return; raton.set(x, y); if (Math.hypot(x - donde.x, y - donde.y) > 0.012) { donde.set(x, y); quieto1 = 0; } },
    /** A quién voltea a ver ahora mismo quien está en la escena, y cuántas huellas hay en el sendero. Lo usan las pruebas. */
    get mira() { return osos.todos.find((s) => s.obj.visible && reloj - s.mirado < 4)?.nombre ?? ''; },
    get huellas() { return hue.cuantas(reloj); },
    get pajaros() { return tiempo.posados(); },
    /** Por dónde andan el perro y el gato en el segundo `t`, y la venada y su cría a los `t` segundos de asomar. Lo usan las pruebas. */
    animales: (t) => ({ ...vis.mascotas(t), ...vis.familia(t) }),
    /** (610) Los animales sueltos, en el claro y en la plaza (sueltos.js), y quien los manda ir y venir (visitas.js). Los usan las pruebas. */
    sueltos: vis.sueltos, visitas: vis,
    /**
     * Un cuadro suelto, para grabar un video: el segundo `t`, la cámara (`p` y `o`, o la portada si faltan), la hora como mezcla de dos
     * y hasta dónde va «Tú». Con los mismos datos sale siempre el mismo cuadro.
     */
    cuadro({ t, p, o, fov, horas: [a, b = a, k = 0] = [hora], altitud: alt, anda = 0, sombras = true, aguja, pasa: seguida, banderas, ligera = false, dt = 0, ver = true, vuela = false }) {
      horaFoto = aguja ?? { amanecer: 6.18, lluvia: 15.6, dia: 10.17, tarde: 17.6, noche: 20.1 }[k < 0.5 ? a : b] ?? 10.17;
      reloj = t;
      actual = seguida === undefined ? mezclaHoras(LISTAS[a], LISTAS[b], k) : luzDelPaso(seguida);
      alumbra();
      if (alt !== undefined) {
        tu = enCamino(alt, campos);
        ponTu(anda);
      }
      banderas?.forEach((v, i) => ponBandera(i, v)); // 0, plegada: así están antes de llegar (484)
      if (p) {
        cam.position.set(...p);
        cam.position.y = Math.max(cam.position.y, altura(p[0], p[2]) + 1.5);
        cam.fov = fov;
        cam.updateProjectionMatrix();
        cam.lookAt(...o);
      } else encuadra(vuela ? dt : 9);
      mueve(dt);
      if (!p && (VIVAS[cual]?.pose.boca || (tP < 1 && deP?.boca))) encuadra(0);
      if (!ver) return; // un paso de algo que no se puede saltar (606), sin pintarlo
      r.shadowMap.needsUpdate = sombras;
      espejo = 0;
      if (ligera) fino?.mira(al * r.getPixelRatio(), true);
      r.info.reset();
      r.render(e, cam);
    },
    /** Dónde está algo del valle: un refugio, «Tú» o la cámara de la portada. */
    donde: (k) => (k === 'tu' ? tu.p.toArray() : k === 'portada' ? { p: pose.p.toArray(), o: pose.o.toArray(), fov: pose.fov } : rellanos[k].toArray()),
    /** El osito de (x, y) saluda; devuelve su nombre. */
    toca(x, y) {
      if (pes.activa) { pes.toca(); pide(); return 'La pesca'; } // (606) en plena partida, tocar es lanzar o jalar
      const s = quien(x, y);
      if (gat.cabeza && !(s && s.obj.position.distanceTo(cam.position) < gat.cabeza.distanceTo(cam.position))) {
        const [a, b] = enPantalla(v4.copy(gat.cabeza), 0, -0.5), m = Math.abs(enPantalla(v4, 1, 0)[0] - enPantalla(v4)[0]);
        if (Math.hypot(a - x, b - y) < Math.max(14, m * 1.3)) { gat.toca(reloj); pide(); return 'El gato escondido'; }
      }
      // Quien sube con «Tú» es más chico: si el dedo cae en él, es para él.
      if (compa.cabeza && (!s || s === yo)) {
        const [a, b] = enPantalla(v4.copy(compa.cabeza), 0, -0.5), m = Math.abs(enPantalla(v4, 1, 0)[0] - enPantalla(v4)[0]);
        if (Math.hypot(a - x, b - y) < Math.max(12, m * (compa.cual === 'perro' ? 2.2 : 1.4))) { compa.toca(reloj); pide(); return NOMBRES[compa.cual]; }
      }
      // (600) El gato, en su escondite (el que acompaña a «Tú» es otro, y se llama «El gato»): el dedo tiene más holgura que él, que es chico.
      if (vis.oculto.cabeza && !s) {
        const [a, b] = enPantalla(v4.copy(vis.oculto.cabeza), 0, -0.4), m = Math.abs(enPantalla(v4, 1, 0)[0] - enPantalla(v4)[0]);
        if (Math.hypot(a - x, b - y) < Math.max(14, m * 1.3)) { vis.oculto.toca(reloj); pide(); return 'El gato escondido'; }
      }
      // (601) La rockola, si se mira la plaza o se anda por libre.
      if (!s && (cual === 'plaza' || libre)) {
        const [a, b] = enPantalla(v4.set(ROCKOLA[0], PISO + 1.4, ROCKOLA[1])), m = Math.abs(enPantalla(v4, 1, 0)[0] - enPantalla(v4)[0]);
        if (Math.hypot(a - x, (b - y) * 0.7) < Math.max(22, m * 1.15)) return 'La rockola';
      }
      // (561) Una cabina del teleférico: se sube a la amarilla, que es donde hay sitio.
      if (!s && !cabi.dentro && tel.userData.anda) for (const c of tel.userData.cabinas) {
        const [a, b] = enPantalla(v4.copy(c.position), 0, -2.6), m = Math.abs(enPantalla(v4, 1, 0)[0] - enPantalla(v4)[0]);
        v3.copy(c.position).project(cam);
        if (v3.z < 1 && Math.hypot(a - x, b - y) < Math.max(20, m * 2)) return 'El teleférico';
      }
      // (562) El globo.
      if (!s && !eng.dentro && eng.hay) {
        const [a, b] = enPantalla(v4.copy(glo.grupo.position), 0, 10), m = Math.abs(enPantalla(v4, 1, 0)[0] - enPantalla(v4)[0]), [, c] = enPantalla(v4.copy(glo.grupo.position), 0, 1);
        v3.copy(glo.grupo.position).project(cam);
        if (v3.z < 1 && (Math.hypot(a - x, b - y) < Math.max(20, m * 5.6) || (Math.abs(a - x) < Math.max(20, m * 2.2) && Math.abs(c - y) < Math.max(20, m * 2.4)))) return 'El globo';
      }
      if (!s) {
        const casa = gente.toca(x, y, cam, (p) => enPantalla(p), (p) => Math.abs(enPantalla(p, 1, 0)[0] - enPantalla(p)[0]));
        if (casa) return casa;
        // (575) La puerta de la cabaña.
        const [c0, c1] = enPantalla(v4.copy(rellanos.cabana), 0.2, 1.5), cm = Math.abs(enPantalla(v4, 1.2, 1.5)[0] - c0);
        if (Math.abs(c0 - x) < Math.max(20, cm * 2.3) && Math.abs(c1 - y) < Math.max(16, cm * 1.7)) return 'La cabaña';
        // (573) El cofre de la ceiba, enterrado o ya fuera.
        const w = momentoDe(dia) === 'capsula' ? FUERA : cofre.sitio;
        if (w) {
          const [a, b] = enPantalla(v4.set(w[0], PISO + 0.6, w[1])), m = Math.abs(enPantalla(v4, 1, 0)[0] - a);
          if (Math.hypot(a - x, b - y) < Math.max(14, m * 1.1)) return 'El cofre';
        }
        // El agua de la laguna: salta un pez.
        v3.set(33.8, AGUA, 97.8).project(cam);
        const lejos = cam.position.distanceTo(v3.clone().unproject(cam)), k = ((al - pie) / 2 / Math.tan((cam.fov * Math.PI) / 360)) / lejos;
        if (v3.z > 1 || Math.abs((v3.x * 0.5 + 0.5) * an - x) > 6.5 * k || Math.abs((0.5 - v3.y * 0.5) * al - y) > 2 * k) return null;
        epo.salta(reloj);
        pide();
        return 'Un pez';
      }
      s.toque = reloj;
      pide();
      return s.nombre;
    },
    /** Cuánto han subido las banderas de la cabaña y de la torre, de 0 a 1. Lo usan las pruebas. */
    get izadas() { return [iza.x, iza.y]; },
    /** (600) Dónde está ahora el gato, con la cabeza en metros del valle; nulo si ahora no está: fue al claro, se mojaba o la plaza está de fiesta. */
    get gato() { const c = gat.cabeza && vis.oculto.quiere === 'banca' ? gat.cabeza : vis.oculto.cabeza; return c && { id: vis.oculto.cual, cabeza: c.toArray(), pantalla: enPantalla(v4.copy(c)) }; },
    /** (561) La cabina amarilla: si anda, por dónde va y quién va en ella; y, si alguien se subió, la cámara y el vecino. */
    get enCabina() { return { fase: cabi.fase, anda: tel.userData.anda, quien: cabi.quien, ...cabi.va }; },
    /** (562) El globo: si ahora se puede subir, por dónde va y dónde está. */
    get enGlobo() { return { ella: glo.ella?.huesos[7].getWorldPosition(v3).toArray(), fase: eng.fase, hay: eng.hay, tramo: eng.tramo, s: eng.s, roces: eng.roces, corto: glo.corto, lleno: glo.lleno, sitio: glo.grupo.position.toArray(), camara: [...eng.pose.p.toArray(), ...eng.pose.o.toArray()] }; },
    /** (560) El gato, mientras se le sigue: en qué va, dónde está y dónde está la cámara. Lo usan el cartel y las pruebas. */
    get aGatas() { return { fase: gat.fase, ...gat.va, camara: [...gat.pose.p.toArray(), ...gat.pose.o.toArray()], pantalla: gat.cabeza && enPantalla(v4.copy(gat.cabeza), 0, -0.5) }; },
    /** (601) Suena `id` y la plaza baila al compás de `segundos()`, lo que lleva la canción; sin nada, cada quien vuelve a lo suyo. */
    rockola(id = '', segundos, mas = {}) { const antes = momentoDe(dia); roc.toca(id, segundos, reloj); ponDia(mas, antes); },
    /** (606) Un minuto con el pescador: la cámara baja al muelle y él hace lo que diga la partida (app/static/pesca.js). Sin ella, la deja. */
    pesca(j, queda = false) { pes.pon(j ?? null); if (!queda) ve(j ? 'pesca' : 'laguna', j ? 1.1 : 1.3); pide(); },
    /** Si el pescador está en su muelle y en lo suyo: ni de fiesta, ni con paraguas, ni dormido. */
    get muelle() { return pes.libre; },
    /** Lo que habría en la plaza sin la rockola: con eso se sabe si puede sonar (rockola.js: `rockolaCalla`). */
    get sinRockola() { return loSuyo(dia); },
    /** Todos quietos, como en una foto; la cámara y la luz siguen. */
    congela(si) { helado = si; pide(); },
    pausa(si) { pausado = si; if (si) cortaViaje(); alVer(); },
    /** Con el lienzo en otra ventana se pinta a su ritmo, aunque la página esté tapada. `null` al volver. */
    enVentanita(w) { ventanita = w; pedido = false; alVer(); },
    /** Si va con el dibujo ligero del teléfono. */
    ligero: LIGERO,
    /** Con `false`, el valle dibuja todo cada vez, como antes del 490: para comparar. */
    ahorra(si) { conAhorro = si; sombras?.usa(si); fino?.usa(si); },
    /** Lo que se ahorra: triángulos que no se dibujan, piezas por calcular, y las sombras guardadas. */
    get ahorro() { return { ...fino?.cuenta, ...sombras?.cuenta }; },
    destruye() {
      cortaViaje();
      viva = false;
      destruido = true;
      fino?.cierra();
      sombras?.vacia();
      pausado = true;
      document.removeEventListener('visibilitychange', alVer);
      lienzo.removeEventListener('webglcontextlost', perdido);
      reposo.removeEventListener('change', pide);
      ctl.dispose();
      e.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) m?.dispose?.(); });
      lago.getRenderTarget().dispose();
      r.dispose();
      r.forceContextLoss();
    },
  };
}
