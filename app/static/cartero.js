// (514) El cartero trae los avisos: lo que antes se abría solo en medio de la pantalla (lo nuevo de la app, lo que pasó desde la última visita) llega con
// él. Camina hasta el frente, enseña el sobre y se abre si se quiere; si no, lo deja en el buzón del Resumen y no vuelve con la misma carta.
// Se pide con `import()` solo cuando hay una carta, y solo donde está el valle en 3D: en el dibujo, los avisos se abren como siempre.
import { $, reducido } from './estado.js';

const CLAVE = 'libro.carta', ESPERA = 14_000, PASO = 720;
/** Las cartas que ya trajo a este aparato: su nombre, nunca lo que dicen. */
const traidas = () => { try { return (localStorage.getItem(CLAVE) ?? '').split(' ').filter(Boolean); } catch { return []; } };
function apunta(id) { try { localStorage.setItem(CLAVE, [...traidas().filter((x) => x !== id), id].slice(-4).join(' ')); } catch { /* volverá a traerla */ } }

/** @type {Map<string, { id: string, titulo: string, abre: () => void, donde: 'espera' | 'mano' | 'buzon' | 'abierta' }>} */
const cartas = new Map();
let abrio = false, sigueAhi = null;
const nuevo = (etiqueta, clase, texto = '') => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto });

function pintaBuzon() {
  const lista = [...cartas.values()].filter((c) => c.donde === 'buzon'), caja = $('buzon');
  caja.hidden = !lista.length;
  $('bz-lista').replaceChildren(...lista.map((c) => {
    const li = document.createElement('li'), b = nuevo('button', 'secundario', 'Abrir');
    b.type = 'button';
    b.setAttribute('aria-label', `Abrir la carta: ${c.titulo}`);
    b.addEventListener('click', () => abre(c));
    li.append(nuevo('span', '', c.titulo), b);
    return li;
  }));
}
function abre(c) {
  c.donde = 'abierta';
  abrio = true;
  apunta(c.id);
  pintaBuzon();
  c.abre();
}
function alBuzon() {
  for (const c of cartas.values()) if (c.donde === 'mano' || c.donde === 'espera') { c.donde = 'buzon'; apunta(c.id); }
  pintaBuzon();
}

/** Trae una carta. Si ya la dejó otro día, está en el buzón; si acaban de abrir otra, se abre detrás, sin otra caminata. */
export function llegaCarta({ id, titulo, abre: alAbrir }) {
  const ya = cartas.get(id);
  if (ya && (ya.donde !== 'espera' || !abrio)) return;
  const c = { id, titulo, abre: alAbrir, donde: /** @type {const} */ ('espera') };
  cartas.set(id, c);
  if (abrio) { abre(c); return; }
  if (traidas().includes(id)) { c.donde = 'buzon'; pintaBuzon(); return; }
  if (!sigueAhi) camina(c);
}

function camina(c) {
  c.donde = 'mano';
  const caja = nuevo('div', 'ct-caja'), oso = nuevo('div', 'ct-oso'), tira = nuevo('i', ''), globo = nuevo('div', 'ct-globo'), dice = nuevo('p', ''), voz = nuevo('p', 'sr');
  const si = nuevo('button', 'secundario', 'Abrir'), no = nuevo('button', 'enlace', 'Al buzón');
  si.type = no.type = 'button';
  no.setAttribute('aria-label', 'Dejar la carta en el buzón');
  voz.setAttribute('role', 'status');
  globo.setAttribute('role', 'group');
  globo.setAttribute('aria-label', 'Una carta del cartero');
  globo.hidden = true;
  oso.setAttribute('aria-hidden', 'true');
  dice.append(nuevo('small', '', 'Traigo una carta'), nuevo('strong', '', c.titulo));
  const filas = nuevo('div', 'ct-botones');
  filas.append(si, no);
  globo.append(dice, filas);
  oso.append(tira);
  caja.append(oso, globo, voz);
  $('buzon').ownerDocument.body.append(caja);
  sigueAhi = caja;
  const anda = document.documentElement.dataset.efectos === 'todos' && !reducido();
  /** De un lado al otro, a su paso: ocho cuadros por ciclo. */
  const pasos = (de, a, ms, entra) => {
    const t = tira.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-88.8889%)' }], { duration: PASO, iterations: Infinity, easing: 'steps(8, end)' });
    const v = oso.animate([{ transform: `translateX(${de}px)`, opacity: entra ? 0 : 1 }, { opacity: 1, offset: entra ? 0.2 : 0.75 }, { transform: `translateX(${a}px)`, opacity: entra ? 1 : 0 }], { duration: ms, fill: 'both' });
    return Promise.race([v.finished, new Promise((f) => setTimeout(f, ms + 700))]).catch(() => {}).then(() => { t.cancel(); if (entra) v.cancel(); });
  };
  let reloj = 0, dentro = false, fin = false;
  const cuenta = () => { clearTimeout(reloj); if (!fin && !dentro) reloj = setTimeout(vete, ESPERA); };
  const quita = () => { fin = true; clearTimeout(reloj); caja.remove(); sigueAhi = null; };
  async function vete() {
    if (fin) return;
    // Con una ventana abierta encima, espera a que se cierre.
    if (document.querySelector('dialog[open]') || document.hidden) { cuenta(); return; }
    fin = true;
    clearTimeout(reloj);
    const foco = globo.contains(document.activeElement);
    globo.remove();
    if (anda) await pasos(0, 170, 1700, false);
    quita();
    alBuzon();
    if (foco) $('bz-lista').querySelector('button')?.focus({ preventScroll: true });
  }
  si.addEventListener('click', () => { quita(); abre(c); });
  no.addEventListener('click', vete);
  for (const [e, v] of /** @type {const} */ ([['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]])) globo.addEventListener(e, () => { dentro = v; cuenta(); });
  const llega = () => {
    if (fin) return;
    globo.hidden = false;
    voz.textContent = `El cartero trae una carta: ${c.titulo}.`;
    cuenta();
  };
  const foto = new Image();
  foto.src = /^url\("(.+)"\)$/.exec(getComputedStyle(tira).backgroundImage)?.[1] ?? '';
  foto.decode().catch(() => {}).then(() => {
    if (anda) pasos(-230, 0, 2160, true).then(llega);
    else llega();
  });
}
