// El valle en tres dimensiones: arma la escena, la ilumina, mueve la cámara y la pinta. La página la pone quien lo monta: la demostración
// (`principal.js`) o la app (`app/static/paisaje-3d.js`).
import { ALERO, FAROL } from './quiosco.js';
import * as T from 'three';
import { optimizarEnvios } from './visible.js';
import './fuera-de-vista.js'; // (864)
import './quietas.js'; // (920)
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { aGatas } from './a-gatas.js';
import { agua, UA } from './agua.js';
import { ajuste, NIVELES } from './ajuste.js';
import { barrio } from './barrio.js';
import { pideCalle } from './barrio-mundo.js';
import { dondeJuegan, miraLaCalle } from './barrio-plano.js';
import { halos } from './camino.js';
import { MIRA_CENA } from './cena-mira.js';
import { caminoEncendido, caras, refugios, rio } from './ladera.js';
import { avanzaLlegadas } from './llegadas.js';
import { MARCA } from './marca.js';
import { acomodaRotulo, AHORRA, CEDE_EL_PASO, COPOS, CUMBRE, ENCUADRE, MIRA_DE_PIE, NO_TAPA, prepara, PRISA, ROTULOS, SUELO, VISTAS as SUYAS } from './mundo.js';
import { cielo, nubes, UC, UN } from './cielo.js';
import { companero, NOMBRES } from './companero.js';
import { detalles } from './detalle.js';
import { gente as enLaOrilla } from './gente-orilla.js';
import { frente, gruta } from './gruta.js';
import { asiento, otraOrilla, vuelo } from './otra-orilla.js';
import { isla } from './faro.js';
import { faroles as delSendero } from './faroles.js';
import { luces } from './luces.js';
import { clima } from './clima.js';
import { preparaOcultas } from './prepara-ocultas.js';
import { MIRADOR_CONCURSO } from './concurso.js';
import { MIRADOR_CINE } from './cine.js';
import { MIRADOR_CUENTOS } from './cuentos.js';
import { MIRADOR_PALMAS } from './palmas.js';
import { daLaHora, huellas, nevada, relojDeTorre, vaho } from './detalles.js';
import { enRueda } from './en-rueda.js';
import { F, HORIZONTE, OJO } from './encuadre.js';
import { cofreEnterrado, FUERA } from './cofre.js';
import { alMedir } from './acomoda.js';
import { posa } from './posa.js';
import { bordeDelPrado } from './bancales.js';
import { rincon } from './rincon.js';
import { aLaVista, encaja } from './encaja.js';
import { engalana } from './engalana.js';
import { esFranja, franja, marco } from './franjas.js';
import { letrasDeEscuela } from './escuela.js';
import { familia } from './familia.js';
import { LISTAS, mezclaHoras } from './horas.js';
import { franjaDe, luzDeLaHora, velo } from './luz-del-dia.js';
import { incursion } from './incursion.js';
import { vidaDelAgua } from './laguna.js';
import { lejania } from './lejania.js';
import { MIRADOR_OBRA } from './cuadrilla.js';
import { MIRADOR } from './fogata.js';
import { fugaces, mirador as miraEstrellas } from './geminidas.js';
import { LAMPARAS, mate, U } from './materiales.js';
import { PISO, pueblo } from './pueblo.js';
import { MIRA_PESCA, pesca } from './pesca.js';
import { resorte } from './resorte.js';
import { miraRockola, ROCKOLA, rockola } from './rockola.js';
import { rockolaCalla } from '../../app/static/rockola.js';
import { materialSuelo } from './suelo.js';
import { letreroPrado } from './letrero-prado.js';
import { guardaSombras } from './sombras.js';
import { ESTACION, teleferico } from './teleferico.js';
import { enCabina } from './en-cabina.js';
import { ultimoViaje } from './ultimo-viaje.js';
import { enGlobo } from './en-globo.js';
import { globo, TIERRA } from './globo.js';
import { temporada } from './temporada.js';
import { AGUA, altura, camino, enCamino, enLargo, largos, mallaTerreno, PARADAS, rellanos } from './terreno.js';
import { GORRO_TU } from './tu-traje.js';
import { estacion, MIRADOR_ANDEN } from './forasteros.js';
import { MIRADOR_BARQUITOS } from './barquitos.js';
import { playa } from './playa.js';
import { gentePlaya } from './playa-gente.js';
import { HUECO, tren, viaducto } from './tren.js';
import { horada } from './horada.js';
import { papelillos } from './enseres-ano.js';
import { hay, trae } from './aparte.js';
import { cabeAnimal, DIARIO } from './guiones.js';
import { esperan, losEspera, MOMENTO_MUNDO, ratoMundo, VIGILAN } from './guiones-mundo.js';
import { MOMENTO, momentos } from './momentos.js';
import { hayCirco } from './camina.js';
import { circo, MIRADOR_CIRCO } from './circo.js';
import { huerto, MIRADOR_HUERTO } from './huerto.js';
import { solar } from './obra.js';
import { ARBOL, cohetes, NACE, navidad } from './navidad.js';
import { calidad, llegan, pielYLinea, oso } from './osos.js';
import { acompana, chispas, PIE, salida } from './pelicula.js';
import { granos, trama } from './texturas.js';
import { arranca, mezcla, Modelo, obra, olvida, paso, tope } from './util.js';
import { enUna } from './una-pieza.js';
import { vegetacion } from './vegetacion.js';
import { CORREN, vida } from './vida.js';
import { cabeEnLaPlaza, vecindad } from './vecindad.js';
import { tres } from './tres.js';
import { MIRAS, RATOS as RATO } from './tres-lugares.js';
import { alAnimal } from './al-animal.js';
import { visitas } from './visitas.js';
import { letreros } from './letreros.js';
import { cabida, enLaTele } from './tele.js';
import { ALCANCE_MAQUETA, maqueta, mirada } from './maqueta.js';
import { orilla, X0, Z0 } from './orilla.js';

const reposo = matchMedia('(prefers-reduced-motion: reduce)');
/** Lo que se mece la cámara, a lo ancho y a lo alto, en metros: así el volumen se nota sin tocar nada. */
const MECE = [0.9, 0.25];
/** (816) Dónde se vio por última vez el letrero de la tele: lo hereda el valle que sigue, cuando la montaña crece. */
const LETRERO = { claro: '', talla: 1, visto: -Infinity };

/** Los momentos que sabe contar la plaza, por turno de la app: los del calendario y los de un día corriente. */
export const TURNOS = { ...MOMENTO, ...DIARIO, ...MOMENTO_MUNDO };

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
  granos(LIGERO ? 128 : 256);
  const elTren = trae('tren-vestido').catch(() => null); // (876) el de este mapa; si tarda, sale en cuanto llegue
  await Promise.all([espera(), prepara(), Promise.race([elTren, new Promise((f) => setTimeout(f, 4000))])]);
  const recorte = op.recorte === false ? null : optimizarEnvios(r);
  const e = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 4, 4200);
  /** Lo pequeño no hace falta en el espejo del agua. */
  const sinEspejo = (...l) => l.forEach((o) => o.traverse((h) => { if (!h.isLight) h.layers.set(1); }));
  const tiempo = clima();
  const lejanias = [cielo(), nubes(), lejania()]; // lo que no cabe en una mesa (622)
  e.add(...lejanias.slice(0, 2), tiempo);
  const raices = { value: null };
  const suelo = new T.Mesh(horada(mallaTerreno(), HUECO), materialSuelo({ piel: SUELO, raices }));
  suelo.castShadow = suelo.receiveShadow = suelo.userData.suelo = true;
  const ref = refugios(), enc = caminoEncendido(), linternas = delSendero(), ri = rio();
  e.add(suelo, lejanias[2], enc, linternas, ri, ref.malla, ref.vidrio, ref.banderas, halos(ref.halos, '#ffb04a', 0.6));
  // (873) Lo que otros tapan se pinta de último: Three pinta lo opaco por orden de creación, y el cielo, los cerros y el suelo se calculaban enteros aunque el pueblo los tapara.
  for (const [o, orden] of [[suelo, 40], [lejanias[2], 60], [lejanias[1], 70], [lejanias[0], 80]]) o.traverse((h) => { if (h.isMesh && !h.material.transparent) h.renderOrder = orden; });
  await espera();
  const pue = pueblo(); // antes que lo sembrado, que no crece delante de una puerta
  await espera();
  const veg = vegetacion(LIGERO ? 5 : 3);
  const piso = posa(suelo.geometry, veg), bancales = bordeDelPrado(piso, raices), rin = rincon({ piso, veg }); // (860) lo que cada mapa lleva al máximo en su rincón
  sinEspejo(bancales);
  e.add(bancales);
  e.add(veg, ...(rin ? [rin] : []));
  await espera();
  const aula = letrasDeEscuela(), cofre = cofreEnterrado(PISO);
  e.add(pue, aula.malla, cofre.grupo);
  await espera();
  const via = viaducto(), tr = tren(hay('tren-vestido'));
  if (tr.userData.vestir) elTren.then((f) => f && !destruido && tr.userData.vestir(f));
  const lag = vidaDelAgua(), osos = vida(), gente = familia(osos, pue.userData.casas);
  const pla = playa(tr, { hay, trae }), enPlaya = gentePlaya(osos, pla); // (554) la playa, detrás del puente
  e.add(via, tr, pla.grupo, enPlaya.grupo, lag, osos.grupo, halos([via.userData.farol, ...via.userData.focos], '#ffb04a', 0.6));
  await espera();
  const altoPunto = { value: 900 }, rel0 = relojDeTorre(), nev = nevada(altoPunto, Object.fromEntries(osos.todos.map((s) => [s.quien, s]))), vah = vaho(osos.todos), hue = huellas(camino);
  // (511) Quien sube con «Tú».
  const yo = osos.todos.find((s) => s.quien === 'tu'), compa = companero(yo);
  sinEspejo(rel0, nev, vah, hue, compa.grupo); // (730) el reloj tampoco: su iglesia no se refleja
  const roc = rockola(); // (601)
  sinEspejo(roc.grupo);
  const pes = pesca({ osos }); // (606)
  e.add(rel0, nev, vah, hue, compa.grupo, roc.grupo, pes.grupo);
  const alQuitar = (o) => { fino?.olvida(o); sombras?.olvida(o); };
  const vis = visitas(osos, lag.userData), tel = teleferico(), epo = temporada(alQuitar), bib = solar(alQuitar), hue2 = huerto(alQuitar), cir = circo(), est = estacion(), delMuelle = osos.todos.find((s) => s.quien === 'pescador').obj;
  e.add(vis.grupo, tel, epo.grupo, bib.grupo, hue2.grupo, cir.grupo, est.grupo);
  const gat = aGatas({ osos: { get todos() { return [...osos.todos, ...vec.todos]; } }, vis, estorbos: () => mom?.estorbos ?? [], seVe: (p, talla = 0) => { v3.set(...p); if (talla && 0.9 / (v3.distanceTo(cam.position) * Math.tan((cam.fov * Math.PI) / 360)) < talla) return false; v3.project(cam); return v3.z < 1 && Math.abs(v3.x) < 1.06 && Math.abs(v3.y) < 1.1; } }); // (560)
  e.add(gat.grupo);
  // (517) La orilla de las paradas, al otro lado del lago. Se arma a ratos y solo se ve al ir a ella.
  const ori = orilla({ ligero: LIGERO, foto: FOTO, alQuitar });
  e.add(ori.grupo);
  const bar = barrio({ alCambiar: alQuitar }); // (631) el pueblo que crece
  const vec = vecindad({ alCambiar: alQuitar }); // (634) y su gente
  e.add(bar.grupo, vec.grupo);
  const her = tres({ viejos: () => osos.todos.filter((s) => /^(guia|camisita|chiquitin)$/.test(s.quien)), vecino: (q) => osos.todos.find((s) => s.quien === q), alCambiar: alQuitar }); // (670) los tres hermanos, cuando andan por el valle
  e.add(her.grupo);
  /** Lo sembrado que hoy se quita: lo que estorba a las casas nuevas y a la puerta del atajo. */
  const estorba = (x, z, r) => Boolean((x < -14 && z > 40 && bar.estorba?.(x, z, r)) || her.estorba(x, z, r));
  // (521) Quién más hay allá: los tres que bajan a saludar, la carpa de la noche en que se llega y quien sube con «Tú».
  const alla = enLaOrilla(ori, osos, (o) => sombras?.olvida(o));
  const far = isla(); // (550) el faro, en su isla
  e.add(far.grupo);
  const gru = gruta({ r, cam, alListo: () => pide() }); // (552) la cueva: una escena aparte, que se arma al entrar
  gru.pon(op.cristales ?? { hechos: 0, sigue: true });
  op.alArmar?.({ e, osos, vec, r, cam, oso }); // el estudio de las fotos (postales.mjs) añade aquí lo suyo
  const cabi = enCabina({ tel, arboles: veg.userData.troncos, alPoner: sinEspejo }), ult = ultimoViaje({ tel, osos, pueblo: pue.userData.hojas, estorbos: () => mom?.estorbos ?? [], mascotas: () => Object.values(vis.mascotas(reloj)), alPoner: sinEspejo }); // (561)
  const glo = globo({ alPoner: sinEspejo }), eng = enGlobo({ glo, arboles: veg.userData.troncos, cumbre: rellanos.cumbre }); // (562)
  e.add(glo.grupo, ult.grupo);
  /** Quién va en la cabina amarilla. Con alguien subido no se cambia de vecino. */
  const vecino = (q) => { if (cabi.fase === 'no') sinEspejo(...(tel.userData.lleva(q) ?? [])); };
  vecino('tallador');
  sinEspejo(pue, osos.grupo, gat.grupo, tel, ref.vidrio, ...veg.userData.menudo);
  // (661) Un mapa que pesa más (AHORRA) quita del espejo del agua lo que desde el valle no se nota en él (`pesado`: vuelve al mirarlo desde la otra orilla,
  // donde sí se ve entero) y las sombras de lo menudo.
  const pesado = [], alFondo = [];
  if (AHORRA) {
    // Y la playa, la isla y lo que va pegado al suelo (`rasa`) no dan sombra mientras se mira la portada: desde ahí no se distingue (`mueve`).
    for (const g of [pla.grupo, far.grupo]) g.traverse((o) => { if (o.castShadow) alFondo.push(o); });
    enc.children[1].userData.rasa = true; // el hierro del camino
    e.traverse((o) => { if (o.userData.pesa) pesado.push(o); if (o.userData.rasa) alFondo.push(o); });
    sinEspejo(...[4, 5].map((i) => veg.children[i].children[0])); // las franjas de más a la izquierda, detrás del pueblo
    for (const g of [lejanias[2], ...veg.children.flatMap((q) => (q.isGroup ? q.children.slice(0, -1) : []))]) g.traverse((o) => { if (o.layers.mask !== 1 || o.userData.espejea) return; if (o.userData.seco) sinEspejo(o); else pesado.push(o); });
    sinEspejo(...pesado);
    // Y desde la otra orilla no se ven (`deLejos`) ni el contorno de quien va en las cabinas ni las matas de más a la derecha, detrás del bosque.
    tel.traverse((o) => { if (o.material === pielYLinea()[1]) o.userData.fina = true; });
    veg.children[1].children.at(-1).userData.fina = true;
    for (const o of [veg.children[1], linternas, via]) o.traverse((h) => { h.castShadow = false; });
  }
  // Esto, desde ninguna de las dos orillas: el puente y la playa quedan detrás del pueblo, y lo del camino, en el agua, son manchas (664). Desde el 864, en los tres mapas.
  // (838) Salvo lo que un mapa marque (`refleja`): desde la otra orilla sí se ve en el agua, y vuelve con lo pesado.
  for (const g of [via, tr, pla.grupo, linternas, ref.malla, ref.banderas, ri]) g.traverse((o) => { if (o.userData.refleja) pesado.push(o); if (o.layers.mask === 1) sinEspejo(o); });
  const lago = agua(16, 16);
  const otra = otraOrilla(lago); // (553) lo que solo se ve desde la cumbre
  e.add(lago, otra.grupo);
  cam.layers.enable(1);
  lago.getReflectionCamera(cam).layers.set(0);
  [[-47.6, 4.5, 95.6, 13], [-36.9, 4.5, 95.7, 13], [-29.1, 4.5, 95.6, 13], [-22.4, 4.5, 97.3, 13], [-58.4, 4.5, 107.5, 13], [-19.2, 4.5, 105.4, 12], [-44.2, 3.3 + ALERO, 96.6 - FAROL, 9], [-36.9, 4.5, 70, 14],
    ...['cabana', 'torre', 'cumbre'].map((k) => [rellanos[k].x, rellanos[k].y + 2.6, rellanos[k].z + 2.6, 9]), via.userData.farol.map((v, i) => (i === 3 ? 10 : v)), lag.userData.farol, ...osos.faroles].forEach((l, i) => LAMPARAS[i].set(...l));

  const faroles = luces(osos, () => mom?.estorbos ?? []);
  e.add(faroles.grupo);
  const FAROL_DEL_TREN = LAMPARAS[11].clone(), LAMPARA6 = LAMPARAS[6].toArray(), LAMPARA7 = LAMPARAS[7].toArray();

  // ── «Tú»: hasta dónde llega lo recorrido ──
  const luzTu = LAMPARAS[15], campos = Math.min(3, Math.max(1, op.campos ?? 3));
  /** Cómo arranca y frena «Tú» al subir. */
  const suaveSube = (u) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
  let altitud = op.altitud ?? 0.7, tu = enCamino(altitud, campos), sube = null;
  /** Lo que tiene que saber quien se sale de su guion y cruza la plaza (cartero-tele.js, de-visita.js). */
  const plaza = {
    estorbos: () => mom?.estorbos ?? [], quietos: () => !mom?.deCamino,
    otros: (u) => [...Object.values({ ...vis.mascotas(u), ...vis.familia(u) }).map(({ x, z }) => ({ x, z, r: 1.35 })), ...vec.todos.filter((o) => o.obj.visible).map((o) => ({ x: o.obj.position.x, z: o.obj.position.z, r: 2.15 }))],
  };
  const tv = enLaTele({ e, sinEspejo, osos, vecinas: caras().filter((c) => c[3]), hermanos: (s) => [...her.caras(s), ...(gua?.caras() ?? mirador?.caras() ?? []).map(({ x, y, z }) => [x, y, z, 2.4])], plaza, cosas: () => avisos.sitios.slice(0, avisos.van).map((q) => [q.x, q.y, q.z, 1.3, 3.4]), gorro: () => { yo.obj.traverse((o) => { if (o.isSkinnedMesh) o.boundingBox = null; }); return new T.Box3().setFromObject(yo.obj).max.y - yo.obj.position.y; },
    globo: () => (glo.lleno > 0.05 ? Array.from({ length: 13 }, (_, i) => glo.estara(i, new T.Vector3())) : []) }); // (680)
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
  const reparte = () => linternas.reparte(semanas, sube?.hasta ?? enCamino(altitud, campos).s);
  /** Enciende el camino hasta «Tú». Con `t`, los faroles que se prenden dan un destello. */
  function enciende(t) {
    U.uTu.value = tu.s;
    linternas.hasta(tu.s, t);
    avisos?.hasta(tu.s);
  }
  function ponTu(anda = 0, baja = false) {
    enciende(anda > 0 ? reloj : undefined);
    osos.ponTu(tu, anda, baja, tv.frente);
    luzTu.set(tu.p.x + 0.8, tu.p.y + 3.4, tu.p.z + 3.6, 7);
  }
  let pausado = false, destruido = false;
  let reloj = op.t || 0;
  reparte();
  ponTu();
  ponLetreros(op.letreros);
  // Una señal de piedra clara en cada etapa grande del camino.
  if (op.marcas?.length) {
    const m = new Modelo();
    for (const a of op.marcas) {
      const { p, t, s } = enCamino(a, campos), ry = Math.atan2(t.x, t.z);
      m.en({ x: p.x, y: p.y, z: p.z, ry }, () => {
        if (MARCA) return MARCA(m, s);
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
      const tanto = corre ? 400 : mezcla(11 * PRISA, 5, guia.plaza); // en la plaza sale despacio
      brio += (tope(falta * (corre ? 6 : 2.4), -tanto, tanto) - brio) * (1 - Math.exp(-dt * (corre ? 20 : 7)));
      const s = tu.s + brio * dt;
      if (Math.abs(falta) < 0.02 || (s - meta) * falta > 0) { tu = enLargo(meta); brio = 0; } else tu = enLargo(s);
    }
    const v = Math.abs(brio), anda = paso(0.5, 3.5, v) * (1 - paso(18, 36, v));
    U.uTu.value = tu.s;
    linternas.hasta(tu.s, corre || deUna ? undefined : reloj);
    osos.ponTu(tu, anda, brio < -0.5);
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
    const empieza = !guia && g;
    guia = g;
    if (g) {
      if (empieza || deUna) { subePelicula(0, true); pose = tomaDe(g); if (g.luz !== null) actual = luzDeLaHora(g.luz % 24); }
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
    if (cartel) cartel.grupo.visible = !g;
    pide();
  }

  // ── (520, 697) El letrero del prado ──
  /** El que está plantado: `en`, su pie en el valle; `cara`, un punto de sus tablas, y `ahi`, dónde se veía al plantarlo. @type {any} */
  let cartel = null, lejosHasta = 0;
  const luzPoste = LAMPARAS[14];
  /** Dónde va y cómo es lo dice la app (letrero.js), en píxeles de la portada. Devuelve si pudo. */
  function plantaPoste() {
    // Con la cámara en otro lado no se sabe qué hay en ese punto: se planta al volver (`enPortada`).
    if (cual !== 'portada' || tP < 1 || libre || guia) return false;
    const donde = op.poste?.() ?? null, firma = donde ? JSON.stringify([donde, an, al, pie, pose.fov, ...pose.p, ...pose.o]) : '';
    if (firma === (cartel?.firma ?? '')) return true;
    if (cartel) {
      e.remove(cartel.grupo);
      cartel.quita();
      cartel = null;
    }
    luzPoste.set(0, -99, 0, 1);
    espejo = 0;
    if (!donde) return true;
    // Se mide con la cámara en su sitio, sin el vaivén: en todos los aparatos queda en el mismo lugar.
    cam.fov = pose.fov;
    cam.updateProjectionMatrix();
    cam.position.copy(pose.p);
    cam.lookAt(pose.o);
    cam.updateMatrixWorld();
    // El rayo de ese punto hasta el suelo.
    const [x, y, forma] = donde, va = new T.Vector3((x / an) * 2 - 1, 1 - (y / al) * 2, 0.5).unproject(cam).sub(cam.position).normalize(), q = cam.position.clone();
    let paso1 = 1;
    for (let k = 0; k < 400 && paso1 > 0.01; k++) { q.addScaledVector(va, paso1); if (altura(q.x, q.z) > q.y) { q.addScaledVector(va, -paso1); paso1 /= 4; } }
    const s = 1 / Math.max(0.1, enPantalla(q)[1] - enPantalla(q, 0, 1)[1]), mira = new T.Euler().setFromQuaternion(cam.quaternion, 'YXZ'), cara = q.clone();
    cara.y += (s * forma.alto) / 2;
    cartel = { ...letreroPrado({ x: q.x, y: q.y - 0.02, z: q.z }, s, mira, q.clone().sub(cam.position).applyAxisAngle(new T.Vector3(0, 1, 0), -mira.y), forma), firma, en: [q.x, q.z, s], cara, ahi: enPantalla(cara) };
    e.add(cartel.grupo);
    const [fx, fy] = forma.farol;
    luzPoste.set(q.x + fx * s, q.y + fy * s, q.z + 30 * s, 110 * s);
    encuadra(0);
    cam.updateMatrixWorld();
    pide();
    return true;
  }
  /** Lo que el vaivén de la cámara lo ha corrido en la pantalla: con eso lo siguen las letras de la página. */
  const correPoste = () => { if (!cartel) return [0, 0]; const [x, y] = enPantalla(cartel.cara); return [x - cartel.ahi[0], y - cartel.ahi[1]]; };
  /** Las letras de lejos: con la cámara en otro lado o en una foto. Al volver se quedan un momento, hasta que llegan las de la página. */
  function letrasDelPoste(foto = false) {
    if (!cartel) return;
    if (cual !== 'portada' || tP < 1 || libre) lejosHasta = reloj + 0.4;
    cartel.letras.visible = foto || reloj < lejosHasta;
  }

  /** (512) La noche en la parada: 'visita', 'duerme' o vacío. */
  let enFoto = 0; // en una captura, por dónde va el vuelo a la cumbre
  let acampa = '', enCumbre = false; // `enCumbre`: hoy se llegó a la cumbre (555)
  // ── (532) Las Gemínidas ──
  const ronda = enRueda(osos, compa.grupo), cieloAbierto = miraEstrellas(osos), lluviaE = fugaces();
  let gem = 0, desfase = 0, ultimo = null;
  /** Los segundos de la hora, para que todos vean la misma estrella: los del reloj de la app, sin los saltitos de preguntarlo cada poco. */
  const segundo = () => (((reloj + desfase) % 3600) + 3600) % 3600;
  /** Los segundos del día a la hora `h`: la hora la da la app y el segundero, el reloj de la escena. */
  const delDia = (/** @type {number} */ h) => { const s = Math.floor(h) * 3600 + segundo(), d = s - h * 3600; return d > 1800 ? s - 3600 : d < -1800 ? s + 3600 : s; };
  e.add(cieloAbierto.grupo, lluviaE);

  // ── La época: se arma la primera vez que hace falta; el resto del año no pesa ──
  let dia = {}, nav = null, mom = null, cielos = null, petalos = null;
  const fiesta = { value: 0 }, ancho = { value: new T.Vector2(-165, 130) };
  /** (665) Los segundos desde las doce de la noche, negativos antes: los da la app; en una foto o en una herramienta, el día que se le ponga. */
  const lasDoce = op.doce ?? ((t) => (dia.doce ?? (dia.turno === 'f31-doce' ? 45 : -600)) + t);
  // (654) Lo que se cuelga de la montaña en una fiesta grande, si este mundo lo tiene. (665) Si va en otro archivo, `baja` lo pide.
  const gal = engalana({ compila: (l) => compila(l), calma: () => reposo.matches, vive: () => !destruido, pide: () => pide() });
  if (gal) e.add(gal.grupo);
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
  const EN_GRANDE = new Set(['meta', 'posada', 'cena', 'misa', 'doce', 'finde', 'desfile', 'farolitos', 'ahuachapan', 'antorcha', 'calabiuza', 'velitas', 'boda', 'aniversario', 'cine', 'baile', 'plaza', 'musicos', 'fotografo', 'retrato', 'fogata', 'inaugura', 'heroe', 'rasgadura', 'villancico', 'cenareal', 'misareal', 'docereal', 'cantomar', 'cenamar', 'misamar', 'docemar']);
  /** Los momentos que se van de la plaza a otro sitio, y desde dónde se miran. */
  const AFUERA = { fogata: MIRADOR, obra: MIRADOR_OBRA, inaugura: MIRADOR_OBRA, cosecha: MIRADOR_HUERTO, siembra: MIRADOR_HUERTO, carpa: MIRADOR_CIRCO, ensayo: MIRADOR_CIRCO, funcion: MIRADOR_CIRCO, anden: MIRADOR_ANDEN, barquitos: MIRADOR_BARQUITOS, concurso: MIRADOR_CONCURSO, palmas: MIRADOR_PALMAS, cuentos: MIRADOR_CUENTOS, cine: MIRADOR_CINE,
    mide: () => ({ p: [14.7, 12.1, 100], o: [14.3, 8.6, 77], fov: 24, alto: 10.6 }), pinta: () => ({ p: [22.6, 11.8, 93.5], o: [23.1, 8.4, 71], fov: 23 }),
    pizarra: () => (as < 1 ? { p: [-35.8, 6.4, 120], o: [-35.8, 2.7, 101], fov: 18 } : { p: [-36.1, 6.4, 122], o: [-36.3, 2.7, 101], fov: 28 }), capsula: () => (as < 1 ? { p: [-37.2, 9.4, 134], o: [-37, 2.3, 99.5], fov: 16.4 } : { p: [-37.4, 6, 117.5], o: [-37.2, 2.5, 99], fov: 33 }) };
  const habitual = (d) => (d.meta ? 'meta' : (diez && ratoMundo(d)) || (pel && d.turno === 'cocina' && 'cocina') || (MOMENTO[d.turno] && (d.navidad || !['posada'].includes(MOMENTO[d.turno])) ? MOMENTO[d.turno] : d.animo || DIARIO[d.turno] || ''));
  // (778) El cartel puede anunciar el espectáculo antes de bajar el archivo.
  // En la plaza real se conserva lo habitual hasta que los actores estén listos.
  let funcion = hay('plaza-viva'), preparandoTeatro = null;
  const loSuyo = (d) => {
    const k = habitual(d);
    return d.plazaViva?.turno === k && (funcion || d !== dia) ? d.plazaViva.nombre : k;
  };
  function preparaTeatro() {
    if (destruido || funcion) return;
    return preparandoTeatro ??= trae('plaza-viva').then((m) => {
      if (destruido) return;
      const antes = momentoDe(dia);
      funcion = m;
      mom?.suma(m, alInstante());
      if (dia.plazaViva) {
        ponDia({}, antes);
        op.alRepartir?.('plaza-viva');
      }
    }).finally(() => { preparandoTeatro = null; });
  }
  /** Mientras suena la rockola se baila, si lo que toca cede el paso. */
  const momentoDe = (d) => { const m = loSuyo(d); return roc.id && d === dia && !rockolaCalla({ momento: m, h: 12, lluvia: d.tiempo?.lluvia }) ? 'rockola' : m; };
  /** De qué sitio se va y a cuál: la canción de la rockola también cuenta. */
  // (784) Desde la plaza la ceiba ocultaba la entrega y la librería quedaba
  // fuera de cuadro. Conservar los dos puntos de vista al seguir la carta.
  const miraHermanos = () => { const a = her.anda; return mirador?.visitas.grupo.visible ? 'visitaPrado' : a?.paso || a?.mira || ''; };
  const correo = () => {
    const r = miraHermanos();
    if (r === 'cartero' || r === 'libreria' || r === 'pasoCorreo') {
      const [p, o, fov] = MIRAS[r];
      return { p, o, fov, ancho: 16, alto: 9 };
    }
  };
  const mirador1 = (m) => (m === 'reparten' ? correo : m === 'rockola' ? miraRockola(roc.id, as < 1) : funcion?.mirador(m) ?? AFUERA[m]), afuera = (m) => { const v = mirador1(m); return typeof v === 'function' ? v() : v; };
  // (665) Quienes solo viven en un mundo se bajan con el valle ya pintado y asentado (aparte.js): mientras llegan manda lo de siempre, y entran caminando, como en cualquier cambio de turno.
  let diez = hay('los-diez'), vienen = false, ofi = null;
  let mirador = null, suben = false;
  function abreMirador(m) {
    if (destruido || mirador || !m) return;
    llegan(m.visten);
    mirador = m.mirador();
    e.add(mirador.grupo, mirador.visitas.grupo);
    sinEspejo(mirador.grupo, mirador.visitas.grupo);
    her.visitas.juegos?.invita(mirador.visitas);
  }
  function traeMirador() {
    if (!diez?.terraza || suben || mirador || destruido) return;
    suben = true;
    Promise.all([trae(diez.terraza),trae('peluche')]).then(([m, invitado]) => {
      if (destruido) return;
      if (!pel) llegan(invitado.visten);
      abreMirador(m);
      pide();
    }).catch(() => { suben = false; });
  }
  /** (666) Los que trabajan fuera de la plaza: el tren, el taller y la palma. */
  const empleos = () => { ofi = diez.oficios?.(tr); if (ofi) e.add(ofi.grupo); };
  if (diez) { llegan(diez.visten); empleos(); }
  // (669) Y quienes están a toda hora en la montaña, en su propio archivo: vienen volando a su puesto.
  let gua = null, tras = false;
  const vigila = (m) => { llegan(m.visten); gua = m.guardianes(); e.add(gua.grupo); sinEspejo(gua.grupo); gua.nuevo = true; };
  if (VIGILAN && hay(VIGILAN)) vigila(hay(VIGILAN));
  // (730) El cachorrito, en su propio archivo: se baja cuando le toca salir.
  let pel = hay('peluche'), viene = false;
  if (pel) llegan(pel.visten);
  if (diez?.terraza && pel) abreMirador(hay(diez.terraza));
  /** (733) A qué horas anda suelto por la plaza: antes de cocinar se va a poner el uniforme. (768) Con los hermanos, nunca: va con ellos. */
  const juegan = (h = dia.hora ?? 12) => h >= (dia.hermanos ? 7.75 : 7) && h < 17.5 && !(dia.hermanos && her.visitas.juegos);
  const cenan = (d = dia) => d.hermanos?.ratos?.some(([r, a, b]) => r === 'cenan' && (d.hora ?? 12) > a - 0.17 && (d.hora ?? 12) < b + 0.05), con = { compania: () => Boolean(dia.hermanos), cena: () => cenan() }, conCena = (tarde) => { for (const q in con) if (!her.visitas[q] && con[q]()) { her.suma(pel[q]({ tarde }), q); her.visitas[q].abriga?.(Boolean(dia.navidad)); sinEspejo(her.grupo); } };
  /** (761) Con los tres hermanos anda también el más chico, a cualquier hora. */
  const leToca = (d) => Boolean(d.hermanos) || d.turno === 'cocina' || (juegan(d.hora) && CORREN.has(loSuyo(d)));
  // (766) Y lo que hacen los cinco juntos por el valle, en el suyo: solo de día. Si no llega, cada quien sigue en lo de siempre.
  let jue = hay('los-juegos');
  // (777) Una sola llegada por escena. Una vista cerrada mientras se descarga
  // no deja un juego huérfano en la siguiente.
  let juguetes = null, oficio = '', esperandoOficios = null;
  function armaOficios(m) {
    if (!m || juguetes || destruido) return;
    juguetes = m.oficiosCasa({
      e, cam, orilla: ori, sinEspejo,
      suena(tipo, nota) {
        if (!FOTO && !document.hidden) document.dispatchEvent(new CustomEvent('libro:instrumento', { detail: { tipo, nota } }));
      },
    });
    juguetes.fecha(dia);
    juguetes.ponOrilla(paseo.d);
    pide();
  }
  function preparaOficios() {
    if (juguetes || destruido) return;
    const m = hay('oficios-casa');
    if (m) return armaOficios(m);
    return esperandoOficios ??= trae('oficios-casa').then(armaOficios).finally(() => { esperandoOficios = null; });
  }
  /** (941) Si ese día salen a la plaza, y si están en eso o por llegar. */
  const aLaPlaza = (d, ya = false) => Boolean(d.hermanos?.ratos?.some(([r, a, b]) => RATO[r]?.plaza && (!ya || ((d.hora ?? 12) > a - 0.2 && (d.hora ?? 12) < b + 0.1))));
  const losJuegos = (d) => (d.hermanos && (d.hora ?? 12) > 6.8 && (d.hora ?? 12) < 19.6 ? Promise.all([trae('los-juegos'), trae('otras-rondas').catch(() => null), aLaPlaza(d) ? trae('en-la-plaza').catch(() => null) : null]).then(([m]) => { jue = m; }).catch(() => {}) : null);
  const juntos = () => {
    if (!jue || her.visitas.juegos) return;
    const juegos = jue.juegos(her.visitas);
    if (mirador) juegos.invita(mirador.visitas);
    her.suma(juegos, 'juegos');
    if (hay('en-la-plaza')) mom?.suma(hay('en-la-plaza'), alInstante()); // (941)
    sinEspejo(her.grupo);
  };
  /** (941) La página amaneció abierta, o esa descarga falló: se pide otra vez. Si ya están ahí, esperan a la que sigue. */
  let pidePlaza = false;
  const faltaPlaza = () => {
    if (pidePlaza || hay('en-la-plaza') || !her.visitas.juegos || !aLaPlaza(dia) || aLaPlaza(dia, true)) return;
    pidePlaza = true;
    trae('en-la-plaza').then((m) => {
      if (destruido || !her.visitas.juegos) return;
      her.visitas.juegos.plaza(m);
      mom?.suma(m);
      sinEspejo(her.grupo);
    }).catch(() => {}).finally(() => { pidePlaza = false; });
  };
  // Si al abrir ya le toca, se pide mientras se arma el valle: llega antes de que se enseñe, y ya está en lo suyo. Si tarda, viene caminando.
  let seEnsena = false;
  const alInstante = () => FOTO || !cuadro || !seEnsena || reposo.matches;
  const cachorrito = pel || !op.dia || !leToca(op.dia) ? null : Promise.all([trae('peluche').catch(() => {}), losJuegos(op.dia)]);
  // (784) Al reanudar después del alba o cambiar de hora en un viaje, Puppy
  // puede estar cargado sin su plan de día. Se pide incluso pasadas las 7:36.
  const peluche = () => {
    if (pel) {
      conCena(false);
      if (dia.hermanos) {
        if (jue) { juntos(); faltaPlaza(); }
        else losJuegos(dia)?.then(() => {
          if (destruido || !dia.hermanos || !jue || her.visitas.juegos) return;
          juntos();
          ponDia({}); // también deja de correr solo en la plaza
          pide();
        });
      }
      return;
    }
    if (viene || destruido || !leToca(dia)) return;
    viene = true;
    Promise.all([trae('peluche'), losJuegos(dia)]).then(([m]) => {
      if (destruido) return;
      const antes = momentoDe(dia);
      pel = m;
      llegan(m.visten);
      mom?.suma(m, alInstante());
      conCena(!alInstante()); // con el movimiento reducido no hay cuadros en los que llegar
      if (dia.hermanos) juntos();
      ponDia({}, antes);
      op.alRepartir?.('peluche');
    }).catch(() => { viene = false; });
  };
  const losTrae = () => {
    traeMirador();
    if (VIGILAN && !gua && !tras && !destruido) { tras = true; trae(VIGILAN).then((m) => { if (!destruido) { vigila(m); pide(); } }).catch(() => { tras = false; }); }
    if (diez || vienen || destruido || !losEspera(dia)) return;
    vienen = true;
    trae('los-diez').then((m) => {
      if (destruido) return;
      const antes = momentoDe(dia);
      llegan(m.visten);
      diez = m;
      traeMirador();
      mom?.suma(m, reposo.matches);
      empleos();
      ponDia({}, antes);
      op.alRepartir?.('los-diez');
    }).catch(() => { vienen = false; }); // no llegó: se intenta otra vez cuando cambie la hora
  };
  // (668) Y la calle de quienes llegan, si en este mundo las casas y las obras son otras: se arma con ellas en cuanto están, entre una obra que sube y la siguiente (`cuadro`).
  let calle = '';
  const calleTrae = () => {
    const viene = calle || destruido ? null : pideCalle(dia.pueblo);
    if (!viene) return;
    calle = 'viene';
    viene.then(() => { calle = 'llega'; if (!destruido) pide(); }).catch(() => { calle = ''; });
  };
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
    if (dia.plazaViva) preparaTeatro()?.catch(() => {});
    peluche(); // antes que la plaza: así ya se sabe si el cachorrito anda con ellos
    if ((momento || dia.navidad || (pel && juegan())) && !mom) {
      mom = momentos(osos, FOTO, lasDoce, () => ({ hoy: dia.hoy ?? '2026-12-24', hora: dia.hora ?? 12, pizarra: dia.pizarra, capsula: dia.capsula, s: segundo(), carta: her.carta, ratos: her.ratos, turno: dia.turno, juega: juegan(), amigos: Object.values(her.visitas.compania?.sitios ?? {}).flatMap(({ p }) => (p[1] < 3 ? [[p[0], p[2], 0.7]] : [])) }));
      if (funcion) mom.suma(funcion);
      if (diez) mom.suma(diez);
      if (pel) mom.suma(pel, alInstante());
      if (jue && hay('en-la-plaza')) mom.suma(hay('en-la-plaza'));
      sinEspejo(mom.grupo);
      e.add(mom.grupo);
      mom.mueve(reloj); // (601) que sepa la hora: si no, al primer momento llegaban todos de golpe
      ajustaNav();
    }
    enPlaya.pon(momento === 'playa');
    if (mom) {
      // Si se salta del alba al pase de la tarde en noviembre cambia el intérprete aunque sea la misma obra.
      const cartel = dia.plazaViva?.nombre === momento ? dia.plazaViva : null;
      const pase = cartel ? cartel.dato + '/' + cartel.mapa + (momento === 'retablo11' && dia.hora >= 17.5 ? '/tallador' : '') + (dia.navidad ? '/portal' : '') : '';
      mom.pon(momento, d.apie ? false : d.deUna || alInstante(), dia.meta || pase || (/^(retrato|concurso)$/.test(momento) ? String(dia.anio ?? '') : momento === 'rockola' ? roc.id : momento === 'cumple' ? dia.sopla ?? '' : momento === 'obra' ? String(dia.obra ?? 0) : momento === 'cuentos' ? String(dia.cuento ?? 0) : momento === 'apagon' ? (dia.trasCuento ? 'cuento' : '') : momento === 'cine' ? dia.peli ?? '' : /^(cosecha|reparte)$/.test(momento) ? String(dia.huerto?.mes ?? 2) : momento === 'cocina' ? `${dia.cocina ?? ''}${dia.visita ? ' visita' : ''}${dia.navidad ? ' diciembre' : ''}` : dia.visita && /^(clases|pupusas|fresca)$/.test(momento) ? 'visita' : ''), dia.navidad, juegan()); // `apie`: también en una foto (los videos)
      mom.ponDias(dia.navidad ? dia : {});
      sinEspejo(osos.grupo, mom.grupo); // quien llega o se viste para este rato, tampoco en el agua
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
      faroles.fijas();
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
    far.pon(Boolean(dia.navidad));
    gal?.pon({ de: dia.gala ?? (dia.navidad ? 'navidad' : ''), meta: Boolean(dia.meta), hoy: dia.hoy, turno: dia.turno }, FOTO || !cuadro || reposo.matches || !!d.deUna);
    tiempo.pon(dia.tiempo, FOTO || !cuadro);
    // Las mañanas de faena, quien pesca está en la milpa.
    if (epo.enFaena) delMuelle.visible = true;
    epo.pon(dia.temporada, Boolean(dia.circo));
    juguetes?.fecha(dia);
    sinEspejo(epo.grupo); // la milpa, desde ninguna de las dos orillas se ve en el agua
    if (epo.enFaena) delMuelle.visible = false;
    if (bib.pon(dia.obra)) sinEspejo(bib.grupo);
    if (hue2.pon(dia.huerto)) sinEspejo(hue2.grupo);
    if (cir.pon(dia.circo)) sinEspejo(cir.grupo);
    if (bar.pon(dia.pueblo, { deUna: FOTO || reposo.matches || !!dia.deUna })) { sinEspejo(bar.grupo); veg.userData.despeja(estorba); }
    bar.festeja(Boolean(dia.navidad));
    if (vec.pon(dia.pueblo, { deUna: FOTO || reposo.matches || !!dia.deUna })) sinEspejo(vec.grupo);
    if (her.pon(dia.hermanos)) { sinEspejo(her.grupo); veg.userData.despeja(estorba); }
    if (her.abriga(Boolean(dia.navidad))) sinEspejo(her.grupo);
    if (her.visitas.compania?.abriga(Boolean(dia.navidad))) sinEspejo(her.grupo);
    hayCirco(Boolean(dia.circo), dia.hermanos?.ratos?.some(([r, a, b]) => RATO[r]?.prado && dia.hora > a - 0.1 && dia.hora < b + 0.05));
    revisa = true; // si se está en la orilla, lo que acaba de llegar al pueblo también se ve de lejos
    if (dia.luna !== undefined) UC.uFase.value = dia.luna;
    if (FOTO || !cuadro) U.uSeca.value = dia.seca ?? 0;
    if (FOTO && d.huellas !== undefined) pisadas(enCamino(d.huellas, campos).s, tu.s, false, -20);
    if (FOTO || !cuadro || antesPlata !== dia.plata) alumbra();
    alla.abriga(dia.navidad);
    if (paseo.d && paseo.nav !== Boolean(dia.navidad)) ponOrilla(paseo.d);
    vis.ponLugar(undefined, Boolean(dia.circense));
    if (sirve) { losTrae(); calleTrae(); gal?.baja?.(); }
    vis.pon({ fauna: dia.fauna, animal: cabeAnimal(momento, dia.animal) ? dia.animal : '', solos: !momento || momento === 'sombra', venada: dia.venada, gato: dia.gato, andan: dia.andan, reyes: dia.reyes }, FOTO || !cuadro, FOTO || reposo.matches);
    pide();
  }

  const sol = new T.DirectionalLight('#fff', 3), cen = new T.HemisphereLight('#fff', '#888', 1), rel = new T.DirectionalLight('#fff', 0.4);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(LIGERO ? 2048 : 4096);
  sol.shadow.normalBias = 0.3;
  sol.shadow.bias = -0.0004;
  sol.shadow.radius = 2.4;
  /** Hasta dónde llegan las sombras: el valle, o también la orilla cuando la cámara va para allá. */
  const ALCANCE = { valle: [[0, 5, 45], 260, { left: -125, right: 125, top: 95, bottom: -75, near: 10, far: 520 }], orilla: [[8, 5, 118], 330, { left: -140, right: 140, top: 128, bottom: -128, near: 20, far: 640 }], maqueta: ALCANCE_MAQUETA };
  let alcance = '', maq = /** @type {ReturnType<typeof maqueta> | null} */ (null);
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
  // (631) El tren, lo que cada quien lleva en la mano y lo que se saca a la plaza: lo que comparte material se dibuja de una vez.
  const juntas = op.entero ? null : enUna(e, () => [rel0, tr, osos.grupo, her.grupo, bar.grupo, ult.grupo, glo.grupo, ...(mom ? [mom.grupo] : []), ...(juguetes?.patios ?? [])], { bichos: () => [tiempo, vis.grupo], deUna: FOTO, compila: FOTO ? undefined : (l) => compila(l), alCambiar: alQuitar });

  // ── La hora ──
  function ilumina(h) {
    op.alVelo?.(velo(h));
    h.cielo.forEach((c, i) => UC[`c${i}`].value.copy(c));
    UC.uAstro.value.copy(h.astro); UC.uHalo.value.copy(h.halo); UC.uHaloF.value = h.haloF; UC.uAstroR.value = h.astroR; UC.uEstrellas.value = h.estrellas; UC.uLuna.value = paso(0.6, 0.85, h.noche);
    UN.uNube.value.copy(h.nube); UN.uNubeS.value.copy(h.nubeS);
    ori.luz(h);
    for (const [k, v] of [['uAgua', 'agua'], ['uAguaBaja', 'aguaBaja'], ['uBrillo', 'brillo'], ['uRio', 'rio'], ['uRioBajo', 'rioBajo'], ['uEspuma', 'espuma']]) UA[k].value.copy(h[v]);
    sol.color.copy(h.luz); sol.intensity = h.luzF; sol.position.copy(sol.target.position).addScaledVector(h.luzDe, ALCANCE[alcance][1]);
    cen.color.copy(h.cenit); cen.groundColor.copy(h.suelo); cen.intensity = h.cenitF; rel.color.copy(h.relleno); rel.intensity = h.rellenoF; rel.position.x = -0.7 * h.lado;
    U.uNiebla.value.copy(h.niebla); U.uNieblaSol.value.copy(h.nieblaSol); U.uNieblaD.value = h.nieblaD; U.uSolVista.value.copy(h.astroEn); U.uNoche.value = h.noche; U.uFaroles.value = h.faroles; U.uLuz.value.copy(h.luz); U.uLuzDe.value.copy(h.luzDe); U.uTinte.value.copy(h.tinte); U.uBruma.value = h.bruma;
    if (maq?.dentro) maq.luz(true, h);
  }
  let pasa = null; // la hora de «Un día en medio minuto», o null
  let ocaso = /** @type {number | null} */ (null), tarda = 2.4; // (816) el atardecer de las seis en la tele: se mueve solo la luz
  let hora = LISTAS[op.hora] ? op.hora : 'tarde', deHora = null, aHora = null, tHora = 1, actual = LISTAS[hora], suya = -9;
  /** (872) La luz que toca: la de la hora exacta o, si alguien pidió otra (una foto, una prueba, la incursión), esa. */
  const lejosDe = (h) => Math.abs(((h - suya + 36) % 24) - 12), deAhora = () => { const h = !FOTO && (op.doce || globalThis.libroCielo) ? laHora() : -1; suya = h >= 0 && (franjaDe(h) === hora || (suya >= 0 && lejosDe(h) < 0.2)) ? h : -9; return suya < 0 ? LISTAS[hora] : luzDeLaHora(h); };
  const COBRE = new T.Color('#b04a30');
  /** (873) La luz de la lluvia, del lado por donde va el sol. */
  const nublado = (l) => { const { luzDe } = LISTAS.lluvia, x = l.luzDe.x / 0.6; return { ...LISTAS.lluvia, luzDe: new T.Vector3(luzDe.x * Math.max(-1, Math.min(1, x)), luzDe.y, luzDe.z), lado: l.lado, astroEn: l.astroEn }; };
  /** La hora con el tiempo encima: con lluvia, la luz es otra. */
  const alumbra = () => {
    let l = actual;
    // (531) Con luna llena la noche se pone de plata; el astro y la dirección de la luz siguen siendo los de la hora.
    const cobre = dia.cobre ?? 0, plata = paso(0.6, 1, l.noche) * (dia.plata ?? 0) * (1 - tiempo.hoy.gris) * (1 - 0.9 * cobre);
    if (plata > 0.004) l = { ...mezclaHoras(l, LISTAS.luna, plata), astroEn: l.astroEn, luzDe: l.luzDe, lado: l.lado };
    // (873) Y en un eclipse, la luna se pone de cobre y la noche se oscurece.
    if (cobre > 0.004) l = { ...l, astro: l.astro.clone().lerp(COBRE, cobre), halo: l.halo.clone().lerp(COBRE, 0.7 * cobre), luz: l.luz.clone().lerp(COBRE, 0.35 * cobre), luzF: l.luzF * (1 - 0.4 * cobre), estrellas: l.estrellas + 0.5 * cobre };
    UA.uPlata.value = plata;
    ilumina(tiempo.hoy.gris > 0.004 ? mezclaHoras(l, nublado(l), paso(0, 1, tiempo.hoy.gris) * (0.88 - 0.42 * l.noche)) : l); // (872) cuando cae la tarde, las nubes dejan pasar algo de su color
  };
  alumbra();
  function cambiaHora(k) {
    if (k === hora || !LISTAS[k]) return;
    if (pasa !== null) { hora = k; alCambiar?.(); return; }
    deHora = mezclaHoras(actual, actual, 0);
    hora = k;
    aHora = deAhora();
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
    else if (pasa !== null) { pasa = null; deHora = actual; aHora = deAhora(); tHora = 0; }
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
  let graba = false, suHora = null;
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
      letrasDelPoste(true);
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
    letrasDelPoste(true);
    r.render(e, cam);
    const foto = toma(r.domElement);
    letrasDelPoste();
    mide();
    r.shadowMap.needsUpdate = true;
    r.render(e, cam);
    return foto;
  }

  /** Una sola espera antes de copiar uno o dos días. Sin fiesta o con el archivo ya disponible, la copia sigue siendo inmediata. */
  function preparaPostal(...dias) {
    const gala = dias.some((d) => d && (d.meta || (d.gala ?? d.navidad))) && gal?.prepara();
    const oficios = preparaOficios();
    const teatro = dias.some((d) => d?.plazaViva) && preparaTeatro();
    if (oficios || gala || teatro) return Promise.all([gala, oficios, teatro]);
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
    actual = luzDeLaHora(h);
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
    if (sube) { altitud = sube.a; sube = null; }
    ponDia({ ...d, deUna: true });
    tu = donde;
    ponTu();
    [1, 2].forEach((i) => ponBandera(i - 1, hoy || tu.s >= PARADAS[i] - 1 ? 1 : 0));
    if (cartel) cartel.grupo.visible = hoy;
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
  const ALTO = { p: new T.Vector3(-102, 45, 200), pie: new T.Vector3(-31, 0, 113), mira: new T.Vector3(MIRA_DE_PIE?.[0] ?? -5, 0, MIRA_DE_PIE?.[1] ?? 45), ancho: 0.187 };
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
    const H = Math.max(as >= 1.6 ? Math.max(1710 / as, ENCUADRE) : 1069 * (1.6 / as) ** 0.35, tv.alto), cy = 872 + Math.max(0, H - 1069) * 0.42 - H / 2;
    const ancha = { p: OJO.clone(), o: new T.Vector3((-85 / F) * 170, OJO.y + ((HORIZONTE - cy) / F) * 170, 50), fov: grados(H / 2 / F), aire: 1 }, v = paso(1.3, 0.85, as);
    ancha.o.y -= 340 * Math.tan((ancha.fov * Math.PI) / 360) * tv.baja; // (680) la mirada baja un poco: el letrero sube a donde ninguna tele recorta
    if (!v) return ancha;
    const alta = erguida();
    return v === 1 ? alta : { p: ancha.p.lerp(alta.p, v), o: ancha.o.lerp(alta.o, v), fov: mezcla(ancha.fov, alta.fov, v), aire: 1 };
  }
  const cu = rellanos.cumbre;
  let cualAviso = 0;
  /** (735) Desde dónde se mira la cena mientras dura, en el mapa donde la cumbre se ve de lejos. */
  const deCena = () => (her.visitas.cena?.grupo.visible ? MIRA_CENA : null);
  const VISTAS = {
    compra: {}, // (681) hasta «Tú», al entrar una compra: su toma la da tele.js
    // (532) La noche de las Gemínidas los tres están en el prado: se mira por encima de ellos, hacia el cielo.
    get cumbre() {
      if (!cieloAbierto.abajo) return deCena() ?? CUMBRE ?? { p: [cu.x - 3.5, cu.y - 0.4, 50], o: [cu.x + 0.6, cu.y - 2.7, 8], fov: 30 };
      const [x, z, , g] = cieloAbierto.sitio(as < 1.07), en = (a, b) => [x + a * Math.cos(g) + b * Math.sin(g), z + b * Math.cos(g) - a * Math.sin(g)], [px, pz] = en(-1.2, 16.5), [ox, oz] = en(0.4, -14);
      return { p: [px, altura(x, z) + 3.1, pz], o: [ox, altura(x, z) + 5.6, oz], fov: 38 };
    },
    get tu() { const { x, y, z } = tu.p; return SUYAS.tu?.(tu) ?? { p: [x - 8, y + 9, z + 32], o: [x - 1, y + 3.7, z], fov: 27 }; },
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
    get plaza() { const m = momentoDe(dia), suya = SUYAS.plaza; return afuera(m) ?? (typeof suya === 'function' ? suya(as, tv.abre('plaza', m, as)[0]) : suya) ?? { p: [-35, 10.5, 133], o: [-37.2, 3.1, 100], fov: 34 }; },
    milpa: SUYAS.milpa ?? { p: [10.4, 5.4, 122], o: [12.6, 2.1, 97], fov: 32 },
    get calle() { return miraLaCalle(as); }, // (636)
    // (570) La escuela y su mural, a la altura de los ojos de quien llega.
    escuela: SUYAS.escuela ?? { p: [20, 12.3, 100], o: [19.2, 9.1, 77], fov: 24 },
    get claro() { return sigueAl.toma; }, // (853) el animal de la hora, a la altura de quien se agacha a verlo (al-animal.js)
    laguna: { p: [33, 8.2, 121], o: [36.6, 1.5, 95], fov: 36 },
    pesca: MIRA_PESCA,
    tren: { p: [-70, 15, 70], o: [-60, 6.3, 30], fov: 40 },
    get playa() { return SUYAS.playa?.(as) ?? { p: [-60.4, 8.2, -7.2], o: [-65.6, 4.1, -48], fov: 33.5 }; }, // (554) detrás del puente
    // (517) La orilla: «Tú» a la izquierda, el letrero de la siguiente parada a la derecha y la montaña detrás. Su toma la da `deOrilla`.
    orilla: {},
    // (552) La cascada de frente, sin nada más: detrás está la cueva (cueva.js), que tiene su propia cámara.
    cueva: {},
    arriba: {}, // (553) sentado con los tres (otra-orilla.js: asiento)
    // (681) Con los tres hermanos, donde anden: cada rato tiene su toma. En el saludo, junto a «Tú»; si están en su nieve, la cumbre.
    get tres() {
      if (mirador?.visitas.grupo.visible) return mirador.visitas.vista;
      const r = miraHermanos(), m = r && MIRAS[RATO[r]?.prado ? 'prado' : r]; if (m) return { p: m[0], o: m[1], fov: m[2] };
      if (r !== 'saludan') return VISTAS.cumbre;
      // Junto a «Tú» en el camino: caben los cuatro, estén a la altura que estén.
      const l = [[tu.p, 7.8], ...her.junto], x = l.map(([q]) => q.x), y = l.flatMap(([q, a]) => [q.y, q.y + a]), z = Math.max(...l.map(([q]) => q.z)) + 34, medio = (q) => (Math.min(...q) + Math.max(...q)) / 2, cx = medio(x), cy = medio(y);
      const cabe = Math.max((Math.max(...x) - Math.min(...x) + 8) / 1.78, Math.max(...y) - Math.min(...y) + 4), oz = medio(l.map(([q]) => q.z));
      return { p: [cx - 5, cy + 6, z], o: [cx, cy - 1.6, oz], fov: Math.max(26, grados((cabe * 1.14) / 2 / (z - oz))) }; },
    // (483) Una franja muy ancha y baja: la plaza a la izquierda y, hasta donde quepa, el sendero, el río y el muelle.
    get franja() { const d = Math.max(0, 7.4 - as) * 7; return { p: [-2 - d, 9, 190], o: [-d, 7.5, 0], fov: 11 }; },
  };
  /**
   * El encuadre de la orilla. De pie caben unos catorce metros a cada lado; a lo ancho, los que dé la pantalla. La cámara no cambia de sitio al pasear:
   * lo que se mueve es la franja (orilla.js).
   */
  /** (521) Cuánto sube la escena, en partes de la pantalla, para dejar sitio abajo a un aviso. */
  const alza = { k: 0, a: 0 };
  function lejosOrilla() {
    // (782) En apaisado el cartel de las ninfas se cruzaba con el vado al mirar de lado. Subir el ojo 65 cm
    // y bajar 20 cm la mira deja el mismo eje sobre los vecinos (z ≈ 4.6) y separa los dos planos.
    const v = paso(0.75, 1.3, as), k = Math.max(0.344, 0.256 / as), p = new T.Vector3(X0 - 1.5 * (1 - v), mezcla(12.5, 14.65, v), Z0 + mezcla(45, 52, v));
    // (782) En la tableta se cortaba la tabla inferior. Basta inclinar la mirada hasta incluir la cota y = 1
    // en el canto cercano del cartel (z = 17). Se conservan la distancia y la apertura de la cámara.
    const fondo = p.z - Z0 + 10, limite = p.y - fondo * ((p.y - 1) / (p.z - Z0 - 17) - k);
    return { p, o: new T.Vector3(X0, Math.min(mezcla(12.4, 10.2, v), limite) - alza.k * 2 * k * fondo, Z0 - 10), fov: grados(k), aire: 0.25 };
  }
  /** (519) El letrero que se mira de cerca: de qué parada es, cuánto se ha acercado la cámara y dónde quedó plantado. */
  const letra = { m: null, k: 0, va: 0, x: 0, z: 16.6, y: 0 };
  /** El letrero a lo ancho del cuadro, con sitio a su izquierda para el buzón; la montaña sigue detrás. */
  function deCerca() {
    const { fov } = lejosOrilla(), k = Math.tan((fov * Math.PI) / 360), lejos = Math.max(11 / (2 * k * as), 11.5 / (2 * k));
    const p = new T.Vector3(letra.x - 1.75, letra.y + 4.6, letra.z + lejos), baja = Math.atan2(letra.y - p.y, lejos) + Math.atan(mezcla(0.58, 0.42, paso(0.75, 1.3, as)) * k);
    return { p, o: new T.Vector3(p.x, p.y + Math.tan(baja) * 60, p.z - 60), fov, aire: 0.1 };
  }
  const deOrilla = () => (letra.k ? entrePoses(lejosOrilla(), deCerca(), paso(0, 1, letra.k)) : lejosOrilla());
  /** Da la vuelta al letrero de la parada `m`: al reverso, la cámara se acerca y, si toca, sale el buzón. */
  function volteaLetrero(m, si, carta = 0) {
    const l = ori.letrero(m), deUna = reposo.matches;
    if (!l) return;
    l.voltea(si, deUna);
    ori.ponBuzon(si ? m : null, carta);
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
    return { fondo: k * (z + 11) + 4, letrero: Math.max(3.4, k * (z - 16.6) - 3.2), senda: k * (z - 7) + 1.8, cabe: (z0) => k * (z - z0) + 3 };
  }
  /** (519) El paseo: qué metro queda en el centro y hacia cuál va. `con`: 'tu', con «Tú» y la parada que sigue, o la parada que se mira. @type {any} */
  const paseo = { d: null, x: 0, de: 0, a: 0, t: 1, dura: 1, con: 'tu', nav: false, fijo: null };
  const CON_VISITA = (v) => mezcla(1.3, 3, v);
  /** Con «Tú» en el cuadro, la cámara mira un poco hacia lo que sigue. Con visita o de noche en la carpa, a todos. */
  const conTu = () => { const v = paso(0.75, 1.3, as); return alla.base + (paseo.d?.llegada || alla.hace ? CON_VISITA(v) : mezcla(5, 7, v)); };
  /** El metro que toca: el de «Tú» o el del lugar que se mira. Si ya no está en la lista, se vuelve con «Tú». `fijo`: donde se quedó la cámara tras una compra. */
  function centro() {
    // El taller solo presta la cámara. El letrero elegido y el final de la
    // última caminata siguen esperándonos al volver a la orilla.
    const parada = oficio && juguetes?.lugar(oficio)?.parada;
    if (typeof parada === 'number') {
      const sitio = paseo.d.lugares.find((o) => o.m === parada);
      if (sitio) return sitio.x;
    }
    if (paseo.con === 'tu' && paseo.fijo !== null) return paseo.fijo;
    const q = paseo.con === 'tu' ? null : paseo.d.lugares.find((o) => o.m === paseo.con);
    if (!q) paseo.con = 'tu';
    return q?.x ?? conTu();
  }
  /** Mira otro lugar del paseo: la parada `m` o, con 'tu', a «Tú». Lejos se tarda un poco más, pero nunca aburre. */
  function miraA(con, ms) {
    if (!paseo.d) return;
    cortaCaminata();
    sueltaLetrero();
    paseo.con = con;
    dejaLibre();
    const x = centro();
    paseaA(x, ms ?? 700 + Math.min(900, Math.abs(x - paseo.x) * 26));
  }
  /** Lleva el centro al metro `x`. */
  function paseaA(x, ms = 0) {
    Object.assign(paseo, { de: paseo.x, a: x, t: ms > 0 && !reposo.matches ? 0 : 1, dura: ms / 1000 });
    const { fondo, letrero, cabe } = cabeOrilla();
    ori.pide(x, fondo, cabe);
    ori.encuadra(x, letrero);
    if (paseo.t === 1) { paseo.x = x; ori.coloca(x); sombras?.olvida(ori.grupo); }
    pide();
  }
  /** La cámara y los letreros vuelven a ir con «Tú». */
  function dejaLibre() { paseo.fijo = null; ori.sujeta(false); }
  /** Lo que hay en la orilla (app/static/orilla.js: `paseo`): los lugares, hasta dónde va «Tú» y sus banderines. */
  function ponOrilla(d) {
    if (!d?.lugares?.length) return;
    if (caminata) { caminata.d = { ...d, llegada: caminata.d.llegada }; return; } // lo nuevo se ve al llegar
    if (paseo.d && d.tu !== paseo.d.tu) dejaLibre();
    paseo.d = d;
    paseo.nav = Boolean(dia.navidad);
    ori.llego(d.llegada ?? null);
    ori.pon(d, paseo.nav);
    juguetes?.ponOrilla(d);
    ori.llego(d.llegada ?? null); // en la lista nueva
    if (FOTO && d.llegada) alla.saludan();
    const x = centro();
    if (paseo.t < 1 ? Math.abs(x - paseo.a) > 0.01 : x !== paseo.x) paseaA(x);
    else { const { fondo, letrero, cabe } = cabeOrilla(); ori.pide(x, fondo, cabe); ori.encuadra(x, letrero); }
    if (FOTO && cual === 'orilla') ori.prepara();
    adelanta();
  }
  // ── (521) La caminata de una compra ──
  /** Lo que «Tú» tiene por andar: { d, de, a, dura, t, c0, c1, cruza, llego }. Empieza cuando la cámara llega a la orilla. @type {any} */
  let caminata = null;
  /** Más lejos que esto no se anda: con una compra enorme se ve el último trecho. */
  const TRECHO = 92;
  /** Desde dónde y hasta dónde mira la cámara. Si el tramo es corto, no se mueve: solo avanza «Tú». */
  function midesCaminata() {
    const c = caminata, v = paso(0.75, 1.3, as), aire = mezcla(5, 7, v);
    c.c0 = c.de + aire;
    c.fija = !c.d.llegada && c.a - c.de < 3.8;
    c.c1 = c.fija ? c.c0 : c.a + (c.d.llegada ? CON_VISITA(v) : aire);
  }
  /**
   * Acaba de guardarse una compra: `d` es el paseo de ahora y `de`, el metro donde estaba «Tú». Cuando la cámara llegue, él anda ese tramo, la brasa lo sigue
   * y cada letrero que pasa cambia; si pasó alguna parada (`d.llegada`), los tres de la cumbre vienen a saludar, una sola vez.
   * @returns {Promise<void> | null} cuando llegue; `null` si aquí no se camina
   */
  function camina(d, de) {
    if (reposo.matches || FOTO || !paseo.d || !d?.lugares?.length || d.tu - de < 0.02) { ponOrilla(d); return null; }
    cortaCaminata();
    const viejos = new Map(paseo.d.lugares.map((q) => [q.m, q])), desde = Math.max(de, d.tu - TRECHO), cruza = [];
    // Hasta que «Tú» pase, cada letrero dice lo de antes.
    const lugares = d.lugares.map((q) => {
      const { nombre, cifra, abajo, reverso, hecho } = viejos.get(q.m) ?? {};
      if (hecho !== false || !q.hecho) return hecho === undefined ? q : { ...q, abajo, reverso };
      cruza.push(q);
      return { ...q, nombre, cifra, abajo, reverso, hecho };
    });
    dejaLibre();
    sueltaLetrero(true);
    ponOrilla({ ...d, lugares, tu: desde, banderines: paseo.d.banderines, llegada: null });
    const largo = d.tu - desde;
    caminata = { d, de: desde, a: d.tu, t: -0.35, dura: largo < 18 ? 1 + largo / 4.4 : Math.min(6.4, 5.1 + (largo - 18) / 40), cruza, vienen: false };
    caminata.tranco = (largo / caminata.dura) * 0.42;
    midesCaminata();
    paseo.con = 'tu';
    paseaA(caminata.c0);
    ori.recorre([desde, d.tu]);
    if (d.llegada) alla.prepara(acampa);
    pide();
    return new Promise((f) => { caminata.llego = f; });
  }
  function sigueCaminata(dt) {
    const c = caminata;
    if (!c.t0) { c.t0 = true; ori.sujeta(true); }
    if (ori.ocupado) return; // (667) antes vuelve a su metro
    c.t += dt;
    const u = tope(c.t / c.dura), e1 = arranca(u, 0.12, 0.14), x = mezcla(c.de, c.a, e1);
    ori.ponTu(x, paso(0, 0.05, u) * (1 - paso(0.94, 1, u)), 1, c.tranco);
    ori.brasa(x);
    if (c.c1 !== c.c0) { paseo.x = paseo.de = paseo.a = mezcla(c.c0, c.c1, e1); ori.coloca(paseo.x); ori.pide(paseo.x); } else ori.coloca(paseo.x);
    while (c.cruza.length && x >= c.cruza[0].x) { const q = c.cruza.shift(); ori.pasa(q.m, q); }
    // Los tres salen a tiempo para llegar un momento después que «Tú».
    if (c.d.llegada && !c.vienen && c.dura - c.t < 2.4) { c.vienen = true; alla.saludan(); }
    if (u === 1) acabaCaminata();
  }
  /** Llegó, o alguien no quiso esperar: todo queda como dice el libro. */
  function acabaCaminata() {
    const c = caminata, estaba = paseo.x;
    caminata = null;
    ori.recorre(null);
    if (c.d.tu - c.de > 1) ori.estrena(c.d.banderines.find((x) => x > c.de - 0.02 && x < c.de + 0.02) ?? -1e3);
    ori.ponTu(c.a);
    if (c.t >= c.dura) alla.llego(reloj);
    paseo.d = { ...paseo.d, tu: c.d.tu };
    if (c.fija) paseo.fijo = estaba;
    else ori.sujeta(false);
    ponOrilla(c.d);
    c.llego();
  }
  /** Lo que faltaba por andar se da por andado: alguien lo saltó, o al final no se fue a la orilla. */
  function cortaCaminata() { if (caminata) { caminata.c1 = caminata.fija ? caminata.c0 : caminata.c1; acabaCaminata(); } }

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
      const libreAhora = viva && tP === 1 && !sube && !guia;
      if (libreAhora && ori.prepara(LIGERO ? 4 : 7)) { if (acampa) alla.prepara(acampa); const l = []; ori.grupo.traverse((o) => { if (/** @type {any} */ (o).material) l.push(o); }); compila(l); return; }
      tAdelanta = setTimeout(sigue, libreAhora ? 70 : 900);
    };
    tAdelanta = setTimeout(sigue, 1200);
  }
  // (563) En Historia, que nadie salga partido: se mira a quién hay delante al llegar, y después si alguien queda cortado.
  const laFranja = () => ({ an, al, pie, franja: op.franja?.() || al }), quepan = encaja();
  const acomoda = (dt, llega) => quepan.mira(dt, (a) => franja('historia', laFranja(), tu.p, afuera(momentoDe(dia)), a), () => [...aLaVista(osos.todos, vis.mascotas(reloj), reloj, mom?.grupo), ...vec.paradas()], marco(laFranja()), llega);
  let cartelTaller = null, sitioTaller = null;
  function separaCartel() {
    const h = al - pie;
    sitioTaller = oficio && cartelTaller ? juguetes.espacio(an, h, cartelTaller) : null;
    cam.setViewOffset(an, h, -(sitioTaller?.x ?? 0) / 2, -(sitioTaller?.y ?? 0) / 2, an, al);
  }
  const vista = (k, giro = tv.giro(k, reloj)) => {
    if (k === 'mirador' && mirador) return mirador.vista(as, an, cartelTaller);
    if (oficio && k === juguetes?.lugar(oficio)?.vista) return juguetes.toma(oficio, as, sitioTaller);
    if (VIVAS[k]) return VIVAS[k].pose;
    const v = VISTAS[k] && tv.recorre(VISTAS[k], k, as, reloj); // (819)
    if (k === 'orilla') return deOrilla();
    if (k === 'cueva') return frente(as);
    if (k === 'arriba') return asiento(as);
    if (k === 'compra') return { ...tv.toma(enCamino(tv.meta ?? altitud, campos), as), aire: 0.18 }; // (681)
    if (k === 'meta') { const q = portada(); q.o.y += 21; return q; } // (682) la montaña entera y, encima, el cielo para la cifra
    if (k === 'calle') return { p: new T.Vector3(...v.p), o: new T.Vector3(...v.o), fov: v.fov, aire: 0.3 };
    if (!v) return franja(k, laFranja(), tu.p, afuera(momentoDe(dia)), k === 'historia' ? quepan.ajuste : undefined) ?? portada(); // (563)
    const ancho = Math.max(1, (k === 'plaza' || k === 'tren' || k === 'escuela' || k === 'tres' ? 1.5 : k === 'claro' ? 0.82 : 1.05) / as);
    const [abre, sube, lado] = v.sola ? [1, 0, 0] : tv.abre(k !== 'cumbre' ? k : cieloAbierto.abajo ? 'estrellas' : deCena() ? 'cena' : k, momentoDe(dia), as); // (710)
    let fov = Math.min(75, grados(Math.tan((v.fov * Math.PI) / 360) * ancho * abre));
    const p = new T.Vector3(...v.p), o = new T.Vector3(...v.o), alLado = (/** @type {number} */ m) => o.add(new T.Vector3(p.z - o.z, 0, o.x - p.x).setLength(1).multiplyScalar(m));
    if (giro && !v.sola) p.sub(o).applyAxisAngle(T.Object3D.DEFAULT_UP, giro).add(o); // (810)
    if (lado) alLado(lado);
    if (k === 'plaza' && abre > 1 && mom?.reyes.length) { const t = Math.tan((fov * Math.PI) / 360), [mas, corre] = cabida(p, o, t * as, mom.reyes); if (corre) alLado(corre); fov = grados(t * mas); } // (711)
    o.y += sube;
    // En vertical sobra alto: se sube la mirada para que haya más cielo (ahí va el cartel) y menos prado.
    if (as < 1) o.y += p.distanceTo(o) * 2 * Math.tan((fov * Math.PI) / 360) * 0.13;
    return { p, o, fov, aire: 0.3 };
  };
  const sigueAl = alAnimal(vis); // (853)
  /** Las vistas que se mueven solas: la cámara va con alguien. `empieza` y `acaba` los llama `ve`. */
  /** (815) A ras de suelo el plano cercano se acerca: a cuatro metros, a un oso o a una rama se les veía por dentro. */
  const aRas = (q) => ({ ...q, cerca: Math.max(0.8, Math.min(4, (q.p.y - altura(q.p.x, q.p.z)) * 0.14)) });
  const VIVAS = { gato: gat, teleferico: cabi, globo: eng, envivo: { get pose() { return escena ? aRas(escena.pose) : pose; }, empieza() {}, acaba() {} }, get acto() { return mirones; } };
  /** (802) La escena de la tele en vivo que corre ahora (tele-viva.js): lleva la cámara, el sol y a «Tú». @type {any} */
  let escena = null;
  /** @type {any} */
  let viva1 = null;
  /** (807) A quién mira la tele cuando sale de paseo (actos.js). @type {any} */
  let mirones = null;
  /** (813) Lo que una toma de la tele adelanta unos minutos: las ventanas y el humo del amanecer, la neblina que se levanta. Se queda así hasta que el reloj lo alcanza. @type {any} */
  let adelanto = null, elManto = 0, hastaManto = 0;
  function conAdelanto(/** @type {any} */ i) {
    // (815) Al revés, antes de dormir: las ventanas que quedaban se apagan delante de uno, una por una.
    if (hAhora > 21.9) return { ...i, luces: i.luces && { ...i.luces, ventanas: adelanto.ventanas ?? i.luces.ventanas, maestra: adelanto.maestra ?? i.luces.maestra, clic: true } }; // la de la librería, de un clic
    if (hAhora > 9 || hAhora < 4.5) { adelanto = null; return i; }
    const { neblina = 9, ...l } = adelanto;
    return { ...i, neblina: Math.min(i.neblina ?? 0, neblina), luces: i.luces && { ...i.luces, ...Object.fromEntries(Object.entries(l).map(([k, x]) => [k, Math.max(i.luces[k] ?? 0, x)])) } };
  }
  const LAVIVA = 'tele-viva', prestado = {
    get apagado() { return destruido; },
    e, r, cam, altoPunto, compila: (/** @type {any[]} */ l) => compila(l),
    /** (807) Quién anda por el valle ahora: de aquí saca la tele a quién mirar (actos.js). */
    osos, vec, her, plaza, alCuadro: (/** @type {() => void} */ f) => { porRatos.push(f); }, seVa: (/** @type {any} */ s) => mom?.seVa(s) ?? Infinity, gato: gat, get escondido() { const o = vis.oculto; return o.cual === 'banca' && o.quiere === 'banca' ? null : o.cabeza ?? null; }, get gua() { return gua; }, get mirador() { return mirador; }, get letrero() { return tv.letrero; }, get cartero() { return tv.cartero; }, get palo() { return vis.palo; }, get globo() { return eng.hay && glo.grupo.visible ? glo.grupo : null; }, elGlobo: glo, get despega() { return eng.hay && glo.grupo.visible ? TIERRA - glo.s : Infinity; }, get mom() { return mom; }, get hoyEs() { return dia; }, get momento() { return momentoDe(dia); },
    /** (815) La cabina amarilla, por fuera, y la luna: hacia dónde queda, cuánto de su cara está encendido y si se ve. Y cuánto le falta al tren para asomar. */
    cabina: { viaje: () => tel.userData.viaje, estara: (/** @type {number} */ tau, /** @type {T.Vector3} */ p) => tel.userData.estara(1, tau, p), cuerpo: tel.userData.cabinas[1], get anda() { return tel.userData.anda && cabi.sola; }, acompana: cabi.acompana },
    /** (815) El pescador, para verlo sacar algo de la laguna; y si hoy se fue la luz. */
    pesca: { get libre() { return pes.libre && !pes.activa; }, pon: (/** @type {any} */ j) => pes.pon(j) }, get apagon() { return Boolean(inv.luces?.apagon); },
    tren: () => tr.userData.va(reloj), get luna() { return { de: U.uSolVista.value, clara: 0.5 - 0.5 * Math.cos(2 * Math.PI * UC.uFase.value), hay: UC.uLuna.value > 0.95 && UC.uGris.value < 0.3 }; },
    get neblina() { return tiempo.hoy.neblina; }, get llueve() { return tiempo.hoy.lluvia; }, adelanta({ manto, ...q }) { if (manto !== undefined) { elManto = manto; hastaManto = reloj + 0.5; } adelanto = { ...adelanto, ...q }; pregunta = 0; },
    get segundos() { return suHora ? suHora.s + reloj - suHora.t : delDia(laHora()); },
    get as() { return as; }, get hora() { return laHora(); }, get hoy() { return enCamino(altitud, campos).s; }, metro: (/** @type {number} */ a) => enCamino(a, campos).s,
    casa: () => portada(), get reloj() { return reloj; }, get farolero() { return faroles.fuera; }, faroles: linternas, marcas: ETAPAS,
    /** Alzando la mirada: la montaña entera y, encima, el cielo. */
    cielo() { const q = portada(); q.o.y += 21; return q; },
    /** Algo le pasa por delante a «Tú»: lo saluda y brinca. */
    toca() { yo.toque = reloj; },
    sol: (/** @type {number | null} */ h) => pasaElDia(h),
    /** Pone otro día de una vez, con «Tú» en el metro `s`; sin él, donde va hoy. */
    dia(d, s, hoy) { tv.letrero?.guarda(!hoy); otroDia(d, s === null ? enCamino(altitud, campos) : enLargo(s), hoy); espejo = 0; aplaza = false; },
    /** El letrero del prado se guarda antes de que corra el sol: lleva la hora de ahora. */
    guarda: () => tv.letrero?.guarda(true),
    /** Los faroles de aquel día; sin lista, los de hoy. */
    semanas(l, s) { if (l) linternas.reparte(l, s); else reparte(); },
    /** «Tú» en el metro `s`, andando o no, con el camino encendido hasta `luz`; `cara`, a dónde voltea. */
    tu(s, anda, luz, frente, cara) { tu = enLargo(s); osos.ponTu(tu, anda, false, frente ?? tv.frente, cara); U.uTu.value = luz; linternas.hasta(luz, reloj); avisos?.hasta(luz); luzTu.set(tu.p.x + 0.8, tu.p.y + 3.4, tu.p.z + 3.6, 7); },
    /** Sin su disco: da pasos de verdad. */
    apie: (si) => osos.apie(si),
    bandera: (i, k) => ponBandera(i, k),
    /** (809) En qué metro está cada bandera, y su tela. */
    paradas: PARADAS.slice(1, 3).map((s) => s - 1), tela: (i) => ref.banderas.userData.puntas?.[i],
    salta: (p, talla) => chi.salta(p, talla),
    saluda(si) { if (si) yo.hola = [reloj, Infinity]; else if (yo.hola) yo.hola[1] = reloj; },
    /** Se acabó, o la que sigue ya no lleva la cámara. `deCasa`: la pantalla está tapada, así que la cámara puede volver a la portada sin que se vea. */
    sigue(otra1, deCasa, dura1 = 0.8) { escena = otra1; tv.letrero?.guarda(false); if (deCasa) { [cual, saleDe, tP, vira] = ['portada', '', 1, null]; pose = portada(); encuadra(0); } else if (cual === 'envivo') ve('portada', 1, dura1); pide(); },
  };
  const sigueCarta = (k) => (k === 'plaza' || k === 'historia') && miraba === correo;
  let conLosTres = '', cenaban = null; // (681) el rato que se mira: si se van a otro, la cámara los sigue; (735) y se acerca o se aleja con la cena
  let nadan = 0, rodea = false, porSoltar = false; // `rodea`: la cámara va o viene de la cumbre, dándole la vuelta (553); `porSoltar`: al llegar abajo queda libre
  let saleDe = '', cual = VISTAS[op.vista] && !VIVAS[op.vista] ? op.vista : 'portada', pose = vista(cual), deP = null, aP = null, tP = 1, dura = 1, libre = false;
  const raton = new T.Vector2(), suave = new T.Vector2(), ctl = new OrbitControls(cam, lienzo);
  // Mientras la cámara es fija, el dedo mueve la página.
  lienzo.style.touchAction = 'pan-y';
  Object.assign(ctl, { enabled: false, enableDamping: true, dampingFactor: 0.07, minPolarAngle: 0.72, maxPolarAngle: 1.53, minAzimuthAngle: -0.95, maxAzimuthAngle: 0.95, minDistance: 14, maxDistance: 175, zoomSpeed: 0.7, rotateSpeed: 0.55, panSpeed: 0.7, screenSpacePanning: false, zoomToCursor: true });
  ctl.addEventListener('change', () => pide());
  maq = maqueta({ e, cam, ctl, rel, suelo, veg, pue, via, tren: tr, laguna: lag, lago, faro: far.grupo, fuera: [...lejanias, ...tiempo.userData.lejos, lluviaE, lago], estorba: () => { const q = bar.estorba; return q && ((x, z, r) => q(x, z, r) || dondeJuegan(x, z, r)); }, quieto: () => reposo.matches, aire: () => (op.margen?.() ?? [24, 16]).map((v) => v / (al - pie)) }); // (622)
  /** (622) Pone el valle sobre la mesa (maqueta.js), o lo devuelve a su sitio. Es de una vez: el fundido lo hace la página. */
  function enLaMesa(si) {
    if (si === maq.dentro) return;
    if (si) { VIVAS[cual]?.acaba(); cortaCaminata(); sueltaLetrero(true); if (gru.dentro || cual === 'cueva') gru.corta(); }
    maq.ve(si);
    libre = ctl.enabled = si;
    lienzo.style.touchAction = si ? 'none' : 'pan-y';
    [cual, saleDe, tP, rodea, porSoltar] = [si ? 'maqueta' : 'portada', '', 1, false, false];
    abarca(si ? 'maqueta' : 'valle');
    if (si) maq.abre(as); else pose = portada();
    alumbra();
    espejo = 0;
    alCambiar?.();
    pide();
  }
  /** Empieza una escena en vivo: la cámara es suya desde donde está. */
  async function enVivo(cual1, op1) {
    const m = hay(LAVIVA) ?? await trae(LAVIVA);
    if (destruido || escena) return null;
    viva1 ??= m.enVivo(prestado);
    escena = viva1[cual1](op1);
    ve('envivo', 1, 0.001);
    return escena;
  }
  /** (807) Lo que pasa ahora en el valle y la tele puede ir a ver. Lo que hace falta para buscarlo se baja con las escenas de la tele; mientras llega, nada. */
  function actos() {
    const m = hay(LAVIVA);
    if (!m) { trae(LAVIVA).catch(() => {}); return []; }
    mirones ??= m.actos(prestado);
    return mirones.lista();
  }
  /** Vuela a otra vista. `calma`: cuántas veces más despacio; `seg`: los segundos que tarda, si tienen que ser esos. */
  function ve(k, calma = 1, seg = 0, miraOficio = '') {
    if (oficio && !miraOficio) seg = .01;
    const enOrilla = oficio && cual === 'orilla';
    oficio = miraOficio;
    if (paseo.d && (enOrilla || (oficio && k === 'orilla'))) {
      paseaA(centro());
      if (FOTO && k === 'orilla') ori.prepara();
    }
    if (!oficio) cartelTaller = null;
    if (oficio || sitioTaller) separaCartel();
    if (k === 'maqueta') { enLaMesa(true); return; }
    enLaMesa(false);
    if (k === 'cueva') { gru.prepara(as); antes = 0; if (gru.dentro) { cual = k; gru.entra(); pide(); return; } }
    // (563) La que aún no empieza sigue en pie: al guardar desde una pestaña se pasa por la portada antes de ir a la orilla. Si no se va, la quita `deja`.
    if (k !== 'orilla') { if (cual === 'orilla') cortaCaminata(); alza.a = 0; } else if (cual !== 'orilla') alza.k = alza.a = 0;
    if (libre) {
      libre = ctl.enabled = false;
      lienzo.style.touchAction = 'pan-y';
      pose = { p: cam.position.clone(), o: ctl.target.clone(), fov: cam.fov, aire: 0 };
    }
    rodea = k === 'arriba' || cual === 'arriba' || (rodea && tP < 1);
    if (rodea && otra.prepara()) { const l = []; otra.grupo.traverse((o) => { if (/** @type {any} */ (o).material) l.push(o); }); compila(l); }
    porSoltar = false;
    if (cual !== k) tv.visita(k, as, reloj, (g) => { const { p, o } = vista(k, g), t = mirones?.tapa; const q = o.clone().lerp(p, k === 'tu' ? 0 : 0.3); return Boolean(t?.lista(momentoDe(dia))) && t.libre(p, 2.2) && t.ve(p, { x: q.x, y: q.y - 1, z: q.z, alto: 2 }) > 0.6; });
    // (561) De la cabina se sale mientras ella sigue andando; por qué ventana, lo escoge ella según a dónde se va y lo que se tarda.
    const cambia = cual !== k, sale = gru.dentro ? vista('cueva') : cambia && tP === 1 && VIVAS[cual]?.pose.boca ? VIVAS[cual].pose : pose, tarda = (p) => (reposo.matches ? 0.01 : rodea ? 2.7 * calma : (1.1 + Math.min(1.1, sale.p.distanceTo(p) / 120)) * calma);
    const alSalir = cambia && VIVAS[cual]?.acaba(vista(k).p, tarda(vista(k).p)), alEntrar = VIVAS[k]?.empieza(reloj, sale.p, tarda(vista(k).p));
    saleDe = tP < 1 && saleDe === 'orilla' ? saleDe : cual;
    // (563) El letrero del prado y su luz se van con su texto: en vertical está plantado justo enfrente de la plaza.
    if (cartel && (esFranja(k) || esFranja(cual))) { cartel.grupo.visible = !esFranja(k); luzPoste.w = esFranja(k) ? 1 : 110 * cartel.en[2]; }
    cual = k;
    vira = null;
    deP = sale;
    mediaVuelta = false;
    if (k !== 'orilla') sueltaLetrero(); // se sale desde donde esté la cámara
    letra.k = 0;
    if (k === 'historia') acomoda(0, true);
    if (k === 'tres' || sigueCarta(k)) conLosTres = miraHermanos();
    cenaban = deCena();
    if (k === 'claro') sigueAl.mueve(0);
    aP = vista(k);
    // (815) De un acto a otro, o a la portada, a veces hay que dar media vuelta: ahí también gira pareja.
    if (k === 'acto' || saleDe === 'acto') mediaVuelta = v5.copy(deP.o).sub(deP.p).setY(0).angleTo(v6.copy(aP.o).sub(aP.p).setY(0)) > (k === saleDe ? 1 : 1.75);
    // (563) Entre las pestañas y la portada la lleva un resorte: se puede cambiar de idea a medio camino.
    if (calma > 0.1 && !reposo.matches && [k, saleDe].every((q) => q === 'portada' || esFranja(q))) tira.empieza(pose, calma); else tira.deja();
    if (gru.dentro) gru.sale();
    dura = seg && !reposo.matches ? seg : Math.max(tarda(aP.p), alSalir || 0, alEntrar || 0);
    tP = 0;
    alCambiar?.();
    pide();
  }
  function suelta() {
    if (oficio) { ve('plaza', 0, .01); porSoltar = true; return; }
    if (libre) return ve('portada');
    if (cual === 'arriba' || cual === 'playa' || cual === 'tres' || (rodea && tP < 1)) { ve('portada', 1.7); porSoltar = true; return; }
    if (gru.dentro || cual === 'cueva') { gru.corta(); cual = 'portada'; pose = portada(); }
    cortaCaminata();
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
    if (!libre) return;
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
  /** (871) Desde dónde mirar a «Tú» cuando entre una compra: se baja en cuanto se entra a la tele y, si falla, se vuelve a pedir cada medio minuto. */
  function pideTomas() { trae('vuelo-plano').catch(() => { setTimeout(() => { if (U.uTele.value) pideTomas(); }, 30_000); }); }
  /** Cuánto se gira, siempre por el lado por el que se empezó: aunque la mirada de llegada se siga moviendo, no cambia de lado a medio vuelo. */
  let vira = null, mediaVuelta = false;
  const tira = resorte(); // (563)
  /** Desde la canasta o la cabina se ve hasta donde acaba el agua. */
  const enAire = () => [cual, tP < 1 && saleDe].some((k) => k === 'globo' || k === 'teleferico');
  const porAqui = (d) => { vira = vira === null ? Math.atan2(Math.sin(d), Math.cos(d)) : d + 2 * Math.PI * Math.round((vira - d) / (2 * Math.PI)); return vira; };
  /** Entre dos encuadres. */
  function entrePoses(a, b, k, gira1 = false) {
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
    if (a.boca || b.boca || gira1) {
      const t = gira1 ? k : k < 0.5 ? Math.cbrt(k / 4) : 1 - Math.cbrt((1 - k) * 2) / 2, da = v5.copy(a.o).sub(a.p), db = v6.copy(b.o).sub(b.p), la = da.length(), lb = db.length(), hacia = (d) => [Math.atan2(d.x, d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))];
      const [ya, pa] = hacia(da), [yb, pb] = hacia(db), s = gira1 ? k : paso(0, 1, t), y = ya + porAqui(yb - ya) * s, c = mezcla(pa, pb, s);
      o = new T.Vector3(Math.sin(y) * Math.cos(c), Math.sin(c), Math.cos(y) * Math.cos(c)).multiplyScalar(mezcla(la, lb, s)).add(p);
    }
    return { p, o, fov: mezcla(a.fov, b.fov, k), aire: mezcla(a.aire, b.aire, k), cerca: mezcla(a.cerca ?? 4, b.cerca ?? 4, k), pisa: mezcla(a.pisa ?? 1.5, b.pisa ?? 1.5, k), posa: k > 0.99 && b.posa };
  }
  /** `real`: lo que de verdad pasó desde el cuadro anterior; en un aparato lento, `dt` se queda corto. */
  function encuadra(dt, real = dt) {
    if (paseo.t < 1) {
      paseo.t = Math.min(1, paseo.t + real / paseo.dura);
      const u = paseo.t;
      paseo.x = mezcla(paseo.de, paseo.a, u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
      ori.coloca(paseo.x);
      if (u === 1) sombras?.olvida(ori.grupo);
    }
    if (caminata && cual === 'orilla' && tP === 1) sigueCaminata(real);
    // En la orilla, lo que falte se arma ya; si se está saliendo hacia ella, la cámara espera a que esté. Con una compra recién guardada, mientras sale el recibo.
    else if (caminata && (cual === 'portada' || esFranja(cual))) ori.prepara(LIGERO ? 9 : 14);
    if (cual === 'orilla' && !FOTO && !ori.prepara(tP === 0 ? 24 : 6) && tP === 0) return false;
    if (maq.dentro) { maq.encuadra(real); return; }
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
    if (alza.k !== alza.a && cual === 'orilla' && tP === 1) {
      const falta = alza.a - alza.k;
      alza.k = Math.abs(falta) < 0.0008 || reposo.matches ? alza.a : alza.k + falta * cerca1(real, 5);
      pose = deOrilla();
    }
    if (cual === 'historia' && !libre && !guia && !tira.va && tP === 1 && !reposo.matches && acomoda(real, false)) tira.empieza(pose, 2.4);
    if (guia) pose = entrePoses(pose, tomaDe(guia), cerca1(real, guia.deprisa ? 4.5 : 2.6));
    else if (tira.va) {
      pose = tira.da(dt > 1 ? dt : Math.min(real, 0.12), vista(cual));
      tP = tira.va ? 0.5 : 1;
    } else if (tP < 1 || VIVAS[cual] || cual === 'claro') {
      if (cual === 'claro') sigueAl.mueve(reposo.matches ? 0 : dt);
      if (VIVAS[cual] || cual === 'claro' || tv.giro(cual, reloj)) aP = vista(cual);
      // La ida y vuelta a la orilla sigue el reloj del paseo. En máquinas lentas el paso de la física (50 ms)
      // alargaba el vuelo y mantenía inactivos los botones. «real» llega acotado a 250 ms y alVer reinicia el reloj.
      const pasoVuelo = cual === 'orilla' || saleDe === 'orilla' ? real : dt;
      tP = Math.min(1, tP + pasoVuelo / dura);
      const k = tP < 0.5 ? 4 * tP ** 3 : 1 - (-2 * tP + 2) ** 3 / 2;
      pose = rodea && tP < 1 ? { ...vuelo(deP, aP, paso(0, 1, tP), cual === 'arriba'), cerca: aP.cerca, pisa: aP.pisa } : tP === 1 && cual === 'claro' ? aP : entrePoses(deP, aP, k, mediaVuelta);
      if (!rodea && (cual === 'playa' || saleDe === 'playa')) pose.p.y += 9 * Math.sin(Math.PI * k); // (554) por encima de los techos y del tren
      else if (!rodea && mirones && (cual === 'acto' || saleDe === 'acto')) { const comba = mirones.arco, seno = Math.sin(Math.PI * k), alza = (comba?.y ?? 0) * seno + (mediaVuelta && cual !== 'acto' ? 7 * Math.sin(Math.PI * Math.sqrt(k)) : 0); /* (815) dando media vuelta se pasa por encima de lo que se miraba: se sube antes */ pose.p.y += alza; if (comba) { pose.p.x += comba.x * seno; pose.p.z += comba.z * seno; } if (mediaVuelta) pose.o.y += alza; mirones.alVolar(pose.p, dt, tP); } // (807) lo justo para pasar por encima de lo que haya
      else if (!rodea && (cual === 'tres' || saleDe === 'tres')) pose.p.y += Math.min(14, deP.p.distanceTo(aP.p) * 0.12) * Math.sin(Math.PI * k); // (681) y de la ladera
      if (tP === 1 && porSoltar) { porSoltar = false; suelta(); return; }
    } else if (!libre && tv.giro(cual, reloj)) pose = vista(cual); // (810)
    const m = reposo.matches ? 0 : 1, a = 1 - Math.exp(-dt * 3.2);
    suave.lerp(raton, a);
    // Un vaivén mínimo, para que el volumen se note sin tocar nada.
    const vx = (suave.x * 5.2 + Math.sin(reloj * 0.16) * MECE[0]) * pose.aire * m, vy = (-suave.y * 1.7 + Math.sin(reloj * 0.11) * MECE[1]) * pose.aire * m;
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
  /** Desde la orilla, el pueblo queda a ciento cincuenta metros: los ositos y lo pequeño no dan sombra ni se reflejan, y ni ellos ni
   * sus prendas llevan contorno. A esa distancia no llega a verse. `raso`: lo que es grande pero bajito, como las matas del prado, tampoco da sombra. (664) En un mapa que pesa más (AHORRA), nada del valle la da mientras se está allá. */
  const radio = (o) => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere.radius; };
  /** Una mecha, una llamita, una copa: hasta setenta centímetros, unos seis puntos de pantalla. Su resplandor sí se queda. Lo que empieza a crecer no cuenta: aún no se sabe cuánto medirá. */
  const chispa = (o) => { const k = o.matrixWorld.getMaxScaleOnAxis(); return k > 0.02 && o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.material.isShaderMaterial && Boolean(o.geometry.attributes.position) && radio(o) * k < 0.36; };
  let lejos = false, aplaza = false, revisa = false, ibaAlgo = false, sinSombra = [], sinReflejo = [], sinLinea = [];
  function deLejos(si) {
    lejos = si;
    juntas?.para(true); // cada pieza por su lado mientras se le quita o se le devuelve lo suyo
    revisa = false;
    pla.grupo.visible = enPlaya.grupo.visible = yo.obj.visible = compa.grupo.visible = vah.visible = hue.visible = !si;
    for (const o of sinSombra) o.castShadow = true;
    for (const o of sinReflejo) o.layers.set(0);
    for (const [o, capas] of sinLinea) o.layers.mask = capas;
    sinSombra = [];
    sinReflejo = [];
    sinLinea = [];
    if (!si) { juntas?.para(false); aplaza = tP < 1 && !FOTO; return; } // las sombras, en el cuadro que sigue: en este ya va todo suelto
    ori.grupo.removeFromParent();
    e.updateMatrixWorld(); // lo recién salido a la plaza aún no sabe cuánto mide
    e.traverse((o) => {
      if (o.userData.fina || (o.isSkinnedMesh && o.material.side === T.BackSide) || chispa(o)) { sinLinea.push([o, o.layers.mask]); o.layers.set(31); return; }
      if (!o.isMesh || !(o.castShadow || o.layers.mask === 1)) return;
      const chico = o.isSkinnedMesh || o.userData.raso || !(o.material.isShaderMaterial || !o.geometry.attributes.position || radio(o) * o.matrixWorld.getMaxScaleOnAxis() > (o.isInstancedMesh ? 1.7 : 3));
      if (o.castShadow && (chico || AHORRA)) { o.castShadow = false; sinSombra.push(o); }
      if (chico && o.layers.mask === 1) { o.layers.set(1); sinReflejo.push(o); }
    });
    e.add(ori.grupo);
  }
  /** [punto del mundo, metros a la derecha de la pantalla, metros hacia arriba] */
  const ANCLAS = { c100k: [rellanos.cabana, ...ROTULOS.c100k], c1M: [rellanos.torre, ...ROTULOS.c1M], cima: [rellanos.cumbre, ...ROTULOS.cima], tu: [null, 3.7, 3.1], b100k: [rellanos.cabana, 1.2, 2.4], b1M: [rellanos.torre, ...ROTULOS.b1M], bcima: [rellanos.cumbre, 0, 3], sobre: [rellanos.cumbre, 0, 11], punto: [null, 0, 0] };
  const enPantalla = (p, dx = 0, dy = 0, c = cam) => {
    v3.copy(p).addScaledVector(lado.setFromMatrixColumn(c.matrixWorld, 0), dx);
    v3.y += dy;
    v3.project(c);
    return [(v3.x * 0.5 + 0.5) * an, (0.5 - v3.y * 0.5) * al];
  };
  /** (816) La cámara de la portada, aunque ahora esté en otro lado; y corrida `vx` y `vy` metros, como al mecerse. */
  const camDeCasa = (vx = 0, vy = 0) => { const c = cam.clone(), v = portada(); c.fov = v.fov; c.setViewOffset(an, al - pie, 0, 0, an, al); c.updateProjectionMatrix(); c.position.set(v.p.x + vx, v.p.y + vy, v.p.z); c.lookAt(v.o); c.updateMatrixWorld(); return c; };
  /** En qué claro está el letrero, cuándo se mudó, y cuánto se queda ahí por lo menos, en segundos. */
  const SE_QUEDA = 1200;
  let elClaro = '', mudo = -Infinity, nace = performance.now();
  // Si la montaña creció, el valle viejo se funde con este: el letrero va en el mismo claro, que se ven los dos a la vez. Se mudará cuando la cámara se vaya.
  if (nace - LETRERO.visto < 30_000) elClaro = LETRERO.claro; else nace = -Infinity;
  const tallaDelLetrero = () => { const k = tope(1000 / an, 1, 1.35); if (!tv.letrero || tv.letrero.talla === k) return; tv.letrero.talla = k; if (LETRERO.talla !== k) elClaro = ''; }; // con otra ventana es de otro tamaño: se vuelve a escoger
  /** (816) Cuánto de quien anda por el prado taparía el letrero en ese claro: de 0 a 1, lo del más tapado. */
  const delante = (/** @type {string} */ k) => {
    const c = camDeCasa(), v = new T.Vector3(), en = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { v.set(x, y, z).project(c); return [v.x * as, v.y]; }, caja = tv.letrero?.caja(k);
    if (!caja) return 0;
    const [x0, y0] = en(...caja[0].toArray()), [x1, y1] = en(...caja[1].toArray());
    return Math.max(0, ...(mirones?.gente ?? []).filter((q) => q.x > -14 && q.z > 90 && q.z < caja[0].z).map(({ x, y, z, alto: h }) => { const [a, b] = en(x - h * 0.36, y, z), [a1, b1] = en(x + h * 0.36, y + h, z); return (Math.max(0, Math.min(a1, x1) - Math.max(a, x0)) * Math.max(0, Math.min(b1, y1) - Math.max(b, y0))) / ((a1 - a) * (b1 - b)); }));
  };
  const proyecta = (k) => {
    const [p, dx, dy] = ANCLAS[k];
    return acomodaRotulo(k, enPantalla(p ?? tu.p, dx, dy), an, (u, w) => enPantalla(p ?? tu.p, u, w));
  };
  /** (691) Lo que ocupan en la pantalla la cara y el sombrero de «Tú»: `[x0, y0, x1, y1]` cada uno. */
  const cabezaTu = () => [[2.4, 3.2, 6], ...GORRO_TU].map(([a, y0, y1]) => [...enPantalla(tu.p, -a, y1), ...enPantalla(tu.p, a, y0)]);
  /** (661) Dónde cabe la cifra de la próxima etapa sin pisar el camino ni lo que diga el mundo (`NO_TAPA`): al lado, arriba o abajo. Se busca una vez por altura y por ancho de pantalla. */
  const LUGAR = new Map();
  function lugarDeEtapa(a, dx, dy) {
    const k = [a.toFixed(3), dx > 0, an, cual].join();
    if (!LUGAR.has(k)) {
      const p = enCamino(a, campos).p, w = an < 600 ? 62 : 88, l = [...camino.map((c) => enPantalla(c.p, 0, 0.3)), ...NO_TAPA.map((q) => enPantalla(new T.Vector3(...q)))];
      const pisa = ([u, v]) => { const [x, y] = enPantalla(p, u, v), x0 = dx > 0 ? x : x - w; return l.filter(([b, c]) => b > x0 - 5 && b < x0 + w + 5 && c > y - 14 && c < y + 14).length; };
      LUGAR.set(k, [[dx, dy], [dx * 0.5, 3.4], [dx, 4.4], [dx * 0.5, -3], [dx, -4], [dx * 3, dy], [dx * 2, 5.6], [dx * 0.5, 7.5], [dx, 9.5]].map((q) => ({ q, n: pisa(q) })).sort((b, c) => b.n - c.n)[0].q);
    }
    return LUGAR.get(k);
  }
  /** La caja que ocupa un sitio: la plaza, los osos de la cumbre, o el claro de la visita. */
  const CAJAS = { osos: [-1, 1].flatMap((s) => [0.4, 5.4].map((h) => rellanos.osos.clone().add(new T.Vector3(4.6 * s, h, 0)).toArray())), plaza: [[-60, 0.4, 112], [-19, 0.4, 112], [-60, 8, 95], [-19, 6, 95]] };
  const CARAS = caras().map((c) => new T.Vector3(...c));
  /** La caja de un oso en la pantalla, esté donde esté. */
  const cajaDe = (s) => { const p = s.obj.position, m = s.alto; return [...enPantalla(p, -m * 0.4, m), ...enPantalla(p, m * 0.4, 0)]; };
  const caja = (k) => {
    if (k === 'visita' && vis.cedido) return null; // (532) el claro es de otros por un rato
    const q = (k === 'visita' ? vis.esquinas : k === 'claro' ? vis.claro : CAJAS[k]).map((c) => enPantalla(new T.Vector3(...c))), xs = q.map((c) => c[0]), ys = q.map((c) => c[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };

  // ── Tamaño y calidad ──
  const ritmo = ajuste({ nivel: op.fijo ? 0 : op.nivel, ligero: LIGERO }), CALIDAD = NIVELES[LIGERO ? 'telefono' : 'pc'];
  let esperaOrilla = false;
  /** El lienzo con los puntos que tocan en este nivel, sin mover nada más. */
  function nitidez() {
    esperaOrilla = false;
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
    glo.corto = as >= 1.3 && ((op.margen?.()?.[0] ?? 34) - 34) / al > 0.37; // (562) el saldo queda a media pantalla: el globo no pasa por detrás
    vis.ponLugar(as < 1.07);
    tallaDelLetrero();
    if (caminata) { midesCaminata(); if (caminata.t <= 0) paseaA(caminata.c0); } else if (paseo.d) { paseo.fijo = null; paseaA(centro()); }
    colocaMundos();
    if (alMedir) {
      const c = cam.clone(), v = portada(), q = new T.Vector3();
      c.fov = v.fov; c.setViewOffset(an, al - pie, 0, 0, an, al); c.updateProjectionMatrix(); c.position.copy(v.p); c.lookAt(v.o); c.updateMatrixWorld();
      alMedir({ an, al, abajo: Math.max(0, (op.margen?.()?.[0] ?? 0) - 34), en: (x, y, z) => { q.set(x, y, z).project(c); return [(q.x * 0.5 + 0.5) * an, (0.5 - q.y * 0.5) * al]; } });
    }
    nitidez();
    lago.getRenderTarget().setSize(Math.round(Math.min(1280, an * 0.55)), Math.round(Math.min(1280, al * 0.55)));
    separaCartel();
    if (guia) pose = tomaDe(guia);
    else if (maq.dentro) maq.mide(as);
    else if (!libre) {
      if (tP < 1) aP = vista(cual);
      else pose = vista(cual);
      if (cual === 'portada' && tP >= 1) {
        plantaPoste();
      }
    }
    espejo = 0;
    pide();
  }
  let conAhorro = true, mirado = 1, espejo = 0, cuadro = 0, repica = 0, horaFoto = op.aguja ?? 10.17, pregunta = 0, hAhora = 10.17, inv = {};
  const frio = { nevada: 0, nieva: 0, frio: 0 };
  /** La hora del reloj de la torre: la de la app o, sin ella, la de El Salvador. En una foto, una que vaya con su luz. */
  const laHora = () => horaDelDia ?? (FOTO ? horaFoto : guia && pasa !== null ? pasa : op.doce ? (op.doce() / 3600 + 24) % 24 : globalThis.libroCielo?.hora?.() ?? (((Date.now() / 3.6e6 - 6) % 24) + 24) % 24);
  if (!FOTO) { actual = deAhora(); alumbra(); }
  /** La hora y lo que toca con el frío (fechas-3d.js: `invierno`), dos veces por segundo; lo demás se acerca poco a poco. */
  function elFrio(dt, deUna) {
    if (FOTO || deUna || pasa !== null || (pregunta -= dt) <= 0) {
      pregunta = 0.5; hAhora = laHora();
      inv = (typeof dia.invierno === 'function' ? dia.invierno() : dia.invierno) ?? {};
      if (adelanto) inv = conAdelanto(inv);
      acampa = guia ? '' : (typeof dia.acampa === 'function' ? dia.acampa() : dia.acampa) ?? '';
      enCumbre = !guia && Boolean(typeof dia.cumbre === 'function' ? dia.cumbre() : dia.cumbre);
      if (!FOTO && op.doce && !graba) { const s = op.doce(); if (s !== ultimo && Math.abs(s - reloj - desfase) > 0.4) desfase = s - reloj; ultimo = s; }
      tiempo.amanece(inv.neblina ?? dia.tiempo?.neblina ?? 0);
      tiempo.acerca(inv.frente ?? dia.tiempo?.frente);
    }
    for (const k in frio) { const v = inv[k] ?? 0; frio[k] = FOTO || deUna ? v : frio[k] + Math.sign(v - frio[k]) * Math.min(dt / 8, Math.abs(v - frio[k])); }
    return hAhora;
  }
  const refleja = lago.onBeforeRender;
  /**
   * (920) El reflejo, antes de empezar el cuadro y no a la mitad: así la tarjeta no deja el dibujo a medias para hacer otro y volver. Solo si el lago se vio en el cuadro anterior; si aparece de
   * repente, se hace como siempre, al llegar a él. Y si en este cuadro tocan también las sombras, después de ellas: el agua las enseña.
   */
  function reflejaAntes() {
    if (espejo > 0 || lagoVisto !== cuadro - 1 || r.shadowMap.needsUpdate || sombras?.toda) return;
    cam.updateMatrixWorld();
    lago.onBeforeRender(r, e, cam, lago.geometry, lago.material, null);
    reflejado = cuadro;
  }
  let salto = 0, saltos = 0, lagoVisto = -9, reflejado = -1;
  lago.onBeforeRender = (...a) => {
    if (a[2] === cam) lagoVisto = cuadro;
    if (espejo > 0 || reflejado === cuadro) return;
    // Al salir o llegar de la otra orilla hay que hacer todas las sombras: en esos cuadros, dos como mucho, el agua se queda con el reflejo de hace un instante.
    if (salto === mirado) return;
    if (salto !== mirado - 1) saltos = 0;
    if (tP < 1 && sombras?.toda && saltos < 2) { salto = mirado; saltos++; } else refleja.apply(lago, a);
  };

  // ── El bucle ──
  let tAntes = 1, antes = 0, pedido = 0, pedidos = 0, viva = !document.hidden, ventana = 0, n60 = 0, fps = 0, estreno = 5, otroNivel = false;
  /** (478) La ventanita que tiene el lienzo: sus cuadros y su reloj son los de ella. @type {any} */
  let ventanita = null;
  const pide = () => {
    if (!pedido && !FOTO && viva && !graba) {
      const mio = pedido = ++pedidos;
      // Si se pausa con un cuadro ya pedido, ese tampoco se pinta: al volver se pide otro.
      // (649) Uno a la vez: el primer cuadro se pinta a mano con otro ya pedido, y quedaban dos bucles. Todo se pintaba doble, y el segundo, con el reloj parado.
      (ventanita ?? window).requestAnimationFrame((t) => { if (mio !== pedido) return; pedido = 0; if (viva && !graba) unCuadro(t); });
    }
  };
  /** (815) Si un cuadro falla, el valle no se queda congelado: se avisa, quien iba con alguien vuelve a la portada y se sigue pintando. Si falla uno tras otro, se prueba una vez por segundo. */
  let caidas = 0, alCaer = null;
  /** (922) Cuántos cuadros van y cuánto trabajo le dieron al procesador, en milisegundos. Lo lee /medir. */
  const gasto = { cuadros: 0, ms: 0 };
  /** Lo que se hace un ratito en cada cuadro, en el mismo del valle: quien quiera, lo apunta (tapado.js: `aRatos`). @type {(() => void)[]} */
  const porRatos = [];
  function unCuadro(t) {
    for (const f of porRatos.splice(0)) f();
    const ini = performance.now(), van = cuadro;
    try { pinta(t); caidas = 0; if (cuadro !== van) { gasto.cuadros++; gasto.ms += performance.now() - ini; } } catch (e) {
      if (!caidas) setTimeout(() => { throw e; });
      if (!caidas && (cual === 'acto' || saleDe === 'acto' || escena)) {
        escena = null;
        [cual, saleDe] = ['portada', 'portada'];
        try { ve('portada', 1.2); alCaer?.(); } catch { /* al cuadro que sigue */ }
      }
      if (++caidas < 4) pide(); else setTimeout(pide, 1000);
    }
  }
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
    mirado++;
    if (sube) {
      sube.t = Math.min(1, sube.t + dt / sube.dura);
      const u = sube.t, k = suaveSube(u);
      altitud = mezcla(sube.de, sube.a, k);
      const desde = tu.s;
      tu = enLargo(mezcla(sube.s, sube.hasta, k)); // (669) por metros de camino y no por altitud: ahí, pasar un campamento son 4.5 m de golpe, y una puerta, veinte
      const v = sube.gira || Math.min(0.3, 0.5 / sube.dura); // (691) medio segundo para voltearse, a la ida y al llegar
      ponTu(paso(0, v, u) * (1 - paso(1 - v, 1, u)), sube.a < sube.de);
      pisadas(desde, tu.s, sube.a < sube.de);
      if (u === 1) sube = null;
    }
    U.uTiempo.value = reloj;
    avanzaLlegadas(tu.s, dt, { foto: FOTO, hace: dia.llegaHace, deUna: reposo.matches || !dt || Boolean(guia?.deprisa), ventanas: inv.luces?.ventanas }); // (667) lo que se enciende en cada campamento
    U.uReloj.value = segundo(); // los segundos de esta hora: lo que se mueve igual en todos los aparatos (650)
    // La orilla se dibuja solo si la cámara está en ella, va o viene.
    const enOrilla = Boolean(paseo.d) && (cual === 'orilla' || (tP < 1 && saleDe === 'orilla'));
    if (ori.grupo.visible !== enOrilla) {
      ori.grupo.visible = enOrilla;
      far.refleja(!enOrilla);
      if (AHORRA) lag.children[0].layers[enOrilla ? 'disable' : 'enable'](0); // la obra del muelle, al revés: solo se refleja de este lado
      lluviaE.layers.set(enOrilla ? 1 : 0); // desde allá no se reflejan en el lago: con la acampada en Navidad se pasaba de 320 llamadas
      abarca(enOrilla ? 'orilla' : 'valle');
      alumbra();
    }
    const enCasa = cual === 'portada' && tP >= 1 && !guia && !libre && !maq.dentro;
    pla.suyo?.userData.mira?.(FOTO || (!enCasa && !enOrilla), pide);
    if (alFondo.length && !enOrilla && alFondo[0].castShadow === enCasa) for (const o of alFondo) o.castShadow = !enCasa;
    // (680) El letrero de la tele, y «Tú» que se voltea hacia la cámara que viene a verlo.
    if (tv.mueve(dt, { deUna: FOTO || !cuadro || reposo.matches, cerca: cual === 'compra' ? paso(0.55, 0.9, tP) : saleDe === 'compra' && tP < 1 ? 1 - paso(0.45, 0.85, tP) : 0 })) { if (!sube && !escena?.lleva) ponTu(); }
    tv.despeja(dt, FOTO || !cuadro || reposo.matches, veg.userData.sinMagueyes);
    if (tv.guarda.length) avisos.guarda(tv.guarda, cual === 'compra' ? paso(0.05, 0.4, tP) : saleDe === 'compra' && tP < 1 ? 1 - paso(0.6, 0.95, tP) : 0);
    // «Tú» es uno solo: a medio vuelo deja de estar en la montaña y está en la orilla.
    const estaAlla = enOrilla && (cual === 'orilla' ? tP > 0.5 || saleDe === 'orilla' : tP < 0.5);
    // Lo pesado se refleja al pasar por la mitad del lago, no desde que se sale: hasta ahí se mira todavía desde el valle.
    if (lejos !== estaAlla) for (const o of pesado) o.layers[estaAlla ? 'enable' : 'disable'](0);
    if (lejos !== estaAlla || (lejos && revisa)) deLejos(estaAlla);
    // (530) El suelo cambia con la época; si se viaja a otro mes, en un par de segundos.
    const seca = (escena?.seca ?? dia.seca ?? 0) - U.uSeca.value;
    if (seca) U.uSeca.value += escena?.seca !== undefined ? seca : Math.sign(seca) * Math.min(Math.abs(seca), reposo.matches ? 1 : dt * 0.5);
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
    if (ofi?.mueve(reloj, { h: laHora(), dia, tu: yo.obj.position, deUna: FOTO || !cuadro || reposo.matches })) { sinEspejo(ofi.grupo); revisa = true; if (!FOTO) compila([ofi.grupo, tr]); }
    if (gua) {
      gua.mueve(reloj, { h: laHora(), dia, tu: yo.obj.position, deUna: FOTO || !cuadro || reposo.matches, ojo: cam.position, aspecto: cam.aspect });
      if (gua.nuevo) { gua.nuevo = false; revisa = true; if (!FOTO) compila([gua.grupo]); }
    }
    tr.userData.mueve(reloj);
    pla.mueve(reloj);
    if (est.mueve(reloj, y, dia.visita?.anden === 'sale', tr.userData.vagon)) { sinEspejo(est.grupo); revisa = true; }
    if (tr.userData.mira(cam.position, (al * r.getPixelRatio()) / (2 * Math.tan((cam.fov * Math.PI) / 360)), !FOTO) && !FOTO) compila([tr]); // (876) de lejos o de cerca; ya puesto en su sitio, también en la playa
    nadan += (Number(Boolean(mom?.nada)) - nadan) * (FOTO || !cuadro ? 1 : Math.min(1, dt * 0.35));
    lag.userData.mueve(reloj, nadan, !/^(charcos|barquitos)$/.test(momentoDe(dia)));
    const seg = ult.mira(reloj, !FOTO && op.doce ? ((op.doce() % 86400) + 86400) % 86400 : null, { hoy: dia.cabinas, anda: dia.teleferico !== false, alguien: cabi.fase !== 'no' });
    tel.userData.mueve(reloj, FOTO || seg !== null ? 0 : Math.max(dt, 1e-6), ult.corre || cabi.dentro, seg ?? (FOTO ? reloj : segundo()));
    if (typeof dia.teleferico === 'string') vecino(dia.teleferico);
    cabi.mueve(reloj, dt, { alto: as, raton: suave, deUna: reposo.matches });
    ult.mueve(reloj, { foto: FOTO, calma: reposo.matches, sola: FOTO && U.uNoche.value > 0.5 && !dia.teleferico }); // en una foto de noche, vacías
    eng.mueve(reloj, dt, { hoy: dia.globo, doce: op.doce ? op.doce() : dia.globo?.s === undefined ? laHora() * 3600 : (dia.globo.sale ?? 0) + dia.globo.s, seg: segundo(), alto: as, raton: suave, deUna: reposo.matches, ojo: tP === 1 && cual !== 'portada' && !libre ? (mirones?.este?.id !== 'toma:globo' && cam.position) : null }); // (562) (819) a quien vuela a su lado no se le aparta
    roc.mueve(reloj, dt);
    gal?.mueve(dt, lasDoce(reloj), yo.obj.position);
    ri.userData.llueve?.(tiempo.hoy.lluvia);
    osos.llueve(tiempo.hoy.lluvia > 0.08, dt, FOTO || !cuadro || reposo.matches);
    gat.mueve(reloj, dt, { alto: as, llueve: tiempo.hoy.lluvia, deUna: reposo.matches, vigila: cual !== 'portada' });
    vis.mueve(reloj, dt, tr.userData.va(reloj).falta, tiempo.hoy.lluvia);
    const h = elFrio(dt, !cuadro || reposo.matches);
    rel0.pon(h);
    if (calle === 'llega' && bar.obra !== 'sube') { const ya = bar.llega(cam, reposo.matches); if (ya !== undefined) calle = 'ya'; if (ya) { sinEspejo(bar.grupo); veg.userData.despeja(bar.estorba); revisa = true; } }
    bar.mueve(reloj, h, cam);
    tiempo.aves(reloj, dt, U.uNoche.value < 0.6 && !reposo.matches, { deUna: FOTO || !cuadro, lleva: FOTO ? dia.escampo : undefined });
    miran(dt);
    const deGolpe = FOTO || !cuadro || reposo.matches;
    if (enOrilla || alla.hace) {
      const { alcanzado } = ori, tarda = alla.mueve(reloj, dt, { acampa: alcanzado ? acampa : '', x: alcanzado?.x ?? 0, ve: enOrilla, lejos: estaAlla, borde: ori.foco - cabeOrilla().senda, h, camina: caminata ? caminata.a : null, deUna: deGolpe });
      // Si «Tú» se va a la carpa, o se le encuentra ya en ella, la cámara va con él.
      if (tarda >= 0 && !caminata && paseo.con === 'tu') { dejaLibre(); paseaA(centro(), tarda * 1000); if (FOTO) ori.prepara(); }
    }
    // (667) Lo que «Tú» hace donde se detiene: empieza con la cámara ya ahí y lo deja si anda, saluda o acampa.
    const sinQuehacer = !caminata && ['', 'saluda'].includes(alla.hace);
    ori.mueve(reloj, dt, { luz: actual.luzDe.x, acompanado: alla.tres.length > 0, hora: laHora(), llueve: tiempo.hoy.lluvia > 0.08, sigue: sinQuehacer, puede: sinQuehacer && cual === 'orilla' && tP === 1 && !reposo.matches });
    // Con la acampada en la orilla, los tres están en otra cosa.
    const estrellas = (inv.geminidas ?? dia.geminidas ?? 0) > 0;
    gem += ((estrellas ? 1 - tiempo.hoy.gris : 0) - gem) * (deGolpe ? 1 : Math.min(1, dt * 0.8));
    lluviaE.mueve(segundo(), gem * paso(0.75, 1, U.uNoche.value), cam);
    ronda.guarda(FOTO ? enFoto : cual === 'arriba' ? paso(0, 1, tP) : rodea ? 1 - paso(0, 1, tP) : 0, lejos);
    if (tP === 1 && !libre && (((cual === 'tres' || sigueCarta(cual)) && miraHermanos() !== conLosTres) || ((cual === 'tres' || cual === 'cumbre') && deCena() !== cenaban))) ve(cual, 2.4);
    ronda.mueve(dt, cual === 'arriba' && !estrellas && !acampa, { deUna: deGolpe, ...(FOTO && { u: Math.min(1, enFoto * 1.35) }) }); // (553) le hacen sitio a quien sube
    cieloAbierto.mueve(reloj, dt, estrellas && !acampa && !alla.abajo, { s: segundo(), yo: tu.s, alto: as < 1.07, deUna: deGolpe, va: FOTO ? dia.geminidas : 1 });
    if (tv.letrero?.asoma) Object.assign(LETRERO, { claro: elClaro, talla: tv.letrero.talla, visto: performance.now() });
    tv.letrero?.pasea((cual === 'acto' || (saleDe === 'acto' && tP < 0.45)) && !tv.cartero?.horas);
    vis.cede(as < 1.07 && cieloAbierto.abajo || tv.letrero?.puesto && (tv.letrero.en?.claro === 'b' || dia.circense)); // (684) y en la tele, si el letrero está plantado delante de ellos
    linternas.mueve(reloj, dt);
    nev.mueve(reloj, frio.nevada, COPOS ? frio.nieva : 0, Boolean(her.activo || alla.abajo || cieloAbierto.abajo || ronda.hay || dia.meta || (dia.navidad && dia.cohetes)));
    vah.mueve(reloj, frio.frio, frio.nevada > 0.6 ? 1 : 0);
    U.uManto.value += Math.max(-dt / 5, Math.min(dt / 5, (reloj < hastaManto ? elManto : 0) - U.uManto.value));
    faroles.mueve(dt, reloj, inv.luces, { deUna: FOTO || !cuadro || reposo.matches, puede: !mom?.deCamino && !EN_GRANDE.has(momentoDe(dia)) && !tiempo.hoy.lluvia, avisa: op.alFarolero, otros: CEDE_EL_PASO ? her.iran : undefined, animales: Object.values(vis.mascotas(reloj)), prendidos: mom?.prende ?? esperan(dia), aguarda: cual === 'acto' && mirones?.este?.id === 'toma:cancion' });
    // (533) Con el pueblo a oscuras sale la Vía Láctea; al volver la luz se va despacio.
    const via = Math.max(inv.luces?.apagon ? 1 : 0, escena?.via ?? 0) * U.uNoche.value * (1 - tiempo.hoy.gris);
    UC.uVia.value = deGolpe || escena?.via !== undefined ? via : UC.uVia.value + tope(via - UC.uVia.value, -dt / 5, dt / 5);
    UC.uGiro.value = escena?.giro ?? 0; // (809) al volver a otro día, el cielo da vueltas
    epo.mueve(reloj, lag.userData.patos.lejos, maq.dentro);
    far.mueve(segundo(), reloj);
    if (mom) {
      mom.mueve(reloj);
      if (ibaAlgo && !mom.deCamino) revisa = true; // ya llegaron todos y sus cosas miden lo que miden
      ibaAlgo = mom.deCamino;
      enPlaya.mueve(reloj, { libre: !mom.deCamino, deUna: FOTO || !cuadro || reposo.matches, hace: dia.hace, queda: FOTO ? dia.queda : op.doce && dia.playaHasta ? (((dia.playaHasta * 3600 - op.doce()) % 86400) + 86400) % 86400 : undefined });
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
    juguetes?.mueve(dt, reposo.matches && !FOTO);
    osos.acompana(her.activo ? Object.values(her.sitios) : []);
    her.mueve(reloj, { s: suHora ? suHora.s + reloj - suHora.t : delDia(h), tu: tu.s, sube: sube?.hasta ?? tu.s, fiesta: Boolean(dia.meta || escena?.fiesta), conTu: escena?.conTu, sube1: cual === 'arriba', cohetes: dia.navidad ? Boolean(dia.cohetes) : (mom?.cohetes ?? 0) > 0.4, cede: Boolean((alla.abajo && estaAlla) || cieloAbierto.abajo), estrellas: cieloAbierto.abajo, llueve: tiempo.hoy.lluvia > 0.3, deUna: deGolpe, mira: [suave.x, suave.y], quieto: reposo.matches, ojo: cam.position });
    if (mirador) {
      const cerca = cual === 'mirador' || (saleDe === 'mirador' && tP < 1) || reloj < mirador.deCerca;
      const alta = mirador.mueve(reloj, laHora(), as, reposo.matches && !FOTO, cerca, Boolean(dia.hermanos), an < 1260 || al < 560 ? al : 0);
      const visita = mirador.visitas.estreno();
      if (alta || visita) {
        const nuevos = [];
        if (alta) nuevos.push(mirador.grupo);
        if (visita) nuevos.push(mirador.visitas.grupo);
        sinEspejo(...nuevos);
        revisa = true;
        if (!FOTO) compila(nuevos);
      }
    }
    osos.anima(reloj, [suave.x, suave.y], reposo.matches, cam.position);
    pes.remata(reloj, dt);
    tv.cartero?.mueve(reloj);
    vec.mueve(reloj, { s: delDia(h), fecha: dia.hoy ?? '2026-12-24', cabe: !mom?.deCamino && cabeEnLaPlaza(momentoDe(dia), dia), llueve: tiempo.hoy.lluvia > 0.3, deUna: deGolpe, mira: [suave.x, suave.y], quieto: reposo.matches, ojo: cam.position, obra: bar.obra });
    if (!estaAlla) compa.mueve(reloj, dt, { s: tu.s, h, saluda: yo.saluda ?? 0, deUna: deGolpe });
    mom?.remata(reloj);
    if (!cabi.luz(LAMPARAS[11])) { if (ult.luz) LAMPARAS[11].set(...ult.luz); else LAMPARAS[11].copy(FAROL_DEL_TREN); } // ese farol queda al otro lado de la montaña: desde la cabina, o con el último viaje, no se ve
    if (maq.dentro) maq.mueve(reloj);
    if (lejos && tP === 1 && conAhorro) juntas?.para(false); // (686) ya en la otra orilla, también allá se dibujan de una vez
    juntas?.mueve(cam.position);
  }
  function pinta(ahora) {
    if (ahora < antes) antes = 0; // el reloj de los cuadros puede volver atrás (al pasar a la ventanita, que cuenta desde que se abrió): el valle no
    if ((LIGERO || ventanita) && antes && ahora - antes < 30) { pide(); return; }
    // Cambiar de tamaño borra el lienzo: se hace justo antes de pintar, y no se nota.
    if (otroNivel) { otroNivel = false; nitidez(); espejo = 0; }
    const real = antes ? (ahora - antes) / 1000 : 0.016, dt = Math.min(0.05, real), vive = helado ? 0 : pasa === null || guia || escena ? dt : dt * 3;
    antes = ahora;
    const quieto = reposo.matches && !FOTO;
    if (!quieto) reloj += vive;
    const seguido = Math.min(0.25, real);
    if (escena && !escena.va(seguido)) escena = null;
    if (pasa !== null && (escena || (guia && guia.luz !== null))) actual = mezclaHoras(actual, luzDeLaHora(pasa), cerca1(seguido, escena ? 3.4 : 6));
    else if (pasa !== null) actual = luzDeLaHora(pasa);
    else if (ocaso !== null) { tHora = Math.min(1, tHora + dt / 3); actual = tHora < 1 ? mezclaHoras(deHora, luzDeLaHora(ocaso), paso(0, 1, tHora)) : luzDeLaHora(ocaso); } // primero se llega a esa hora
    else if (tHora < 1) {
      tHora = Math.min(1, tHora + dt / (quieto ? 0.01 : tarda));
      if (tHora === 1) tarda = 2.4;
      actual = mezclaHoras(deHora, aHora, paso(0, 1, tHora));
    }
    // (872) La luz sigue al reloj cada cinco segundos: en ese rato ningún color cambia más de un tono y la sombra se corre menos de lo que mide uno de sus puntos. Si el reloj brinca, se pasa de una luz a otra como siempre.
    let sigue = false;
    if (suya >= 0 && pasa === null && ocaso === null && tHora >= 1) { const l = lejosDe(laHora()); if (l > 0.2 && !quieto) { deHora = actual; aHora = deAhora(); tHora = 0; } else if (l > 0.00139) { actual = deAhora(); sigue = true; } }
    if (tiempo.va(quieto ? 99 : dt) || sigue || pasa !== null || ocaso !== null || tHora < 1 || tAntes < 1) alumbra();
    tAntes = tHora;
    if (cual === 'cueva' && tP === 1 && gru.lista && !gru.dentro) gru.entra();
    // (552) Dentro de la cueva solo existe la cueva: el valle ni se mueve ni se dibuja hasta que se sale.
    if (gru.dentro && !guia) {
      suave.lerp(raton, 1 - Math.exp(-dt * 3.2));
      if (gru.pinta(helado ? 0 : dt, as, reposo.matches ? [0, 0] : [suave.x, suave.y], { quieto })) { cuadro++; alPintar?.(); if (!quieto || gru.saliendo) pide(); return; }
      espejo = 0;
    }
    if (guia) subePelicula(seguido);
    chi.va(dt);
    // Antes de volar se arma la orilla por tandas. Dejar a la vista la primera imagen en vez de dibujar
    // el valle entero entre dos tandas. Cambiar de tamaño borra el lienzo y pide una imagen nueva.
    const faltaOrilla = encuadra(dt, seguido) === false;
    if (faltaOrilla && esperaOrilla) { pide(); return; }
    esperaOrilla = faltaOrilla;
    letrasDelPoste();
    const arriba = cual === 'arriba' || Boolean(rodea && tP < 1);
    if (!FOTO) otra.ve(arriba, arriba || enAire());
    otra.mueve(reloj, dt, { sube: altitud, llega: enCumbre, deUna: reposo.matches });
    mueve(vive);
    if (VIVAS[cual]?.pose.boca || (tP < 1 && deP?.boca)) encuadra(0); // va dentro de algo que se acaba de mover
    // Rehacer las sombras y el espejo unas 45 veces por segundo basta: en un monitor de 240 Hz no hace falta en uno de cada dos cuadros.
    trama(CALIDAD[ritmo.nivel][3], dt);
    const cada = Math.max(CALIDAD[ritmo.nivel][1], conAhorro ? Math.round(fps / 45) : 0);
    cuadro++;
    // Las sombras y el espejo se turnan: nunca caen en el mismo cuadro.
    r.shadowMap.needsUpdate = !aplaza && (quieto || cuadro % cada === 0);
    aplaza = false;
    // (921) Mientras la cámara viaja, el agua se rehace hasta noventa veces por segundo y no solo cuarenta y cinco: en uno de cada dos cuadros como mucho, por turnos con las sombras. En el
    // teléfono, igual que en reposo.
    const espera = (tP < 1 || guia) && !LIGERO ? Math.min(cada, Math.max(2, conAhorro ? Math.round(fps / 90) : 1)) : cada;
    espejo = quieto || cuadro % espera === 1 % espera ? 0 : 1;
    r.info.reset();
    e.updateMatrixWorld();
    e.matrixWorldAutoUpdate = false; // (920) ya están: ni el reflejo ni el cuadro las vuelven a hacer
    try { reflejaAntes(); r.render(e, cam); } finally { e.matrixWorldAutoUpdate = true; reflejado = -1; } // y solo vale para este cuadro: una foto que llegue enseguida mira desde otro lado
    fino?.mira(al * r.getPixelRatio());
    alPintar?.();
    if (real < 0.5) {
      ventana += real;
      if (++n60 === 60) {
        fps = 60 / ventana;
        // La calidad se ajusta sola (ajuste.js). Los primeros segundos no cuentan: la página todavía se está abriendo.
        if (estreno > 0) estreno -= ventana;
        else if (!op.fijo && !guia && !caminata && !ventanita && !quieto && ritmo.mide(fps, ventana) !== null) {
          otroNivel = true;
          op.alAjustar?.(ritmo.nivel);
        }
        ventana = n60 = 0;
      }
    }
    // En reposo no hay más cuadros que los pedidos: al llegar a la cascada con la cueva ya lista hace falta uno más para entrar, y la pesca (711) es un juego con reloj.
    if (!quieto || tHora < 1 || tP < 1 || sube || pes.grupo.visible || (cual === 'cueva' && gru.lista && !gru.dentro)) pide();
  }
  // Tocar un osito: saluda y dice quién es.
  const aLaMano = () => [...osos.todos, ...vec.todos, ...her.todos, ...Object.values(her.visitas).flatMap((v) => v.todos)].filter((s) => s.obj.visible); // quien ya se fue a casa no se toca donde estuvo
  const quien = (x, y, holgura = 0) => {
    let mejor = null, d0 = 1e9;
    for (const s of aLaMano()) {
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
  const compila = (l, desde = cam) => r.compileAsync(/** @type {any} */ ({ traverse: (f) => l.forEach(f), traverseVisible() {} }), desde, e).catch(() => {});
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
  alla.ponCompanero(op.companero);
  if (op.dia) ponDia(op.dia);
  ponOrilla(op.orilla);
  alCambiar?.();
  if (FOTO) {
    armaOficios(hay('oficios-casa'));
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
    if (cachorrito) await Promise.race([cachorrito, new Promise((si) => { setTimeout(si, 350); })]);
    seEnsena = true;
    pinta(performance.now());
    preparaOficios()?.catch(() => {});
    const sigue = () => {
      if (destruido) return;
      if (!luego.length) { sirve = true; losTrae(); calleTrae(); gal?.baja?.(); adelanta(); return; }
      if (viva) preparaOcultas(luego.splice(0, 5), r, cam, lago, prepara);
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
    /** (520) Dónde está plantado el letrero del prado: [x, z, cuánto mide su pie]. Lo usan las pruebas. */
    get posteEn() { return cartel?.en ?? null; }, get poste() { return cartel?.grupo ?? null; }, correPoste,
    ponOrilla, orilla: ori, paseaA, miraA, volteaLetrero,
    talleres: {
      prepara: preparaOficios,
      get lista() { return juguetes?.lista ?? []; },
      get actual() { return oficio; },
      cartel(derecha, abajo, mandos) {
        if (destruido || (!oficio && cual !== 'mirador')) return;
        cartelTaller = { derecha, abajo, mandos };
        separaCartel();
        if (tP === 1) pose = vista(cual);
        else aP = vista(cual);
        pide();
      },
      estado(id) { return juguetes?.estado(id); },
      mira(id) {
        const sitio = juguetes?.lugar(id);
        if (!sitio || destruido) return false;
        ve(sitio.vista, 0, .01, id);
        return true;
      },
      pulsa(id, tecla = 0) {
        if (destruido) return;
        const texto = juguetes?.pulsa(id, tecla, reposo.matches && !FOTO);
        if (texto) pide();
        return texto;
      },
    },
    /** (519) Lo que se toca en la orilla, en la pantalla: [izquierda, arriba, derecha, abajo], o null si no está. */
    cajaOrilla(k, m) {
      if (cual !== 'orilla' || tP < 1) return null;
      const de = (x, z, y0, y1, medio) => { const a = ori.enMundo(x, z, y0), b = ori.enMundo(x, z, y1); return [...enPantalla(b, -medio, 0), ...enPantalla(a, medio, 0)]; };
      if (k === 'oficio') return juguetes?.cajaOrilla(m, enPantalla) ?? null;
      if (k === 'letrero') { const l = ori.letrero(m); return l && de(l.x, l.z, 0.75, 3.95, 2.75); }
      if (k === 'buzon') { const p = ori.buzon; return p && de(p.x, p.z, 0, 3.2, 0.85); }
      const c = alla.carpa, b = alla.tres.find((q) => q.quien === k);
      if (b) return de(b.x, b.z, 0, b.alto, b.alto * 0.4);
      if (k !== 'tu' || alla.dentro) return c && de(c.x, c.z, 0, 4.2 * c.s, 2.3 * c.s);
      const { x, oso } = ori.tu;
      return oso ? [...enPantalla(ori.enMundo(x, undefined, oso.alto), -oso.alto * 0.42, 0), ...enPantalla(ori.enMundo(x), oso.alto * 0.42, 0)] : null;
    },
    mide, ve, suelta, gira, retrata,
    /** (680) La tele: su letrero, y el vuelo hasta «Tú» cuando entra una compra (tele.js). */
    tele: {
      /** Se entra o se sale. */
      pon(si) {
        if (si) pideTomas();
        if (tv.pon(si)) {
          tallaDelLetrero();
          // (710) La cámara va de un encuadre al otro: también al abrir en la tele, que la foto de la espera es la de la portada. Si la montaña crece (`op.t`), ya está ahí: debajo de su foto no puede moverse.
          if (cual === 'portada' && !guia && !libre) {
            if (tP === 1 && cuadro > (op.t ? 60 : 0) && !FOTO && !reposo.matches) [saleDe, deP, tP, dura] = ['portada', pose, 0, 1.6];
            aP = portada();
            if (tP === 1) pose = aP;
            espejo = 0;
          }
        }
        pide();
      },
      get letrero() { return tv.letrero; },
      /** (871) ¿Ya están las tomas del vuelo? Si no, la compra sale en el letrero. */
      get lista() { return Boolean(hay('vuelo-plano')); },
      /** (711) Los Reyes que vienen por el frente de la plaza, cada uno con su [izquierda, arriba, derecha, abajo] en la pantalla: el cartel del paseo les deja ese lado. */
      get reyes() { return (mom?.reyes ?? []).map((p) => [...enPantalla(p, -1, 2.6), ...enPantalla(p, 1)]); },
      /** (684) En qué claro cabe ahora el letrero sin taparle el cuerpo a nadie, o null si no hay: la fogata y los de las Gemínidas usan el de siempre, y el circo, el otro. */
      get claro() {
        const tarde = momentoDe(dia) === 'fogata' || cieloAbierto.abajo;
        if (dia.circense || tarde) return dia.circense ? (tarde ? null : 'c') : 'b';
        // (816) Ni delante de los hermanos, si andan justo ahí. Se escoge con la cámara lejos, o antes de que brote: a la vista no se muda.
        if (cual === 'portada' && tP >= 1 && elClaro && 'ab'.includes(elClaro) && (tv.letrero?.asoma || performance.now() - nace < 20_000)) return elClaro;
        actos();
        mirones?.mira();
        const tapa = { a: delante('a'), b: delante('b') }, otro = elClaro === 'b' ? 'a' : 'b';
        // Recién mudado se queda un buen rato, si no es que tapa bastante: que no vaya y venga con ellos.
        if (!'ab'.includes(elClaro) || !elClaro) elClaro = tapa.a < 0.04 || tapa.a <= tapa.b ? 'a' : 'b';
        else if (tapa[elClaro] > (reloj - mudo < SE_QUEDA ? 0.3 : 0.04) && tapa[otro] < tapa[elClaro] - 0.03) { elClaro = otro; mudo = reloj; }
        return elClaro;
      },
      /** Lo que falta por hacer de a poquitos, uno en cada cuadro. Las pruebas que corren el reloj sin pintar le dan los suyos. */
      get ratos() { return porRatos; },
      /** Dónde cae ese punto en la pantalla. Lo usan las pruebas. */
      enPantalla: (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => enPantalla(new T.Vector3(x, y, z)),
      /** (816) ¿Detrás de esa caja de la pantalla, en la portada, solo hay cielo? Unos rayos por su orilla de abajo, que es la que llega antes a un castillo, a una isla o a un monte. */
      cielo(x0, y0, x1, y1) {
        const [w, h] = op.caja();
        if (w !== an || h !== al) return null; // todavía no se ha medido
        const c = camDeCasa(), cacho = c.clone(), rayo = new T.Raycaster(), l = [];
        rayo.far = 1000;
        // Solo lo que asoma por ese pedazo de pantalla; y un rayo cada cuatro puntos, que la punta de una torre es delgada.
        cacho.setViewOffset(an, al - pie, x0, y0, x1 - x0, y1 - y0);
        cacho.updateProjectionMatrix();
        const ahi = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cacho.projectionMatrix, cacho.matrixWorldInverse));
        e.traverseVisible((o) => { if (o.isMesh && !o.isSkinnedMesh && !(o.material.transparent && o.material.opacity < 0.5) && ahi.intersectsObject(o)) l.push(o); });
        for (const [y, n] of [[y1, Math.ceil((x1 - x0) / 4)], [(y0 + y1) / 2, 5]]) for (let i = 0; i <= n; i++) { rayo.setFromCamera(new T.Vector2(((x0 + ((x1 - x0) * i) / n) / an) * 2 - 1, 1 - (y / al) * 2), c); if (rayo.intersectObjects(l, false).length) return false; }
        return true;
      },
      /** (683) El cartero sale a colgar su carta, si puede: en un rato de fiesta, con lluvia o si el pueblo va de un lado a otro, no. Devuelve si salió. */
      reparte(alColgar) { const m = momentoDe(dia); return !AFUERA[m] && !EN_GRANDE.has(m) && !dia.tiempo?.lluvia && tiempo.hoy.lluvia < 0.02 && !faroles.fuera && !(cual === 'acto' && mirones?.este?.con?.includes('cartero')) /* (816) si la cámara va con él, la carta espera: se iba de espaldas por el prado */ && tv.cartero.sale(alColgar); },
      get cartero() { return tv.cartero; },
      /** Dónde queda el letrero en la pantalla: [izquierda, arriba, derecha, abajo], o null si no está. */
      get caja() { const c = tv.letrero?.en && tv.letrero.caja(), a = c && enPantalla(c[0]), b = c && enPantalla(c[1]); return c ? [a[0], b[1], b[0], a[1]] : null; },
      /** (859) Lo mismo en la portada, plantado en ese claro y en lo peor del vaivén: hasta dónde llega de cada lado mientras la cámara se mece. Un solo instante no lo dice. */
      orillas(/** @type {string} */ claro) {
        const c = tv.letrero.caja(claro);
        const l = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => { const k = camDeCasa(i * MECE[0], j * MECE[1]), a = enPantalla(c[0], 0, 0, k), b = enPantalla(c[1], 0, 0, k); return [a[0], b[1], b[0], a[1]]; }));
        return [0, 1, 2, 3].map((q) => Math[q < 2 ? 'min' : 'max'](...l.map((r) => r[q])));
      },
      /** Va en esos segundos hasta donde «Tú» estará con esa altitud, y dice dónde queda la cifra: de qué lado está él y si detrás hay cielo limpio. */
      aTu(seg, a = altitud) { tv.meta = a; ve('compra', 1, seg); return tv.donde; },
      /** Lo que lleva hecho del vuelo, de 0 a 1. */
      get va() { return tP; },
      /** (816) Los segundos que le faltan. */
      get faltan() { return tP < 1 ? (1 - tP) * dura : 0; },
      /** Los metros de camino que hay entre dos altitudes. */
      metros: (a, b) => Math.abs(enCamino(b, campos).s - enCamino(a, campos).s),
      /** (673) Los segundos que «Tú» tarda como poco en subir de una a otra: si pasa de la casa de los tres mientras lo saludan, les da tiempo de entrar. */
      alMenos: (a, b) => { const de = enCamino(a, campos).s, va = enCamino(b, campos).s; return her.alMenos(de, va, (u) => mezcla(de, va, suaveSube(u))); },
      /** Ya está ahí: levanta la patita y saluda hasta que se le dice. */
      saluda(si = true) { if (si) yo.hola = [reloj, Infinity]; else if (yo.hola) yo.hola[1] = reloj; pide(); },
      get gente() { return osos.todos; },
      /** (802) Una escena de la tele en vivo: `cual`, de tele-viva.js. Devuelve la que corre, con su `t` y su `corta`. */
      enVivo, get escena() { return escena; },
      /** (815) Qué hace la tele si un cuadro falla. */
      siCae(f) { alCaer = f; },
      /** (807) Quién hace algo ahora (actos.js), y la cámara hasta uno de ellos: `dura`, los segundos que se va a quedar. */
      actos, get mirones() { return mirones; }, get acto() { return cual === 'acto' ? mirones.este : null; },
      mira(a, calma, dura) { mirones.escoge(a, dura); ve('acto', calma); },
      /** (815) Los segundos que tarda en llegar desde la portada. */
      vuelo: (a, calma) => (reposo.matches ? 0.01 : (1.1 + Math.min(1.1, portada().p.distanceTo(a.plano.p) / 120)) * calma),
      /** (811) Alguien a quien acompañar un rato, o nada. */
      rato: async (de, n = 0, solo = false) => { actos(); return mirones?.rato(de, n, solo) ?? null; },
      /** (813) Que la plaza siga casi vacía: falta poco para «Casa por casa». */
      madruga() { actos(); mirones?.madruga(); },
      /** (816) La luz de otra hora, sin que el pueblo se entere: nadie cambia de escena. `null`, la de ahora, despacio. */
      ocaso(/** @type {number | null} */ h) {
        if ((h === null) !== (ocaso === null)) { deHora = mezclaHoras(actual, actual, 0); aHora = LISTAS[hora]; tHora = 0; tarda = h === null ? 4.5 : 2.4; }
        ocaso = h;
        pide();
      },
      /** Cuánto tiene de noche la luz de ahora, de 0 a 1. Lo usan las pruebas. */
      get oscuro() { return actual.noche; },
      /** (813) Una de las tomas de tomas-guion.js, o nada si ahora no hay qué contar. */
      toma: async (...q) => { actos(); return mirones?.toma(...q) ?? null; },
      /** Los metros que hay de la cámara a una vista. */
      lejos: (k) => vista(k).p.distanceTo(cam.position),
      /** Lo que el valle les presta a esas escenas. Lo usan las pruebas. */
      get presta() { return prestado; },
      /** Los letreros del camino que se guardan mientras la cámara está con «Tú»: se verían a medias. Lo usan las pruebas. */
      get guarda() { return tv.guarda; },
    },
    /** (622) La maqueta: `prepara` la arma y deja listos sus sombreadores, sin enseñarla; `sola`, a cuántos grados por segundo gira si nadie la toca. */
    maqueta: { prepara: () => maq.alista(compila), sola: (v) => { maq.gira(v); pide(); }, mueve: (...a) => { maq.empuja(...a); pide(); } },
    rodaje, preparaPostal, postal, fotoDelDia, alHoy, rueda, cambiaHora, ponIncursion, pasaElDia, ponDia, proyecta, cabezaTu, caja, quien, pide,
    /** El punto del camino de otra altitud, con el mismo desplazamiento que un ancla. */
    enAltitud: (a, dx = 0, dy = 0) => enPantalla(enCamino(a, campos).p, ...(NO_TAPA && dx ? lugarDeEtapa(a, dx, dy) : [dx, dy])),
    /** Un punto del cable del teleférico: 0 abajo, 1 arriba. */
    /** (520) Lleva el letrero del prado a donde diga `op.poste`, si cambió. */
    plantaPoste,
    /** Dónde está la cabeza del osito que acaba de saludar. */
    cabezaDe: (nombre) => { if (gru.dentro) return gru.tocado && enPantalla(v4.copy(gru.tocado)); const suya = gal?.cabeza?.(nombre); if (suya) return enPantalla(suya, 0, 4); if (nombre === 'El gato escondido') { const c = gat.cabeza ?? vis.oculto.cabeza; return c ? enPantalla(v4.copy(c), 0, 1.1) : undefined; } if (nombre === NOMBRES[compa.cual]) return compa.cabeza ? enPantalla(v4.copy(compa.cabeza), 0, 1.4) : undefined; if (nombre.startsWith('casa:')) { const q = gente.donde(nombre); return q && enPantalla(v4.set(q[0], q[1] + 1.3, q[2])); } const s = aLaMano().find((o) => o.nombre === nombre); return s && enPantalla(osos.cabeza(s, 1.12)); },
    /** Lleva a «Tú» a otra altitud: andando en `ms`, o de una vez. */
    sube(a, ms = 0, gira = 0) {
      if (escena?.lleva) { sube = null; altitud = a; return; } // (802) la tele está en otro día: ya se verá al volver
      const hasta = enCamino(a, campos).s;
      if (ms > 0 && a > altitud) gua?.compra(reloj); // los guardianes empujan con él
      if (ms > 0 && !reposo.matches) sube = { de: altitud, a, s: tu.s, hasta, t: 0, dura: Math.max(ms / 1000, her.alMenos(tu.s, hasta, (u) => mezcla(tu.s, hasta, suaveSube(u)))), gira }; // (673) si los tres lo saludan y va a pasar de su casa, les da tiempo de entrar
      else {
        sube = null;
        altitud = a;
        tu = enCamino(a, campos);
      }
      reparte();
      if (!sube) ponTu();
      pide();
    },
    camina,
    /** (551) Un bloque nuevo: el faro da un destello. */
    destello() { if (reposo.matches) return; far.destella(reloj); pide(); },
    /** (521) Al final no se fue a la orilla: lo que «Tú» tenía por andar queda andado. */
    deja: cortaCaminata,
    /** (509) Otra lista de semanas: 1 con compra, 0 sin ella. */
    /** (552) Cuántos campamentos tienen ya su cristal en la cueva, y si queda otro. */
    ponCristales(q) { gru.pon(q); },
    /** ¿Ese punto cae en la cascada? */
    enCascada(x, y) {
      if (guia || gru.dentro || cual === 'orilla' || cual === 'cueva') return false;
      const b = rellanos.poza, [ax, ay] = enPantalla(v4.set(b.x + 0.3, b.y + 1.1, b.z - 2)), m = Math.abs(enPantalla(v4, 1, 0)[0] - ax);
      return Math.abs(x - ax) < Math.max(20, m * 2.3) && Math.abs(y - ay) < Math.max(22, m * 2.6);
    },
    get mirador() { return mirador && { cartel: mirador.cartel, indice: mirador.indice, duelo: mirador.duelo, prado: mirador.visitas.cartel }; },
    otraFuncion(reto = false) { mirador?.siguiente(reto); pide(); },
    enMirador(x, y) {
      if (!mirador || guia || gru.dentro || libre || cual !== 'portada' || tP < 1) return false;
      const p = mirador.centro, [a, b] = enPantalla(p, 0, 1);
      const m = Math.abs(enPantalla(p, 1, 1)[0] - a);
      return Math.abs(x - a) < Math.max(20, m * 5.9) && Math.abs(y - b) < Math.max(19, m * 5);
    },
    /** (553) ¿Ese punto cae en la cumbre: el mirador, la bandera o la nieve de arriba? */
    enCumbre(x, y) {
      if (guia || gru.dentro || (cual !== 'portada' && cual !== 'cumbre') || tP < 1) return false;
      const [ax, ay] = enPantalla(v4.set(cu.x + 1, cu.y + 2.5, cu.z)), m = Math.abs(enPantalla(v4, 1, 0)[0] - ax);
      return Math.abs(x - ax) < Math.max(24, m * 6) && Math.abs(y - ay) < Math.max(26, m * 8.5);
    },
    ponSemanas(lista) { semanas = lista; reparte(); enciende(); pide(); },
    /** La semana (su lugar en la lista) del farol que está en (x, y), o -1. */
    farolEn(x, y, holgura = 14) {
      let mejor = -1, d0 = holgura;
      if (guia || gru.dentro) return -1;
      // Manda el vidrio, y el poste también es suyo (652): donde el camino da la vuelta, el de uno queda pegado al vidrio de otro.
      for (const q of linternas.todos()) {
        const [a, b] = enPantalla(v4.set(q.x, q.y + linternas.vidrio, q.z)), [pa, pb] = enPantalla(v4.set(q.x, q.y, q.z)), dx = pa - a, dy = pb - b, k = Math.min(1, Math.max(0, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
        const d = Math.min(Math.hypot(a - x, b - y), Math.hypot(a + dx * k - x, b + dy * k - y) + 2);
        if (d < d0) [mejor, d0] = [q.i, d];
      }
      return mejor;
    },
    /** Aviva un farol: un rato (`ms`) o mientras se mira. -1, ninguno. */
    avivaFarol(i, ms = 0) { linternas.aviva(i, reloj, ms / 1000); pide(); },
    puntaFarol(i) { const p = linternas.punta(i); return p && enPantalla(p); },
    /** (511) Quién sube con «Tú»: 'perro', 'gato', 'buho' o nadie. */
    ponCompanero(quien) { compa.pon(quien); alla.ponCompanero(quien); pide(); },
    /** (521) Lo que pasa en la orilla, para los mandos y las pruebas: si alguien saluda o se acampa, junto a qué parada, quiénes están y si «Tú» duerme. */
    get acampada() { return { hace: alla.hace, m: acampa && ori.alcanzado ? ori.alcanzado.m : null, tres: alla.tres, dentro: alla.dentro, carpa: alla.carpa, camina: Boolean(caminata) }; },
    /** La parada cuyo letrero está junto a «Tú»: la que se acaba de alcanzar o donde se acampa. Si no, `null`: va el de la que sigue. */
    get juntoA() { return alla.hace && alla.hace !== 'saluda' ? ori.alcanzado?.m ?? null : paseo.d?.llegada ?? null; },
    /** Sube la escena de la orilla estos píxeles. */
    alza(px) { if (px === undefined) return alza.k * al; alza.a = px / al; pide(); return px; },
    cajasOsos: () => [caja('osos'), ...CARAS.map((p) => [...enPantalla(p, -1.4, 1.3), ...enPantalla(p, 1.4, -1.3)]), ...her.junto.map(([p, m]) => [...enPantalla(p, -2.2, m), ...enPantalla(p, 2.2)]), ...(gua?.caras() ?? mirador?.caras() ?? []).map((p) => [...enPantalla(p, -1.9, 1.9), ...enPantalla(p, 1.9, -1.9)])], // los de la cumbre, siempre los primeros
    cajaTu: () => cajaDe(yo),
    /** (673) Dónde anda cada uno de los tres hermanos y en qué. Lo usan las pruebas. */
    get hermanos() { return her.activo ? { sitios: her.sitios, viajes: her.viajes, ...her.anda, cena: Boolean(her.visitas.cena?.grupo.visible), con: her.visitas.compania?.sitios ?? {} } : null; },
    /** Dónde está cada vecino del pueblo que se ve: { quien: [x, y, z, hacia dónde mira] }. Lo usan las pruebas. */
    get sitios() { return Object.fromEntries(osos.todos.filter((s) => s.obj.visible && !['guia', 'camisita', 'chiquitin', 'tu'].includes(s.quien)).map((s) => [s.quien, [s.obj.position.x, s.obj.position.y, s.obj.position.z, s.obj.rotation.y]])); },
    /** Lo que pasaría en la plaza con ese turno. Con esto se arma la agenda de un día (viaje.js). */
    momentoDe: (turno, navidad, mas) => momentoDe({ turno, navidad, ...mas }),
    /** (554) Quiénes están en la playa ahora mismo. */
    get enPlaya() { return enPlaya.estan; },
    /** Lo que pasa en la plaza, o vacío si cada quien está en lo suyo. */
    get momento() { return momentoDe(dia); },
    /** (572) Lo que hoy dice la pizarra, para quien lo lea fuera del lienzo. */
    get renglones() { return dia.pizarra; },
    /** (636) Si ya hay algo en la calle nueva, y quién de allá anda en la plaza. */
    get hayCalle() { return bar.hay; }, get asoma() { return vec.asomado; },
    /** (573) Las cintas del cofre de la ceiba, si se ve. */
    get cofre() { return dia.capsula; },
    /** Lo que se oye y se ve pasar ahora mismo, para el altavoz y para quien mueve la cámara: si el músico toca, cuántos cohetes hay, por dónde va
     * el tren (y cuánto le falta para asomar) y si alguien pesca en el muelle. `t` es el reloj del valle: se para en pausa y no corre más que los cuadros. */
    get suena() {
      const ve = (q) => osos.todos.find((s) => s.quien === q && s.obj.visible), pesca = ve('pescador');
      return { t: reloj, ...(FOTO ? {} : { h: laHora() }), musica: Boolean(ve('musico')?.toca), cohetes: Math.max(nav?.fuerza.value ?? 0, fiesta.value), ...tr.userData.va(reloj), estrellas: cieloAbierto.abajo, cumbre: enCumbre, clavados: mom?.clavados ?? -1, soplos: ve('caracolero')?.huesos[0].userData.soplos ?? -1, pesca: Boolean(pesca && (!pesca.fiesta || pesca.fiesta[4]?.casa)) };
    },
    get hora() { return hora; }, get vista() { return cual; }, get libre() { return libre; }, get enPortada() { return cual === 'portada' && !libre && tP >= 0.5; },
    /** Si la cámara ya llegó: a medio vuelo, nada está donde va a quedar. */
    get llego() { return tP === 1 && !tira.va; },
    get info() { return { fps, calls: r.info.render.calls, triangles: r.info.render.triangles, ancho: r.domElement.width, alto: r.domElement.height, nivel: ritmo.nivel, geometrias: r.info.memory.geometries, texturas: r.info.memory.textures, programas: r.info.programs?.length ?? 0, ...gasto, sombra: sol.shadow.mapSize.x, listo: sirve && !tAdelanta }; }, // `listo`: ya llegó y se preparó todo lo que se hace después de enseñarlo
    /** El ratón, de -1 a 1 en cada eje. */
    raton(x, y) { if (helado) return; raton.set(x, y); if (Math.hypot(x - donde.x, y - donde.y) > 0.012) { donde.set(x, y); quieto1 = 0; } },
    /** Para las pruebas: dónde cae un punto en la pantalla, a qué distancia queda y cuánto mide ahí un radio de `m` metros. */
    /** (669) Cuántos guardianes están ya en su puesto. */
    get guardia() { return gua ? gua.ellos.filter((o) => o.obj.visible && o.k === 1).length : 0; },
    ojo: () => ({ v: () => new T.Vector3(), en: (p, m) => { const lejos = p.distanceTo(cam.position), [x, y] = enPantalla(p); return [x, y, lejos, (m / lejos / Math.tan((cam.fov * Math.PI) / 360)) * ((al - pie) / 2)]; } }),
    /** A quién voltea a ver ahora mismo quien está en la escena, y cuántas huellas hay en el sendero. Lo usan las pruebas. */
    get mira() { return osos.todos.find((s) => s.obj.visible && reloj - s.mirado < 4)?.nombre ?? ''; },
    get huellas() { return hue.cuantas(reloj); },
    /** (853) Si el animal al que sigue la cámara del claro está a la vista. */
    get animalCerca() { return sigueAl.cerca; },
    get pajaros() { return tiempo.posados(); },
    /** Por dónde andan el perro y el gato en el segundo `t`, y la venada y su cría a los `t` segundos de asomar. Lo usan las pruebas. */
    animales: (t) => ({ ...vis.mascotas(t), ...vis.familia(t) }),
    /** (610) Los animales sueltos, en el claro y en la plaza (sueltos.js), y quien los manda ir y venir (visitas.js). Los usan las pruebas. */
    sueltos: vis.sueltos, visitas: vis,
    /**
     * Un cuadro suelto, para grabar un video: el segundo `t`, la cámara (`p` y `o`, o la portada si faltan), la hora como mezcla de dos
     * y hasta dónde va «Tú». Con los mismos datos sale siempre el mismo cuadro.
     */
    cuadro({ t, p, o, fov, horas: [a, b = a, k = 0] = [hora], altitud: alt, anda = 0, sombras = true, aguja, pasa: seguida, banderas, ligera = false, dt = 0, ver = true, cueva, arriba, mesa = false, desde = 'portada', vuela = false }) {
      horaFoto = aguja ?? (Number(a) >= 0 ? Number(a) : undefined) ?? { amanecer: 6.18, lluvia: 15.6, dia: 10.17, tarde: 17.6, noche: 20.1 }[k < 0.5 ? a : b] ?? 10.17;
      reloj = t;
      enLaMesa(mesa);
      if (mesa && !p) { const v = mirada(as); [p, o, fov] = [v.p.toArray(), v.o.toArray(), v.fov]; } // (622)
      actual = seguida !== undefined ? luzDeLaHora(seguida) : Number(a) >= 0 ? luzDeLaHora(Number(a)) : mezclaHoras(LISTAS[a], LISTAS[b], k);
      alumbra();
      // (552) La cueva, a los `cueva` segundos de entrar.
      if (cueva === undefined) gru.corta();
      else {
        gru.prepara(as); gru.entra(); gru.pinta(0, as, [0, 0], { en: cueva });
        if (p) { cam.position.set(...p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...o); gru.dibuja(); }
        return;
      }
      // (553) La vista desde la cumbre: `arriba`, por dónde va el vuelo desde otra vista, de 0 a 1.
      if (arriba !== undefined) {
        otra.prepara();
        const q = vuelo(vista(desde), vista('arriba'), arriba, true);
        [p, o, fov] = [p ?? q.p.toArray(), o ?? q.o.toArray(), fov ?? q.fov];
      }
      otra.ve(arriba !== undefined, arriba !== undefined || enAire());
      enFoto = arriba ?? 0;
      otra.mueve(t, 1, { sube: alt ?? altitud, llega: enCumbre, deUna: true });
      if (alt !== undefined) {
        tu = enCamino(alt, campos);
        ponTu(anda);
      }
      banderas?.forEach((v, i) => ponBandera(i, v)); // 0, plegada: así están antes de llegar (484)
      if (p) {
        cam.position.set(...p);
        cam.position.y = Math.max(cam.position.y, mesa ? maq.alto(p[0], p[2]) : altura(p[0], p[2]) + 1.5);
        cam.fov = fov;
        cam.updateProjectionMatrix();
        cam.lookAt(...o);
        if (mesa) maq.luz(false);
      } else encuadra(vuela ? dt : 9);
      mueve(dt);
      if (!p && (VIVAS[cual]?.pose.boca || (tP < 1 && deP?.boca))) encuadra(0);
      if (!ver) return; // un paso de algo que no se puede saltar (606), sin pintarlo
      r.shadowMap.needsUpdate = sombras && !aplaza;
      aplaza = false;
      espejo = 0;
      if (ligera) fino?.mira(al * r.getPixelRatio(), true);
      r.info.reset();
      r.render(e, cam);
    },
    /** Dónde está algo del valle: un refugio, «Tú» o la cámara de la portada. */
    donde: (k) => (k === 'tu' ? tu.p.toArray() : k === 'portada' ? { p: pose.p.toArray(), o: pose.o.toArray(), fov: pose.fov } : rellanos[k].toArray()),
    /** El osito de (x, y) saluda; devuelve su nombre. */
    toca(x, y) {
      if (gru.dentro) {
        const q = gru.toca(x, y, enPantalla);
        pide();
        return q === null ? null : q === 'farolero' ? 'El farolero' : op.alCristal?.(q) ?? null;
      }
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
      if (!s && !cabi.dentro && ult.puede) for (const c of tel.userData.cabinas) {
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
      // (841) Lo que un mapa tiene vivo fuera del pueblo (engalana.js).
      const suya = !s && gal?.toca?.((p, r) => { v3.copy(p).project(cam); if (v3.z > 1) return false; const [a, b] = enPantalla(p); return Math.hypot(a - x, b - y) < Math.max(16, r * Math.abs(enPantalla(p, 1, 0)[0] - a)); });
      if (suya) { pide(); return suya; }
      if (!s) {
        if (juguetes && tP === 1 && (oficio || libre || ['plaza', 'escuela', 'orilla', 'calle'].includes(cual))) {
          const juguete = juguetes.toca(x, y, an, al, reposo.matches && !FOTO, oficio, pue.children[0]);
          if (juguete) { pide(); return juguete; }
        }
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
    get gato() { const c = gat.cabeza && vis.oculto.quiere === 'banca' ? gat.cabeza : vis.oculto.cabeza; return c && { id: vis.oculto.cual, cabeza: c.toArray(), pies: vis.oculto.pies, pantalla: enPantalla(v4.copy(c)) }; },
    /** (561) La cabina amarilla: si anda, por dónde va y quién va en ella; y, si alguien se subió, la cámara y el vecino. */
    /** El último viaje del teleférico (561), para las pruebas. */
    get ultimo() { return ult.va; },
    get enCabina() { return { fase: cabi.fase, anda: ult.puede, quien: cabi.quien, ...cabi.va }; },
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
    /** (681) Mientras se hace una foto o un clip se escoge la luz de otra hora: los tres hermanos siguen en lo que estaban, como los demás. */
    retiene(si) { suHora = si ? { s: delDia(laHora()), t: reloj } : null; pide(); },
    /** (552) La cueva: si ya se está adentro y cuántos cristales tiene encendidos. Lo usan las pruebas. */
    get cueva() { return { dentro: gru.dentro, cristales: gru.cuantos }; },
    pausa(si) { pausado = si; alVer(); },
    /** Con el lienzo en otra ventana se pinta a su ritmo, aunque la página esté tapada. `null` al volver. */
    enVentanita(w) { ventanita = w; pedido = 0; alVer(); },
    /** Si va con el dibujo ligero del teléfono. */
    ligero: LIGERO,
    /** Con `false`, el valle dibuja todo cada vez, como antes del 490: para comparar. */
    ahorra(si) { conAhorro = si; juntas?.para(!si); sombras?.usa(si); fino?.usa(si); },
    /** Lo que se ahorra: triángulos que no se dibujan, piezas por calcular, y las sombras guardadas. */
    get ahorro() { return { ...fino?.cuenta, ...sombras?.cuenta, juntas: juntas?.cuenta }; },
    destruye() {
      cortaCaminata();
      gru.destruye();
      clearTimeout(tAdelanta);
      juguetes?.destruye();
      mirador?.destruye();
      alla.destruye();
      ori.destruye();
      for (const v of Object.values(her.visitas)) v.retira?.(); // (812)
      viva = false;
      destruido = true;
      juntas?.cierra();
      fino?.cierra();
      sombras?.vacia();
      pausado = true;
      document.removeEventListener('visibilitychange', alVer);
      lienzo.removeEventListener('webglcontextlost', perdido);
      reposo.removeEventListener('change', pide);
      recorte?.quitar();
      ctl.dispose();
      e.traverse((o) => { o.userData.suelta?.(); o.geometry?.dispose(); for (const m of [o.material].flat()) m?.dispose?.(); });
      lago.getRenderTarget().dispose();
      r.dispose();
      r.forceContextLoss();
    },
  };
}
