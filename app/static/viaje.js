// (472) Viajar por el año, en el Modo ambiental: se elige un día y el valle lo enseña, o se ve un día entero en medio minuto. El día y la hora
// son prestados (`cielo.js: fijarDia` y `fijarHora`): no se guarda nada, y al cabo de un rato la pantalla vuelve sola a hoy.
import { momentoEn } from './fechas-3d.js';
import { delCalendario, MOMENTOS, turnosParaViaje } from './dia-3d.js';
import { celebracionesDe, diasDelValle } from './dias-del-valle.js';
import { sinMovimiento } from './movimiento.js';
import { DE_DIARIO } from './rockola.js';
import { fechaEscrita, sumarDias } from './lib.js';

const cielo = window.libroCielo, MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
/** Un momento que sale más de dos semanas al año (el mercado del sábado, la fogata del viernes) no hace especial a un día. */
const RARO = 14, EMPIEZA = 4.5, DURA = 30_000, VUELVE = 10 * 60_000;
const bisiesto = (a) => (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
export const diasDelAnio = (a) => (bisiesto(a) ? 366 : 365);
/** Del día del año (1 a 366) a la fecha, y al revés. */
export const enFecha = (anio, n) => sumarDias(`${anio}-01-01`, n - 1);
export const enNumero = (f) => Math.round((Date.parse(f) - Date.parse(`${f.slice(0, 4)}-01-01`)) / 864e5) + 1;
export const relojDe = (h) => { const m = Math.round(h * 60) % 1440, x = Math.floor(m / 60); return `${x % 12 || 12}:${String(m % 60).padStart(2, '0')} ${x < 12 ? 'a. m.' : 'p. m.'}`; };

/** Lo que pasa en la plaza a lo largo de un día: [hora, momento, hasta cuándo], con las reglas de siempre. `plaza` dice qué momento es cada turno (montar.js).
 * @param {string} f @param {(turno: string, navidad: boolean, mas?: any) => string} plaza */
export function agendaDe(f, plaza) {
  const navidad = cielo.navidad(f), turno = turnosParaViaje(f), r = [];
  for (let c = 60; c < 288; c++) {
    // Cada cinco minutos, y las horas como decimales limpios: 5.5 y no 5.499.
    const h = Math.round((c / 12) * 1000) / 1000, m = plaza(turno(h), navidad, delCalendario(f, h));
    if (r.at(-1)?.[1] !== m) r.push([h, m, h]);
    r.at(-1)[2] = h;
  }
  return r.filter(([, m]) => m && MOMENTOS[m]);
}
/** Lo que en la foto del día se turna con lo de diario: vuelve muchas veces al año. Y lo que no se retrata: la plaza está vacía o durmiendo, o lo que hacen va en un archivo que la foto no pide (941). */
const SE_TURNAN = new Set([
  'lluvia', 'chubasco', 'posada', 'cuentos', 'obra', 'ensayo', 'barquitos', 'villancico',
  // Los cinco vuelven casi todos los días. Pueden salir en el álbum, pero no desplazan a las fiestas.
  'reparten', 'arribaCartas', 'comen', 'siestaTres', 'cocina',
]), SIN_FOTO = new Set(['noche', 'fogata', 'misa', 'silencio', 'misareal', 'misamar', 'flota', 'rayuela', 'tina', 'serenata', 'patita', 'arrullo']);
/**
 * (603) La foto del día de una fecha: a qué hora la tomó (`h`), qué pasaba en la plaza (`m`) y en qué segundo del valle (`t`). Si ese día hubo
 * algo especial, es eso; si no, cada día un rato distinto.
 * @param {string} f @param {(turno: string, navidad: boolean, mas?: any) => string} plaza
 */
export function fotoDe(f, plaza) {
  const n = Math.round(Date.parse(f) / 864e5), l = agendaDe(f, plaza).filter(([, m]) => !SIN_FOTO.has(m)), raras = l.filter(([, m]) => !DE_DIARIO.has(m) && !SE_TURNAN.has(m)), de = raras.length ? raras : l;
  const [desde, m, hasta] = de.length ? de[Math.floor(((n * 0.618034) % 1) * de.length)] : [17.2, '', 17.6];
  // Ni al empezar ni al acabar: hacia el medio, y no siempre a la misma hora.
  return { h: Math.round((desde + (hasta - desde) * (0.3 + 0.08 * (n % 6))) * 100) / 100, m, t: 60 + ((n * 11) % 47) };
}
/** Los días del año en que pasa algo que no pasa casi nunca: { fecha: [hora, momento, título] }. Con el dibujo, los del almanaque.
 * @param {number} anio @param {((turno: string, navidad: boolean, mas?: any) => string) | null} plaza */
export function especialesDe(anio, plaza) {
  /** @type {Map<string, [number, string, string]>} */
  const r = new Map();
  if (!plaza) {
    for (const e of diasDelValle(anio, cielo.pascua(anio))) if (!r.has(e.desde)) r.set(e.desde, [10, '', e.titulo]);
    return r;
  }
  const dias = [], veces = {};
  for (let n = 1; n <= diasDelAnio(anio); n++) {
    const f = enFecha(anio, n), navidad = cielo.navidad(f), l = [];
    for (let h = 5; h < 24; h += 0.5) { const m = plaza(momentoEn(cielo, f, h), navidad, { ...delCalendario(f, h), plazaViva: null }); if (m && !l.some((x) => x[1] === m)) l.push([h, m]); }
    for (const [, m] of l) veces[m] = (veces[m] ?? 0) + 1;
    dias.push([f, l]);
  }
  for (const [f, l] of dias) {
    const [h, m] = l.filter((x) => veces[x[1]] <= RARO && MOMENTOS[x[1]]).sort((a, b) => veces[a[1]] - veces[b[1]] || b[0] - a[0])[0] ?? [];
    if (m) r.set(f, [h, m, MOMENTOS[m][0]]);
    else {
      const hora = 6 + 50 / 60, datos = delCalendario(f, hora);
      if (datos.plazaViva && ['2', '5'].includes(datos.plazaViva.dato)) {
        const obra = plaza(momentoEn(cielo, f, hora), cielo.navidad(f), datos);
        if (obra === datos.plazaViva.nombre && MOMENTOS[obra]) r.set(f, [hora, obra, MOMENTOS[obra][0]]);
      }
    }
  }
  return r;
}

const nuevo = (t, d = {}, ...h) => { const e = Object.assign(document.createElement(t), d); e.append(...h); return e; };
const trazo = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${d}"/>`; return s; };
const boton = (etiqueta, d, mas = {}) => { const b = nuevo('button', { type: 'button', title: etiqueta, ...mas }, trazo(d)); b.setAttribute('aria-label', etiqueta); return b; };

/**
 * El mando para viajar.
 * @param {{ tres: () => any, abre: HTMLElement, alCambiar: (deUna?: boolean) => void, alVolver: () => void, enMarcha: () => void, avisar: (t: string) => void, despierta: () => void }} op
 */
export function mandoDeViaje({ tres, abre, alCambiar, alVolver, avisar, despierta, enMarcha }) {
  const hoy = () => cielo.diaReal(), plaza = () => tres()?.momentoDe ?? null;
  /** Lo que dice el almanaque de un día: con el dibujo es lo único que se sabe. */
  const fiesta = (d) => celebracionesDe(diasDelValle(Number(d.slice(0, 4)), cielo.pascua(Number(d.slice(0, 4)))), d)[0]?.titulo;
  let sinHora = false, f = cielo.dia(), h = cielo.hora(), especiales = new Map(), hechos = '', viajando = false, pasa = 0, desde = 0, puesto = 0, espera = 0, regreso = 0;
  const fecha = nuevo('b', { id: 'av-fecha' }), que = nuevo('span', { id: 'av-que' }), dice = nuevo('div', { id: 'av-dice' }, fecha, que);
  dice.setAttribute('aria-live', 'polite');
  const ant = boton('Fiesta anterior', 'M15 5 8 12l7 7'), sig = boton('Fiesta siguiente', 'm9 5 7 7-7 7'), cierra = boton('Cerrar', 'M6 6l12 12M6 18 18 6', { id: 'av-cerrar' });
  const anio = nuevo('input', { type: 'range', id: 'av-dia', min: '1', step: '1' }), puntos = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), meses = nuevo('div', { className: 'av-meses' }, ...MES.map((m) => nuevo('span', { textContent: m })));
  const reloj = nuevo('input', { type: 'range', id: 'av-hora', min: '0', max: '23.75', step: '0.25' }), lista = nuevo('div', { id: 'av-agenda' });
  anio.setAttribute('aria-label', 'Día del año');
  reloj.setAttribute('aria-label', 'Hora del día');
  lista.setAttribute('role', 'group');
  lista.setAttribute('aria-label', 'Lo que pasa ese día');
  puntos.setAttribute('aria-hidden', 'true');
  puntos.setAttribute('preserveAspectRatio', 'none');
  meses.setAttribute('aria-hidden', 'true');
  const play = nuevo('button', { type: 'button', id: 'av-pasa' }, trazo('M7 4 20 12 7 20Z'), nuevo('span', { textContent: 'El día en medio minuto' })), vuelve = nuevo('button', { type: 'button', id: 'av-hoy', textContent: 'Volver a hoy' });
  const caja = nuevo('section', { id: 'am-viaje', hidden: true },
    nuevo('div', { className: 'av-cab' }, ant, dice, sig, cierra), nuevo('div', { className: 'av-anio' }, puntos, anio, meses), lista,
    nuevo('div', { className: 'av-pie' }, play, reloj, vuelve));
  caja.setAttribute('aria-label', 'Viajar a otro día');
  document.querySelector('main').append(caja);

  /** Los puntitos del año. Se calculan una vez por año, y otra si el valle pasa del dibujo al 3D. */
  function prepara() {
    const a = Number(f.slice(0, 4)), clave = `${a}${Boolean(plaza())}`;
    if (clave === hechos) return;
    hechos = clave;
    especiales = especialesDe(a, plaza());
    const n = diasDelAnio(a);
    anio.max = String(n);
    puntos.setAttribute('viewBox', `0 0 ${n - 1} 10`);
    puntos.innerHTML = [...especiales.keys()].map((d) => `<path d="M${enNumero(d) - 1} 2V8"/>`).join('');
  }
  let ultimaLista = '';
  function escribe() {
    const e = especiales.get(f), a = plaza() ? agendaDe(f, plaza()) : [], ahora = a.findLast(([x]) => x <= h + 0.01);
    const [cual, otro] = (f === hoy() ? `Hoy, ${fechaEscrita(f, hoy())}` : fechaEscrita(f, hoy()).replace(/^./, (c) => c.toUpperCase())).split(/(?= de \d{4})/);
    fecha.replaceChildren(cual, ...(otro ? [nuevo('span', { textContent: otro })] : []));
    que.textContent = e?.[2] ?? fiesta(f) ?? (ahora ? MOMENTOS[ahora[1]][0] : 'Un día cualquiera en el valle');
    anio.value = String(enNumero(f));
    anio.setAttribute('aria-valuetext', `${fecha.textContent}. ${que.textContent}`);
    ponHora();
    // Si cambia solo la hora, el pase que se eligió sigue siendo el mismo
    // botón. Recrearlo le quitaba el foco a quien recorre la agenda con Tab.
    const clave = f + '/' + a.map(([x,m]) => x + ':' + m).join('/');
    if (clave !== ultimaLista) {
      const activo = lista.contains(document.activeElement) && document.activeElement?.dataset.h;
      ultimaLista = clave;
      lista.replaceChildren(...a.map(([x, m]) => {
        const obra = m.startsWith('retablo') ? delCalendario(f, x).plazaViva : null;
        const pase = obra ? ['Pista', 'Ensayo', 'Función', 'Otra pista', 'Otro ensayo', 'Reposición'][Number(obra.dato)] : '';
        const b = nuevo('button', { type: 'button' }, nuevo('small', { textContent: pase ? `${relojDe(x)} · ${pase}` : relojDe(x) }), MOMENTOS[m][0]);
        b.dataset.h = String(x);
        b.setAttribute('aria-pressed', String(ahora?.[0] === x));
        return b;
      }));
      lista.hidden = !a.length;
      if (activo) (lista.querySelector('[data-h="' + activo + '"]') ?? anio).focus({ preventScroll: true });
    }
    marca();
    vuelve.hidden = !viajando;
    play.hidden = sinMovimiento();
  }
  function ponHora() {
    reloj.value = String(h);
    reloj.setAttribute('aria-valuetext', relojDe(h));
  }
  /** El momento que se está viendo, a la vista en la lista. */
  function marca() {
    const l = [...lista.children], b = l.findLast((x) => Number(x.dataset.h) <= h + 0.01);
    for (const x of l) x.setAttribute('aria-pressed', String(x === b));
    if (b) lista.scrollTo({ left: b.offsetLeft - (lista.clientWidth - b.offsetWidth) / 2, behavior: 'instant' });
  }
  /** Va a un día y a una hora (sin ella, a la de lo que pasa ese día). Mientras se arrastra, solo cambia el letrero; el valle, al soltar o al quedarse quieto. */
  function ve(d, x, luego = 0) {
    para();
    f = d;
    prepara();
    sinHora = x === null;
    h = x ?? especiales.get(f)?.[0] ?? 10;
    viajando = true;
    escribe();
    clearTimeout(espera);
    espera = setTimeout(llega, luego);
    aguanta();
  }
  function llega() {
    cielo.fijarHora(h);
    cielo.fijarDia(f);
    alCambiar();
    // Lo que pasa en la plaza se mira de cerca; de noche cerrada o sin nadie, el valle entero.
    tres()?.mira(tres().momento ? 'plaza' : 'portada');
  }
  const aLaHora = () => especiales.get(f)?.[0] ?? (viajando ? h : Math.max(8, Math.min(20.5, h)));
  function salta(k) {
    const l = [...especiales.keys()], i = k > 0 ? l.find((d) => d > f) : l.findLast((d) => d < f);
    if (i) { ve(i, especiales.get(i)[0]); return; }
    // Pasado el último, el primero del año que viene (y al revés).
    f = `${Number(f.slice(0, 4)) + k}-${k > 0 ? '01-01' : '12-31'}`;
    prepara();
    const otra = [...especiales.keys()].at(k > 0 ? 0 : -1) ?? f;
    ve(otra, especiales.get(otra)?.[0] ?? 10);
  }
  /** El día entero, de la madrugada a la medianoche. */
  function paso(t) {
    if (!pasa) return;
    if (document.hidden) desde += t - (puesto || t);
    const u = (t - desde) / DURA;
    if (u >= 1) { para(); return; }
    h = EMPIEZA + (24 - EMPIEZA) * u;
    tres()?.pasaElDia(h);
    // El sol va cuadro a cuadro; la gente, el cielo del dibujo y el letrero, ocho veces por segundo.
    if (t - puesto > 125) { puesto = t; cielo.fijarHora(h); alCambiar(false); ponHora(); marca(); }
    pasa = requestAnimationFrame(paso);
  }
  function arranca(lugar = 'portada') {
    if (pasa) { para(); return; }
    viajando = true;
    enMarcha();
    antesDePasar = h;
    desde = performance.now();
    puesto = 0;
    cielo.fijarDia(f);
    document.documentElement.toggleAttribute('data-am-pasa', true);
    play.setAttribute('aria-pressed', 'true');
    play.lastChild.textContent = 'Detener';
    vuelve.hidden = false;
    tres()?.mira(lugar, 60);
    pasa = requestAnimationFrame(paso);
    aguanta();
  }
  let antesDePasar = 10, porPasar = '';
  function para() {
    if (!pasa) return;
    cancelAnimationFrame(pasa);
    pasa = 0;
    h = antesDePasar;
    document.documentElement.toggleAttribute('data-am-pasa', false);
    play.setAttribute('aria-pressed', 'false');
    play.lastChild.textContent = 'El día en medio minuto';
    tres()?.pasaElDia(null);
    cielo.fijarHora(h);
    alCambiar();
    escribe();
  }
  /** A hoy y a ahora. */
  function regresa() {
    para();
    clearTimeout(espera);
    clearTimeout(regreso);
    if (!viajando) return;
    viajando = false;
    cielo.fijarDia(null);
    alVolver();
    f = cielo.dia();
    h = cielo.hora();
    if (!caja.hidden) { prepara(); escribe(); }
  }
  function aguanta() {
    despierta();
    clearTimeout(regreso);
    if (viajando) regreso = setTimeout(() => { regresa(); muestra(false); }, VUELVE);
  }
  function muestra(si, foco = false) {
    if (si === !caja.hidden) return;
    caja.hidden = !si;
    abre.setAttribute('aria-expanded', String(si));
    document.documentElement.toggleAttribute('data-am-viaje', si);
    if (si) {
      if (!viajando) { f = cielo.dia(); h = cielo.hora(); }
      prepara();
      escribe();
      if (foco) anio.focus({ preventScroll: true });
    } else {
      para();
      if (foco) abre.focus({ preventScroll: true });
    }
    document.documentElement.style.setProperty('--av-alto', `${caja.offsetHeight}px`);
    tres()?.encuadra();
  }
  anio.addEventListener('input', () => { f = enFecha(Number(f.slice(0, 4)), Number(anio.value)); ve(f, aLaHora(), 180); });
  reloj.addEventListener('input', () => ve(f, Number(reloj.value), 120));
  lista.addEventListener('click', (e) => { const b = /** @type {HTMLElement} */ (e.target).closest('button'); if (b) ve(f, Number(b.dataset.h) + 0.05); });
  ant.addEventListener('click', () => salta(-1));
  sig.addEventListener('click', () => salta(1));
  cierra.addEventListener('click', () => muestra(false, true));
  vuelve.addEventListener('click', () => { regresa(); avisar('De vuelta en hoy'); anio.focus({ preventScroll: true }); });
  play.addEventListener('click', () => arranca());
  caja.addEventListener('pointermove', aguanta, { passive: true });
  // Las flechas mueven el día o la hora, no la luz del paisaje; Escape cierra el mando, no la pantalla.
  caja.addEventListener('keydown', (e) => { e.stopPropagation(); aguanta(); if (e.key === 'Escape') muestra(false, true); });
  return { muestra, ve, regresa,
    /** La luz se cambió con el botón de siempre: la hora del mando la sigue. */
    luz() { if (caja.hidden && !viajando) return; h = cielo.hora(); ponHora(); marca(); },
    /** El día entero desde un lugar: ahora, o en cuanto llegue el valle en 3D. */
    pasa(lugar = 'portada') { if (sinMovimiento()) return; if (tres()) arranca(lugar); else porPasar = lugar; },
    /** Los del reino traen sus horas y fiestas junto con los personajes.
     * Si la agenda ya estaba abierta, completarla sin volver a cambiar la hora. */
    alRepartir(quien) {
      if (quien === 'los-diez') hechos = '';
      if (!caja.hidden) { prepara(); escribe(); }
    },
    /** El valle en 3D acaba de llegar: ahora sí se sabe qué pasa cada día. */
    alMontar() { if (porPasar && !sinMovimiento()) { const l = porPasar; porPasar = ''; prepara(); escribe(); arranca(l); return; } if (sinHora) { prepara(); h = especiales.get(f)?.[0] ?? h; } if (!caja.hidden) { prepara(); escribe(); } if (viajando) llega(); },
    get abierto() { return !caja.hidden; }, get hora() { return h; }, get viajando() { return viajando; }, get pasando() { return Boolean(pasa); } };
}
