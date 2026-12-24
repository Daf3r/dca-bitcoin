// El valle en tres dimensiones: arma la escena, la ilumina, mueve la cámara y la pinta. La página la pone quien lo monta: la demostración
// (`principal.js`) o la app (`app/static/paisaje-3d.js`).
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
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
import { daLaHora, huellas, nevada, relojDeTorre, vaho } from './detalles.js';
import { F, HORIZONTE, OJO } from './encuadre.js';
import { LISTAS, mezclaHoras, luzDelPaso } from './horas.js';
import { incursion } from './incursion.js';
import { vidaDelAgua } from './laguna.js';
import { lejania } from './lejania.js';
import { MIRADOR } from './fogata.js';
import { LAMPARAS, mate, U } from './materiales.js';
import { pueblo } from './pueblo.js';
import { materialSuelo } from './suelo.js';
import { sitioParada } from './parada.js';
import { poste } from './poste.js';
import { guardaSombras } from './sombras.js';
import { enElCable, ESTACION, teleferico } from './teleferico.js';
import { temporada } from './temporada.js';
import { AGUA, altura, camino, enCamino, enLargo, largos, mallaTerreno, PARADAS, rellanos } from './terreno.js';
import { tren, viaducto } from './tren.js';
import { papelillos } from './enseres-ano.js';
import { DIARIO } from './guiones.js';
import { MOMENTO, momentos } from './momentos.js';
import { ARBOL, cohetes, NACE, navidad } from './navidad.js';
import { calidad } from './osos.js';
import { acompana, chispas, PIE, salida } from './pelicula.js';
import { mezcla, Modelo, obra, olvida, paso, tope } from './util.js';
import { vegetacion } from './vegetacion.js';
import { vida } from './vida.js';
import { visitas } from './visitas.js';
import { letreros } from './letreros.js';
import { orilla, X0, Z0 } from './orilla.js';

const reposo = matchMedia('(prefers-reduced-motion: reduce)');

/** Los momentos que sabe contar la plaza, por turno de la app: los del calendario y los de un día corriente. */
export const TURNOS = { ...MOMENTO, ...DIARIO };

/**
 * Monta el valle en un lienzo. Quien lo llama pone la página: el tamaño (`caja`), los rótulos y los controles.
 * @param {HTMLCanvasElement} lienzo
 * @param {{ caja: () => [number, number], hilo?: () => Worker, entero?: boolean, hora?: string, vista?: string, t?: number, foto?: boolean, fijo?: boolean, ver?: number[], gl?: WebGL2RenderingContext,
 *   margen?: () => [number, number], pie?: () => number, marcas?: number[], letreros?: { a: number, cifra: string, dia: string, rango: number }[], poste?: () => [number, number, number] | null, altitud?: number, campos?: number, orilla?: any, nivel?: number, semanas?: number[], companero?: string, alAjustar?: (nivel: number) => void, alPintar?: () => void, alCambiar?: () => void, alPerder?: () => void }} op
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
  const pue = pueblo();
  e.add(pue);
  await espera();
  const via = viaducto(), tr = tren(), lag = vidaDelAgua(), osos = vida();
  e.add(via, tr, lag, osos.grupo, halos([via.userData.farol], '#ffb04a', 0.6));
  await espera();
  const altoPunto = { value: 900 }, rel0 = relojDeTorre(), nev = nevada(altoPunto, Object.fromEntries(osos.todos.map((s) => [s.quien, s]))), vah = vaho(osos.todos), hue = huellas(camino);
  // (511) Quien sube con «Tú», (512) la acampada de la noche en que se llega a una meta y sus zetas.
  const yo = osos.todos.find((s) => s.quien === 'tu'), compa = companero(yo), zzz = zetas();
  sinEspejo(nev, vah, hue, compa.grupo);
  e.add(rel0, nev, vah, hue, compa.grupo, zzz);
  const vis = visitas(osos), tel = teleferico(), epo = temporada(), delMuelle = osos.todos.find((s) => s.quien === 'pescador').obj;
  e.add(vis.grupo, tel, epo.grupo);
  // (517) La orilla de las paradas, al otro lado del lago. Se arma a ratos y solo se ve al ir a ella.
  const ori = orilla({ ligero: LIGERO, foto: FOTO, alQuitar: (o) => { fino?.olvida(o); sombras?.olvida(o); } });
  e.add(ori.grupo);
  op.alArmar?.({ e, osos, r, cam }); // el estudio de las fotos (postales.mjs) añade aquí lo suyo
  sinEspejo(pue, osos.grupo, tel, ref.vidrio, ...veg.userData.menudo);
  const lago = agua(16, 16);
  e.add(lago);
  cam.layers.enable(1);
  lago.getReflectionCamera(cam).layers.set(0);
  [[-47.6, 4.5, 95.6, 13], [-36.9, 4.5, 95.7, 13], [-29.1, 4.5, 95.6, 13], [-22.4, 4.5, 97.3, 13], [-55.6, 4.5, 107.5, 13], [-19.2, 4.5, 105.4, 12], [-44.2, 3.3, 96.6, 9], [-36.9, 4.5, 70, 14],
    ...['cabana', 'torre', 'cumbre'].map((k) => [rellanos[k].x, rellanos[k].y + 2.6, rellanos[k].z + 2.6, 9]), via.userData.farol.map((v, i) => (i === 3 ? 10 : v)), lag.userData.farol, ...osos.faroles].forEach((l, i) => LAMPARAS[i].set(...l));

  const faroles = luces(osos, () => mom?.estorbos ?? []);
  e.add(faroles.grupo);
  const LAMPARA6 = LAMPARAS[6].toArray(), LAMPARA7 = LAMPARAS[7].toArray();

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
    if (letreroPrado) letreroPrado.malla.visible = !g;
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
      if (u === 1) { viaje = null; v.acabo(); }
    }
  }

  /** Cómo buscar un hueco para una carpa desde los metros `desde`, vista desde la portada de ahora: para cada tamaño, el mejor. `mas`: lo que tampoco debe pisar. */
  function buscaSitio(desde, mas = []) {
    const unidad = Math.abs(enPantalla(tu.p, 4, 0)[0] - enPantalla(tu.p)[0]) / 4;
    // Lo que no debe pisar, en la pantalla: el centro y medio ancho y medio alto en metros. «Tú» y su rótulo, los refugios, sus banderas y sus cifras.
    const cerca = [[enPantalla(tu.p, 0, 4.4), 3.6, 4.6], [enPantalla(tu.p, 6.2, 3.1), 2.2, 1], ...[['cabana', 0, 2, 4, 2.6], ['torre', 0, 3, 2.6, 3], ['cumbre', 0, 2, 4, 3], ['osos', 0, 2.4, 6, 3.6], ['cabana', 5.6, 6, 1.8, 1.4], ['torre', 4.4, 8, 1.8, 1.4], ['cumbre', -1, 6.6, 1.8, 1.4]].map(([k, a, b, w, h]) => [enPantalla(rellanos[k], a, b), w, h]),
      [proyecta('c100k'), 2.6, 0.9], [proyecta('c1M'), 1.8, 0.9], [enPantalla(ESTACION, 0, 3), 4.4, 5], ...mas];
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
  // ── (520) El letrero del prado ──
  /** El poste, plantado en el prado que se ve en ese punto de la portada. @type {any} */
  let letreroPrado = null;
  const luzPoste = LAMPARAS[14];
  function plantaPoste() {
    // Con la cámara en otro lado no se sabe qué hay en ese punto: se planta al volver (`enPortada`).
    if (cual !== 'portada' || tP < 1 || libre || viaje || guia) return;
    const donde = op.poste?.() ?? null, firma = donde ? [...donde, an, al, pie].map(Math.round).join() : '';
    if (firma === (letreroPrado?.firma ?? '')) return;
    if (letreroPrado) {
      e.remove(letreroPrado.malla);
      letreroPrado.malla.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      letreroPrado = null;
    }
    luzPoste.set(0, -99, 0, 1);
    espejo = 0;
    if (!donde) return;
    encuadra(0);
    cam.updateMatrixWorld();
    // El rayo de ese punto hasta el suelo.
    const [x, y, alto] = donde, va = new T.Vector3((x / an) * 2 - 1, 1 - (y / al) * 2, 0.5).unproject(cam).sub(cam.position).normalize(), q = cam.position.clone();
    let paso1 = 1;
    for (let k = 0; k < 400 && paso1 > 0.01; k++) { q.addScaledVector(va, paso1); if (altura(q.x, q.z) > q.y) { q.addScaledVector(va, -paso1); paso1 /= 4; } }
    const s = alto / 100 / Math.max(0.1, enPantalla(q)[1] - enPantalla(q, 0, 1)[1]), malla = poste({ x: q.x, y: q.y - 1.5 * s, z: q.z }, s, Math.atan2(cam.position.x - q.x, cam.position.z - q.z));
    e.add(malla);
    letreroPrado = { malla, firma };
    luzPoste.set(q.x, q.y + 70 * s, q.z + 34 * s, 110 * s);
    pide();
  }

  // ── (512) La noche en la parada ──
  const campamento = acampada(osos, () => {
    const base = as < 1 ? 1.3 : 1, busca = buscaSitio(Math.max(0, tu.s - 5));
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

  // ── La época: se arma la primera vez que hace falta; el resto del año no pesa ──
  let dia = {}, nav = null, mom = null, cielos = null, petalos = null;
  const fiesta = { value: 0 }, ancho = { value: new T.Vector2(-165, 130) };
  /**
   * Lo que toca hoy: `cohetes`, de 0 a 1, entra poco a poco; `turno`, el momento del pueblo (cielo.js); `tren` y `reyes`, lo que dura días;
   * `tiempo`, la lluvia, el viento y lo demás de clima.js; `luna`, su fase (0 nueva, 0.5 llena);
   * `fauna`, la visita del claro; `animal`, el que marca la hora en la plaza, y `teleferico`, si viaja.
   * @param {{ fauna?: string, animal?: string, teleferico?: boolean, navidad?: boolean, regalos?: boolean, cohetes?: boolean | number, turno?: string, tren?: boolean, reyes?: number | null }} d
   */
  const ajustaNav = () => {
    altoPunto.value = r.domElement.height / 2;
    for (const a of [...(nav?.puntos ?? []), ...(cielos ? [cielos.userData.alto] : []), ...(mom ? mom.alto : [])]) a.value = r.domElement.height / 2;
    // En vertical se mira hacia la derecha del lago: los cohetes se abren ahí.
    for (const a of [nav?.ancho, cielos && ancho]) a?.value.set(...(as < 1 ? [20, 170] : [-165, 130]));
  };
  /** Qué toca en la plaza: la fiesta de una meta manda; luego lo del calendario, y si es un día cualquiera, lo del precio. */
  /** Los momentos que ya llenan la plaza: esos días los faroles se encienden sin ronda. */
  const EN_GRANDE = new Set(['meta', 'posada', 'cena', 'misa', 'doce', 'finde', 'desfile', 'farolitos', 'antorcha', 'calabiuza', 'velitas', 'boda', 'aniversario', 'cine', 'baile', 'plaza', 'musicos', 'fotografo', 'retrato', 'fogata']);
  const momentoDe = (d) => (d.meta ? 'meta' : MOMENTO[d.turno] && (d.navidad || !['posada'].includes(MOMENTO[d.turno])) ? MOMENTO[d.turno] : d.animo || DIARIO[d.turno] || '');
  function ponDia(d) {
    const antes = momentoDe(dia);
    dia = { ...dia, ...d };
    if (dia.navidad && !nav) {
      nav = navidad(veg.userData.pinos);
      ajustaNav();
      e.add(nav);
    }
    veg.userData.florece(dia.flor);
    osos.vistelo(dia.traje);
    // En febrero el viento trae pétalos hasta la plaza.
    if (dia.flor === 'maquilishuat' && !petalos) { petalos = papelillos({ value: 0.13 }, ['#ff9ccb', '#ffc4de', '#ff86bb'], true); sinEspejo(petalos); e.add(petalos); }
    if (petalos) petalos.visible = dia.flor === 'maquilishuat' && !dia.tiempo?.lluvia;
    const momento = momentoDe(dia);
    if ((momento || dia.navidad) && !mom) {
      mom = momentos(osos, FOTO, op.doce ?? ((t) => (dia.doce ?? (dia.turno === 'f31-doce' ? 45 : -600)) + t));
      sinEspejo(mom.grupo);
      e.add(mom.grupo);
      ajustaNav();
    }
    if (mom) {
      mom.pon(momento, d.apie ? false : d.deUna || FOTO || !cuadro || reposo.matches, dia.meta || (momento === 'retrato' ? String(dia.anio ?? '') : ''), dia.navidad); // `apie`: también en una foto (los videos)
      mom.ponDias(dia.navidad ? dia : {});
    }
    // Si se está mirando la plaza y el pueblo se va al prado (o vuelve), la cámara lo sigue.
    if (antes !== momento && [antes, momento].includes('fogata') && cual === 'plaza' && !libre && cuadro && !FOTO) ve('plaza', 2.2);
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
    if (dia.luna !== undefined) UC.uFase.value = dia.luna;
    if (FOTO && d.huellas !== undefined) pisadas(enCamino(d.huellas, campos).s, tu.s, false, -20);
    if (FOTO || !cuadro) alumbra();
    if (paseo.d && paseo.nav !== Boolean(dia.navidad)) ponOrilla(paseo.d);
    vis.pon({ fauna: dia.fauna, animal: dia.animal, solos: !momento || momento === 'sombra', venada: dia.venada }, FOTO || !cuadro, FOTO || reposo.matches);
    pide();
  }

  const sol = new T.DirectionalLight('#fff', 3), cen = new T.HemisphereLight('#fff', '#888', 1), rel = new T.DirectionalLight('#fff', 0.4);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(LIGERO ? 2048 : 4096);
  sol.shadow.normalBias = 0.3;
  sol.shadow.bias = -0.0004;
  sol.shadow.radius = 2.4;
  /** Hasta dónde llegan las sombras: el valle, o también la orilla cuando la cámara va para allá. */
  const ALCANCE = { valle: [[0, 5, 45], 260, { left: -125, right: 125, top: 95, bottom: -75, near: 10, far: 520 }], orilla: [[8, 5, 118], 330, { left: -140, right: 140, top: 128, bottom: -128, near: 20, far: 640 }] };
  let alcance = '';
  function abarca(cual) {
    if (cual === alcance) return;
    const [en, , caja] = ALCANCE[alcance = cual];
    sol.target.position.set(...en);
    Object.assign(sol.shadow.camera, caja);
    sol.shadow.camera.updateProjectionMatrix();
  }
  abarca('valle');
  rel.position.set(-0.7, 0.35, 0.6);
  e.add(sol, sol.target, cen, rel);
  // (490) Lo que no cambia no se vuelve a dibujar en las sombras, y lo que no cabe en un punto de la pantalla no se dibuja.
  const sombras = FOTO || op.entero ? null : guardaSombras(r, sol), fino = FOTO || op.entero ? null : detalles(e, cam, op.hilo);

  // ── La hora ──
  function ilumina(h) {
    h.cielo.forEach((c, i) => UC[`c${i}`].value.copy(c));
    UC.uAstro.value.copy(h.astro); UC.uHalo.value.copy(h.halo); UC.uHaloF.value = h.haloF; UC.uAstroR.value = h.astroR; UC.uEstrellas.value = h.estrellas; UC.uLuna.value = paso(0.6, 0.85, h.noche);
    UN.uNube.value.copy(h.nube); UN.uNubeS.value.copy(h.nubeS);
    ori.luz(h);
    for (const [k, v] of [['uAgua', 'agua'], ['uAguaBaja', 'aguaBaja'], ['uBrillo', 'brillo'], ['uRio', 'rio'], ['uRioBajo', 'rioBajo'], ['uEspuma', 'espuma']]) UA[k].value.copy(h[v]);
    sol.color.copy(h.luz); sol.intensity = h.luzF; sol.position.copy(sol.target.position).addScaledVector(h.luzDe, ALCANCE[alcance][1]);
    cen.color.copy(h.cenit); cen.groundColor.copy(h.suelo); cen.intensity = h.cenitF; rel.color.copy(h.relleno); rel.intensity = h.rellenoF;
    U.uNiebla.value.copy(h.niebla); U.uNieblaSol.value.copy(h.nieblaSol); U.uNieblaD.value = h.nieblaD; U.uSolVista.value.copy(h.astroEn); U.uNoche.value = h.noche; U.uFaroles.value = h.faroles; U.uLuz.value.copy(h.luz); U.uLuzDe.value.copy(h.luzDe); U.uTinte.value.copy(h.tinte);
  }
  let pasa = null; // la hora de «Un día en medio minuto», o null
  let hora = LISTAS[op.hora] ? op.hora : 'tarde', deHora = null, aHora = null, tHora = 1, actual = LISTAS[hora];
  /** La hora con el tiempo encima: con lluvia, la luz es otra. */
  const alumbra = () => ilumina(tiempo.hoy.gris > 0.004 ? mezclaHoras(actual, LISTAS.lluvia, paso(0, 1, tiempo.hoy.gris) * 0.88) : actual);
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
  /** Pinta un cuadro de otro tamaño, se lo da a `toma` y deja todo como estaba. */
  function enGrande(ancho, alto, [x, y, w, h], toma) {
    const k = alto / h, reflejo = lago.getRenderTarget();
    r.setPixelRatio(1);
    r.setSize(ancho, alto, false);
    tiempo.mide(w, h, k);
    altoPunto.value = alto / 2;
    reflejo.setSize(Math.min(2048, ancho), Math.min(2048, alto));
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
  /** Pone un día entero de golpe: la gente en su sitio, el tiempo, la nieve, «Tú» y las banderas que ya estaban. */
  function otroDia(d, donde, hoy) {
    cuadro = 0; // como en el primer cuadro: nada llega andando
    cortaViaje();
    if (sube) { altitud = sube.a; sube = null; }
    ponDia({ ...d, deUna: true });
    tu = donde;
    ponTu();
    [1, 2].forEach((i) => ponBandera(i - 1, hoy || tu.s >= PARADAS[i] - 1 ? 1 : 0));
    if (letreroPrado) letreroPrado.malla.visible = hoy;
    hue.visible = hoy; // las huellas son de ahora
    encuadra(0);
    mueve(0);
  }
  /** Se acabaron las postales: vuelve a ser hoy. */
  const alHoy = (d) => { otroDia(d, enCamino(altitud, campos), true); pide(); };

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
    cumbre: { p: [cu.x - 3.5, cu.y - 0.4, 50], o: [cu.x + 0.6, cu.y - 2, 8], fov: 28 },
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
    // Los viernes por la noche el pueblo está en el prado: la vista de la plaza se va con ellos.
    get plaza() { return momentoDe(dia) === 'fogata' ? MIRADOR : { p: [-35, 10.5, 133], o: [-37.2, 3.1, 100], fov: 34 }; },
    milpa: { p: [10.4, 5.4, 122], o: [12.6, 2.1, 97], fov: 32 },
    laguna: { p: [33, 8.2, 121], o: [36.6, 1.5, 95], fov: 36 },
    tren: { p: [-70, 15, 70], o: [-60, 6.3, 30], fov: 40 },
    // (517) La orilla: «Tú» a la izquierda, el letrero de la siguiente parada a la derecha y la montaña detrás. Su toma la da `deOrilla`.
    orilla: {},
    // (483) Una franja muy ancha y baja: la plaza a la izquierda y, hasta donde quepa, el sendero, el río y el muelle.
    get franja() { const d = Math.max(0, 7.4 - as) * 7; return { p: [-2 - d, 9, 190], o: [-d, 7.5, 0], fov: 11 }; },
  };
  /**
   * El encuadre de la orilla. De pie caben unos catorce metros a cada lado; a lo ancho, los que dé la pantalla. La cámara no cambia de sitio al pasear:
   * lo que se mueve es la franja (orilla.js).
   */
  function lejosOrilla() {
    const v = paso(0.75, 1.3, as), k = Math.max(0.344, 0.256 / as), p = new T.Vector3(X0 - 1.5 * (1 - v), mezcla(12.5, 14, v), Z0 + mezcla(45, 52, v));
    return { p, o: new T.Vector3(X0, mezcla(12.4, 10.4, v), Z0 - 10), fov: grados(k), aire: 0.25 };
  }
  /** (519) El letrero que se mira de cerca: de qué parada es, cuánto se ha acercado la cámara y dónde quedó plantado. */
  const letra = { m: null, k: 0, va: 0, x: 0, z: 16.6, y: 0 };
  /** El letrero a lo ancho del cuadro, con sitio a su izquierda para el buzón; la montaña sigue detrás. */
  function deCerca() {
    const { fov } = lejosOrilla(), k = Math.tan((fov * Math.PI) / 360), b = paseo.d.buzon, lejos = Math.max((b ? 11 : 8.4) / (2 * k * as), 11.5 / (2 * k));
    const p = new T.Vector3(letra.x - (b ? 1.75 : 0), letra.y + 4.6, letra.z + lejos), baja = Math.atan2(letra.y - p.y, lejos) + Math.atan(mezcla(0.58, 0.42, paso(0.75, 1.3, as)) * k);
    return { p, o: new T.Vector3(p.x, p.y + Math.tan(baja) * 60, p.z - 60), fov, aire: 0.1 };
  }
  const deOrilla = () => (letra.k ? entrePoses(lejosOrilla(), deCerca(), paso(0, 1, letra.k)) : lejosOrilla());
  /** Da la vuelta al letrero de la parada `m`: al reverso, la cámara se acerca y, si toca, sale el buzón. */
  function volteaLetrero(m, si, carta = 0) {
    const l = ori.letrero(m), deUna = reposo.matches;
    if (!l) return;
    l.voltea(si, deUna);
    ori.ponBuzon(si && paseo.d.buzon ? m : null, carta);
    if (si) {
      const q = ori.enMundo(l.x, l.z, 2.15);
      Object.assign(letra, { m, x: q.x, y: q.y, z: q.z, va: 1 });
    } else letra.va = 0;
    if (deUna) letra.k = letra.va;
    pide();
  }
  /** Quien se va a otro lado deja el letrero como estaba. */
  function sueltaLetrero(deUna = false) {
    if (letra.m === null) return;
    ori.letrero(letra.m)?.voltea(false, deUna);
    ori.ponBuzon(null);
    letra.va = 0;
    if (deUna) { letra.k = 0; letra.m = null; }
  }
  /** Cuánto se ve a cada lado del centro: en el fondo, para saber qué lugares hacen falta, y a la altura de los letreros. */
  function cabeOrilla() {
    const { p, fov } = lejosOrilla(), k = Math.tan((fov * Math.PI) / 360) * as, z = p.z - Z0;
    return { fondo: k * (z + 11) + 4, letrero: Math.max(3.4, k * (z - 16.6) - 3.2) };
  }
  /** (519) El paseo: qué metro queda en el centro y hacia cuál va. `con`: 'tu', con «Tú» y la parada que sigue, o la parada que se mira. @type {any} */
  const paseo = { d: null, x: 0, de: 0, a: 0, t: 1, dura: 1, con: 'tu', nav: false };
  /** Con «Tú» en el cuadro, la cámara mira un poco hacia lo que sigue. */
  const conTu = () => ori.tu.x + mezcla(5, 7, paso(0.75, 1.3, as));
  /** El metro que toca: el de «Tú» o el del lugar que se mira. Si ya no está en la lista, se vuelve con «Tú». */
  function centro() {
    const q = paseo.con === 'tu' ? null : paseo.d.lugares.find((o) => o.m === paseo.con);
    if (!q) paseo.con = 'tu';
    return q?.x ?? conTu();
  }
  /** Mira otro lugar del paseo: la parada `m` o, con 'tu', a «Tú». Lejos se tarda un poco más, pero nunca aburre. */
  function miraA(con, ms) {
    if (!paseo.d) return;
    sueltaLetrero();
    paseo.con = con;
    const x = centro();
    paseaA(x, ms ?? 700 + Math.min(900, Math.abs(x - paseo.x) * 26));
  }
  /** Lleva el centro al metro `x`. */
  function paseaA(x, ms = 0) {
    Object.assign(paseo, { de: paseo.x, a: x, t: ms > 0 && !reposo.matches ? 0 : 1, dura: ms / 1000 });
    const { fondo, letrero } = cabeOrilla();
    ori.pide(x, fondo);
    ori.encuadra(x, letrero);
    if (paseo.t === 1) { paseo.x = x; ori.coloca(x); sombras?.olvida(ori.grupo); }
    pide();
  }
  /** Lo que hay en la orilla (app/static/orilla.js: `paseo`): los lugares, hasta dónde va «Tú» y sus banderines. */
  function ponOrilla(d) {
    if (!d?.lugares?.length) return;
    paseo.d = d;
    paseo.nav = Boolean(dia.navidad);
    ori.pon(d, paseo.nav);
    const x = centro();
    if (paseo.t < 1 ? Math.abs(x - paseo.a) > 0.01 : x !== paseo.x) paseaA(x);
    else { const { fondo, letrero } = cabeOrilla(); ori.pide(x, fondo); ori.encuadra(x, letrero); }
    if (FOTO && cual === 'orilla') ori.prepara();
    adelanta();
  }
  /**
   * La orilla se arma en los ratos libres, con el valle ya en pantalla: unos milisegundos cada vez, y nunca mientras la cámara viaja o «Tú» sube. Así,
   * al ir, ya está hecha; si alguien va antes, se termina en el momento y la cámara espera.
   */
  let tAdelanta = 0, sirve = false;
  function adelanta() {
    if (FOTO || !sirve || tAdelanta || !paseo.d) return;
    const sigue = () => {
      tAdelanta = 0;
      if (destruido || cual === 'orilla') return;
      const libreAhora = viva && tP === 1 && !viaje && !sube && !guia;
      if (libreAhora && ori.prepara(LIGERO ? 4 : 7)) { const l = []; ori.grupo.traverse((o) => { if (/** @type {any} */ (o).material) l.push(o); }); compila(l); return; }
      tAdelanta = setTimeout(sigue, libreAhora ? 70 : 900);
    };
    tAdelanta = setTimeout(sigue, 1200);
  }
  const vista = (k) => {
    const v = VISTAS[k];
    if (!v) return portada();
    if (k === 'orilla') return deOrilla();
    const ancho = Math.max(1, (k === 'plaza' || k === 'tren' ? 1.5 : 1.05) / as);
    const p = new T.Vector3(...v.p), o = new T.Vector3(...v.o), fov = Math.min(75, grados(Math.tan((v.fov * Math.PI) / 360) * ancho));
    // En vertical sobra alto: se sube la mirada para que haya más cielo (ahí va el cartel) y menos prado.
    if (as < 1) o.y += p.distanceTo(o) * 2 * Math.tan((fov * Math.PI) / 360) * 0.13;
    return { p, o, fov, aire: 0.3 };
  };
  let saleDe = '', cual = VISTAS[op.vista] ? op.vista : 'portada', pose = vista(cual), deP = null, aP = null, tP = 1, dura = 1, libre = false;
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
    saleDe = tP < 1 && saleDe === 'orilla' ? saleDe : cual;
    cual = k;
    deP = pose;
    if (k !== 'orilla') sueltaLetrero(); // se sale desde donde esté la cámara
    letra.k = 0;
    aP = vista(k);
    dura = reposo.matches ? 0.01 : (1.1 + Math.min(1.1, deP.p.distanceTo(aP.p) / 120)) * calma;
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
  /** Entre dos encuadres. */
  function entrePoses(a, b, k) { return { p: a.p.clone().lerp(b.p, k), o: a.o.clone().lerp(b.o, k), fov: mezcla(a.fov, b.fov, k), aire: mezcla(a.aire, b.aire, k) }; }
  /** `real`: lo que de verdad pasó desde el cuadro anterior; en un aparato lento, `dt` se queda corto. */
  function encuadra(dt, real = dt) {
    if (paseo.t < 1) {
      paseo.t = Math.min(1, paseo.t + real / paseo.dura);
      const u = paseo.t;
      paseo.x = mezcla(paseo.de, paseo.a, u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
      ori.coloca(paseo.x);
      if (u === 1) sombras?.olvida(ori.grupo);
    }
    // En la orilla, lo que falte se arma ya; si se está saliendo hacia ella, la cámara espera a que esté.
    if (cual === 'orilla' && !FOTO && !ori.prepara(tP === 0 ? 24 : 6) && tP === 0) return;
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
    if (letra.k !== letra.va && cual === 'orilla' && tP === 1) {
      letra.k = letra.va ? Math.min(1, letra.k + real / 0.75) : Math.max(0, letra.k - real / 0.6);
      pose = deOrilla();
    }
    if (viaje) sigueViaje(real);
    else if (guia) pose = entrePoses(pose, tomaDe(guia), cerca1(real, guia.deprisa ? 4.5 : 2.6));
    else if (tP < 1) {
      tP = Math.min(1, tP + dt / dura);
      pose = entrePoses(deP, aP, tP < 0.5 ? 4 * tP ** 3 : 1 - (-2 * tP + 2) ** 3 / 2);
    }
    const m = reposo.matches ? 0 : 1, a = 1 - Math.exp(-dt * 3.2);
    suave.lerp(raton, a);
    // Un vaivén mínimo, para que el volumen se note sin tocar nada.
    const vx = (suave.x * 5.2 + Math.sin(reloj * 0.16) * 0.9) * pose.aire * m, vy = (-suave.y * 1.7 + Math.sin(reloj * 0.11) * 0.25) * pose.aire * m;
    cam.position.set(pose.p.x + vx, Math.max(pose.p.y + vy, altura(pose.p.x + vx, pose.p.z) + 1.5), pose.p.z);
    if (cam.fov !== pose.fov) {
      cam.fov = pose.fov;
      cam.updateProjectionMatrix();
    }
    cam.lookAt(pose.o);
  }

  // ── Dónde cae cada cosa en la pantalla ──
  const v3 = new T.Vector3(), v4 = new T.Vector3(), lado = new T.Vector3();
  /** Desde la orilla, el pueblo queda a ciento cincuenta metros: los ositos y lo pequeño no dan sombra ni se reflejan, y las prendas van sin su
   * contorno. A esa distancia no llega a verse. */
  let lejos = false, sinSombra = [], sinReflejo = [], sinLinea = [];
  function deLejos(si) {
    lejos = si;
    yo.obj.visible = compa.grupo.visible = vah.visible = hue.visible = !si;
    for (const o of sinSombra) o.castShadow = true;
    for (const o of sinReflejo) o.layers.set(0);
    for (const o of sinLinea) o.layers.set(1);
    sinSombra = [];
    sinReflejo = [];
    sinLinea = [];
    if (!si) return;
    ori.grupo.removeFromParent();
    e.traverse((o) => {
      if (o.userData.fina) { o.layers.set(31); sinLinea.push(o); }
      if (!o.isMesh || !(o.castShadow || o.layers.mask === 1)) return;
      if (!o.isSkinnedMesh) {
        const g = o.geometry;
        if (!g.boundingSphere) g.computeBoundingSphere();
        if (o.material.isShaderMaterial || !g.attributes.position || g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > (o.isInstancedMesh ? 1.7 : 3)) return;
      }
      if (o.castShadow) { o.castShadow = false; sinSombra.push(o); }
      if (o.layers.mask === 1) { o.layers.set(1); sinReflejo.push(o); }
    });
    e.add(ori.grupo);
  }
  /** [punto del mundo, metros a la derecha de la pantalla, metros hacia arriba] */
  const ANCLAS = { c100k: [rellanos.cabana, -3.3, 2.6], c1M: [rellanos.torre, -2.9, 4.3], cima: [rellanos.cumbre, -4.4, 5.4], get tu() { return [campamento.dentro ? campamento.techo : null, 3.7, campamento.dentro ? 1.4 : 3.1]; }, b100k: [rellanos.cabana, 1.2, 2.4], b1M: [rellanos.torre, 0, 3], bcima: [rellanos.cumbre, 0, 3], sobre: [rellanos.cumbre, 0, 11], get punto() { return [campamento.dentro ? campamento.techo : null, 0, 0]; } };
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
    const q = (k === 'visita' ? vis.esquinas : CAJAS[k]).map((c) => enPantalla(new T.Vector3(...c))), xs = q.map((c) => c[0]), ys = q.map((c) => c[1]);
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
    [an, al] = op.caja();
    pie = op.pie?.() ?? 0;
    as = an / (al - pie);
    vis.ponLugar(as < 1.07);
    if (paseo.d) paseaA(centro());
    colocaMundos();
    nitidez();
    lago.getRenderTarget().setSize(Math.round(Math.min(1280, an * 0.55)), Math.round(Math.min(1280, al * 0.55)));
    cam.setViewOffset(an, al - pie, 0, 0, an, al);
    if (guia) pose = tomaDe(guia);
    else if (!libre) {
      if (tP < 1) aP = vista(cual);
      else pose = vista(cual);
      if (cual === 'portada' && tP >= 1 && !viaje) {
        plantaPoste();
      }
    }
    espejo = 0;
    pide();
  }
  let conAhorro = true, espejo = 0, cuadro = 0, repica = 0, horaFoto = op.aguja ?? 10.17, pregunta = 0, hAhora = 10.17, inv = {};
  const frio = { nevada: 0, nieva: 0, frio: 0 };
  /** La hora del reloj de la torre: la de la app o, sin ella, la de El Salvador. En una foto, una que vaya con su luz. */
  const laHora = () => (FOTO ? horaFoto : guia && pasa !== null ? pasa : op.doce ? (op.doce() / 3600 + 24) % 24 : globalThis.libroCielo?.hora?.() ?? (((Date.now() / 3.6e6 - 6) % 24) + 24) % 24);
  /** La hora y lo que toca con el frío (fechas-3d.js: `invierno`), dos veces por segundo; lo demás se acerca poco a poco. */
  function elFrio(dt, deUna) {
    if (FOTO || deUna || pasa !== null || (pregunta -= dt) <= 0) {
      pregunta = 0.5; hAhora = laHora();
      inv = (typeof dia.invierno === 'function' ? dia.invierno() : dia.invierno) ?? {};
      acampa = viaje || sube || guia || ((cual !== 'portada' || libre || tP < 1) && !campamento.fase) ? '' : (typeof dia.acampa === 'function' ? dia.acampa() : dia.acampa) ?? '';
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
    if (!pedido && !FOTO && viva) {
      pedido = true;
      // Si se pausa con un cuadro ya pedido, ese tampoco se pinta: al volver se pide otro.
      (ventanita ?? window).requestAnimationFrame((t) => { if (viva) pinta(t); else pedido = false; });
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
    // La orilla se dibuja solo si la cámara está en ella, va o viene.
    const enOrilla = Boolean(paseo.d) && (cual === 'orilla' || (tP < 1 && saleDe === 'orilla'));
    if (ori.grupo.visible !== enOrilla) {
      ori.grupo.visible = enOrilla;
      abarca(enOrilla ? 'orilla' : 'valle');
      alumbra();
    }
    ori.mueve(reloj, dt);
    // «Tú» es uno solo: a medio vuelo deja de estar en la montaña y está en la orilla.
    const alla = enOrilla && (cual === 'orilla' ? tP > 0.5 || saleDe === 'orilla' : tP < 0.5);
    if (lejos !== alla) deLejos(alla);
    const truenan = mom?.calla ? 0 : mom?.estalla ? 1 : Number(dia.cohetes ?? 0);
    if (nav && FOTO && (mom?.calla || mom?.estalla)) { nav.fuerza.value = truenan; nav.doce.visible = truenan > 0; }
    if (nav && !FOTO && nav.fuerza.value !== truenan) {
      // Los cohetes llegan y se van poco a poco.
      const f = nav.fuerza, meta = truenan;
      f.value = Math.abs(meta - f.value) < 0.02 ? meta : f.value + Math.sign(meta - f.value) * Math.min(dt * 1.4, Math.abs(meta - f.value));
      nav.doce.visible = f.value > 0;
    }
    if (mundos?.grupo.visible) mundos.mueve(reloj);
    tr.userData.mueve(reloj);
    lag.userData.mueve(reloj);
    tel.userData.mueve(reloj, FOTO ? 0 : dt, dia.teleferico !== false);
    vis.mueve(reloj, dt, tr.userData.va(reloj).falta);
    const h = elFrio(dt, !cuadro || reposo.matches);
    rel0.pon(h);
    tiempo.aves(reloj, dt, U.uNoche.value < 0.6 && !reposo.matches, { deUna: FOTO || !cuadro, lleva: FOTO ? dia.escampo : undefined });
    miran(dt);
    const deGolpe = FOTO || !cuadro || reposo.matches;
    campamento.mueve(reloj, dt, acampa, tu.s, deGolpe);
    if (!campamento.luz(luzTu)) luzTu.set(tu.p.x + 0.8, tu.p.y + 3.4, tu.p.z + 3.6, 7);
    zzz.mueve(reloj, campamento.dentro ? campamento.techo : null);
    linternas.mueve(reloj, dt);
    nev.mueve(reloj, frio.nevada, frio.nieva, Boolean(campamento.abajo || dia.meta || (dia.navidad && dia.cohetes)));
    vah.mueve(reloj, frio.frio, frio.nevada > 0.6 ? 1 : 0);
    faroles.mueve(dt, reloj, inv.luces, { deUna: FOTO || !cuadro || reposo.matches, puede: !mom?.deCamino && !EN_GRANDE.has(momentoDe(dia)) && !tiempo.hoy.lluvia, avisa: op.alFarolero, animales: Object.values(vis.mascotas(reloj)) });
    epo.mueve(reloj);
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
    osos.anima(reloj, [suave.x, suave.y], reposo.matches, cam.position);
    compa.mueve(reloj, dt, { s: tu.s, h, carpa: campamento.carpa, dentro: campamento.dentro, saluda: yo.saluda ?? 0, deUna: deGolpe, acampa: Boolean(acampa) });
    mom?.remata(reloj);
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
  /** Prepara los sombreadores de una lista de piezas sin detener la pantalla. */
  const compila = (l) => r.compileAsync(/** @type {any} */ ({ traverse: (f) => l.forEach(f), traverseVisible() {} }), cam, e).catch(() => {});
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
  ponOrilla(op.orilla);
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
    const luego = [], prepara = compila, ya = [];
    e.traverseVisible((o) => { ya.push(o); });
    const vistos = new Set(ya);
    e.traverse((o) => { if (/** @type {any} */ (o).material && !vistos.has(o)) luego.push(o); });
    await prepara(ya);
    pinta(performance.now());
    const sigue = () => {
      if (destruido) return;
      if (!luego.length) { sirve = true; adelanta(); return; }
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
    get hayOrilla() { return Boolean(paseo.d); },
    ponOrilla, orilla: ori, paseaA, miraA, volteaLetrero,
    /** (519) Lo que se toca en la orilla, en la pantalla: [izquierda, arriba, derecha, abajo], o null si no está. */
    cajaOrilla(k, m) {
      if (cual !== 'orilla' || tP < 1) return null;
      const de = (x, z, y0, y1, medio) => { const a = ori.enMundo(x, z, y0), b = ori.enMundo(x, z, y1); return [...enPantalla(b, -medio, 0), ...enPantalla(a, medio, 0)]; };
      if (k === 'letrero') { const l = ori.letrero(m); return l && de(l.x, l.z, 0.75, 3.95, 2.75); }
      if (k === 'buzon') { const p = ori.buzon; return p && de(p.x, p.z, 0, 3.2, 0.85); }
      const { x, oso } = ori.tu;
      return oso ? [...enPantalla(ori.enMundo(x, undefined, oso.alto), -oso.alto * 0.42, 0), ...enPantalla(ori.enMundo(x), oso.alto * 0.42, 0)] : null;
    },
    mide, ve, suelta, gira, retrata, postal, alHoy, rueda, cambiaHora, ponIncursion, pasaElDia, ponDia, proyecta, caja, quien, pide,
    /** El punto del camino de otra altitud, con el mismo desplazamiento que un ancla. */
    enAltitud: (a, dx = 0, dy = 0) => enPantalla(enCamino(a, campos).p, dx, dy),
    /** Un punto del cable del teleférico: 0 abajo, 1 arriba. */
    enCable: (u) => enPantalla(enElCable(u)),
    /** (520) Lleva el letrero del prado a donde diga `op.poste`, si cambió. */
    plantaPoste,
    /** Dónde está la cabeza del osito que acaba de saludar. */
    cabezaDe: (nombre) => { if (nombre === NOMBRES[compa.cual]) return compa.cabeza ? enPantalla(v4.copy(compa.cabeza), 0, 1.4) : undefined; const s = osos.todos.find((o) => o.nombre === nombre); return s?.obj.visible ? enPantalla(osos.cabeza(s, 1.12)) : undefined; },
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
    /** Lo que se oye y se ve pasar ahora mismo, para el altavoz y para quien mueve la cámara: si el músico toca, cuántos cohetes hay, por dónde va
     * el tren (y cuánto le falta para asomar) y si alguien pesca en el muelle. `t` es el reloj del valle: se para en pausa y no corre más que los cuadros. */
    get suena() {
      const ve = (q) => osos.todos.find((s) => s.quien === q && s.obj.visible), pesca = ve('pescador');
      return { t: reloj, ...(FOTO ? {} : { h: laHora() }), musica: Boolean(ve('musico')?.toca), cohetes: Math.max(nav?.fuerza.value ?? 0, fiesta.value), ...tr.userData.va(reloj), pesca: Boolean(pesca && (!pesca.fiesta || pesca.fiesta[4]?.casa)) };
    },
    get hora() { return hora; }, get vista() { return cual; }, get libre() { return libre; }, get enPortada() { return cual === 'portada' && !libre && tP >= 0.5 && !viaje; },
    get info() { return { fps, calls: r.info.render.calls, triangles: r.info.render.triangles, ancho: r.domElement.width, alto: r.domElement.height, nivel: ritmo.nivel }; },
    /** El ratón, de -1 a 1 en cada eje. */
    raton(x, y) { if (helado) return; raton.set(x, y); if (Math.hypot(x - donde.x, y - donde.y) > 0.012) { donde.set(x, y); quieto1 = 0; } },
    /** Para las pruebas: dónde cae un punto en la pantalla, a qué distancia queda y cuánto mide ahí un radio de `m` metros. */
    ojo: () => ({ v: () => new T.Vector3(), en: (p, m) => { const lejos = p.distanceTo(cam.position), [x, y] = enPantalla(p); return [x, y, lejos, (m / lejos / Math.tan((cam.fov * Math.PI) / 360)) * ((al - pie) / 2)]; } }),
    /** A quién voltea a ver ahora mismo quien está en la escena, y cuántas huellas hay en el sendero. Lo usan las pruebas. */
    get mira() { return osos.todos.find((s) => s.obj.visible && reloj - s.mirado < 4)?.nombre ?? ''; },
    get huellas() { return hue.cuantas(reloj); },
    get pajaros() { return tiempo.posados(); },
    /** Por dónde andan el perro y el gato en el segundo `t`, y la venada y su cría a los `t` segundos de asomar. Lo usan las pruebas. */
    animales: (t) => ({ ...vis.mascotas(t), ...vis.familia(t) }),
    /**
     * Un cuadro suelto, para grabar un video: el segundo `t`, la cámara (`p` y `o`, o la portada si faltan), la hora como mezcla de dos
     * y hasta dónde va «Tú». Con los mismos datos sale siempre el mismo cuadro.
     */
    cuadro({ t, p, o, fov, horas: [a, b = a, k = 0] = [hora], altitud: alt, anda = 0, sombras = true, aguja, pasa: seguida, banderas, ligera = false }) {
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
      } else encuadra(9);
      mueve();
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
      const s = quien(x, y);
      // Quien sube con «Tú» es más chico: si el dedo cae en él, es para él.
      if (compa.cabeza && (!s || s === yo)) {
        const [a, b] = enPantalla(v4.copy(compa.cabeza), 0, -0.5), m = Math.abs(enPantalla(v4, 1, 0)[0] - enPantalla(v4)[0]);
        if (Math.hypot(a - x, b - y) < Math.max(12, m * (compa.cual === 'perro' ? 2.2 : 1.4))) { compa.toca(reloj); pide(); return NOMBRES[compa.cual]; }
      }
      if (!s) {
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
      clearTimeout(tAdelanta);
      ori.destruye();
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
