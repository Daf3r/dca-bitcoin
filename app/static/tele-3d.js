// (495) El modo TV con el valle en 3D: el vuelo de la compra (681) y el paseo de la cámara, que va a donde alguien
// hace algo (807) y vuelve. Mientras pasea no va nada encima, ni el saldo (816): el paseo se mira. Todo vuelve al llegar a la portada. Lo pide paisaje-3d.js.
import { $, R } from './estado.js';
import { cabinaDelDia, cartelDePlaza } from './dia-3d.js';
import { nombreDeFiesta, planoDeTele } from './director-tele.js';
import { invierno, momentoEn } from './fechas-3d.js';
import { altitud, escalaMontana } from './lib.js';
import { globoDelDia } from './globo.js';
import { hoyDelValle } from './paisaje-3d.js';
import { parrillaDelDia, turnoA, turnoDeHora } from './tele-parrilla.js';
import { farolesDe, recuerdosDelLibro, tonosDe } from './tele-recuerdos.js';
import { tele } from './tresd.js';

const raiz = document.documentElement, cielo = window.libroCielo;
/** Los segundos en la portada al abrir la tele, antes de salir a mirar. */
const AL_ABRIR = 45;
/** @type {any} */
let valle = null, escala = '';
/** (810) Lo que la tele estuvo tapada por otra ventana, y desde cuándo lo está: mientras, el valle no corre, y el paseo tampoco. */
let tapo = 0, sinVerse = 0;
/** Segundos de verdad, no los del valle: si un aparato va lento, el paseo no espera a los cuadros. */
const ahora = () => (tapo || performance.now()) / 1000 - sinVerse;
/** Si se tarda en volver, lo que se miraba ya pasó: al volver es hoy. En segundos. */
const TARDO = 90;
/** Lo que ya se vio, para repartir el tiempo. @type {import('./director-tele.js').Visto[]} */
let vistos = [];
let reloj = 0, lugar = 'portada', desde = 0, toca = AL_ABRIR, dicho = '';
/** (807) El paseo no lleva letreros: se mira. Solo al llegar a una fiesta sale su nombre, y a los pocos segundos se va. */
const cartel = Object.assign(document.createElement('div'), { className: 'rv-cartel', id: 'tv-cartel' }), NOMBRE = 6;
cartel.setAttribute('aria-hidden', 'true');

/** Si la tele enseña otra cosa a toda la pantalla (el álbum, el reposo) o el valle no se ve, no se pinta ni se pasea. */
export const tapada = () => raiz.hasAttribute('data-tv') && (raiz.dataset.tvDuerme === '1' || !$('tv-marco').hidden);

/** El nombre de la fiesta, una sola vez mientras dure. */
function nombra() {
  const m = valle.momento, titulo = nombreDeFiesta(m, cartelDePlaza(valle)[0]);
  if (dicho === m || !titulo) return;
  dicho = m;
  const caja = document.createElement('div'), h = document.createElement('h2');
  h.textContent = titulo;
  caja.append(h);
  cartel.toggleAttribute('data-reyes', valle.tele.reyes.length > 0); // (711) vienen por donde va el nombre
  cartel.replaceChildren(caja);
  setTimeout(() => { if (caja.isConnected) caja.classList.add('se-va'); }, NOMBRE * 1000);
  setTimeout(() => caja.remove(), NOMBRE * 1000 + 900);
}
/** @param {string} k @param {number} calma @param {number} segundos @param {Partial<import('./director-tele.js').Plano>} [plano] */
function ve(k, calma, segundos, { id = k === 'portada' ? 'casa' : k, parte = PARTE[k] ?? 'otros', acto } = {}) {
  lugar = k;
  desde = ahora();
  toca = segundos;
  const antes = vistos.at(-1);
  if (antes) antes.hasta = desde;
  vistos = [...vistos.slice(-60), { id, parte, lugar: k, desde, hasta: Infinity, con: acto?.con }];
  cartel.replaceChildren();
  raiz.toggleAttribute('data-tv-pasea', true); // el saldo se desvanece mientras la cámara arranca, que arranca despacio: aún tiene el cielo detrás
  if (acto && !acto.lugar) valle.tele.mira(acto, calma, segundos); else valle.ve(k, calma);
  llega();
}
/** (816) El saldo vuelve en el último segundo del viaje: ya sobre el cielo de la portada, y a plena vista antes de que la cámara se pare. */
const ENTRA = 1.3;
let llegando = 0;
function llega() {
  cancelAnimationFrame(llegando);
  if (!valle || lugar !== 'portada' || !raiz.hasAttribute('data-tv-pasea')) return;
  if (valle.enPortada && valle.tele.faltan <= ENTRA) raiz.removeAttribute('data-tv-pasea');
  else llegando = requestAnimationFrame(llega);
}
/** De qué parte del reparto es cada vista. @type {Record<string, string>} */
const PARTE = { portada: 'casa', plaza: 'plaza', tres: 'hermanos', cumbre: 'hermanos' };
/** (810) A quien ahora no se le ve bien, se le vuelve a buscar en un rato. @type {Map<string, number>} */
const luego = new Map(), OTRO_RATO = 150;
/** Cada segundo: el director dice si toca ir a otro lugar. */
function paso() {
  if (viva && raiz.dataset.tvDuerme === '1') cedeA(() => raiz.removeAttribute('data-tv-vuela'), true); // se durmió a medio camino: al despertar es hoy
  // Antes de «Casa por casa» la plaza está casi vacía: también mientras duerme, para que al despertar ya se vea así.
  const h = cielo.hora();
  if (valle && h >= 4.4 && h < 5.08 && raiz.dataset.efectos === 'todos' && turnoA(parrilla(), 5 * 60 + 5)?.programa?.id === 'amanece') valle.tele.madruga();
  if (!valle || volando || tapada() || document.hidden || (lugar === 'portada' && valle.tele.cartero?.aLaVista)) return; // el cartero cuelga su carta y la cámara no se va; si iba con él, vuelve cuando le toca (816)
  const { tren, falta, cohetes } = valle.suena, lleva = ahora() - desde, { temporada, tiempo } = hoyDelValle(), andan = valle.hermanos, actos = valle.tele.actos().filter((/** @type {any} */ a) => !a.rato || (puede() && !(luego.get(a.rato) > ahora())));
  if (lugar === 'plaza' && lleva > 4) nombra();
  const p = planoDeTele({ h: cielo.hora(), momento: valle.momento, tren, falta, cohetes: cohetes > 0.05 ? cohetes : 0, milpa: temporada.milpa, faena: temporada.faena, azacuanes: temporada.azacuanes, lluvia: tiempo.lluvia, arco: tiempo.arco, orilla: valle.hayOrilla, estrellas: valle.suena.estrellas, tres: Boolean(andan?.fuera && !andan.van), cena: andan?.cena, pesca: Boolean(valle.suena.pesca), actos, este: valle.tele.acto, lejos: valle.tele.lejos }, { vistos, ahora: ahora(), toca });
  const con = p?.acto?.rato;
  if (con) pasea(async () => { const a = await valle.tele.rato(con, 0, true); if (!a) luego.set(con, ahora() + OTRO_RATO); return a; });
  else if (p) ve(p.lugar, p.calma, p.segundos, p);
}

// ── (681, 682) El vuelo de la compra y la meta ──
/** En segundos: lo que tarda en irse el saldo, el vuelo de ida o el de vuelta, y lo que se queda con él; y lo mismo, con la mirada al cielo, al llegar a una meta. */
const SALE = 1.2, VUELA = 5, QUEDA = 5, ALZA = 4, ARRIBA = 6;
/** @type {{ siCae?: () => void } | null} */
let volando = null;
/** Un vuelo es una tanda: si se sale de la tele, lo que quedaba por hacer no se hace. Se espera a que pase algo, no a que pasen los segundos: un aparato lento tarda más en volar. */
function tanda(/** @type {(() => void) | undefined} */ siCae) {
  const mia = { siCae }, hasta = (/** @type {() => boolean} */ listo, cada = 60) => new Promise((ya, no) => { const mira = () => (volando !== mia ? no(mia) : listo() ? ya(true) : setTimeout(mira, cada)); mira(); });
  volando = mia;
  return { hasta, dura: (/** @type {number} */ s) => { const t = ahora() + s; return hasta(() => ahora() >= t); }, hace: (/** @type {() => Promise<void>} */ f) => { f().catch((e) => { if (e === mia) return; if (volando === mia) sigueConOtra(); throw e; }); } };
}
/** (815) Algo falló a la mitad: la tele está prendida todo el día y nadie la toca, así que se suelta lo que hubiera, vuelve a la portada y sigue con otra cosa. El fallo se avisa igual que cualquiera (errores.js). */
function sigueConOtra() {
  const iba = volando, v = viva;
  volando = previa = viva = null;
  try { v?.corta(() => {}, true); } catch { /* también ella se cayó */ }
  raiz.removeAttribute('data-tv-vuela');
  iba?.siCae?.();
  if (!valle) return;
  valle.tele.saluda(false);
  if (lugar !== 'portada' || !valle.enPortada) ve('portada', 1.2, AL_ABRIR);
}
const puede = () => valle && !volando && !tapada() && !document.hidden && raiz.dataset.efectos === 'todos';
/** Cada vuelo empieza en la portada. */
async function aCasa({ hasta }) {
  if (lugar !== 'portada') { ve('portada', 1.2, AL_ABRIR); await hasta(() => valle.enPortada && valle.tele.va === 1); }
}
/** Y acaba en ella: el saldo vuelve cuando la cámara ya casi está. */
async function acaba({ hasta }, alTerminar) {
  await hasta(() => valle.vista === 'portada' && valle.tele.va > 0.86);
  // Se cuenta desde ahora: después de volar, un rato en la portada antes de volver a salir. (809)
  const ultimo = vistos.at(-1);
  if (ultimo) ultimo.hasta = Math.min(ultimo.hasta, ahora());
  vistos.push({ id: 'casa', parte: 'casa', lugar: 'portada', desde: ahora(), hasta: Infinity });
  lugar = 'portada';
  desde = ahora();
  toca = AL_ABRIR;
  volando = null;
  raiz.removeAttribute('data-tv-vuela');
  alTerminar?.();
}
/** La cámara alza la mirada, sale la meta en el cielo con la montaña entera debajo, y baja. La fiesta del pueblo empieza con ella. */
async function alCielo({ hasta, dura }, { alAlzar, alLlegar, alVolver }) {
  raiz.setAttribute('data-tv-vuela', 'meta');
  valle.ve('meta', 1, ALZA);
  alAlzar?.();
  await hasta(() => valle.vista === 'meta' && valle.tele.va > 0.8);
  valle.tele.saluda(false);
  alLlegar();
  await hasta(() => valle.tele.va === 1);
  await dura(ARRIBA);
  alVolver();
  await dura(0.7);
  valle.ve('portada', 1, ALZA);
}
// ── (802) En vivo: cada diez minutos, un programa sin salir del valle ──
/** El que corre ahora: `corta`, para lo que no puede esperar. @type {{ corta: (ya: () => void, deUna?: boolean) => void, pasa?: (n: number) => boolean } | null} */
let viva = null;
let hecho = -1;
/** El programa que aún va de camino a la portada para empezar: si entra una compra, no se le espera. @type {object | null} */
let previa = null;
/** Si ya han pasado estos segundos del turno, se deja para el siguiente: a medias no se entiende. */
const TARDE_YA = 9, TURNO = 40;
/** Empieza un programa: un recuerdo o, por su nombre, una escena. @param {import('./tele-recuerdos.js').Recuerdo | string} que @param {boolean} [seguidos] de ese recuerdo se sigue con los demás, hasta hoy */
function envivo(que, seguidos = false) {
  if (!puede()) return false;
  const t = tanda(), v = valle;
  previa = volando;
  t.hace(async () => {
    const url = new URL('./tele-viaje.js', import.meta.url);
    url.search = new URL(import.meta.url).search;
    const { alRecuerdo, enEscena } = await import(url.href);
    await aCasa(t);
    previa = null;
    raiz.setAttribute('data-tv-vuela', typeof que === 'string' ? que : 'recuerdo');
    let fin = false;
    const alFin = () => { fin = true; }, lista = typeof que === 'string' ? [] : losRecuerdos(), i = typeof que === 'string' ? -1 : lista.findIndex((r) => r.m === que.m), suya = await (typeof que === 'string' ? enEscena(v, que, { alFin }) : alRecuerdo(v, i < 0 ? [que] : lista, Math.max(0, i), { libro: true, seguidos, alFin }));
    viva = suya;
    await t.hasta(() => fin || !suya);
    viva = null;
    await acaba(t);
  });
  return true;
}
const losRecuerdos = () => recuerdosDelLibro(R.items ?? [], cielo.dia());
/** «Ver la historia completa»: todos los recuerdos seguidos, desde el primero. Devuelve si pudo. */
const historia = () => { const [r] = losRecuerdos(); return Boolean(r) && envivo(r, true); };
/** Las flechas y la tecla de salir, mientras la tele está en otro día: `n`, al de antes (-1) o al de después (1); 0, a hoy. */
function pasa(n) {
  if (!viva?.pasa || (n && viva.pasa(n))) return;
  const v = viva, t = tanda();
  viva = null;
  v.corta(() => { lugar = 'portada'; t.hace(() => acaba(t)); });
}
/** Los días contados hasta hoy: con ellos cambia a quién le toca. */
const deHoyN = () => Math.floor(Date.parse(cielo.dia()) / 864e5);
/** (811) «Un rato con…»: la cámara acompaña a alguien. @param {string} de */
const rato = (de) => pasea(() => {
  // Si el cartero aún no trae la carta de esta hora, sale ahora y la cámara va con él.
  const carta = de === 'vecino' && tele.carta?.();
  if (carta) valle.tele.reparte(carta);
  return valle.tele.rato(de, deHoyN());
});
/** (813) Una de las tomas: la canción de la plaza, la fogata, casa por casa… Cuáles, en valle3d/fuente/tomas-guion.js. @param {string} cual @param {number} [n] cuál de las suyas, para las pruebas */
const toma = (cual, n) => pasea(async () => (await valle.tele.toma(cual, n, cual === 'telar' ? tonosDe(R.items ?? [], cielo.dia()) : undefined)) ?? valle.tele.rato('vecino', deHoyN())); // si ahora no se puede contar, un rato con alguien del pueblo: que no se note la espera
/** Un paseo de los que tocan en la parrilla: el saldo se queda, y una compra lo corta igual. @param {() => Promise<any>} busca */
function pasea(busca) {
  const t = tanda();
  previa = volando;
  t.hace(async () => {
    await aCasa(t);
    const acto = await busca(), calma = (cielo.hora() >= 19 ? 5 : 4.2) * (acto?.ras ? 0.88 : 1), // con el gato, algo más de prisa: de lejos lo tapa quien esté en la plaza
       vuelo = acto ? valle.tele.vuelo(acto, calma) : 0;
    // Se llega cuando el gesto empieza, no a la mitad: si se sabe cuándo, se espera en la portada.
    await t.dura(Math.max(0, (acto?.en() ?? 0) - vuelo));
    volando = previa = null;
    if (acto) ve('acto', calma, acto.dura + (acto.aparte ? vuelo : 0), { id: acto.id, parte: acto.clase === 'hermanos' ? 'hermanos' : 'plaza', acto });
  });
  return true;
}
/** (816) El atardecer de las seis: el sol baja y se encienden los faroles en un cuarto de minuto, y la tarde vuelve despacio. Se mueve solo la luz: con la hora entera, el pueblo cambiaba de escena de golpe. Devuelve si pudo. */
const CAE = 14, SE_VE = 3, VUELVE = 5;
function atardece() {
  if (!puede() || lugar !== 'portada' || !valle.enPortada) return false;
  const t = tanda(), v = valle, de = ahora(), h0 = cielo.hora();
  previa = volando;
  t.hace(async () => {
    try {
      await t.hasta(() => { const u = Math.min(1, (ahora() - de) / CAE); v.tele.ocaso(h0 + (19.4 - h0) * u * u * (3 - 2 * u)); return u === 1; }, 16);
      await t.dura(SE_VE);
    } finally { v.tele.ocaso(null); }
    await t.dura(VUELVE);
    volando = previa = null;
    desde = ahora();
    toca = AL_ABRIR;
  });
  return true;
}
/** (815) Si esa noche la luna se ve bien en el agua: con más de un tercio encendido; de noche aquí no hay nubes. */
const hayLuna = (/** @type {string} */ dia, /** @type {number} */ h) => (1 - Math.cos(2 * Math.PI * cielo.faseLunar(new Date(Date.parse(`${dia}T06:00:00Z`) + h * 36e5)))) / 2 > 0.33;
/** (819) El rato del pan recién hecho, como se llama en cada mapa. Los lunes no se hornea. */
const HORNADA = ['amanece', 'abrepuertas', 'primercafe', 'nidos'];
/** La parrilla de hoy, con lo que ya está montado. Se rehace si cambia el día o el libro. */
let deHoy = { clave: '', lista: [] };
function parrilla() {
  const dia = cielo.dia(), clave = `${dia} ${R.items?.length} ${R.sats}`;
  if (deHoy.clave !== clave) deHoy = { clave, lista: parrillaDelDia({ dia, mapa: raiz.dataset.mundo ?? '', momento: (h) => momentoEn(cielo, dia, h) ?? '', neblina: (h) => invierno(dia, h).neblina > 0.4, luna: (h) => hayLuna(dia, h), globo: (h) => { const g = globoDelDia(dia); return Boolean(g && h * 3600 > g.sale && h * 3600 < g.vuelve - 200); }, horno: (h) => new Date(`${dia}T12:00:00Z`).getUTCDay() !== 1 && HORNADA.includes(momentoEn(cielo, dia, h) ?? ''), cabina: (h) => Boolean(cabinaDelDia(h, cielo.mueve(dia, h), cielo.tiempo(dia, h).estado)), recuerdos: losRecuerdos(), faroles: farolesDe(R.items ?? [], dia).filter(Boolean).length }, { montados: true }) };
  return deHoy.lista;
}
/** El turno de este rato: lo que diga la parrilla, o nada, y entonces el valle sigue con lo suyo. Devuelve si con el 3D no hace falta el cuadro de siempre. @param {{ vuelta: number, faltaMs: number }} marco */
function turno(marco) {
  if (marco.vuelta === hecho) return true;
  if (!puede()) return valle && raiz.dataset.efectos === 'todos'; // hay otra cosa en curso (una compra, una meta): se vuelve a mirar en cinco segundos, y nunca se le pone un cuadro encima
  hecho = marco.vuelta;
  if (TURNO - marco.faltaMs / 1000 > TARDE_YA) return true;
  const va = turnoDeHora(parrilla(), cielo.hora())?.programa;
  if (!va) return true;
  return va.id.startsWith('rato:') ? rato(va.id.slice(5)) : va.toma ? toma(va.id) : envivo(va.recuerdo ?? va.id);
}
/** Lo que se estaba viendo deja el sitio, sin cortes. Devuelve si había algo. */
function cedeA(/** @type {() => void} */ ya, deUna = false) {
  if (!viva && volando && volando === previa) { volando = previa = null; ya(); return true; }
  if (!viva) return false;
  const v = viva;
  viva = null;
  volando = {}; // su tanda se acaba aquí
  v.corta(() => { volando = null; lugar = 'portada'; ya(); }, deUna);
  return true;
}
/** La cámara va con «Tú», que anda lo que subió con esta compra y saluda; al otro lado sale la cifra; y vuelve. Si con ella se llegó a una meta, `meta` sale antes de volver. Devuelve si pudo. */
function compra(q) {
  // Una compra gana siempre: si la tele estaba en otro día, la nube la trae a hoy y de ahí sale.
  if (cedeA(() => { if (!compra(q)) q.alTerminar?.(); })) { raiz.setAttribute('data-tv-vuela', 'compra'); return true; }
  const { antes, alSalir, alLlegar, alVolver, alTerminar, meta = null } = q;
  if (!puede()) return false;
  const esc = escalaMontana(antes, 3); // la montaña que se ve: si con esta compra crece, crece después (paisaje-3d.js: creceLuego)
  if (esc.campos.join() !== escala || !valle.tele.lista) return false; // (871) sin sus tomas no se vuela: lo dice el letrero
  const de = altitud(antes, esc), a = altitud(R.sats, esc), t = tanda(() => { alVolver(); alTerminar?.(); }), { hasta, dura, hace } = t, v = valle, anda = Math.max(v.tele.alMenos(de, a), Math.min(3.6, Math.max(1.6, v.tele.metros(de, a) / 3))), vuela = Math.max(VUELA, anda + 0.9);
  v.sube(de);
  hace(async () => {
    alSalir();
    await aCasa(t);
    await dura(SALE);
    raiz.removeAttribute('data-tv-pasea');
    const donde = v.tele.aTu(vuela, a);
    // Sale a tiempo para llegar un poco antes que la cámara: se le ve subir de espaldas y, cuando ella llega, ya se volteó.
    await hasta(() => v.tele.va * vuela >= vuela - anda - 0.9);
    v.sube(a, anda * 1000, 0.7 / anda);
    // La patita ya está en alto cuando sale la cifra, y ahí sigue hasta que la cámara se va.
    await hasta(() => v.tele.va > 0.76);
    v.tele.saluda();
    await hasta(() => v.tele.va > 0.89);
    alLlegar(donde);
    await hasta(() => v.tele.va === 1);
    await dura(QUEDA);
    alVolver();
    await dura(0.7);
    if (meta) await alCielo(t, meta);
    else {
      v.ve('portada', 1, VUELA);
      await hasta(() => v.vista === 'portada' && v.tele.va > 0.16);
      v.tele.saluda(false);
    }
    await acaba(t, alTerminar);
  });
  raiz.setAttribute('data-tv-vuela', 'compra');
  return true;
}
/** (682) La meta sola, si no la trajo una compra que se acabe de ver: la tele se abrió después. */
function meta(m) {
  if (cedeA(() => { if (!meta(m)) raiz.removeAttribute('data-tv-vuela'); })) return true;
  if (!puede()) return false;
  const t = tanda(() => m.alVolver());
  raiz.setAttribute('data-tv-vuela', 'meta');
  t.hace(async () => {
    await aCasa(t);
    await t.dura(SALE);
    raiz.removeAttribute('data-tv-pasea');
    await alCielo(t, m);
    await acaba(t);
  });
  return true;
}

/** (683) El cartero sale a colgar su carta, si la cámara está en la portada y el pueblo no está en otra cosa. Devuelve si salió. */
const reparte = (/** @type {() => void} */ alColgar) => puede() && lugar === 'portada' && !raiz.hasAttribute('data-tv-pasea') && valle.enPortada && ahora() - desde > 5 && valle.tele.reparte(alColgar);

/** El valle ya está en la tele: se le presta la cámara. Devuelve cómo soltarla. @param {any} suyo @param {string} campos los campamentos de su montaña */
export function enTele(suyo, campos) {
  valle = suyo;
  escala = campos;
  lugar = 'portada';
  dicho = '';
  desde = ahora();
  toca = AL_ABRIR;
  vistos = [{ id: 'casa', parte: 'casa', lugar: 'portada', desde, hasta: Infinity }];
  tele.ir = (k, calma = 1.2) => ve(k, calma, 60);
  suyo.tele.pon(true);
  suyo.tele.siCae(sigueConOtra);
  suyo.raton(0, 0);
  tele.letrero = suyo.tele.letrero;
  Object.assign(tele, { compra, meta, reparte, turno, atardece, envivo, rato, toma, historia, pasa, claro: () => suyo.tele.claro, cielo: (/** @type {number[]} */ ...q) => suyo.tele.cielo(...q) });
  tele.alCambiar?.();
  $('montana').parentElement.append(cartel);
  reloj = window.setInterval(paso, 1000);
  // (810) Cambiar de ventana y volver no corta nada: todo se queda quieto y sigue por donde iba. Si se tarda, o el aparato se durmió, al volver es hoy.
  let seFue = 0, espera = 0;
  const aHoy = () => cedeA(() => raiz.removeAttribute('data-tv-vuela'), true);
  const alTapar = () => {
    clearTimeout(espera);
    if (document.hidden) {
      tapo ||= performance.now();
      seFue = Date.now();
      espera = window.setTimeout(aHoy, TARDO * 1000);
    } else if (tapo) {
      sinVerse += (performance.now() - tapo) / 1000;
      tapo = 0;
      if (Date.now() - seFue > TARDO * 1000) aHoy();
    }
  };
  document.addEventListener('visibilitychange', alTapar);
  return () => {
    clearInterval(reloj);
    document.removeEventListener('visibilitychange', alTapar);
    clearTimeout(espera);
    tapo = 0;
    cedeA(() => {}, true);
    raiz.removeAttribute('data-tv-pasea');
    cartel.remove();
    suyo.tele.saluda(false);
    tele.ir = tele.claro = tele.cielo = tele.letrero = tele.compra = tele.meta = tele.reparte = tele.turno = tele.atardece = tele.envivo = tele.historia = tele.pasa = tele.pasado = null;
    raiz.removeAttribute('data-tv-vuela');
    if (lugar !== 'portada' || volando) suyo.ve('portada', 1.2);
    volando = null;
    suyo.tele.pon(false);
    tele.alCambiar?.();
    valle = null;
  };
}
